create or replace function public.reserve_org_ai_request(p_org_id uuid,p_model text,p_feature text,p_reserved_tokens integer,p_system_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare v_uid uuid:=auth.uid(); v_subscription_id uuid; v_plan_id uuid; v_request_limit integer; v_token_limit integer; v_allowed uuid[]; v_requests bigint; v_tokens bigint; v_usage_id uuid;
begin
 if auth.uid() is not null and not private.has_verified_auth_session() then raise exception 'two_step_verification_required'; end if;
 if v_uid is null then raise exception 'authentication_required'; end if;
 if p_org_id is null or p_system_id is null then raise exception 'invalid_request'; end if;
 if p_reserved_tokens is null or p_reserved_tokens<1 or p_reserved_tokens>10000 then raise exception 'invalid_reserved_tokens'; end if;
 if not exists(select 1 from public.members m where m.org_id=p_org_id and m.user_id=v_uid) then raise exception 'organization_access_denied'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_org_id::text,0));
 select s.id,p.id,p.ai_monthly_request_limit,p.ai_monthly_token_limit,p.included_system_ids
 into v_subscription_id,v_plan_id,v_request_limit,v_token_limit,v_allowed
 from public.subscriptions s join public.plans p on p.id=s.plan_id
 where s.org_id=p_org_id and s.status='active' and p.is_active=true
 and (s.current_period_end>now() or (s.current_period_end is null and s.end_date>=current_date))
 order by coalesce(s.current_period_end,s.end_date::timestamptz) desc limit 1;
 if v_subscription_id is null then raise exception 'active_subscription_required'; end if;
 if v_allowed is null or not(p_system_id=any(v_allowed)) then raise exception 'ai_system_not_in_plan'; end if;
 select count(*),coalesce(sum(u.tokens_in+u.tokens_out+u.reserved_tokens),0) into v_requests,v_tokens
 from public.ai_usage u where u.org_id=p_org_id and u.created_at>=date_trunc('month',now()) and u.status in ('reserved','completed');
 if v_request_limit is not null and v_requests>=v_request_limit then raise exception 'monthly_request_limit_reached'; end if;
 if v_token_limit is not null and v_tokens+p_reserved_tokens>v_token_limit then raise exception 'monthly_token_limit_reached'; end if;
 insert into public.ai_usage(user_id,customer_id,subscription_id,model,status,reserved_tokens,feature,system_id,org_id)
 values(v_uid,null,v_subscription_id,left(coalesce(p_model,'unknown'),120),'reserved',p_reserved_tokens,left(coalesce(p_feature,'assistant'),80),p_system_id,p_org_id)
 returning id into v_usage_id;
 return jsonb_build_object('usage_id',v_usage_id,'subscription_id',v_subscription_id,'request_limit',v_request_limit,'token_limit',v_token_limit,'requests_used',v_requests+1,'tokens_reserved',v_tokens+p_reserved_tokens);
end
$function$;
