-- Unified central engine fleet queue and scheduled worker runtime.
-- The worker token is generated inside Postgres and stored only in Vault + a SHA-256 verifier table.
create schema if not exists pgmq;
create schema if not exists private;
create schema if not exists extensions;
create extension if not exists pgmq with schema pgmq;
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

do $queues$
begin
 if not exists(select 1 from pgmq.list_queues() where queue_name='fleet_interactive') then perform pgmq.create('fleet_interactive'); end if;
 if not exists(select 1 from pgmq.list_queues() where queue_name='fleet_operations') then perform pgmq.create('fleet_operations'); end if;
 if not exists(select 1 from pgmq.list_queues() where queue_name='fleet_background') then perform pgmq.create('fleet_background'); end if;
 if not exists(select 1 from pgmq.list_queues() where queue_name='fleet_dead_letter') then perform pgmq.create('fleet_dead_letter'); end if;
end
$queues$;

create table if not exists private.engine_worker_auth (
 singleton boolean primary key default true check (singleton),
 token_hash bytea not null,
 updated_at timestamptz not null default now()
);

do $secrets$
declare v_token text;
begin
 if not exists(select 1 from vault.decrypted_secrets where name='engine_worker_token') then
  v_token := encode(gen_random_bytes(32),'hex');
  insert into private.engine_worker_auth(singleton,token_hash)
  values(true,digest(v_token,'sha256'))
  on conflict(singleton) do update set token_hash=excluded.token_hash,updated_at=now();
  perform vault.create_secret(v_token,'engine_worker_token','Internal authentication token for scheduled unified engine worker');
 end if;
 if not exists(select 1 from vault.decrypted_secrets where name='engine_fleet_project_url') then
  perform vault.create_secret('https://ldqyfoydrlktvzgcxiqn.supabase.co','engine_fleet_project_url','Supabase project URL for scheduled engine worker');
 end if;
 if not exists(select 1 from vault.decrypted_secrets where name='engine_fleet_publishable_key') then
  perform vault.create_secret('sb_publishable_hiHjChyOou8HGC8-IdDsgg_YrAfyiG-','engine_fleet_publishable_key','Public publishable key used for Supabase Edge Function gateway');
 end if;
end
$secrets$;

create or replace function public.verify_engine_worker_token(p_token text)
returns boolean language sql security definer
set search_path = private, extensions, pg_temp
as $$
 select exists(select 1 from private.engine_worker_auth where singleton=true and token_hash=digest(coalesce(p_token,''),'sha256'))
$$;
revoke all on function public.verify_engine_worker_token(text) from public,anon,authenticated;
grant execute on function public.verify_engine_worker_token(text) to service_role;

create or replace function public.engine_fleet_enqueue(p_queue text,p_message jsonb)
returns bigint language plpgsql security definer
set search_path = pgmq,public,pg_temp
as $$
declare v_id bigint;
begin
 if p_queue not in ('fleet_interactive','fleet_operations','fleet_background','fleet_dead_letter') then raise exception 'invalid_queue'; end if;
 if p_message is null or pg_column_size(p_message)>131072 then raise exception 'invalid_or_oversized_message'; end if;
 select pgmq.send(p_queue,p_message) into v_id;
 return v_id;
end
$$;
revoke all on function public.engine_fleet_enqueue(text,jsonb) from public,anon,authenticated;
grant execute on function public.engine_fleet_enqueue(text,jsonb) to service_role;

drop function if exists public.engine_fleet_read(text,integer,integer);
create function public.engine_fleet_read(p_queue text,p_visibility_seconds integer default 60,p_batch_size integer default 5)
returns setof pgmq.message_record language plpgsql security definer
set search_path = pgmq,public,pg_temp
as $$
begin
 if p_queue not in ('fleet_interactive','fleet_operations','fleet_background') then raise exception 'invalid_queue'; end if;
 if p_visibility_seconds<5 or p_visibility_seconds>3600 or p_batch_size<1 or p_batch_size>20 then raise exception 'invalid_read_limits'; end if;
 return query select * from pgmq.read(p_queue,p_visibility_seconds,p_batch_size,'{}'::jsonb);
