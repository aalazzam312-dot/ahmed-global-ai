alter table public.plans drop constraint if exists plans_price_usd_range_check;

update public.plans
set name='Free Trial 24h',
    duration_days=1,
    description='تجربة مجانية لمدة 24 ساعة تشمل 3 أنظمة أساسية، 40 طلباً و40,000 رمز.',
    updated_at=now()
where name in ('Free Trial 48h','Free Trial 24h') and is_active=true;

alter table public.plans add constraint plans_price_usd_range_check
check (currency='USD' and ((price between 400 and 1300) or (name='Free Trial 24h' and price=0)));

create or replace function public.create_customer_workspace_with_trial(
 p_name text,p_country text,p_industry text,p_language text default 'ar'
)
returns public.organizations language plpgsql security definer set search_path = '' as $function$
declare
 v_uid uuid:=auth.uid(); v_org public.organizations; v_trial_plan uuid;
 v_customer_id uuid; v_full_name text; v_email text; v_phone text; v_now timestamptz:=now();
begin
 if v_uid is null then raise exception 'authentication_required'; end if;
 if not private.has_verified_auth_session() then raise exception 'two_step_verification_required'; end if;
 if exists(select 1 from public.profiles p where p.id=v_uid and p.role='admin') then raise exception 'owner_account_cannot_create_customer_workspace'; end if;
 if length(btrim(coalesce(p_name,'')))<2 or length(p_name)>160 then raise exception 'invalid_organization_name'; end if;
 if length(btrim(coalesce(p_country,'')))<2 or length(p_country)>80 then raise exception 'invalid_country'; end if;
 if length(btrim(coalesce(p_industry,'')))<2 or length(p_industry)>80 then raise exception 'invalid_industry'; end if;
 if coalesce(p_language,'ar') not in ('ar','en') then raise exception 'invalid_language'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text,0));
 select id into v_trial_plan from public.plans where name='Free Trial 24h' and is_active=true limit 1;
 if v_trial_plan is null then raise exception 'trial_plan_unavailable'; end if;
 select coalesce(nullif(p.full_name,''),nullif(u.email,''),p_name),u.email,nullif(u.phone,'')
 into v_full_name,v_email,v_phone from public.profiles p join auth.users u on u.id=p.id where p.id=v_uid;
 insert into public.customers(auth_user_id,full_name,email,phone,country)
 values(v_uid,coalesce(v_full_name,p_name),v_email,v_phone,btrim(p_country))
 on conflict(auth_user_id) do update set email=coalesce(public.customers.email,excluded.email),
 phone=coalesce(public.customers.phone,excluded.phone),country=coalesce(public.customers.country,excluded.country),updated_at=now()
 returning id into v_customer_id;
 insert into public.organizations(name,country,industry,language,owner_user_id,status)
 values(btrim(p_name),btrim(p_country),btrim(p_industry),coalesce(p_language,'ar'),v_uid,'active') returning * into v_org;
 insert into public.members(org_id,user_id,role) values(v_org.id,v_uid,'customer_admin');
 insert into public.subscriptions(customer_id,org_id,plan_id,status,start_date,end_date,price,currency,current_period_end,trial_started_at,trial_expires_at)
 values(v_customer_id,v_org.id,v_trial_plan,'active',current_date,(v_now+interval '24 hours')::date,0,'USD',
 v_now+interval '24 hours',v_now,v_now+interval '24 hours');
 return v_org;
end;
$function$;
revoke all on function public.create_customer_workspace_with_trial(text,text,text,text) from public,anon;
grant execute on function public.create_customer_workspace_with_trial(text,text,text,text) to authenticated;
