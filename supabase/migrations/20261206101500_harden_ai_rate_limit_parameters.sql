create or replace function public.check_ai_rate_limit(p_max_requests integer default 12, p_window_seconds integer default 60)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_count integer;
  v_max_requests integer := least(greatest(coalesce(p_max_requests, 12), 1), 12);
  v_window_seconds integer := greatest(coalesce(p_window_seconds, 60), 60);
begin
  if v_uid is null then raise exception 'authentication_required'; end if;
  delete from public.ai_rate_limit_events
   where created_at < now() - make_interval(secs => v_window_seconds);
  select count(*) into v_count
    from public.ai_rate_limit_events
   where user_id = v_uid
     and created_at >= now() - make_interval(secs => v_window_seconds);
  if v_count >= v_max_requests then return false; end if;
  insert into public.ai_rate_limit_events(user_id) values(v_uid);
  return true;
end
$function$;