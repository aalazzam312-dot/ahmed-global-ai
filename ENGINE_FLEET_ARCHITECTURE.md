# AHMAD GLOBAL AI — Unified Central Engine Fleet

**Product decision (2026-12-19):** The owner wants one powerful, unified AI intelligence fabric made from a large group of cooperating engines. The group supports the whole platform together. It is not a collection of unrelated product features, and it is not a rule that every business feature gets its own engine.

## 1. Intended operating model

AHMAD GLOBAL AI is backed by one central intelligence fabric. Its cooperating model engines, reasoning layers, memory/retrieval systems, tools, validators, schedulers, and resilience mechanisms work as one coordinated system. A request may engage several suitable components in parallel; the orchestrator combines their work into one coherent result.

The platform's customers and sectors all use this shared central fabric through tenant-aware interfaces and policies. Each tenant's private data remains isolated even though the intelligence fabric is shared.

## 2. Cooperating engine group

The current manifest records twelve cooperating capabilities within the unified fleet:

1. Reasoning and planning — multi-model reasoning, planning, synthesis.
2. Language and conversation — multilingual understanding and response generation.
3. Memory and knowledge — tenant-isolated context, retrieval and knowledge.
4. Tool execution — authorized tools, workflows and task execution.
5. Research and search — web and connected-data research.
6. Model/provider fabric — model selection, provider health, routing and failover.
7. Quality and verification — answer validation, safety and output checks.
8. Performance and scheduling — parallelism, priorities, backpressure and workload scheduling.
9. Security and tenant isolation — authorization, data boundaries and abuse controls.
10. Observability and recovery — metrics, alerts, circuit breakers and recovery.
11. Usage and cost governance — metering, quotas and spending ceilings.
12. Multimodal capabilities — voice, files, images and structured content.

These are cooperating capabilities inside one fleet, not twelve separate customer-facing assistants. The platform should use parallel execution when it improves quality or speed, and avoid unnecessary fan-out when it adds latency or cost.

## 3. Shared request lifecycle

1. Authenticate the user and resolve tenant, permissions, subscription and usage limits.
2. Classify the request, urgency, required modalities and risk.
3. Retrieve only authorized tenant context and relevant knowledge.
4. Select suitable models/providers using health, quality, latency and cost policies.
5. Run compatible reasoning/tool/retrieval steps concurrently where useful.
6. Verify the combined result and enforce action-specific approvals.
7. Return the response and record actual usage, latency, outcome and trace identifiers.
8. Recover through bounded retries/fallbacks where safe; do not repeat non-idempotent external actions blindly.

Interactive customer requests receive priority over background analytics and bulk tasks. Queueing, concurrency limits, deadlines, circuit breakers, backpressure and idempotency protect the shared system.

## 4. Security and tenant boundaries

- Provider credentials remain server-side and must never appear in frontend code or logs.
- Every data retrieval and tool action must enforce tenant and user authorization.
- Shared model infrastructure does not mean shared customer memory or cross-tenant access.
- External actions such as sending messages, charging payments, placing calls or confirming bookings require real integrations, authorization, idempotency and confirmation from the external service.
- Usage limits and hard cost ceilings remain enabled. No unlimited usage is promised.

## 5. Scaling and resilience targets

The desired future design includes independently scalable stateless worker replicas behind a shared orchestrator, durable queues, persistent state, connection pooling, cache tiers, health-aware provider routing and deployment across more than one failure domain where budget permits.

Targets requested by the owner (not measured or achieved yet):
- Availability 99.95%.
- First response token under 2 seconds.
- Visible errors below 0.1%.
- Recovery under 2 minutes.
- Capacity testing at 10x forecast peak load.

No system can honestly guarantee never to stop. Multi-region failover, redundant queues/databases, provider diversity, tested recovery and operational monitoring reduce outage risk but require cost and ongoing verification.

## 6. Current implementation evidence (2026-12-19)

