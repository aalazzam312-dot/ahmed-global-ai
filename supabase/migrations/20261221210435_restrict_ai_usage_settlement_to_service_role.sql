create or replace function public.finish_ai_request_secure(
  p_usage_id uuid,
  p_status text,
  p_prompt_tokens integer default 0,
  p_completion_tokens integer default 0,
  p_error_code text default null,
  p_cost numeric default 0,
  p_cost_known boolean default false
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if (auth.jwt()->>'role') is distinct from 'service_role' then
    raise exception 'service_role_required';
  end if;
  if p_usage_id is null then raise exception 'usage_id_required'; end if;
  if p_status not in ('completed','failed') then raise exception 'invalid_status'; end if;
  if p_prompt_tokens is null or p_completion_tokens is null
     or p_prompt_tokens < 0 or p_completion_tokens < 0
     or p_prompt_tokens + p_completion_tokens > 100000 then
    raise exception 'invalid_token_usage';
  end if;
  if p_cost is null or p_cost < 0 or p_cost > 1000000 then
    raise exception 'invalid_cost';
  end if;
  update public.ai_usage
  set status=p_status,
      reserved_tokens=0,
      prompt_tokens=case when p_status='completed' then p_prompt_tokens else 0 end,
      completion_tokens=case when p_status='completed' then p_completion_tokens else 0 end,
      total_tokens=case when p_status='completed' then p_prompt_tokens+p_completion_tokens else 0 end,
      tokens_in=case when p_status='completed' then p_prompt_tokens else 0 end,
      tokens_out=case when p_status='completed' then p_completion_tokens else 0 end,
      cost=case when p_status='completed' and p_cost_known then p_cost else 0 end,
      cost_known=case when p_status='completed' then coalesce(p_cost_known,false) else false end,
      error_code=left(coalesce(p_error_code,''),80),
      completed_at=now()
  where id=p_usage_id and status='reserved';
  return found;
end;
$function$;
revoke all on function public.finish_ai_request_secure(uuid,text,integer,integer,text,numeric,boolean) from public, anon, authenticated;
grant execute on function public.finish_ai_request_secure(uuid,text,integer,integer,text,numeric,boolean) to service_role;