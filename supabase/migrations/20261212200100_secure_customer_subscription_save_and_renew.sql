create or replace function public.save_customer_subscription(p_customer_id uuid,p_full_name text,p_email text,p_phone text,p_country text,p_plan_id uuid,p_start_date date,p_end_date date)
returns uuid language plpgsql security definer set search_path = '' as $function$
declare v_customer_id uuid;v_subscription_id uuid;v_plan public.plans%rowtype;
begin
 if not public.is_admin() or not private.has_verified_auth_session() then raise exception 'admin_required_two_step_verification'; end if;
 if nullif(trim(p_full_name),'') is null or length(p_full_name)>160 then raise exception 'invalid_customer_name'; end if;
 if p_start_date is null or p_end_date is null or p_end_date<p_start_date then raise exception 'invalid_subscription_dates'; end if;
 select * into v_plan from public.plans where id=p_plan_id and is_active=true;
 if not found then raise exception 'plan_not_active'; end if;
 if p_customer_id is null then
  insert into public.customers(full_name,email,phone,country) values(trim(p_full_name),nullif(trim(p_email),''),nullif(trim(p_phone),''),nullif(trim(p_country),'')) returning id into v_customer_id;
 else
  update public.customers set full_name=trim(p_full_name),email=nullif(trim(p_email),''),phone=nullif(trim(p_phone),''),country=nullif(trim(p_country),''),updated_at=now()
  where id=p_customer_id returning id into v_customer_id;
  if v_customer_id is null then raise exception 'customer_not_found'; end if;
 end if;
 select id into v_subscription_id from public.subscriptions where customer_id=v_customer_id order by created_at desc limit 1;
 if v_subscription_id is null then
  insert into public.subscriptions(customer_id,plan_id,status,start_date,end_date,price,currency,current_period_end)
  values(v_customer_id,v_plan.id,'active',p_start_date,p_end_date,v_plan.price,v_plan.currency,((p_end_date+1)::timestamp at time zone 'Asia/Amman'));
 else
  update public.subscriptions set plan_id=v_plan.id,status='active',start_date=p_start_date,end_date=p_end_date,price=v_plan.price,currency=v_plan.currency,
   current_period_end=((p_end_date+1)::timestamp at time zone 'Asia/Amman'),trial_started_at=null,trial_expires_at=null,updated_at=now()
  where id=v_subscription_id;
 end if;
 return v_customer_id;
end;
$function$;
create or replace function public.renew_subscription_secure(p_subscription_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare v_sub public.subscriptions%rowtype;v_plan public.plans%rowtype;v_start date;v_end date;
begin
 if not public.is_admin() or not private.has_verified_auth_session() then raise exception 'admin_required_two_step_verification'; end if;
 select * into v_sub from public.subscriptions where id=p_subscription_id for update;
 if not found then raise exception 'subscription_not_found'; end if;
 select * into v_plan from public.plans where id=v_sub.plan_id and is_active=true;
 if not found then raise exception 'plan_not_active'; end if;
 v_start:=(now() at time zone 'Asia/Amman')::date;v_end:=v_start+coalesce(v_plan.duration_days,30);
 update public.subscriptions set status='active',start_date=v_start,end_date=v_end,price=v_plan.price,currency=v_plan.currency,
  current_period_end=((v_end+1)::timestamp at time zone 'Asia/Amman'),trial_started_at=null,trial_expires_at=null,updated_at=now()
 where id=p_subscription_id;
 return jsonb_build_object('subscription_id',p_subscription_id,'start_date',v_start,'end_date',v_end,'current_period_end',((v_end+1)::timestamp at time zone 'Asia/Amman'));
end;
$function$;
revoke all on function public.save_customer_subscription(uuid,text,text,text,text,uuid,date,date) from public,anon;
grant execute on function public.save_customer_subscription(uuid,text,text,text,text,uuid,date,date) to authenticated;
revoke all on function public.renew_subscription_secure(uuid) from public,anon;
grant execute on function public.renew_subscription_secure(uuid) to authenticated;
