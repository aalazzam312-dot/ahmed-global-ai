create or replace function public.queue_subscription_expiry_notice()
returns trigger language plpgsql security definer set search_path = '' as $function$
declare customer_name text;
begin
 if tg_op='UPDATE' and (new.status<>'active' or new.end_date is distinct from old.end_date) then
  delete from public.notifications where subscription_id=new.id and type='subscription_expiry' and sent_at is null;
 end if;
 if new.end_date is not null and new.status='active' then
  select full_name into customer_name from public.customers where id=new.customer_id;
  insert into public.notifications(customer_id,subscription_id,type,title,message,scheduled_for)
  values(new.customer_id,new.id,'subscription_expiry','تذكير بانتهاء الاشتراك',
   'اشتراك '||coalesce(customer_name,'العميل')||' ينتهي بتاريخ '||new.end_date::text,
   (new.end_date-2)::timestamp)
  on conflict do nothing;
 end if;
 return new;
end;
$function$;
