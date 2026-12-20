# تقرير تنفيذ مرحلي — تطبيق المالك والأمن

التاريخ: 20-12-2026
المستودع: https://github.com/aalazzam312-dot/ahmed-global-ai
PR PWA المدمج: https://github.com/aalazzam312-dot/ahmed-global-ai/pull/2
PR شاشة المشتركين المدمج: https://github.com/aalazzam312-dot/ahmed-global-ai/pull/8

## ما أُنجز في فرع منفصل
- إزالة السطر الذي كان يمسح جلسة Supabase المخزنة عند كل فتح؛ أصبحت الجلسة قابلة للاستمرار وتجديد الرمز وفق إعدادات Auth الحالية.
- تحديث manifest إلى «أحمد Global»، RTL، portrait، وstart_url لصفحة دخول المالك.
- إضافة أيقونات maskable SVG مستقلة 192 و512.
- تعديل Service Worker إلى network-first لملفات واجهة محددة فقط، مع عدم تخزين API/Auth/بيانات العملاء، وتنظيف Cache القديم.
- أضيفت عملية ختم إصدار Cache أثناء كل نشر GitHub Pages، وشريط اتصال مقطوع وشريط تحديث، ودليل تثبيت Android/iPhone داخل إعدادات المالك.
- أضيفت شاشة المشتركين والمؤسسات بملخصات حقيقية من جداول الاشتراكات والمدفوعات، والبحث والفلاتر، وأعلام الدول، وتاريخ التجديد وإجمالي المدفوع؛ لا تعرض محتوى المحادثات.
- إضافة Gitleaks workflow وDependabot لـ GitHub Actions وZAP baseline يدوي لا يقبل إلا HTTPS مع hostname يحتوي staging أو test.
- إضافة الوثائق العربية المطلوبة في docs/security.

## دليل قاعدة البيانات الحية
- المشروع ACTIVE_HEALTHY، PostgreSQL 17.
- المالك في profiles يحمل role=admin. UUID في app.js وprofiles وis_admin وhas_verified_auth_session متطابق وينتهي بـ c7ba.
- لا توجد جداول عادية في public مع RLS معطل.
- اختبار anon على engine_fleet_config أعاد 0 صفوف؛ قراءة customers رُفضت بسبب عدم وجود GRANT SELECT.
- دققت UUID المالك مجدداً: `app.js` و`public.is_admin()` و`private.has_verified_auth_session()` جميعها متطابقة وتنتهي بـ `c7ba4f523964`. طلب PR #1 القديم أُغلق ولم يُطبق لأنه كان سيغيّر UUID الصحيح؛ لا يوجد إصلاح UUID مطلوب.
- Security Advisor أعاد تحذيرات حماية كلمات المرور المسرّبة، وOTP، ودوال SECURITY DEFINER، و12 جدولاً عليها RLS بلا سياسات. طبقت الآن تقييد امتيازات API لهذه الجداول الداخلية، ثم تحققت أن anon/authenticated لا يملكان SELECT أو TRUNCATE عليها. لم تُحذف بيانات.

## ما لم يُنشر أو يُختبر بعد
- تم دمج PR رقم 2 وPR رقم 8 ونشرهما بنجاح إلى GitHub Pages. نشر التطبيق الأول: run 50618799346، ونشر شاشة المشتركين: run 50619109224، وكلاهما success. الرابط: https://aalazzam312-dot.github.io/ahmed-global-ai/ .
- اجتازت النسخة المدمجة فحص JavaScript وmanifest والأيقونات وJavaScript المضمّن في HTML، واجتاز Gitleaks دون نتائج فشل. هذا لا يعادل اختبار تسجيل دخول عبر متصفح حقيقي.
- جلسة 30 يوماً غير مثبتة؛ استمرار الجلسة يعتمد على حدود Supabase Auth الحالية التي لا أستطيع ضبطها من أدوات المشروع المتاحة.
- MFA/2FA، حماية كلمات المرور المسرّبة، مدة OTP، Push/VAPID، قائمة الأجهزة، التنبيه الفوري، Cloudflare/WAF/DNS، HSTS/CSP، وضع Lockdown، النسخ immutable، والاستعادة لم تُفعّل.
- لا توجد بيئة staging متاحة؛ لذلك لا يمكن تنفيذ ZAP أو اختبارات IDOR بين عميلين أو DDoS أو Prompt Injection على بيئة اختبار.
- لا يوجد دليل على استعادة نسخة احتياطية فعلية؛ لا RTO/RPO معتمدين.