end
$$;
revoke all on function public.engine_fleet_read(text,integer,integer) from public,anon,authenticated;
grant execute on function public.engine_fleet_read(text,integer,integer) to service_role;

create or replace function public.engine_fleet_archive(p_queue text,p_message_id bigint)
returns boolean language plpgsql security definer
set search_path = pgmq,public,pg_temp
as $$
begin
 if p_queue not in ('fleet_interactive','fleet_operations','fleet_background') then raise exception 'invalid_queue'; end if;
 return pgmq.archive(p_queue,p_message_id);
end
$$;
revoke all on function public.engine_fleet_archive(text,bigint) from public,anon,authenticated;
grant execute on function public.engine_fleet_archive(text,bigint) to service_role;

create or replace function public.engine_fleet_queue_metrics()
returns jsonb language sql security definer
set search_path = pgmq,public,pg_temp
as $$
 select coalesce(jsonb_agg(jsonb_build_object('queue_name',m.queue_name,'queue_length',m.queue_length,'oldest_msg_age_sec',m.oldest_msg_age_sec,'total_messages',m.total_messages) order by m.queue_name),'[]'::jsonb)
 from (
  select (pgmq.metrics('fleet_interactive')).*
  union all select (pgmq.metrics('fleet_operations')).*
  union all select (pgmq.metrics('fleet_background')).*
  union all select (pgmq.metrics('fleet_dead_letter')).*
 ) m
$$;
revoke all on function public.engine_fleet_queue_metrics() from public,anon,authenticated;
grant execute on function public.engine_fleet_queue_metrics() to service_role;

create or replace function public.engine_fleet_self_test()
returns jsonb language plpgsql security definer
set search_path = pgmq,public,pg_temp
as $$
declare v_id bigint; v_message pgmq.message_record; v_archived boolean;
begin
 select pgmq.send('fleet_interactive',jsonb_build_object('kind','health_probe','probe_id',gen_random_uuid()::text,'created_at',now())) into v_id;
 select * into v_message from pgmq.read('fleet_interactive',30,1,'{}'::jsonb);
 if v_message.msg_id is null or v_message.msg_id<>v_id then raise exception 'queue_readback_failed'; end if;
 select pgmq.archive('fleet_interactive',v_id) into v_archived;
 if not coalesce(v_archived,false) then raise exception 'queue_archive_failed'; end if;
 return jsonb_build_object('ok',true,'queue','fleet_interactive','message_sent',true,'message_read',true,'message_archived',true,'tested_at',now());
end
$$;
revoke all on function public.engine_fleet_self_test() from public,anon,authenticated;
grant execute on function public.engine_fleet_self_test() to service_role;

select cron.schedule(
 'engine-fleet-worker-15s',
 '15 seconds',
 $job$
 select net.http_post(
  url := (select decrypted_secret from vault.decrypted_secrets where name='engine_fleet_project_url') || '/functions/v1/engine-fleet-worker',
  headers := jsonb_build_object(
   'Content-Type','application/json',
   'apikey',(select decrypted_secret from vault.decrypted_secrets where name='engine_fleet_publishable_key'),
   'Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='engine_worker_token')
  ),
  body := jsonb_build_object('trigger','cron','scheduled_at',now()),
  timeout_milliseconds := 60000
 ) as request_id;
 $job$
);

-- Cover fleet control/audit foreign keys for owner dashboard lookups.
create index if not exists engine_fleet_audit_actor_idx on public.engine_fleet_audit(actor_id) where actor_id is not null;
create index if not exists engine_fleet_config_updated_by_idx on public.engine_fleet_config(updated_by) where updated_by is not null;
