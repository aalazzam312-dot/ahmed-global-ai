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

    const aiKey = Deno.env.get("AI_API_KEY");
    const tavilyKey = Deno.env.get("TAVILY_API_KEY");
    const base = (Deno.env.get("AI_API_BASE_URL") || "https://generativelanguage.googleapis.com/v1beta/openai").replace(/\/$/, "");
    const model = Deno.env.get("AI_MODEL") || "gemini-2.5-flash";
    const out: Record<string, unknown> = {
      checked_at: new Date().toISOString(),
      model,
      ai_base_url_configured: Boolean(Deno.env.get("AI_API_BASE_URL")),
      gemini: { configured: Boolean(aiKey), tested: false },
      tavily: { configured: Boolean(tavilyKey), tested: false }
    };

    if (aiKey) {
      try {
        const response = await fetch(base + "/chat/completions", {
          method: "POST",
          headers: { "Authorization": "Bearer " + aiKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: "Reply with exactly: AHMED_GEMINI_OK" }],
            temperature: 0,
            max_tokens: 20
          }),
          signal: AbortSignal.timeout(30000)
        });
        const payload = await response.json().catch(() => null);
        const answer = payload?.choices?.[0]?.message?.content;
        out.gemini = {
          configured: true,
          tested: true,
          ok: response.ok && typeof answer === "string",
          http_status: response.status,
          model,
          response_received: typeof answer === "string",
          error: response.ok ? undefined : (payload?.error?.message || "Gemini request failed; check key, quota, model and API settings.")
        };
      } catch (e) {
        out.gemini = { configured: true, tested: true, ok: false, error: e instanceof Error ? e.message : "Gemini network error." };
      }
    }

    if (tavilyKey) {
      try {
        const response = await fetch("https://api.tavily.com/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            api_key: tavilyKey,
            query: "official website real estate companies Saudi Arabia",
            max_results: 3,
            search_depth: "basic",
            include_answer: false,
            include_raw_content: false
          }),
          signal: AbortSignal.timeout(25000)
        });
        const payload = await response.json().catch(() => null);
        const results = Array.isArray(payload?.results) ? payload.results : [];
        out.tavily = {
          configured: true,
          tested: true,
          ok: response.ok && results.length > 0,
          http_status: response.status,
          results_count: results.length,
          sample_domains: results.slice(0, 3).map((x: any) => {
            try { return new URL(x.url).hostname; } catch { return null; }
          }).filter(Boolean),
          error: response.ok ? undefined : (payload?.detail || payload?.error || "Tavily request failed; check key and quota.")
        };
      } catch (e) {
        out.tavily = { configured: true, tested: true, ok: false, error: e instanceof Error ? e.message : "Tavily network error." };
      }
    }
    return reply(out);
  } catch (e) {
    console.error("test-ai-providers", e instanceof Error ? e.message : "unknown");
    return reply({ error: "تعذر تنفيذ اختبار المزوّدين." }, 500);
  }
});