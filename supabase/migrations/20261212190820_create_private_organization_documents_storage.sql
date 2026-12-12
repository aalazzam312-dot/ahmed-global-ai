insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values (
  'organization-documents',
  'organization-documents',
  false,
  10485760,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
    'text/plain'
  ]::text[]
)
on conflict (id) do update set
  public=false,
  file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists organization_documents_member_select on storage.objects;
create policy organization_documents_member_select on storage.objects for select to authenticated
using (bucket_id='organization-documents'
  and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
  and exists (select 1 from public.members m where m.org_id=((storage.foldername(name))[1])::uuid and m.user_id=(select auth.uid())));

drop policy if exists organization_documents_member_insert on storage.objects;
create policy organization_documents_member_insert on storage.objects for insert to authenticated
with check (bucket_id='organization-documents'
  and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
  and exists (select 1 from public.members m where m.org_id=((storage.foldername(name))[1])::uuid and m.user_id=(select auth.uid())));

drop policy if exists organization_documents_member_update on storage.objects;
create policy organization_documents_member_update on storage.objects for update to authenticated
using (bucket_id='organization-documents'
  and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
  and exists (select 1 from public.members m where m.org_id=((storage.foldername(name))[1])::uuid and m.user_id=(select auth.uid())))
with check (bucket_id='organization-documents'
  and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
  and exists (select 1 from public.members m where m.org_id=((storage.foldername(name))[1])::uuid and m.user_id=(select auth.uid())));

drop policy if exists organization_documents_member_delete on storage.objects;
create policy organization_documents_member_delete on storage.objects for delete to authenticated
using (bucket_id='organization-documents'
  and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
  and exists (select 1 from public.members m where m.org_id=((storage.foldername(name))[1])::uuid and m.user_id=(select auth.uid())));
