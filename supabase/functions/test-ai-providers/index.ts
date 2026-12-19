import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGIN = "https://aalazzam312-dot.github.io";
const cors = {
  "Access-Control-Allow-Origin": ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" }
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);
  if (req.headers.get("Origin") && req.headers.get("Origin") !== ORIGIN) return reply({ error: "Origin not allowed." }, 403);

  try {
    const authorization = req.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return reply({ error: "سجّل الدخول كمدير أولاً." }, 401);

    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    if (!url || !anon) return reply({ error: "إعدادات Supabase الداخلية غير مكتملة." }, 500);

    const client = createClient(url, anon, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { data: userResult, error: userError } = await client.auth.getUser(authorization.slice(7));
    if (userError || !userResult.user) return reply({ error: "جلسة الدخول غير صالحة." }, 401);
    const { data: isAdmin, error: roleError } = await client.rpc("is_admin");
    if (roleError || isAdmin !== true) return reply({ error: "هذه العملية متاحة لمدير المنصة فقط." }, 403);

    const env = (name: string) => Deno.env.get(name) || "";
    const specs = [
      { name: "primary", keyName: "AI_API_KEY", baseName: "AI_API_BASE_URL", modelName: "AI_MODEL",
        key: env("AI_API_KEY"), base: env("AI_API_BASE_URL") || "https://api.openai.com/v1", model: env("AI_MODEL") || "gpt-4o-mini" },
      { name: "fallback2", keyName: "AI_FALLBACK_2_API_KEY", baseName: "AI_FALLBACK_2_BASE_URL", modelName: "AI_FALLBACK_2_MODEL",
        key: env("AI_FALLBACK_2_API_KEY"), base: env("AI_FALLBACK_2_BASE_URL"), model: env("AI_FALLBACK_2_MODEL") },
      { name: "fallback3", keyName: "AI_FALLBACK_3_API_KEY", baseName: "AI_FALLBACK_3_BASE_URL", modelName: "AI_FALLBACK_3_MODEL",
        key: env("AI_FALLBACK_3_API_KEY"), base: env("AI_FALLBACK_3_BASE_URL"), model: env("AI_FALLBACK_3_MODEL") }
    ];
    for (let i = 4; i <= 20; i++) {
      const n = String(i);
      const keyName = "AI_PROVIDER_" + n + "_API_KEY";
      const baseName = "AI_PROVIDER_" + n + "_BASE_URL";
      const modelName = "AI_PROVIDER_" + n + "_MODEL";
      specs.push({ name: "provider" + n, keyName, baseName, modelName,
        key: env(keyName), base: env(baseName), model: env(modelName) });
    }

    const providers = await Promise.all(specs.map(async (p) => {
      const missing: string[] = [];
      if (!p.key) missing.push(p.keyName);
      if (!p.base) missing.push(p.baseName);
      if (!p.model) missing.push(p.modelName);
      if (missing.length) return { name: p.name, configured: false, tested: false, ok: false, missing_fields: missing };
      try {
        const response = await fetch(p.base.replace(/\/$/, "") + "/chat/completions", {
          method: "POST",
          headers: { "Authorization": "Bearer " + p.key, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: p.model,
            messages: [{ role: "user", content: "Reply with exactly: AHMAD_GLOBAL_AI_PROVIDER_OK" }],
            temperature: 0,
            max_tokens: 20
          }),
          signal: AbortSignal.timeout(12000)
        });
        const payload = await response.json().catch(() => null);
        const answer = payload?.choices?.[0]?.message?.content;
        return {
          name: p.name, configured: true, tested: true,
          ok: response.ok && typeof answer === "string" && answer.trim().length > 0,
          http_status: response.status, model: p.model,
          response_received: typeof answer === "string" && answer.trim().length > 0,
          error: response.ok ? undefined : String(payload?.error?.message || "Provider request failed.").slice(0, 280)
        };
      } catch (e) {
        return { name: p.name, configured: true, tested: true, ok: false, model: p.model,
          error: e instanceof Error ? e.name : "Provider network error." };
      }
    }));

    const tavilyKey = env("TAVILY_API_KEY");
    const tavily: Record<string, unknown> = { configured: Boolean(tavilyKey), tested: false };
    if (tavilyKey) {
      try {
        const response = await fetch("https://api.tavily.com/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ api_key: tavilyKey, query: "official website real estate companies Saudi Arabia",
            max_results: 3, search_depth: "basic", include_answer: false, include_raw_content: false }),
          signal: AbortSignal.timeout(20000)
        });
        const payload = await response.json().catch(() => null);
        const results = Array.isArray(payload?.results) ? payload.results : [];
        Object.assign(tavily, { tested: true, ok: response.ok && results.length > 0, http_status: response.status,
          results_count: results.length,
          sample_domains: results.slice(0, 3).map((x: any) => { try { return new URL(x.url).hostname; } catch { return null; } }).filter(Boolean),
          error: response.ok ? undefined : String(payload?.detail || payload?.error || "Search provider request failed.").slice(0, 240) });
      } catch (e) {
        Object.assign(tavily, { tested: true, ok: false, error: e instanceof Error ? e.name : "Search network error." });
      }
    }
    return reply({
      checked_at: new Date().toISOString(),
      providers,
      ready_provider_count: providers.filter(p => p.configured === true).length,
      healthy_provider_count: providers.filter(p => p.ok === true).length,
      tavily
    });
  } catch (e) {
    console.error("test-ai-providers", e instanceof Error ? e.message : "unknown");
    return reply({ error: "تعذر تنفيذ اختبار المزوّدين." }, 500);
  }
});