- Supabase Edge Function `ai-provider-router` v2 is ACTIVE. Its code supports up to 20 provider slots; this does not mean 20 providers are configured, paid, healthy or available. The configured healthy provider count is unverified.
- `ai-gateway` v40 is ACTIVE and routes through the provider router while retaining existing authentication, subscription, tenant and usage checks. Its current response adapter buffers the model response before emitting an SSE-compatible payload; true token-by-token streaming is not established.
- `public-ai-assistant` v5 is ACTIVE and uses the same provider router.
- `test-ai-providers` v12 is ACTIVE; a live owner-authorized provider test is still required.
- Supabase Edge Function `engine-fleet-control` v2 is ACTIVE with JWT verification. It validates the caller through the existing `is_admin()` authorization check and exposes queue metrics plus versioned, audited owner configuration updates. The owner-console **المحركات المركزية** panel is wired to it; a positive test from the actual authenticated owner browser session remains outstanding.
- The Supabase database now has a unified fleet control-plane foundation: `engine_fleet_config`, `engine_fleet_health`, `engine_fleet_audit`, and `engine_fleet_jobs`. The configuration row is seeded with one unified fleet and a twelve-capability manifest.
- Verified database state: fleet key `unified_core`, enabled desired state, config version 1, 12 manifest components. Worker health snapshots are now being recorded.
- Four durable PGMQ queues are active: interactive, operations, background, and dead-letter. Server-only RPCs provide enqueue/read/archive/metrics. Single-queue and three-queue parallel end-to-end tests passed; all messages were archived. An invalid worker token was rejected with HTTP 401.
- `engine-fleet-worker` v1 is an active scheduled Edge Function consumer. `pg_cron` + `pg_net` invoke it every 15 seconds with a 60-second HTTP timeout. Each invocation reads at most one message from each of the three working queues; AI completion jobs call the provider router, retry with a 120-second visibility timeout, and dead-letter after three failed reads. Twenty-one successful cron runs and zero failed cron runs were observed at the latest check; the schedule remains active every 15 seconds with a 60-second HTTP timeout.
- Twenty-three low-load worker health snapshots averaged 137.4 ms invocation duration with p95 242.7 ms over approximately five minutes. These are diagnostic worker timings, not customer AI latency or load capacity.
- Capacity boundary: this is one scheduled serverless worker invocation every 15 seconds, not multiple independently autoscaling replicas. At most three queue messages are claimed per invocation. No load test or autoscaling evidence exists.
- Existing customer `ai-gateway` requests still use their direct provider-router path; the async queue enqueue-and-poll path is not yet connected to customer traffic. The worker is ready to process validated `ai_completion` queue messages, but that does not mean all customer requests currently use the queue.
- GitHub Pages deployment run 684 for commit `78e6aa2e69b8d97a67408a2aaa841b97e74381d2` succeeded; frontend validation run 71 succeeded. The owner panel is deployed, but positive testing from the real authenticated owner browser session remains outstanding.
- No high-concurrency/load/chaos/10x test, multi-region redundancy, or production-scale certification exists. No Railway worker fleet or paid infrastructure was provisioned.

## 7. Acceptance gates before calling it production-ready

1. Verify provider secrets by safe presence/validity checks and run live owner-approved provider tests without exposing values.
2. Integrate asynchronous enqueue-and-poll into suitable customer/background workflows while preserving the synchronous fast path for interactive conversations.
3. Prove idempotency, retries, dead-letter handling and tenant isolation with real queued business jobs and controlled failure injection.
4. Measure concurrent requests, first-token latency, p50/p95/p99, errors, queue age, throughput and cost under representative 1x/2x/10x workloads.
5. Test provider outage, worker termination, queue interruption, database connection pressure and recovery.
6. Complete positive owner-session tests for the dashboard, audit trail, rollback and truthful live telemetry.
7. Only publish availability or capacity claims after an adequately long measurement window and repeatable test reports.

## 8. Cost and deployment policy

Prefer free tiers and low-cost resources where viable, but do not misrepresent free-tier quotas as unlimited or production-grade high availability. Do not provision paid Railway, Redis, worker, database or model resources without explicit spending authorization. Estimate total cost from measured tokens, requests, voice minutes, compute, queue/cache, storage, egress and redundancy.


## 9. Engine registry implementation update (2026-12-20)

A protected `public.engine_fleet_components` registry now records the 14 requested engine domains, responsibility, queue class, desired replica bounds, measured/deployed replica count, implementation state, health state and external-account dependency. RLS is enabled; direct access is revoked from anon/authenticated and service_role is granted access. The owner-only `engine-fleet-control` API is now v3 and its GET response includes this registry. Desired replica counts are explicitly labeled as targets, not deployed capacity.

Verified database snapshot after deployment: 14 components; 7 foundation, 6 planned, 1 externally blocked; one actual scheduled worker replica recorded. This is a control-plane inventory improvement, not completion of the 14 engines or horizontal scaling. Existing limits remain: one scheduled worker every 15 seconds, three queue reads maximum per invocation, no autoscaling, no live customer enqueue/poll path, and no production load test.
