const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
});

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (req.headers.get("Origin")) return json({ error: "Internal endpoint only." }, 403);

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const authorization = req.headers.get("Authorization") || "";
  if (!serviceKey || authorization !== "Bearer " + serviceKey) return json({ error: "Unauthorized." }, 401);

  try {
    const length = Number(req.headers.get("content-length") || "0");
    if (Number.isFinite(length) && length > 160000) return json({ error: "Request too large." }, 413);
    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 24) {
      return json({ error: "Invalid messages payload." }, 400);
    }

    let totalChars = 0;
    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [];
    for (const item of body.messages) {
      if (!item || !["system", "user", "assistant"].includes(item.role) || typeof item.content !== "string") continue;
      const content = item.content.trim();
      if (!content || content.length > 24000) continue;
      totalChars += content.length;
      if (totalChars > 90000) return json({ error: "Prompt too large." }, 413);
      messages.push({ role: item.role, content });
    }
    if (!messages.length || !messages.some(m => m.role === "user")) return json({ error: "No user message." }, 400);

    const env = (name: string) => Deno.env.get(name) || "";
    const providers: { name: string; key: string; base: string; model: string; weight: number }[] = [
      { name: "primary", key: env("AI_API_KEY"), base: env("AI_API_BASE_URL") || "https://api.openai.com/v1", model: env("AI_MODEL") || "gpt-4o-mini" },
      { name: "fallback2", key: env("AI_FALLBACK_2_API_KEY"), base: env("AI_FALLBACK_2_BASE_URL"), model: env("AI_FALLBACK_2_MODEL") },
      { name: "fallback3", key: env("AI_FALLBACK_3_API_KEY"), base: env("AI_FALLBACK_3_BASE_URL"), model: env("AI_FALLBACK_3_MODEL") }
    ];
    for (let i = 4; i <= 20; i++) {
      const suffix = String(i);
      const key = env("AI_PROVIDER_" + suffix + "_API_KEY");
      const base = env("AI_PROVIDER_" + suffix + "_BASE_URL");
      const model = env("AI_PROVIDER_" + suffix + "_MODEL");
      if (key || base || model) providers.push({ name: "provider" + suffix, key, base, model, weight: Math.max(1, Math.min(10, Number(env("AI_PROVIDER_" + suffix + "_WEIGHT")) || 1)) });
    }
    const ready = providers.filter(p => p.key && p.base && p.model);
    if (!ready.length) return json({ code: "AI_PROVIDER_NOT_CONFIGURED", error: "No complete AI provider is configured." }, 503);

    const maxTokens = Math.max(32, Math.min(4096, Number(body.max_tokens) || 1200));
    const temperature = Math.max(0, Math.min(1, Number(body.temperature) || 0.2));
    const failures: { provider: string; status?: number; reason?: string }[] = [];
    // Deterministic priority: primary first, then fallback2, fallback3, and provider4..20.
    // This guarantees a primary outage exercises the configured fallback order.
    const attemptList = ready.slice(0, 5);
    const perProviderTimeout = Math.max(6000, Math.floor(45000 / attemptList.length));

    for (const provider of attemptList) {
      try {
        const response = await fetch(provider.base.replace(/\/+$/, "") + "/chat/completions", {
          method: "POST",
          headers: { "Authorization": "Bearer " + provider.key, "Content-Type": "application/json" },
          body: JSON.stringify({ model: provider.model, messages, max_tokens: maxTokens, temperature, stream: false }),
          signal: AbortSignal.timeout(perProviderTimeout)
        });
        const payload = await response.json().catch(() => null);
        const answer = payload?.choices?.[0]?.message?.content;
        if (response.ok && typeof answer === "string" && answer.trim()) {
          console.info("ai_router_success", JSON.stringify({ provider: provider.name, model: provider.model, fallback_used: provider.name !== "primary" }));
          return json({
            answer: answer.trim(),
            provider: provider.name,
            model: provider.model,
            fallback_used: provider.name !== "primary",
            usage: {
              prompt_tokens: Number(payload?.usage?.prompt_tokens) || 0,
              completion_tokens: Number(payload?.usage?.completion_tokens) || 0,
              total_tokens: Number(payload?.usage?.total_tokens) || 0
            }
          });
        }
        failures.push({ provider: provider.name, status: response.status, reason: typeof answer === "string" ? "empty_response" : "provider_error" });
        console.warn("ai_router_provider_failed", JSON.stringify({ provider: provider.name, status: response.status }));
      } catch (e) {
        failures.push({ provider: provider.name, reason: e instanceof Error ? e.name : "network_error" });
        console.warn("ai_router_provider_network_failed", JSON.stringify({ provider: provider.name, reason: e instanceof Error ? e.name : "network_error" }));
      }
    }
    return json({ code: "ALL_AI_PROVIDERS_FAILED", error: "تعذر الوصول إلى جميع مزوّدي الذكاء الاصطناعي المتاحين حالياً.", provider_errors: failures }, 503);
  } catch (e) {
    console.error("ai-provider-router", e instanceof Error ? e.name : "unknown");
    return json({ error: "تعذر تنفيذ طلب الذكاء الاصطناعي." }, 500);
  }
});