create or replace function public.has_my_verified_session()
returns boolean language plpgsql security definer set search_path = '' as $function$
begin
 if auth.uid() is null then return false; end if;
 return private.has_verified_auth_session();
end;
$function$;
revoke all on function public.has_my_verified_session() from public,anon;
grant execute on function public.has_my_verified_session() to authenticated;
