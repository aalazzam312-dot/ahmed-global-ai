update public.plans
set included_system_ids = case name
  when 'Free Trial 48h' then array[
    'd610cde7-5033-4624-baeb-b070f0f9aa12',
    'c2b96233-db3f-4573-8a7d-70137e26ecea',
    '2f863076-edd2-4063-8c42-17c291d15dfd'
  ]::uuid[]
  when 'Starter' then array[
    'd610cde7-5033-4624-baeb-b070f0f9aa12',
    'a551ca1a-436b-4db5-bfdb-e7885d926d7c',
    'c2b96233-db3f-4573-8a7d-70137e26ecea',
    '2f863076-edd2-4063-8c42-17c291d15dfd'
  ]::uuid[]
  when 'Professional' then array[
    'd610cde7-5033-4624-baeb-b070f0f9aa12',
    'a551ca1a-436b-4db5-bfdb-e7885d926d7c',
    'c2b96233-db3f-4573-8a7d-70137e26ecea',
    '2f863076-edd2-4063-8c42-17c291d15dfd',
    '972e5462-004e-49f7-9b75-e2e4fa5e8b71',
    '084d1ea8-1c70-40b3-a86b-d7d89fa7d143'
  ]::uuid[]
  when 'Business' then array[
    'd610cde7-5033-4624-baeb-b070f0f9aa12',
    'a551ca1a-436b-4db5-bfdb-e7885d926d7c',
    'c2b96233-db3f-4573-8a7d-70137e26ecea',
    '2f863076-edd2-4063-8c42-17c291d15dfd',
    '972e5462-004e-49f7-9b75-e2e4fa5e8b71',
    '084d1ea8-1c70-40b3-a86b-d7d89fa7d143',
    '21248751-0caa-4208-889a-a9c61fe33641',
    '05f8ceb7-68a6-4594-baec-3c18c5bd17d5'
  ]::uuid[]
  when 'Enterprise' then array[
    'd610cde7-5033-4624-baeb-b070f0f9aa12',
    'a551ca1a-436b-4db5-bfdb-e7885d926d7c',
    'c2b96233-db3f-4573-8a7d-70137e26ecea',
    '2f863076-edd2-4063-8c42-17c291d15dfd',
    '972e5462-004e-49f7-9b75-e2e4fa5e8b71',
    '084d1ea8-1c70-40b3-a86b-d7d89fa7d143',
    '21248751-0caa-4208-889a-a9c61fe33641',
    '05f8ceb7-68a6-4594-baec-3c18c5bd17d5'
  ]::uuid[]
  else included_system_ids
end,
description = case name
  when 'Free Trial 48h' then 'تجربة لمدة 48 ساعة تشمل المساعد والحجوزات والمحتوى، مع حد 40 طلباً و40,000 رمز.'
  when 'Starter' then '4 أنظمة أساسية: المساعد، الردود، الحجوزات، والمحتوى. حد 100 طلب و100,000 رمز شهرياً.'
  when 'Professional' then '6 أنظمة: كل Starter إضافة إلى التحليلات وإدارة البيانات. حد 300 طلب و300,000 رمز شهرياً.'
  when 'Business' then 'الأنظمة الثمانية المتاحة حالياً، مع حد 700 طلب و700,000 رمز شهرياً.'
  when 'Enterprise' then 'الأنظمة الثمانية المتاحة حالياً، مع حد 1,500 طلب و1,500,000 رمز شهرياً.'
  else description
end,
updated_at=now()
where name in ('Free Trial 48h','Starter','Professional','Business','Enterprise');

update public.plan_limits pl
set allowed_system_ids=p.included_system_ids,
    monthly_token_limit=p.ai_monthly_token_limit,
    updated_at=now()
from public.plans p
where pl.plan_id=p.id
  and p.name in ('Free Trial 48h','Starter','Professional','Business','Enterprise');

update public.plans set is_active=false,updated_at=now() where name='Ultimate';
