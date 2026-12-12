create or replace function private.expire_due_subscriptions()
returns integer language plpgsql security definer set search_path = '' as $function$
declare v_count integer;
begin
 update public.subscriptions set status='expired',updated_at=now()
 where status='active' and (
  (current_period_end is not null and current_period_end<=now())
  or (current_period_end is null and end_date<(now() at time zone 'Asia/Amman')::date)
 );
 get diagnostics v_count=row_count;
 return v_count;
end;
$function$;
revoke all on function private.expire_due_subscriptions() from public,anon,authenticated;
do $$
declare v_job record;
begin
 for v_job in select jobid from cron.job where jobname='ahmed-global-ai-expiry-reminders' loop
  perform cron.unschedule(v_job.jobid);
 end loop;
 perform cron.schedule('ahmed-global-ai-expiry-reminders','0 6 * * *','select public.enqueue_subscription_expiry_reminders();');
 perform cron.schedule('ahmed-global-ai-expire-subscriptions','10 6 * * *','select private.expire_due_subscriptions();');
end $$;
