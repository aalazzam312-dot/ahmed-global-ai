create or replace function public.approve_payment_request(p_request_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
 r public.payment_requests%rowtype; p public.plans%rowtype; c_id uuid; sub_id uuid;
 v_customer_count integer; v_org_count integer:=0; v_org_id uuid;
 today date := (now() at time zone 'Asia/Amman')::date;
begin
 if not public.is_admin() then raise exception 'admin_required'; end if;
 if not private.has_verified_auth_session() then raise exception 'two_step_verification_required'; end if;
 select * into r from public.payment_requests where id=p_request_id for update;
 if not found then raise exception 'request_not_found'; end if;
 if r.status<>'pending' then raise exception 'request_already_reviewed'; end if;
 select * into p from public.plans where id=r.plan_id and is_active=true;
 if not found then raise exception 'plan_not_active'; end if;
 select count(*) into v_customer_count from public.customers where lower(email)=lower(r.email);
 if v_customer_count>1 then raise exception 'duplicate_customer_email_requires_review';
 elsif v_customer_count=1 then
  select id into c_id from public.customers where lower(email)=lower(r.email) limit 1 for update;
  update public.customers set phone=coalesce(nullif(phone,''),r.phone),country=coalesce(nullif(country,''),r.country),updated_at=now() where id=c_id;
 else
  insert into public.customers(full_name,email,phone,country) values(r.full_name,lower(r.email),r.phone,r.country) returning id into c_id;
 end if;
 select count(*),min(o.id) into v_org_count,v_org_id from public.organizations o
 join public.customers c on c.auth_user_id=o.owner_user_id where c.id=c_id;
 if v_org_count>1 then raise exception 'multiple_customer_workspaces_require_review'; end if;
 if v_org_id is not null then
  update public.subscriptions set status='cancelled',current_period_end=now() where org_id=v_org_id and status='active';
 end if;
 insert into public.subscriptions(customer_id,org_id,plan_id,status,start_date,end_date,price,currency,current_period_end)
 values(c_id,v_org_id,p.id,'active',today,today+p.duration_days,p.price,p.currency,((today+p.duration_days+1)::timestamp at time zone 'Asia/Amman'))
 returning id into sub_id;
 insert into public.payments(customer_id,subscription_id,amount,currency,status,method,reference,paid_at)
 values(c_id,sub_id,p.price,p.currency,'paid',case when r.payment_method='orange_money' then 'Orange Money' else 'Bank transfer' end,r.transfer_reference,now());
 update public.payment_requests set status='approved',reviewed_at=now(),reviewed_by=auth.uid() where id=r.id;
 return jsonb_build_object('customer_id',c_id,'subscription_id',sub_id,'request_id',r.id,'org_id',v_org_id);
end;
$function$;
