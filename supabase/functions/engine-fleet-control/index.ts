import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://aalazzam312-dot.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Vary": "Origin",
};

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET" && req.method !== "POST") return reply({ error: "method_not_allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return reply({ error: "server_configuration_missing" }, 503);
  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return reply({ error: "unauthorized" }, 401);
  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return reply({ error: "unauthorized" }, 401);
  const { data: allowed, error: roleError } = await userClient.rpc("is_admin");
  if (roleError || allowed !== true) return reply({ error: "forbidden" }, 403);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  if (req.method === "GET") {
    const [configRes, healthRes, queuedRes, runningRes, failedRes, queueMetricsRes] = await Promise.all([
      admin.from("engine_fleet_config").select("*").eq("fleet_key", "unified_core").single(),
      admin.from("engine_fleet_health").select("*").eq("fleet_key", "unified_core").order("observed_at", { ascending: false }).limit(1).maybeSingle(),
      admin.from("engine_fleet_jobs").select("id", { count: "exact", head: true }).eq("fleet_key", "unified_core").eq("status", "queued"),
      admin.from("engine_fleet_jobs").select("id", { count: "exact", head: true }).eq("fleet_key", "unified_core").eq("status", "running"),
      admin.from("engine_fleet_jobs").select("id", { count: "exact", head: true }).eq("fleet_key", "unified_core").in("status", ["failed", "dead_letter"]),
      admin.rpc("engine_fleet_queue_metrics"),
    ]);
    if (configRes.error) return reply({ error: "fleet_config_unavailable" }, 500);
    if (healthRes.error || queuedRes.error || runningRes.error || failedRes.error) return reply({ error: "fleet_telemetry_unavailable" }, 500);
    return reply({
      fleet: configRes.data,
      latest_measured_health: healthRes.data,
      job_counts: { queued: queuedRes.count ?? 0, running: runningRes.count ?? 0, failed_or_dead_letter: failedRes.count ?? 0 },
      queue_metrics: queueMetricsRes.data ?? [],
      telemetry_note: healthRes.data ? "measured_snapshot" : "no_health_snapshots_recorded",
    });
  }

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply({ error: "invalid_json" }, 400); }
  if (body.action === "queue_self_test") {
    const { data, error } = await admin.rpc("engine_fleet_self_test");
    if (error) return reply({ error: "queue_self_test_failed" }, 500);
    return reply({ queue_test: data });
  }
  const patch: Record<string, unknown> = {};
  if (typeof body.enabled === "boolean") patch.enabled = body.enabled;
  if (Number.isInteger(body.min_workers) && (body.min_workers as number) >= 1) patch.min_workers = body.min_workers;
  if (Number.isInteger(body.max_workers) && (body.max_workers as number) >= 1 && (body.max_workers as number) <= 100) patch.max_workers = body.max_workers;
  if (body.priority_policy && typeof body.priority_policy === "object" && !Array.isArray(body.priority_policy)) patch.priority_policy = body.priority_policy;
  if (body.provider_policy && typeof body.provider_policy === "object" && !Array.isArray(body.provider_policy)) patch.provider_policy = body.provider_policy;
  if (body.resource_limits && typeof body.resource_limits === "object" && !Array.isArray(body.resource_limits)) patch.resource_limits = body.resource_limits;
  if (!Object.keys(patch).length) return reply({ error: "no_valid_changes" }, 400);
  const { data: before, error: readError } = await admin.from("engine_fleet_config").select("*").eq("fleet_key", "unified_core").single();
  if (readError || !before) return reply({ error: "fleet_config_unavailable" }, 500);
  const nextMin = (patch.min_workers as number | undefined) ?? before.min_workers;
  const nextMax = (patch.max_workers as number | undefined) ?? before.max_workers;
  if (nextMax < nextMin) return reply({ error: "max_workers_must_be_at_least_min_workers" }, 400);
  patch.config_version = before.config_version + 1;
  patch.updated_at = new Date().toISOString();
  patch.updated_by = userData.user.id;
  const { data: after, error: updateError } = await admin.from("engine_fleet_config").update(patch)
    .eq("fleet_key", "unified_core").eq("config_version", before.config_version).select("*").maybeSingle();
  if (updateError) return reply({ error: "fleet_config_update_failed" }, 500);
  if (!after) return reply({ error: "configuration_conflict_reload_and_retry" }, 409);
  const { error: auditError } = await admin.from("engine_fleet_audit").insert({
    fleet_key: "unified_core", config_version: after.config_version, action: "owner_config_update",
    actor_id: userData.user.id, before_state: before, after_state: after,
  });
  if (auditError) return reply({ error: "audit_write_failed_configuration_updated" }, 500);
  return reply({ fleet: after, message: "configuration_updated" });
});
