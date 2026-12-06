do $$
begin
 if not exists(select 1 from vault.secrets where name='ahmed_global_ai_phone_encryption_key') then
  perform vault.create_secret(encode(gen_random_bytes(32),'hex'),'ahmed_global_ai_phone_encryption_key','Encryption key for verified customer phone numbers',null);
 end if;
end $$;
alter table public.profiles add column if not exists phone_encrypted text;
create table if not exists public.phone_otp_pending (
 user_id uuid primary key references auth.users(id) on delete cascade,
 phone_encrypted text not null,
 updated_at timestamptz not null default now()
);
alter table public.phone_otp_pending enable row level security;
revoke all on public.phone_otp_pending from anon,authenticated;
grant all on public.phone_otp_pending to service_role;
do $$
declare k text;
begin
 select decrypted_secret into k from vault.decrypted_secrets where name='ahmed_global_ai_phone_encryption_key';
 if k is null then raise exception 'phone_encryption_key_unavailable'; end if;
 update public.profiles set phone_encrypted=encode(extensions.pgp_sym_encrypt(phone,k),'base64'), phone=null
 where phone is not null and coalesce(phone_encrypted,'')='';
end $$;
create or replace function public.set_pending_phone(p_user_id uuid,p_phone text)
returns void language plpgsql security definer set search_path=''
as $$
declare k text;
begin
 if (auth.jwt()->>'role') is distinct from 'service_role' then raise exception 'service_role_required'; end if;
 if p_phone !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'invalid_phone'; end if;
 select decrypted_secret into k from vault.decrypted_secrets where name='ahmed_global_ai_phone_encryption_key';
 if k is null then raise exception 'phone_encryption_key_unavailable'; end if;
 insert into public.phone_otp_pending(user_id,phone_encrypted,updated_at)
 values(p_user_id,encode(extensions.pgp_sym_encrypt(p_phone,k),'base64'),now())
 on conflict(user_id) do update set phone_encrypted=excluded.phone_encrypted,updated_at=now();
end $$;
create or replace function public.get_pending_phone(p_user_id uuid)
returns text language plpgsql security definer set search_path=''
as $$
declare k text; v text;
begin
 if (auth.jwt()->>'role') is distinct from 'service_role' then raise exception 'service_role_required'; end if;
 select decrypted_secret into k from vault.decrypted_secrets where name='ahmed_global_ai_phone_encryption_key';
 select extensions.pgp_sym_decrypt(decode(phone_encrypted,'base64'),k) into v from public.phone_otp_pending where user_id=p_user_id;
 return v;
end $$;
create or replace function public.get_verified_phone(p_user_id uuid)
returns text language plpgsql security definer set search_path=''
as $$
declare k text; v text;
begin
 if (auth.jwt()->>'role') is distinct from 'service_role' then raise exception 'service_role_required'; end if;
 select decrypted_secret into k from vault.decrypted_secrets where name='ahmed_global_ai_phone_encryption_key';
 select extensions.pgp_sym_decrypt(decode(phone_encrypted,'base64'),k) into v from public.profiles where id=p_user_id and phone_verified=true;
 return v;
end $$;
create or replace function public.set_verified_phone(p_user_id uuid,p_phone text)
returns void language plpgsql security definer set search_path=''
as $$
declare k text;
begin
 if (auth.jwt()->>'role') is distinct from 'service_role' then raise exception 'service_role_required'; end if;
 if p_phone !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'invalid_phone'; end if;
 select decrypted_secret into k from vault.decrypted_secrets where name='ahmed_global_ai_phone_encryption_key';
 if k is null then raise exception 'phone_encryption_key_unavailable'; end if;
 update public.profiles set phone=null,phone_encrypted=encode(extensions.pgp_sym_encrypt(p_phone,k),'base64'),phone_verified=true,phone_verified_at=now() where id=p_user_id;
 delete from public.phone_otp_pending where user_id=p_user_id;
end $$;
revoke all on function public.set_pending_phone(uuid,text) from public,anon,authenticated;
revoke all on function public.get_pending_phone(uuid) from public,anon,authenticated;
revoke all on function public.get_verified_phone(uuid) from public,anon,authenticated;
revoke all on function public.set_verified_phone(uuid,text) from public,anon,authenticated;
grant execute on function public.set_pending_phone(uuid,text) to service_role;
grant execute on function public.get_pending_phone(uuid) to service_role;
grant execute on function public.get_verified_phone(uuid) to service_role;
grant execute on function public.set_verified_phone(uuid,text) to service_role;