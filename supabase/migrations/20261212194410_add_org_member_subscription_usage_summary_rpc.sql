create or replace function public.get_my_org_ai_usage(p_org_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare v_subscription record; v_requests bigint:=0; v_tokens bigint:=0;
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 if not private.has_verified_auth_session() then raise exception 'two_step_verification_required'; end if;
 if not private.is_org_member(p_org_id,null::text) then raise exception 'organization_access_denied'; end if;
 select s.id,s.status,s.start_date,s.end_date,s.current_period_end,s.trial_expires_at,
  p.name as plan_name,p.ai_monthly_request_limit,p.ai_monthly_token_limit
 into v_subscription from public.subscriptions s join public.plans p on p.id=s.plan_id
 where s.org_id=p_org_id order by s.created_at desc limit 1;
 if v_subscription.id is null then return jsonb_build_object('has_subscription',false); end if;
 select count(*),coalesce(sum(u.tokens_in+u.tokens_out+case when u.status='reserved' then u.reserved_tokens else 0 end),0)
 into v_requests,v_tokens from public.ai_usage u
 where u.org_id=p_org_id and u.created_at>=date_trunc('month',now()) and u.status in ('reserved','completed');
 return jsonb_build_object('has_subscription',true,'plan_name',v_subscription.plan_name,'status',v_subscription.status,
  'is_trial',v_subscription.trial_expires_at is not null and v_subscription.trial_expires_at>now(),
  'expires_at',coalesce(v_subscription.current_period_end,v_subscription.trial_expires_at,v_subscription.end_date::timestamptz),
  'request_used',v_requests,'request_limit',v_subscription.ai_monthly_request_limit,
  'token_used',v_tokens,'token_limit',v_subscription.ai_monthly_token_limit);
end;
$function$;
revoke all on function public.get_my_org_ai_usage(uuid) from public,anon;
grant execute on function public.get_my_org_ai_usage(uuid) to authenticated;
