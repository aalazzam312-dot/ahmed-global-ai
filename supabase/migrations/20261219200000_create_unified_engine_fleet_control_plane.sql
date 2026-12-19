-- Unified cooperative AI fleet control-plane foundation.
-- This records desired configuration and measured telemetry; it does not create workers.
create table if not exists public.engine_fleet_config (
  id uuid primary key default gen_random_uuid(),
  fleet_key text not null unique check (fleet_key = 'unified_core'),
  display_name text not null default 'AHMAD GLOBAL AI Unified Engine Fleet',
  enabled boolean not null default true,
  min_workers integer not null default 1 check (min_workers >= 1),
  max_workers integer not null default 2 check (max_workers >= min_workers and max_workers <= 100),
  priority_policy jsonb not null default '{"interactive":"highest","operational":"high","background":"low"}'::jsonb,
  provider_policy jsonb not null default '{"strategy":"health_cost_quality_weighted","failover":true}'::jsonb,
  resource_limits jsonb not null default '{"max_concurrency":20,"request_timeout_ms":45000,"max_retries":2}'::jsonb,
  component_manifest jsonb not null default '[]'::jsonb,
  config_version bigint not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
create table if not exists public.engine_fleet_health (
  id bigint generated always as identity primary key,
  fleet_key text not null default 'unified_core' check (fleet_key = 'unified_core'),
  observed_at timestamptz not null default now(),
  status text not null check (status in ('unknown','healthy','degraded','unavailable')),
  active_workers integer,
  queue_depth bigint,
  requests_per_minute numeric,
  latency_p50_ms numeric,
  latency_p95_ms numeric,
  error_rate numeric,
  provider_count_healthy integer,
  details jsonb not null default '{}'::jsonb
);
create index if not exists engine_fleet_health_observed_idx on public.engine_fleet_health (fleet_key, observed_at desc);
create table if not exists public.engine_fleet_audit (
  id bigint generated always as identity primary key,
  fleet_key text not null default 'unified_core' check (fleet_key = 'unified_core'),
  config_version bigint not null,
  action text not null,
  actor_id uuid references auth.users(id),
  before_state jsonb not null default '{}'::jsonb,
  after_state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists engine_fleet_audit_created_idx on public.engine_fleet_audit (created_at desc);
create table if not exists public.engine_fleet_jobs (
  id uuid primary key default gen_random_uuid(),
  fleet_key text not null default 'unified_core' check (fleet_key = 'unified_core'),
  tenant_id uuid references public.organizations(id) on delete cascade,
  job_type text not null check (length(job_type) between 2 and 100),
  priority smallint not null default 50 check (priority between 0 and 100),
  status text not null default 'queued' check (status in ('queued','running','succeeded','failed','dead_letter','cancelled')),
  idempotency_key text not null unique,
  payload jsonb not null default '{}'::jsonb,
  result jsonb,
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 3 check (max_attempts between 1 and 10),
  available_at timestamptz not null default now(),
  locked_at timestamptz,
  completed_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists engine_fleet_jobs_claim_idx on public.engine_fleet_jobs (status, priority desc, available_at, created_at) where status in ('queued','failed');
create index if not exists engine_fleet_jobs_tenant_idx on public.engine_fleet_jobs (tenant_id, created_at desc);
alter table public.engine_fleet_config enable row level security;
alter table public.engine_fleet_health enable row level security;
alter table public.engine_fleet_audit enable row level security;
alter table public.engine_fleet_jobs enable row level security;
insert into public.engine_fleet_config (fleet_key, display_name, component_manifest)
values ('unified_core', 'AHMAD GLOBAL AI Unified Engine Fleet',
'[
 {"name":"reasoning_and_planning","role":"multi-model reasoning, planning and synthesis"},
 {"name":"language_and_conversation","role":"multilingual understanding and response generation"},
 {"name":"memory_and_knowledge","role":"tenant-isolated context, retrieval and knowledge"},
 {"name":"tool_execution","role":"authorized tools, workflows and task execution"},
 {"name":"research_and_search","role":"web and connected-data research"},
 {"name":"model_provider_fabric","role":"model selection, routing, health checks and failover"},
 {"name":"quality_and_verification","role":"answer validation, policy and output checks"},
 {"name":"performance_and_scheduling","role":"parallelism, prioritization, backpressure and workload scheduling"},
 {"name":"security_and_tenant_isolation","role":"authorization, data boundaries and abuse controls"},
 {"name":"observability_and_recovery","role":"metrics, alerts, circuit breakers and recovery"},
 {"name":"usage_and_cost_governance","role":"usage metering, quotas and cost ceilings"},
 {"name":"multimodal_capabilities","role":"voice, files, images and structured content"}
]'::jsonb) on conflict (fleet_key) do nothing;
comment on table public.engine_fleet_config is 'Owner-controlled desired configuration for the unified, cooperating AI engine fleet. Not proof of deployed worker capacity.';
comment on table public.engine_fleet_health is 'Measured health snapshots only; never populate with simulated metrics.';
comment on table public.engine_fleet_audit is 'Audit trail for owner-authorized fleet configuration changes.';
comment on table public.engine_fleet_jobs is 'Durable job ledger/queue foundation; jobs remain queued until a real worker claims them.';
