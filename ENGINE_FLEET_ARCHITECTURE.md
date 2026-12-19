# AHMAD GLOBAL AI — Engine Fleet Architecture

**Status:** Approved target architecture; phased implementation. This document distinguishes deployed components from planned engines. A listed target is not considered operational until its service is deployed and its acceptance tests pass.

## 1. Architecture principles

- One product and one monorepo, with shared Supabase identity, tenant model, database, secrets policy, and owner control plane.
- Independently deployable and scalable worker services. A coordinated release may be triggered from the same repository, but each engine must have its own deployment, health check, queue, resource limits, and rollback.
- Stateless workers wherever practical. Durable state lives in PostgreSQL/object storage; ephemeral cache and queue state live in a dedicated highly available cache/queue tier.
- No engine may access another tenant's data. Tenant identity and authorization are validated at the trusted gateway and again at data-access boundaries.
- Provider keys are server-side only. No provider secret is sent to browsers or logged.
- At-least-once job delivery with idempotency keys, bounded retries, dead-letter queues, and explicit job states. Do not promise exactly-once execution across external systems.
- Priority classes: interactive conversations and booking/voice events first; customer-facing operational tasks next; analytics, ingestion, and bulk content jobs lower.
- A provider failure must not take down unrelated engines. Each engine has its own concurrency, queue, timeout, circuit breaker, and retry budget.
- External actions (booking, sending messages, charging payments, placing calls) require a real integration, authorization, idempotency, and confirmation from the external system.

## 2. Engine catalogue and acceptance criteria

| Engine | Responsibility | Minimum acceptance evidence |
|---|---|---|
| Orchestrator / Distribution | Authenticate, authorize tenant/plan, route by task, priority, budget, and engine health | Routing tests, tenant-isolation tests, priority/fairness tests |
| Conversation | Web and messaging conversations, context, knowledge retrieval, streaming | True streaming test, first-token p50/p95, concurrent session test |
| Voice | Telephony, speech-to-text, text-to-speech, meeting summaries | Real inbound/outbound call test, transcription quality and latency |
| Booking / Scheduling | Availability, conflict-safe reservation locks, reminders, calendar sync | Concurrent booking race test proving no double-booking |
| Analytics / Reporting | Heavy queries, dashboards, recommendations, scheduled reports | Load isolation test; reporting must not degrade interactive traffic |
| Content / Design | Copy, campaigns, image/design briefs and generation integrations | Output tests, moderation, asset persistence and rights checks |
| Agents / Automation | Tool-using workflows, schedules, retries, approvals | Idempotency, permission, retry and human-approval tests |
| Knowledge / RAG | Tenant-scoped file ingestion, embeddings, vector retrieval | Cross-tenant leakage tests, retrieval precision/recall evaluation |
| Ingestion | Parse messages, calls, files, and structured imports | Replay, deduplication, schema validation, quarantine tests |
| Provider Router | Model/provider selection, weighted routing, circuit breakers, failover | Live test for each configured provider and forced-failure failover test |
| Usage / Billing | Meter requests/tokens/minutes, plan entitlements, cost ceilings | Reconciliation against provider usage and plan-limit tests |
| Observability / Self-Healing | Health, logs, traces, alerts, safe restarts and rollback | Fault injection, alert delivery, recovery-time measurements |

## 3. Target topology

1. Public/customer API gateway authenticates the user and resolves tenant, subscription, entitlements, and request idempotency.
2. Orchestrator classifies work and submits a durable job to the appropriate priority queue.
3. Each engine consumes only its own queue and scales independently within owner-defined min/max replicas.
4. Engines request model inference through Provider Router. The router selects a model based on task quality, latency, health, and cost policy.
5. Usage/Billing records reserved and actual usage; hard cost ceilings and plan entitlements are enforced before expensive work.
6. Knowledge/RAG provides tenant-scoped context; ingestion updates indexes asynchronously.
7. Observability records per-engine throughput, queue depth, latency, error rate, provider health, and cost, and triggers alerts/recovery workflows.

