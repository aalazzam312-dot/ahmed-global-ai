import { createClient } from "npm:@supabase/supabase-js@2";

const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
const QUEUES = ["fleet_interactive", "fleet_operations", "fleet_background"] as const;
type QueueName = typeof QUEUES[number];
type QueueMessage = { msg_id: number; read_ct: number; message: Record<string, unknown> };

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (req.headers.has("Origin")) return json({ error: "internal_only" }, 403);
  const url = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!url || !serviceKey || !token) return json({ error: "unauthorized" }, 401);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: valid, error: authError } = await admin.rpc("verify_engine_worker_token", { p_token: token });
  if (authError || valid !== true) return json({ error: "unauthorized" }, 401);

  const routerUrl = url + "/functions/v1/ai-provider-router";
  const started = Date.now();
  async function processQueue(queue: QueueName) {
    const { data, error } = await admin.rpc("engine_fleet_read", { p_queue: queue, p_visibility_seconds: 120, p_batch_size: 1 });
    if (error) throw new Error("queue_read_failed:" + error.message);
    const msg = (Array.isArray(data) ? data[0] : null) as QueueMessage | null;
    if (!msg) return { queue, processed: 0 };
    const payload = msg.message || {};
    const jobId = typeof payload.job_id === "string" ? payload.job_id : null;
    if (jobId) await admin.from("engine_fleet_jobs").update({
      status: "running", attempts: msg.read_ct, locked_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    }).eq("id", jobId);
    try {
      if (payload.kind === "health_probe") {
        const { error: archiveError } = await admin.rpc("engine_fleet_archive", { p_queue: queue, p_message_id: msg.msg_id });
        if (archiveError) throw archiveError;
        return { queue, processed: 1, kind: "health_probe" };
      }
      if (payload.kind !== "ai_completion" || !Array.isArray(payload.messages)) throw new Error("unsupported_job_type");
      const response = await fetch(routerUrl, {
        method: "POST",
        headers: { "Authorization": "Bearer " + serviceKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payload.messages,
          max_tokens: Number(payload.max_tokens) || 1200,
          temperature: typeof payload.temperature === "number" ? payload.temperature : 0.2,
        }),
        signal: AbortSignal.timeout(50000),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.answer !== "string") throw new Error("provider_router_" + response.status + ":" + String(result.code || "request_failed"));
      if (jobId) {
        const { error: updateError } = await admin.from("engine_fleet_jobs").update({
          status: "succeeded", result, completed_at: new Date().toISOString(), locked_at: null,
          last_error: null, updated_at: new Date().toISOString(),
        }).eq("id", jobId);
        if (updateError) throw updateError;
      }
      const { error: archiveError } = await admin.rpc("engine_fleet_archive", { p_queue: queue, p_message_id: msg.msg_id });
      if (archiveError) throw archiveError;
      return { queue, processed: 1, kind: "ai_completion", provider: result.provider, model: result.model };
    } catch (err) {
      const reason = err instanceof Error ? err.message.slice(0, 500) : "processing_failed";
      if (msg.read_ct >= 3) {
        await admin.rpc("engine_fleet_enqueue", {
          p_queue: "fleet_dead_letter",
          p_message: { ...payload, worker_error: reason, failed_queue: queue, attempts: msg.read_ct, failed_at: new Date().toISOString() },
        });
        await admin.rpc("engine_fleet_archive", { p_queue: queue, p_message_id: msg.msg_id });
        if (jobId) await admin.from("engine_fleet_jobs").update({
          status: "dead_letter", attempts: msg.read_ct, last_error: reason, locked_at: null, updated_at: new Date().toISOString(),
        }).eq("id", jobId);
      } else if (jobId) {
        await admin.from("engine_fleet_jobs").update({
          status: "queued", attempts: msg.read_ct, last_error: reason, locked_at: null, updated_at: new Date().toISOString(),
        }).eq("id", jobId);
      }
      return { queue, processed: 0, retrying: msg.read_ct < 3, dead_lettered: msg.read_ct >= 3, error: reason };
    }
  }

  const results = await Promise.allSettled(QUEUES.map(processQueue));
  const outcomes = results.map((result, index) => result.status === "fulfilled"
    ? result.value
    : { queue: QUEUES[index], error: String(result.reason) });
  const failures = outcomes.filter(x => !!x.error).length;
  const metrics = await admin.rpc("engine_fleet_queue_metrics");
  await admin.from("engine_fleet_health").insert({
    fleet_key: "unified_core",
    status: failures ? "degraded" : "healthy",
    active_workers: 1,
    details: { worker: "scheduled-edge-worker", processed_queues: outcomes, queue_metrics: metrics.data || [], duration_ms: Date.now() - started },
  });
  return json({ ok: failures === 0, worker: "scheduled-edge-worker", duration_ms: Date.now() - started, outcomes });
});