## مطلوب من مالك الحساب لاستكمال الطبقات المقفلة
1. ربط نطاق تملكه (custom domain) وإتاحة إدارة DNS/Cloudflare؛ نطاق github.io لا يمكن وضعه خلف منطقة Cloudflare يملكها المستخدم.
2. تهيئة Supabase Auth: MFA، leaked-password protection، OTP أقل من ساعة، وحدود الجلسة المطلوبة.
3. إنشاء/توفير بيئة staging معزولة وعدم مشاركة بيانات حقيقية فيها.
4. إتاحة إدارة Secrets في Supabase Edge Functions وCloudflare، دون إرسال أي قيمة سرية في المحادثة.
5. تأكيد خطة النسخ الاحتياطي ومكان النسخة الخارجية immutable.

لا توجد تغييرات على الدفع أو السحب.


## قيد حوكمة GitHub
- Gitleaks يعمل على push وPull Request ونجح في الفحوصات المرصودة. لكن لا تتوفر في أدوات GitHub المتصلة هنا واجهة ضبط Branch Protection/Rulesets؛ لذلك لم أستطع جعل فحص Gitleaks شرطاً إلزامياً يمنع الدمج. يلزم تفعيل Required status checks في إعدادات المستودع يدوياً قبل اعتبار منع الدمج مضموناً.


## إجراءات أمنية إضافية مطبقة على الإنتاج — 2026-12-20

- قُيدت جداول داخلية خاضعة لـ RLS لكن لم تكن تحتاج وصول API من anon/authenticated: auth_audit_events وengine_fleet_* وphone_otp_* وpublic_*_rate_limits. جرى سحب امتيازات API المباشرة عن anon/authenticated مع إبقاء service_role. اختبار SQL بعد التطبيق أثبت أن anon/authenticated لا يملكان SELECT أو TRUNCATE على هذه الجداول.
- سُحبت صلاحية anon/authenticated من RPC ذات SECURITY DEFINER المسماة check_public_ai_rate_limit؛ Edge Function public-ai-assistant يستدعيها باستخدام service_role. اختبار الامتيازات: anon=false، authenticated=false، service_role=true. PR #9 دُمج بعد نجاح Gitleaks: https://github.com/aalazzam312-dot/ahmed-global-ai/pull/9
- جعلت audit_logs غير قابلة للتعديل أو الحذف أو TRUNCATE من أدوار API؛ بقي INSERT وSELECT للمستخدمين وفق سياسات RLS. الاختبار: insert=true, select=true, update=false, delete=false, truncate=false. Migration: 20261220163000_make_audit_logs_append_only_for_api_roles.sql
- هذه تعديلات امتيازات قابلة للعكس ولا تحذف أي صفوف. لم يتم اختبار الاستعادة من نسخة احتياطية بعد.


## تقوية قاعدة البيانات — إجراءات إنتاج مؤكدة

- Migration `restrict_internal_api_table_privileges` طُبقت بنجاح. سُحبت امتيازات API المباشرة عن أدوار anon/authenticated على 12 جدولاً داخلياً (سجلات الأمن، أسطول المحركات، OTP، وحدود المعدل) مع الحفاظ على service_role. فحص ما بعد التطبيق أظهر anon_select=false وauth_select=false وTRUNCATE=false على كل جدول.
- قُيدت `check_public_ai_rate_limit` (SECURITY DEFINER) إلى service_role فقط؛ استدعاء Edge Function `public-ai-assistant` يستمر عبر عميل service_role. تحقق الامتيازات: anon=false، authenticated=false، service_role=true. PR #9 مدمج: https://github.com/aalazzam312-dot/ahmed-global-ai/pull/9
- جعلت `audit_logs` append-only لأدوار API: INSERT/SELECT مسموحان وفق RLS، UPDATE/DELETE/TRUNCATE ممنوعة. اختبار ما بعد التطبيق أعاد insert=true, select=true, update=false, delete=false, truncate=false. PR #10 يوثق migration والتقرير وقيد المراجعة: https://github.com/aalazzam312-dot/ahmed-global-ai/pull/10
- لم يتم تغيير بيانات أو حذف سجلات. هذه تغييرات صلاحيات قابلة للعكس.


## فحص شامل إضافي لامتيازات الجداول — 2026-12-20

استعلام PostgreSQL على كامل schema public بعد التقييد أعاد:
- جداول عادية بلا RLS: **0**
- منح TRUNCATE/TRIGGER/REFERENCES لأدوار anon/authenticated: **0**
- منح SELECT لـ anon: **جدولان فقط** هما plans وaddons، وكلاهما بسياسة قراءة للسجلات النشطة.
- وصول anon إلى public_subscription_requests: INSERT فقط بسياسة مخصصة، ولا SELECT.
- جداول العملاء والمحادثات وقاعدة المعرفة غير مشمولة بقراءة anon.
هذا فحص للامتيازات والسياسات، وليس بديلاً عن اختبار API فعلي بحسابين منفصلين.
