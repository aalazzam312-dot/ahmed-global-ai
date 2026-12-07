# إعداد ربط Twilio Verify (مطلوب من مالك الحساب مرة واحدة)

## 1) إنشاء الخدمة
1. افتح https://www.twilio.com/try-twilio وأنشئ حساب Twilio باسمك.
2. أكمل توثيق البريد ورقم الهاتف المطلوب من Twilio.
3. من لوحة Twilio افتح Verify ثم Services وأنشئ Verify Service باسم AHMAD GLOBAL AI.
4. فعّل SMS. لتفعيل WhatsApp، اتبع متطلبات WhatsApp sender / Business profile المعروضة في لوحة Twilio؛ قد تتطلب موافقة Meta أو قالباً معتمداً.
5. احتفظ بمعرّف الخدمة الذي يبدأ عادةً بـ VA.

## 2) نسخ القيم السرية
من لوحة Twilio انسخ:
- Account SID
- Auth Token
- Verify Service SID (VA...)

لا ترسل هذه القيم في المحادثة ولا تضعها في GitHub أو ملفات الموقع.

## 3) إضافتها إلى Supabase
افتح https://supabase.com/dashboard/project/ldqyfoydrlktvzgcxiqn/settings/functions
ثم أضف هذه الأسرار الثلاثة من قسم Edge Function Secrets:
- TWILIO_ACCOUNT_SID
- TWILIO_AUTH_TOKEN
- TWILIO_VERIFY_SERVICE_SID

لا تضعها في أي ملف JavaScript عام. بعد حفظها، أعد نشر دالتي send-phone-code وcheck-phone-code.

## 4) قالب البريد
في Supabase Dashboard افتح Authentication -> Email Templates:
- قالب Confirm signup
- قالب Magic Link

اجعل محتوى كل قالب يعرض {{ .Token }} كرمز رقمي، وأضف النص:
"لا تشارك هذا الرمز مع أحد."
لا تستخدم {{ .ConfirmationURL }} إذا كان المطلوب إدخال رمز من ستة أرقام داخل الصفحة.

## 5) صلاحية رمز البريد\nفي Authentication -> Settings (أو إعدادات مزوّد Email)، اضبط مدة صلاحية OTP على أقل قيمة يقبلها المشروع. يوصى أن تكون أقل من ساعة؛ إذا كانت لوحة الإعدادات تسمح بـ 60 ثانية، استخدمها.\n\n## 6) حدود مهمة
لا تعتبر WhatsApp جاهزاً حتى يظهر مرسل WhatsApp معتمداً وتنجح رسالة اختبار فعلية. قد يفرض Twilio رسوماً على الرسائل والتحقق.
