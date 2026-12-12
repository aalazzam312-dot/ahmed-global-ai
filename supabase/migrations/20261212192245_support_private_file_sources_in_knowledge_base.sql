alter table public.knowledge_base add column if not exists source_file_path text;
drop function if exists public.save_my_knowledge_base_encrypted(uuid,text,text,text);
drop function if exists public.read_my_knowledge_base_encrypted(uuid);
create function public.save_my_knowledge_base_encrypted(p_org_id uuid,p_type text,p_title text,p_content text,p_source_file_path text default null)
returns uuid language plpgsql security definer set search_path = '' as $function$
declare v_key text; v_id uuid;
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 if not private.has_verified_auth_session() then raise exception 'two_step_verification_required'; end if;
 if not private.is_org_member(p_org_id,null::text) then raise exception 'organization_access_denied'; end if;
 if p_type not in ('company','service','pricing','faq','policy','hours','document','other') then raise exception 'invalid_knowledge_type'; end if;
 if length(btrim(coalesce(p_title,'')))<2 or length(p_title)>120 then raise exception 'invalid_knowledge_title'; end if;
 if length(btrim(coalesce(p_content,'')))<10 or length(p_content)>12000 then raise exception 'invalid_knowledge_content'; end if;
 if (select count(*) from public.knowledge_base where org_id=p_org_id)>=100 then raise exception 'knowledge_base_limit_reached'; end if;
 if p_source_file_path is not null then
  if length(p_source_file_path)>300 or left(p_source_file_path,length(p_org_id::text)+1)<>p_org_id::text||'/' then raise exception 'invalid_source_file_path'; end if;
  if not exists(select 1 from storage.objects o where o.bucket_id='organization-documents' and o.name=p_source_file_path) then raise exception 'source_file_not_found'; end if;
 end if;
 select decrypted_secret into v_key from vault.decrypted_secrets where name='ahmed_global_ai_messages_key';
 if v_key is null then raise exception 'encryption_key_unavailable'; end if;
 insert into public.knowledge_base(org_id,type,title,content_encrypted,source_file_path)
 values(p_org_id,p_type,btrim(p_title),'enc:v1:'||encode(extensions.pgp_sym_encrypt(p_content,v_key),'base64'),p_source_file_path)
 returning id into v_id;
 return v_id;
end;
$function$;
create function public.read_my_knowledge_base_encrypted(p_org_id uuid)
returns table(id uuid,type text,title text,content text,created_at timestamptz,source_file_path text)
language plpgsql security definer set search_path = '' as $function$
declare v_key text;
begin
 if auth.uid() is null then raise exception 'authentication_required'; end if;
 if not private.has_verified_auth_session() then raise exception 'two_step_verification_required'; end if;
 if not private.is_org_member(p_org_id,null::text) then raise exception 'organization_access_denied'; end if;
 select decrypted_secret into v_key from vault.decrypted_secrets where name='ahmed_global_ai_messages_key';
 if v_key is null then raise exception 'encryption_key_unavailable'; end if;
 return query select k.id,k.type,k.title,
  case when k.content_encrypted like 'enc:v1:%' then extensions.pgp_sym_decrypt(decode(substr(k.content_encrypted,8),'base64'),v_key) else k.content_encrypted end,
  k.created_at,k.source_file_path
 from public.knowledge_base k where k.org_id=p_org_id order by k.created_at desc limit 100;
end;
$function$;
revoke all on function public.save_my_knowledge_base_encrypted(uuid,text,text,text,text) from public,anon;
revoke all on function public.read_my_knowledge_base_encrypted(uuid) from public,anon;
grant execute on function public.save_my_knowledge_base_encrypted(uuid,text,text,text,text) to authenticated;
grant execute on function public.read_my_knowledge_base_encrypted(uuid) to authenticated;
