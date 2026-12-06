do $$
declare r record; v_new text; v_count integer:=0;
begin
 for r in
  select p.oid, pg_get_functiondef(p.oid) as definition
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.prosecdef and p.prorettype <> 'trigger'::regtype
    and has_function_privilege('authenticated',p.oid,'EXECUTE')
 loop
  v_new:=replace(r.definition,E'\nbegin\n',E'\nbegin\n  if auth.uid() is not null and not private.has_verified_auth_session() then raise exception ''two_step_verification_required''; end if;\n');
  if v_new=r.definition then raise exception 'Could not insert verified-session guard into function OID %',r.oid; end if;
  execute v_new;
  v_count:=v_count+1;
 end loop;
 raise notice 'Added verified-session guards to % SECURITY DEFINER RPC functions',v_count;
end $$;