## 4. Resilience and scaling

- Two replicas minimum is a production target, not currently deployed. Use multiple failure domains/regions where the platform and budget support it.
- Autoscaling should use queue depth, oldest-job age, CPU/memory, and request concurrency, with min/max limits and cooldowns.
- Apply circuit breakers, bounded retries with jitter, deadlines, bulkheads, backpressure, and dead-letter queues.
- Use PostgreSQL connection pooling. Add read replicas only when measured read load justifies their cost and the chosen hosting tier supports them.
- Use Redis-compatible cache/queues only with persistence/HA configuration appropriate to the job's durability needs. Do not make an ephemeral cache the sole source of truth.
- Tenant sharding is a future migration path; introduce stable tenant routing keys and avoid embedding a single shard assumption in application code.
- A single cloud provider, identity/database project, DNS zone, or region can still be a shared failure domain. Multi-region and cross-provider disaster recovery are separate, costed phases.

## 5. Owner control plane

The owner dashboard should manage engine desired state, min/max replicas, priority, concurrency, timeout, model/provider policy, budget ceiling, and feature flags. Changes must be validated, audited, versioned, and reversible. Dangerous changes require a confirmation/rollback window. The dashboard must show measured values, not simulated values.

## 6. Rollout sequence

1. Foundation: Orchestrator, Provider Router, Conversation, Usage/Billing hooks, Observability.
2. Queue and worker runtime: durable queues, independent deployments, health checks, autoscaling and dead-letter handling.
3. Booking and Voice.
4. Knowledge/RAG and Ingestion.
5. Agents/Automation and Content.
6. Analytics/Reporting.
7. Full-system load tests, chaos tests, recovery drills, cost calibration, and SLA review.

Each phase requires engine-level unit/integration tests, tenant-isolation checks, provider-failure tests, load tests, and a runbook before moving on.

## 7. Current deployed state (2026-12-19)

- Provider Router: Supabase Edge Function v2 ACTIVE. It supports the primary slot, two fallback slots, and numbered slots 4–20 (20 provider slots total), weighted initial selection and sequential failover across up to five configured providers. Credentials/capacity and healthy provider count remain unverified until owner live tests pass.
- Customer Conversation entry: `ai-gateway` v40 ACTIVE; it routes model calls through Provider Router and retains its existing auth, subscription, tenant and usage checks. Current adapter buffers the model response before emitting an SSE-compatible payload; true token-by-token streaming is not yet established.
- Public assistant: `public-ai-assistant` v5 ACTIVE and routed through Provider Router.
- Admin provider diagnostics: `test-ai-providers` v12 ACTIVE.
- Owner prospect research and search analysis also use Provider Router.
- GitHub Pages workflow for commit `0d01c709ca3539a11cfe49d6ee38ccc670e76f65` completed successfully (run 666).
- No durable inter-engine queues, separate worker fleet, Redis/NATS deployment, independent autoscaling, per-engine dashboard, or chaos/load-test evidence is currently deployed.
- The requested twelve engines are not all operational yet.

## 8. Metrics and cost reporting

Target SLOs (not yet achieved or measured):
- Availability: 99.95% per engine.
- Conversation first token: <2 seconds.
- Visible errors: <0.1%.
- Automated recovery: <2 minutes.
- Capacity test: 10x forecast peak load.

Do not publish an SLO as achieved until a measurement window and test report support it. Monthly cost must be calculated from measured request volume, input/output tokens by model, voice minutes, queue/worker compute, database/cache/storage, network egress, observability, and redundancy. A 2x load estimate should be calculated from those measurements, not guessed.

## 9. Known infrastructure constraint

Railway account inspection found two pre-existing projects whose services point to a different repository, `Providing-services-to-the-entire-world`. Their latest deployments are failed during image build and neither is a successful production worker fleet. They were not changed. A real Engine Fleet needs a deployable worker runtime and queue/cache services. Provisioning these may incur charges and was not done without explicit cost approval.
