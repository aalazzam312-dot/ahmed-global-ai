const SUPABASE_URL="https://ldqyfoydrlktvzgcxiqn.supabase.co";
const SUPABASE_KEY="sb_publishable_hiHjChyOou8HGC8-IdDsgg_YrAfyiG-";
const SITE_URL="https://aalazzam312-dot.github.io/ahmed-global-ai/owner-console-9f2c7a81d4e6b3a0.html";
const OWNER_UID="c1df177f-aef9-46a6-86df-c7ba4f523964";
// Require a fresh email + password login on every new page visit. Do not persist the owner refresh token in browser storage.
try{window.localStorage.removeItem("ahmed-global-ai-owner-session-v3");}catch{}
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
let mode="login",lang="ar",currentUser=null,plans=[],customers=[],subscriptions=[],payments=[],notifications=[],paymentRequests=[],publicSubscriptionRequests=[],customerRequests=[],bookings=[],organizations=[],addons=[],ownerAiUsage=null,otpSetupFlow=false,ownerPhoneVerified=false,editingCustomerId=null,editingPlanId=null;
const dict={
 ar:{tagline:"منصة إدارة الأعمال والاشتراكات",welcome:"أدر أعمالك من مكان واحد",intro:"إدارة العملاء والباقات والاشتراكات والمدفوعات بواجهة واحدة.",login:"تسجيل الدخول",signup:"إنشاء حساب",email:"البريد الإلكتروني",password:"كلمة المرور",fullName:"الاسم الكامل",secureNote:"بياناتك محفوظة في قاعدة بيانات آمنة. لا تشارك كلمة مرورك مع أي شخص.",accountPending:"تم إنشاء حسابك",pendingText:"حسابك مسجل، لكن صلاحية لوحة الإدارة لم تُفعّل بعد. تواصل مع مالك المنصة لتفعيل الصلاحية.",logout:"تسجيل الخروج",controlPanel:"لوحة التحكم",dashboardTitle:"نظرة عامة على أعمالك",connected:"قاعدة البيانات متصلة",customers:"العملاء",activeSubs:"اشتراكات نشطة",expiring:"تنتهي خلال يومين",paidRevenue:"الإيرادات المسجلة",plans:"الباقات",payments:"المدفوعات",alerts:"التنبيهات",customerManagement:"إدارة العملاء والاشتراكات",refresh:"تحديث",customerName:"اسم العميل",phone:"رقم الهاتف",country:"الدولة",plan:"الباقة",startDate:"تاريخ البداية",endDate:"تاريخ الانتهاء",addCustomer:"إضافة العميل والاشتراك",customer:"العميل",status:"الحالة",planName:"اسم الباقة",price:"السعر (USD)",duration:"المدة بالأيام",addPlan:"إضافة باقة",amount:"المبلغ (USD)",method:"طريقة الدفع",recordPayment:"تسجيل دفعة",date:"التاريخ",paymentNote:"هذا السجل يوثق المدفوعات التي تدخلها يدوياً، ولا يعالج بطاقات أو يحول أموالاً.",alertNote:"تُجهّز قائمة تذكير قبل يومين من الانتهاء. إرسال رسائل SMS أو البريد تلقائياً يحتاج ربط مزود إرسال.",footer:"منصة مستقلة لإدارة الأعمال"},
 en:{tagline:"Business & subscription management",welcome:"Run your business in one place",intro:"Manage customers, plans, subscriptions and payments in one dashboard.",login:"Sign in",signup:"Create account",email:"Email address",password:"Password",fullName:"Full name",secureNote:"Your data is stored in a secure database. Never share your password.",accountPending:"Your account is created",pendingText:"Your account is registered, but administrator access has not been enabled. Contact the platform owner.",logout:"Sign out",controlPanel:"Control panel",dashboardTitle:"Business overview",connected:"Database connected",customers:"Customers",activeSubs:"Active subscriptions",expiring:"Expiring in 2 days",paidRevenue:"Recorded revenue",plans:"Plans",payments:"Payments",alerts:"Alerts",customerManagement:"Customers & subscriptions",refresh:"Refresh",customerName:"Customer name",phone:"Phone",country:"Country",plan:"Plan",startDate:"Start date",endDate:"End date",addCustomer:"Add customer & subscription",customer:"Customer",status:"Status",planName:"Plan name",price:"Price (USD)",duration:"Duration (days)",addPlan:"Add plan",amount:"Amount (USD)",method:"Payment method",recordPayment:"Record payment",date:"Date",paymentNote:"This ledger records payments entered manually; it does not process cards or transfer money.",alertNote:"A reminder queue is prepared two days before expiry. Automatic email/SMS requires a delivery provider.",footer:"Independent business management platform"}
};
function say(message,error=false){const el=$("authMessage");el.textContent=message||"";el.className="notice"+(error?" error":"");}
function normalizeJordanPhone(value){let p=String(value||"").trim().replace(/[\s()-]/g,"");if(p.startsWith("00962"))p="+"+p.slice(2);if(p.startsWith("962"))p="+"+p;if(/^07[789]\d{7}$/.test(p))p="+962"+p.slice(1);if(/^7[789]\d{7}$/.test(p))p="+962"+p;if(!/^\+9627[789]\d{7}$/.test(p))throw new Error("أدخل رقم الهاتف الأردني بصيغة محلية مثل 07XXXXXXXX.");return p;}
function startOtpCooldown(button,seconds=60){if(!button)return;const original=button.dataset.originalLabel||button.textContent;button.dataset.originalLabel=original;const until=Date.now()+seconds*1000;button.dataset.cooldownUntil=String(until);button.disabled=true;let timer=null;const tick=()=>{const left=Math.max(0,Math.ceil((until-Date.now())/1000));if(left===0){if(timer)clearInterval(timer);button.disabled=false;button.textContent=original;delete button.dataset.cooldownUntil;return;}button.textContent="إعادة الإرسال بعد "+left+" ثانية";};timer=setInterval(tick,1000);tick();}
function applyLang(){document.documentElement.lang=lang;document.documentElement.dir=["ar","he","fa","ur","ps","sd","ug","yi"].includes(lang)?"rtl":"ltr";document.querySelectorAll("[data-i18n]").forEach(el=>{const v=dict[lang]?.[el.dataset.i18n];if(v)el.textContent=v;});}
function googleTranslateElementInit(){
  new google.translate.TranslateElement({pageLanguage:"ar",autoDisplay:false,multilanguagePage:true},"google_translate_element");
  connectLanguagePicker();
}
function connectLanguagePicker(){
  const picker=$("languageSelect");
  if(!picker)return;
  const source=document.querySelector(".goog-te-combo");
  if(!source){setTimeout(connectLanguagePicker,300);return;}
  picker.onchange=()=>{
    const selected=picker.value||"ar";
    lang=selected;
    document.documentElement.lang=selected;
    document.documentElement.dir=["ar","he","fa","ur","ps","sd","ug","yi"].includes(selected)?"rtl":"ltr";
    source.value=selected;
    source.dispatchEvent(new Event("change",{bubbles:true}));
  };
}
window.googleTranslateElementInit=googleTranslateElementInit;
(function loadTranslationEngine(){
  const script=document.createElement("script");
  script.src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async=true;
  script.onerror=()=>{const picker=$("languageSelect");if(picker)picker.title="قائمة اللغات ظاهرة، لكن خدمة الترجمة لم تُحمّل. تحقق من الإنترنت.";};
  document.head.appendChild(script);
})();

$("emailOtpToggle").onclick=()=>{$("authForm").classList.add("hidden");$("emailOtpForm").classList.remove("hidden");$("forgotPasswordBtn").classList.add("hidden");$("emailOtpToggle").classList.add("hidden");say("سنرسل رمزاً إلى بريد المالك المسجّل.");};
$("backFromEmailOtp").onclick=()=>{$("emailOtpForm").classList.add("hidden");$("ownerOtpEntry").classList.add("hidden");$("authForm").classList.remove("hidden");$("forgotPasswordBtn").classList.remove("hidden");$("emailOtpToggle").classList.remove("hidden");say("");};
$("emailOtpForm").onsubmit=async e=>{e.preventDefault();const btn=$("sendOwnerOtp");btn.disabled=true;try{const {error}=await db.auth.signInWithOtp({email:$("authEmail").value.trim(),options:{shouldCreateUser:false}});if(error)throw error;$("ownerOtpEntry").classList.remove("hidden");say("تم طلب رمز الدخول. افحص بريد المالك.");}catch(err){say(err.message||"تعذر إرسال الرمز. قد يلزم إعداد SMTP وقالب OTP في Supabase.",true);}finally{startOtpCooldown(btn);}};
$("ownerOtpEntry").onsubmit=async e=>{e.preventDefault();const token=$("ownerOtpCode").value.trim();if(!/^\d{8}$/.test(token)){say("أدخل رمزاً من 8 أرقام.",true);return;}const btn=$("verifyOwnerOtp");btn.disabled=true;otpSetupFlow=true;try{const {data,error}=await db.auth.verifyOtp({email:$("authEmail").value.trim(),token,type:"email"});if(error)throw error;if(data.user?.id!==OWNER_UID)throw new Error("هذا الحساب ليس حساب مالك المنصة.");const {data:profile,error:profileError}=await db.from("profiles").select("role").eq("id",OWNER_UID).maybeSingle();if(profileError)throw profileError;if(profile?.role!=="admin")throw new Error("حساب المالك غير مخوّل بلوحة الإدارة.");currentUser=data.user;$("authView").classList.remove("hidden");$("dashboard").classList.add("hidden");showRecovery();say("تم التحقق من بريد المالك. أنشئ كلمة مرورك الآن.");}catch(err){otpSetupFlow=false;say(err.message||"الرمز غير صحيح أو منتهي الصلاحية.",true);}finally{otpSetupFlow=false;btn.disabled=false;}};
function passwordStrength(value){let score=0;if(value.length>=12)score++;if(/[a-z]/.test(value)&&/[A-Z]/.test(value))score++;if(/\d/.test(value))score++;if(/[^A-Za-z0-9]/.test(value))score++;const labels=["ضعيفة","مقبولة","جيدة","قوية","قوية جداً"];$("passwordStrength").textContent=value?("قوة كلمة المرور: "+labels[score]):"قوة كلمة المرور";$("passwordStrengthBar").style.width=(score*25)+"%";return score;}
$("newPassword").oninput=()=>passwordStrength($("newPassword").value);
$("toggleNewPassword").onclick=()=>{const p=$("newPassword");p.type=p.type==="password"?"text":"password";$("toggleNewPassword").textContent=p.type==="password"?"إظهار":"إخفاء";};
$("toggleConfirmPassword").onclick=()=>{const p=$("confirmNewPassword");p.type=p.type==="password"?"text":"password";$("toggleConfirmPassword").textContent=p.type==="password"?"إظهار":"إخفاء";};
function showRecovery(){ $("authForm").classList.add("hidden");$("recoveryRequestForm").classList.add("hidden");$("recoveryCodeForm").classList.add("hidden");$("emailOtpForm").classList.add("hidden");$("ownerOtpEntry").classList.add("hidden");$("recoveryForm").classList.remove("hidden");$("forgotPasswordBtn").classList.add("hidden");document.querySelector(".auth-panel .tabs").classList.add("hidden");say("تم التحقق. أدخل كلمة المرور الجديدة.");}
function hideRecovery(){ $("recoveryForm").classList.add("hidden");$("recoveryRequestForm").classList.add("hidden");$("recoveryCodeForm").classList.add("hidden");$("emailOtpForm").classList.add("hidden");$("ownerOtpEntry").classList.add("hidden");$("authForm").classList.remove("hidden");$("forgotPasswordBtn").classList.remove("hidden");$("loginMethod").value="email";$("loginMethod").onchange();document.querySelector(".auth-panel .tabs").classList.remove("hidden");setMode("login");}
$("forgotPasswordBtn").onclick=()=>{$("authForm").classList.add("hidden");$("recoveryRequestForm").classList.remove("hidden");$("forgotPasswordBtn").classList.add("hidden");$("recoveryMethod").onchange();say("اختر البريد أو رقم الهاتف لإرسال رمز استعادة كلمة المرور.");};
$("recoveryMethod").onchange=()=>{const phone=$("recoveryMethod").value==="phone";$("recoveryEmailWrap").classList.toggle("hidden",phone);$("recoveryPhoneWrap").classList.toggle("hidden",!phone);$("recoveryChannelWrap").classList.toggle("hidden",!phone);$("recoveryEmail").required=!phone;$("recoveryPhone").required=phone;$("recoveryCode").maxLength=phone?6:8;$("recoveryCode").pattern=phone?"[0-9]{6}":"[0-9]{8}";};
$("cancelRecoveryRequest").onclick=()=>{$("recoveryRequestForm").classList.add("hidden");$("authForm").classList.remove("hidden");$("forgotPasswordBtn").classList.remove("hidden");say("");};$("backRecoveryRequest").onclick=()=>{$("recoveryCodeForm").classList.add("hidden");$("recoveryRequestForm").classList.remove("hidden");say("");};
let recoveryPhoneValue="",recoveryEmailValue="",recoveryOtpMethod="",recoveryOtpChannel="sms";
$("recoveryRequestForm").onsubmit=async e=>{e.preventDefault();const b=$("sendRecoveryCode");b.disabled=true;try{if($("recoveryMethod").value==="email"){recoveryOtpMethod="email";recoveryEmailValue=$("recoveryEmail").value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmailValue))throw new Error("أدخل البريد الإلكتروني الصحيح.");const {error}=await db.auth.signInWithOtp({email:recoveryEmailValue,options:{shouldCreateUser:false}});if(error)throw error;}else{recoveryOtpMethod="phone";recoveryPhoneValue=normalizeJordanPhone($("recoveryPhone").value);recoveryOtpChannel=$("recoveryChannel").value;const {error}=await db.auth.signInWithOtp({phone:recoveryPhoneValue,options:{shouldCreateUser:false,channel:recoveryOtpChannel}});if(error)throw error;}$("recoveryRequestForm").classList.add("hidden");$("recoveryCodeForm").classList.remove("hidden");say("إذا كانت وسيلة الاتصال مرتبطة بحساب المالك، سيصلها رمز التحقق.");}catch(err){say(err.message||"تعذر إرسال رمز الاستعادة. تحقق من إعداد مزود الرسائل.",true);}finally{startOtpCooldown(b);}};
$("recoveryCodeForm").onsubmit=async e=>{e.preventDefault();const b=$("verifyRecoveryCode"),token=$("recoveryCode").value.trim();if(recoveryOtpMethod==="email"?!/^\d{8}$/.test(token):!/^\d{6}$/.test(token)){say(recoveryOtpMethod==="email"?"أدخل رمز البريد المكوّن من 8 أرقام.":"أدخل رمز الهاتف المكوّن من 6 أرقام.",true);return;}b.disabled=true;try{let data,error;if(recoveryOtpMethod==="email"){({data,error}=await db.auth.verifyOtp({email:recoveryEmailValue,token,type:"email"}));}else{({data,error}=await db.auth.verifyOtp({phone:recoveryPhoneValue,token,type:"sms"}));}if(error)throw error;if(data.user?.id!==OWNER_UID){await db.auth.signOut();throw new Error("وسيلة الاتصال هذه ليست مرتبطة بحساب مالك المنصة.");}const {data:profile,error:profileError}=await db.from("profiles").select("role").eq("id",OWNER_UID).maybeSingle();if(profileError)throw profileError;if(profile?.role!=="admin")throw new Error("حساب المالك غير مخوّل.");currentUser=data.user;showRecovery();}catch(err){say(err.message||"الرمز غير صحيح أو منتهي الصلاحية.",true);}finally{b.disabled=false;}};
$("cancelRecoveryBtn").onclick=hideRecovery;
$("phoneLoginToggle").classList.add("hidden");
$("backToEmailLogin").onclick=()=>{$("phoneLoginForm").classList.add("hidden");$("authForm").classList.remove("hidden");$("forgotPasswordBtn").classList.remove("hidden");$("phoneLoginToggle").classList.remove("hidden");document.querySelector(".auth-panel .tabs").classList.remove("hidden");};
$("sendLoginOtp").onclick=async()=>{const phone=$("phoneLoginNumber").value.trim();if(!/^\+[1-9]\d{7,14}$/.test(phone)){say("اكتب الرقم بالصيغة الدولية مثل +962778321441",true);return;}const b=$("sendLoginOtp");b.disabled=true;try{const {error}=await db.auth.signInWithOtp({phone,options:{shouldCreateUser:false}});if(error)throw error;say("تم طلب رمز الدخول. افحص رسائل SMS.");}catch(e){const m=String(e.message||"");if(m.includes("Signups not allowed for otp")){say("هذا الرقم غير مربوط بحساب المدير بعد. ارجع لتسجيل الدخول بالبريد وكلمة المرور أولاً، ثم افتح لوحة المدير > أمان حساب المدير، واربط الرقم وأكّد رمز phone_change. لا يمكن استخدام دخول الهاتف قبل إكمال الربط.",true);}else{say(m||"تعذر إرسال الرمز. تحقق من إعداد مزود SMS.",true);}}finally{startOtpCooldown(b);}};
$("phoneLoginForm").onsubmit=async e=>{e.preventDefault();const phone=$("phoneLoginNumber").value.trim(),token=$("phoneLoginOtp").value.trim();try{const {data,error}=await db.auth.verifyOtp({phone,token,type:"sms"});if(error)throw error;await loadSession(data.session);}catch(err){say(err.message||"رمز غير صحيح أو منتهي.",true);}};
$("linkPhoneForm").onsubmit=async e=>{e.preventDefault();const phone=$("adminPhoneNumber").value.trim();if(!/^\+[1-9]\d{7,14}$/.test(phone)){ $("phoneLinkMessage").textContent="اكتب الرقم بالصيغة الدولية.";return;}const b=$("sendPhoneChangeOtp");b.disabled=true;try{const {error}=await db.auth.updateUser({phone});if(error)throw error;$("verifyPhoneChangeForm").classList.remove("hidden");$("phoneLinkMessage").textContent="أرسلنا رمز تأكيد إلى الهاتف. أدخله هنا لإكمال الربط."; }catch(err){$("phoneLinkMessage").textContent=err.message||"تعذر إرسال رمز الربط.";}finally{startOtpCooldown(b);}};
$("verifyPhoneChangeForm").onsubmit=async e=>{e.preventDefault();const phone=$("adminPhoneNumber").value.trim(),token=$("phoneChangeOtp").value.trim();const b=e.submitter;b.disabled=true;try{const {error}=await db.auth.verifyOtp({phone,token,type:"phone_change"});if(error)throw error;$("phoneLinkMessage").textContent="تم تأكيد ربط رقم الهاتف بالحساب الحالي."; $("verifyPhoneChangeForm").classList.add("hidden");}catch(err){$("phoneLinkMessage").textContent=err.message||"تعذر تأكيد الرمز.";}finally{b.disabled=false;}};
$("recoveryForm").onsubmit=async e=>{e.preventDefault();const password=$("newPassword").value,confirm=$("confirmNewPassword").value;if(password.length<12){say("كلمة المرور يجب أن تكون 12 حرفاً على الأقل.",true);return;}if(passwordStrength(password)<4){say("استخدم حروفاً كبيرة وصغيرة ورقماً ورمزاً لتقوية كلمة المرور.",true);return;}if(password!==confirm){say("تأكيد كلمة المرور غير مطابق.",true);return;}if(currentUser?.id!==OWNER_UID){say("لا يمكن إنشاء كلمة مرور إلا لحساب المالك بعد التحقق.",true);return;}const btn=$("savePasswordBtn");btn.disabled=true;try{const {error}=await db.auth.updateUser({password});if(error)throw error;say("تم إنشاء كلمة المرور وتحديث حساب المالك بنجاح.");$("newPassword").value="";$("confirmNewPassword").value="";await loadSession((await db.auth.getSession()).data.session);}catch(err){say(err.message||"تعذر حفظ كلمة المرور. أعد طلب رمز التحقق.",true);}finally{btn.disabled=false;}};
function setMode(next){mode=next;$("loginTab").classList.toggle("active",mode==="login");$("signupTab").classList.toggle("active",mode==="signup");$("fullNameWrap").classList.toggle("hidden",mode!=="signup");$("authSubmit").textContent=dict[lang][mode];$("authPassword").autocomplete=mode==="login"?"current-password":"new-password";say("");}
$("loginTab").onclick=()=>setMode("login");$("signupTab").onclick=()=>{location.href="./workspace.html";};
$("loginMethod").onchange=()=>{$("authEmailWrap").classList.toggle("hidden",$("loginMethod").value!=="email");$("authPhoneWrap").classList.toggle("hidden",$("loginMethod").value!=="phone");$("authEmail").required=$("loginMethod").value==="email";$("authPhone").required=$("loginMethod").value==="phone";};
$("authForm").onsubmit=async e=>{e.preventDefault();$("authSubmit").disabled=true;say("");try{const password=$("authPassword").value;let result;if($("loginMethod").value==="email"){const email=$("authEmail").value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error("أدخل البريد الإلكتروني الصحيح.");result=await db.auth.signInWithPassword({email,password});}else{const phone=normalizeJordanPhone($("authPhone").value);result=await db.auth.signInWithPassword({phone,password});}if(result.error)throw result.error;if(result.data.user?.id!==OWNER_UID){await db.auth.signOut();throw new Error("بيانات الدخول غير مخوّلة للمالك.");}await loadSession(result.data.session);}catch(err){say(err.message||"تعذر تسجيل الدخول. تحقق من البيانات وحاول مجدداً.",true);}finally{$("authSubmit").disabled=false;}};
function ownerGate(){
 let gate=$("ownerTwoStepGate");
 if(!gate){
  gate=document.createElement("section");gate.id="ownerTwoStepGate";gate.style.cssText="max-width:560px;margin:8vh auto;padding:28px;background:var(--panel,#fff);border:1px solid var(--border,#ddd);border-radius:18px;box-shadow:0 12px 40px #0001";
  gate.innerHTML='<h2>التحقق بخطوتين للمدير</h2><p>لن تُفتح لوحة الإدارة قبل تأكيد ملكية رقم الهاتف لهذه الجلسة.</p><label style="display:block;margin:14px 0">رقم الهاتف<input id="ownerGatePhone" type="tel" inputmode="tel" autocomplete="tel" value="" placeholder="07XXXXXXXX" style="display:block;width:100%;padding:12px;margin-top:6px"></label><label style="display:block;margin:14px 0">طريقة استلام الرمز<select id="ownerGateChannel" style="display:block;width:100%;padding:12px;margin-top:6px"><option value="sms">SMS</option><option value="whatsapp">WhatsApp</option></select></label><button id="ownerGateSend" class="primary" type="button">إرسال رمز التحقق</button><div id="ownerGateCodeBox" class="hidden"><label style="display:block;margin:14px 0">رمز التحقق<input id="ownerGateCode" inputmode="numeric" maxlength="6" autocomplete="one-time-code" style="display:block;width:100%;padding:12px;margin-top:6px"></label><button id="ownerGateVerify" class="primary" type="button">تأكيد الرمز وفتح لوحة الإدارة</button></div><p id="ownerGateMessage" role="status" aria-live="polite"></p><button id="ownerGateLogout" class="secondary" type="button">تسجيل الخروج</button>';
  $("dashboard").parentNode.insertBefore(gate,$("dashboard"));
  $("ownerGateLogout").onclick=signOut;
  $("ownerGateSend").onclick=async()=>{
   const b=$("ownerGateSend");if(b.disabled)return;b.disabled=true;$("ownerGateMessage").textContent="جارٍ طلب رمز التحقق...";
   try{
    const {data:{session}}=await db.auth.getSession();if(!session)throw new Error("انتهت الجلسة. سجّل الدخول مجدداً.");
    const phone=normalizeJordanPhone($("ownerGatePhone").value);$("ownerGatePhone").dataset.normalizedPhone=phone;
    const response=await fetch(SUPABASE_URL+"/functions/v1/send-phone-code",{method:"POST",headers:{Authorization:"Bearer "+session.access_token,apikey:SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({phone,channel:$("ownerGateChannel").value})});
    const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"تعذر إرسال رمز التحقق.");
    $("ownerGateCodeBox").classList.remove("hidden");$("ownerGateMessage").textContent="تم إرسال الرمز. أدخل الرمز المكوّن من 6 أرقام.";
   }catch(err){$("ownerGateMessage").textContent=err.message||"تعذر إرسال الرمز.";}finally{b.disabled=false;}
  };
  $("ownerGateVerify").onclick=async()=>{
   const b=$("ownerGateVerify"),code=$("ownerGateCode").value.trim();if(!/^\d{6}$/.test(code)){$("ownerGateMessage").textContent="أدخل رمزاً صحيحاً من 6 أرقام.";return;}b.disabled=true;
   try{
    const {data:{session}}=await db.auth.getSession();if(!session)throw new Error("انتهت الجلسة. سجّل الدخول مجدداً.");
    const response=await fetch(SUPABASE_URL+"/functions/v1/check-phone-code",{method:"POST",headers:{Authorization:"Bearer "+session.access_token,apikey:SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({phone:$("ownerGatePhone").dataset.normalizedPhone||normalizeJordanPhone($("ownerGatePhone").value),code})});
    const result=await response.json().catch(()=>({}));if(!response.ok||!result.verified)throw new Error(result.error||"تعذر تأكيد الرمز.");
    $("ownerGateMessage").textContent="تم التحقق بنجاح. جارٍ فتح لوحة الإدارة...";
    ownerPhoneVerified=true;
    await loadSession(session);
   }catch(err){$("ownerGateMessage").textContent=err.message||"رمز غير صحيح أو منتهي.";}finally{b.disabled=false;}
  };
 }
 const savedPhone=currentUser?.phone||"";if(savedPhone.startsWith("+9627"))$("ownerGatePhone").value="0"+savedPhone.slice(4);
 $("authView").classList.add("hidden");$("dashboard").classList.add("hidden");$("ownerTwoStepGate").classList.remove("hidden");$("logoutBtn").classList.remove("hidden");$("accountSettingsBtn").classList.add("hidden");
}
let ownerMfaFactorId=null,ownerMfaChallengeId=null,ownerMfaPendingResolve=null,mfaEnrollFactorId=null;
async function requireOwnerMfa(){
 const {data:factorData,error:factorError}=await db.auth.mfa.listFactors();if(factorError)throw factorError;
 const factor=(factorData?.totp||[]).find(x=>x.status==="verified");if(!factor)return true;
 const {data:aal,error:aalError}=await db.auth.mfa.getAuthenticatorAssuranceLevel();if(aalError)throw aalError;
 if(aal?.currentLevel==="aal2")return true;
 const {data:challenge,error:challengeError}=await db.auth.mfa.challenge({factorId:factor.id});if(challengeError)throw challengeError;
 ownerMfaFactorId=factor.id;ownerMfaChallengeId=challenge.id;
 $("authView").classList.add("hidden");$("waitingView").classList.add("hidden");$("dashboard").classList.add("hidden");$("ownerMfaGate").classList.remove("hidden");$("ownerMfaCode").value="";$("ownerMfaGateMsg").textContent="";
 return await new Promise(resolve=>{ownerMfaPendingResolve=resolve;});
}
$("ownerMfaChallengeForm").onsubmit=async e=>{e.preventDefault();const b=$("ownerMfaVerify"),code=$("ownerMfaCode").value.trim();if(!/^\d{6}$/.test(code))return;$("ownerMfaGateMsg").textContent="جارٍ التحقق...";b.disabled=true;try{const {error}=await db.auth.mfa.verify({factorId:ownerMfaFactorId,challengeId:ownerMfaChallengeId,code});if(error)throw error;const {data:{session}}=await db.auth.getSession();if(!session)throw new Error("انتهت الجلسة. سجّل الدخول مجدداً.");$("ownerMfaGate").classList.add("hidden");const done=ownerMfaPendingResolve;ownerMfaPendingResolve=null;done?.(true);}catch(err){$("ownerMfaGateMsg").textContent=err.message||"رمز المصادقة غير صحيح.";}finally{b.disabled=false;}};
$("ownerMfaCancel").onclick=async()=>{const done=ownerMfaPendingResolve;ownerMfaPendingResolve=null;await db.auth.signOut();currentUser=null;$("ownerMfaGate").classList.add("hidden");showAuth();done?.(false);};
async function loadSession(session){
 currentUser=session?.user||null;if(!currentUser){showAuth();return;}
 if(currentUser.id!==OWNER_UID){await db.auth.signOut();currentUser=null;showAuth();say("هذا الدخول مخصص لمالك المنصة فقط.",true);return;}
 const {data:profile,error}=await db.from("profiles").select("full_name,role").eq("id",currentUser.id).maybeSingle();if(error)throw error;
 if(!profile||profile.role!=="admin"){await db.auth.signOut();currentUser=null;showAuth();say("حساب المالك غير مخوّل بلوحة الإدارة.",true);return;}
 if(!(await requireOwnerMfa()))return;
 $("ownerMfaGate")?.classList.add("hidden");$("ownerTwoStepGate")?.classList.add("hidden");await showDashboard(profile);
}
function showAuth(){$("ownerTwoStepGate")?.classList.add("hidden");$("adminPhonePanel").classList.add("hidden");$("authView").classList.remove("hidden");$("authForm").classList.remove("hidden");$("emailOtpForm").classList.add("hidden");$("ownerOtpEntry").classList.add("hidden");$("recoveryForm").classList.add("hidden");$("recoveryRequestForm").classList.add("hidden");$("recoveryCodeForm").classList.add("hidden");$("forgotPasswordBtn").classList.remove("hidden");$("emailOtpToggle").classList.add("hidden");$("phoneLoginToggle").classList.add("hidden");$("loginMethod").onchange();$("waitingView").classList.add("hidden");$("dashboard").classList.add("hidden");$("logoutBtn").classList.add("hidden");$("accountSettingsBtn").classList.add("hidden");}
function showWaiting(){$("adminPhonePanel").classList.add("hidden");$("authView").classList.add("hidden");$("waitingView").classList.remove("hidden");$("dashboard").classList.add("hidden");$("logoutBtn").classList.remove("hidden");$("accountSettingsBtn").classList.add("hidden");}
async function showDashboard(profile){$("authView").classList.add("hidden");$("waitingView").classList.add("hidden");$("dashboard").classList.remove("hidden");$("logoutBtn").classList.remove("hidden");$("accountSettingsBtn").classList.remove("hidden");$("userLabel").textContent=profile.full_name||currentUser.phone||"مدير المنصة";$("adminPhonePanel").classList.remove("hidden");await refreshData();watchOwnerRequests();}
async function signOut(){ownerPhoneVerified=false;const growthFrame=document.querySelector("#ownerGrowthPanel iframe");if(growthFrame?.contentWindow)growthFrame.contentWindow.postMessage({type:"ahmad-owner-growth-signed-out"},location.origin);if(ownerRequestsChannel){await db.removeChannel(ownerRequestsChannel);ownerRequestsChannel=null;}await db.auth.signOut();currentUser=null;showAuth();}
$("logoutBtn").onclick=signOut;$("waitingLogout").onclick=signOut;
async function fetchAllRows(makeQuery,pageSize=500){let rows=[],offset=0;while(true){const {data,error}=await makeQuery().range(offset,offset+pageSize-1);if(error)return {data:null,error};const page=data||[];rows.push(...page);if(page.length<pageSize)break;offset+=pageSize;}return {data:rows,error:null};}
async function loadPlatformWalletSummary(){
 const status=$("platformWalletStatus"),rows=$("platformWalletRows");
 if(status)status.textContent="جارٍ جلب ملخص دفتر المحفظة…";
 if(rows)rows.innerHTML="";
 try{
  const {data,error}=await db.rpc("owner_platform_wallet_summary");
  if(error)throw error;
  if(!Array.isArray(data)||data.length===0){
   if(status)status.textContent="لا توجد تسويات أو دفعات مؤكدة مسجلة في دفتر المحفظة حتى الآن.";
   return;
  }
  if(status)status.textContent="تم تحميل بيانات دفتر المحفظة. الأرقام مبنية على الحركات المسجلة فقط.";
  if(rows)rows.innerHTML=data.map(x=>{
   const fmt=v=>Number(v||0).toLocaleString(lang==="ar"?"ar-JO":"en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
   return '<article class="stat-card"><span>العملة: '+esc(x.currency)+'</span><strong>'+esc(fmt(x.available_net))+' '+esc(x.currency)+'</strong><small>متاح بعد التسوية</small><div class="tiny muted" style="margin-top:8px">قيد التسوية: '+esc(fmt(x.pending_net))+' '+esc(x.currency)+'<br>إجمالي المقبوض: '+esc(fmt(x.gross_captured))+' '+esc(x.currency)+'<br>الرسوم: '+esc(fmt(x.processing_fees))+' · المسترد: '+esc(fmt(x.refunds))+'<br>المسحوب: '+esc(fmt(x.paid_out_net))+' '+esc(x.currency)+'</div></article>';
  }).join("");
 }catch(err){
  if(status)status.textContent="تعذر تحميل المحفظة: "+(err.message||"تحقق من صلاحية المالك.");
  console.warn("Platform wallet summary unavailable:",err);
 }
}
$("refreshPlatformWallet").onclick=loadPlatformWalletSummary;
async function refreshData(){try{const base=await Promise.all([db.from("plans").select("*").order("price"),db.from("customers").select("*").order("created_at",{ascending:false}),db.from("subscriptions").select("*,customers(full_name,email),plans(name)").order("created_at",{ascending:false}),db.from("payments").select("*,customers(full_name)").order("created_at",{ascending:false}),db.from("notifications").select("*,customers(full_name,email,phone)").order("scheduled_for",{ascending:false}),db.from("payment_requests").select("*").order("created_at",{ascending:false}),fetchAllRows(()=>db.from("organizations").select("*").order("created_at",{ascending:false})),db.from("addons").select("*").order("price_monthly"),fetchAllRows(()=>db.from("public_subscription_requests").select("*").order("created_at",{ascending:false})),fetchAllRows(()=>db.from("customer_requests").select("*,organizations(name,contact_email,contact_phone,whatsapp_phone)").order("created_at",{ascending:false})),fetchAllRows(()=>db.from("bookings").select("*,organizations(name)").order("starts_at",{ascending:false}))]);const labels=["الباقات","العملاء","الاشتراكات","المدفوعات","التنبيهات","طلبات الدفع","المؤسسات","الإضافات","طلبات الاشتراك العامة","طلبات العملاء","الحجوزات"];for(let i=0;i<base.length;i++){if(base[i].error)throw new Error(labels[i]+": "+base[i].error.message);} [plans,customers,subscriptions,payments,notifications,paymentRequests,organizations,addons,publicSubscriptionRequests,customerRequests,bookings]=base.map(r=>r.data||[]);const from=new Date(Date.now()-30*86400000).toISOString(),to=new Date().toISOString();const usage=await db.rpc("owner_ai_usage_summary",{p_from:from,p_to:to});ownerAiUsage=usage.error?null:(usage.data?.[0]||null);if(usage.error)console.warn("AI usage summary unavailable:",usage.error.message);renderAll();await loadPlatformWalletSummary();}catch(e){console.error(e);alert("تعذر تحميل البيانات: "+e.message);}}
$("refreshBtn").onclick=refreshData;
$("refreshInboxBtn").onclick=refreshData;
function dateDiff(date){if(!date)return 999;const a=new Date(date+"T00:00:00"),b=new Date();b.setHours(0,0,0,0);return Math.round((a-b)/86400000);}
function money(n){return "$"+Number(n||0).toFixed(2);}
let revenuePeriod="month";
function renderRevenueChart(){
 const chart=document.querySelector(".chart-lines"),axis=document.querySelector(".chart-y");if(!chart||!axis)return;
 const days={week:7,month:30,quarter:90,year:365}[revenuePeriod]||30;
 const end=new Date();end.setHours(23,59,59,999);const start=new Date(end);start.setDate(start.getDate()-days+1);start.setHours(0,0,0,0);
 const buckets=7,span=days/buckets,values=Array(buckets).fill(0),labels=[];
 for(const p of payments){if(p.status!=="paid"||!p.paid_at)continue;const d=new Date(p.paid_at);if(d<start||d>end)continue;const idx=Math.min(buckets-1,Math.floor((d-start)/(86400000*span)));values[idx]+=Number(p.amount)||0;}
 for(let i=0;i<buckets;i++){const d=new Date(start.getTime()+Math.round(i*span*86400000));labels.push(d.toLocaleDateString(lang==="ar"?"ar-JO":"en-US",{day:"numeric",month:"short"}));}
 const max=Math.max(...values,0),scale=max>0?max*1.2:1,pts=values.map((v,i)=>({x:12+i*616/(buckets-1),y:164-(v/scale)*142}));
 axis.innerHTML=Array.from({length:5},(_,i)=>'<span>'+money(scale*(4-i)/4).replace(".00","")+'</span>').join("");
 if(max===0){chart.innerHTML='<div class="chart-placeholder">لا توجد دفعات مدفوعة ضمن هذه الفترة</div><div class="chart-x">'+labels.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div>';return;}
 const points=pts.map(p=>p.x.toFixed(1)+","+p.y.toFixed(1)).join(" ");
 chart.innerHTML='<svg viewBox="0 0 640 180" role="img" aria-label="مخطط الإيرادات المسجلة" preserveAspectRatio="none"><defs><linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#2457c5" stop-opacity=".24"/><stop offset="100%" stop-color="#2457c5" stop-opacity="0"/></linearGradient></defs><polygon points="12,164 '+points+' 628,164" fill="url(#revenueFill)"/><polyline points="'+points+'" fill="none" stroke="#2457c5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+pts.map(p=>'<circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="4" fill="#2457c5" stroke="#fff" stroke-width="2"/>').join("")+'</svg><div class="chart-x">'+labels.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div>';
}
function renderLatestOverview(){
 const subBox=$("latestSubscriptionRows"),custBox=$("latestCustomerRows");
 if(subBox){const rows=subscriptions.slice().sort((a,b)=>new Date(b.created_at||b.start_date)-new Date(a.created_at||a.start_date)).slice(0,5);subBox.innerHTML=rows.map(s=>'<div class="latest-row"><b>'+esc(s.customers?.full_name||"عميل")+'</b><span>'+esc(s.plans?.name||"اشتراك")+'</span><small>'+esc(s.end_date||"—")+' · '+esc(s.status||"—")+'</small></div>').join("")||'<div class="empty-state"><span>▤</span><b>لا توجد اشتراكات مسجلة بعد</b><small>ستظهر الاشتراكات هنا عند إضافتها.</small></div>';}
 if(custBox){const rows=customers.slice().sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,5);custBox.innerHTML=rows.map(c=>'<div class="latest-row"><b>'+esc(c.full_name)+'</b><span>'+esc(c.country||"—")+'</span><small>'+esc(c.email||c.phone||"")+'</small></div>').join("")||'<div class="empty-state"><span>♙</span><b>لا يوجد عملاء بعد</b><small>ستظهر بيانات العملاء هنا بعد إضافتهم.</small></div>';}
}
function renderAll(){renderCustomerPlanFilter();const active=subscriptions.filter(s=>s.status==="active"&&dateDiff(s.end_date)>=0);const soon=active.filter(s=>dateDiff(s.end_date)<=2);const revenue=payments.filter(p=>p.status==="paid").reduce((n,p)=>n+Number(p.amount),0);$("totalCustomers").textContent=customers.length;$("activeSubs").textContent=active.length;$("expiring").textContent=soon.length;$("revenue").textContent=money(revenue);renderSelects();renderCustomers();renderPlans();renderSubscriptions();renderPayments();renderPaymentRequests();renderPublicSubscriptionRequests();renderCustomerRequests();renderInboxOrganizations();renderOwnerBookings();renderAlerts();renderOrganizations();renderRevenueChart();renderLatestOverview();renderInboxIndicators();}
function renderInboxIndicators(){const count=customerRequests.filter(r=>r.status==="new").length+publicSubscriptionRequests.filter(r=>r.status==="new").length+bookings.filter(b=>b.status==="pending").length;const nav=$("inboxNavBadge"),overview=$("inboxOverviewCount");if(nav){nav.textContent=String(count);nav.style.display=count?"inline-flex":"none";}if(overview){overview.textContent=count?count+" طلبات جديدة":"لا توجد طلبات جديدة";overview.classList.toggle("pending",count>0);overview.classList.toggle("active",count===0);}}
function renderSelects(){$("customerPlan").innerHTML=plans.filter(p=>p.is_active).map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · '+money(p.price)+'</option>').join("");$("paymentCustomer").innerHTML=customers.map(c=>'<option value="'+c.id+'">'+esc(c.full_name)+'</option>').join("");$("orgSubscriptionOrg").innerHTML=organizations.map(o=>'<option value="'+o.id+'">'+esc(o.name)+'</option>').join("");$("orgSubscriptionPlan").innerHTML=plans.filter(p=>p.is_active).map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · '+money(p.price)+'</option>').join("");renderPaymentSubscriptionOptions();}
function renderPaymentSubscriptionOptions(){const customerId=$("paymentCustomer").value;const rows=subscriptions.filter(s=>s.customer_id===customerId);$("paymentSubscription").innerHTML='<option value="">بدون ربط باشتراك</option>'+rows.map(s=>'<option value="'+s.id+'">'+esc(s.plans?.name||"اشتراك") +' · '+esc(s.start_date||"") +' – '+esc(s.end_date||"") +'</option>').join("");}
$("paymentCustomer").onchange=renderPaymentSubscriptionOptions;
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function countryFlag(value){
 const raw=String(value||"").trim(),key=raw.toLowerCase();
 const names={"jordan":"JO","الأردن":"JO","saudi":"SA","saudi arabia":"SA","السعودية":"SA","uae":"AE","emirates":"AE","الإمارات":"AE","qatar":"QA","قطر":"QA","kuwait":"KW","الكويت":"KW","bahrain":"BH","البحرين":"BH","oman":"OM","عمان":"OM","iraq":"IQ","العراق":"IQ","egypt":"EG","مصر":"EG","palestine":"PS","فلسطين":"PS","lebanon":"LB","لبنان":"LB","turkey":"TR","تركيا":"TR","united states":"US","usa":"US","america":"US","المملكة المتحدة":"GB","uk":"GB","united kingdom":"GB","canada":"CA","كندا":"CA","france":"FR","فرنسا":"FR","germany":"DE","ألمانيا":"DE","india":"IN","الهند":"IN","pakistan":"PK","باكستان":"PK","china":"CN","الصين":"CN","japan":"JP","اليابان":"JP"};
 const code=/^[a-z]{2}$/i.test(raw)?raw.toUpperCase():names[key];
 return code?String.fromCodePoint(...[...code].map(ch=>127397+ch.charCodeAt(0))):"🌐";
}
function renderCustomerPlanFilter(){
 const select=$("customerPlanFilter");if(!select)return;
 const selected=select.value||"all";
 select.innerHTML='<option value="all">كل الباقات</option>'+plans.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join("");
 select.value=plans.some(p=>p.id===selected)?selected:"all";
}
function renderCustomers(){
 const q=($("customerSearch")?.value||"").toLowerCase().trim(),statusFilter=$("customerStatusFilter")?.value||"all",planFilter=$("customerPlanFilter")?.value||"all";
 const active=subscriptions.filter(s=>s.status==="active"&&dateDiff(s.end_date)>=0);
 const soon=active.filter(s=>dateDiff(s.end_date)<=2);
 const monthStart=new Date();monthStart.setDate(1);monthStart.setHours(0,0,0,0);
 const monthRevenue=payments.filter(p=>p.status==="paid"&&new Date(p.paid_at||p.created_at)>=monthStart).reduce((sum,p)=>sum+(Number(p.amount)||0),0);
 if($("customerActiveCount"))$("customerActiveCount").textContent=String(active.length);
 if($("customerMonthRevenue"))$("customerMonthRevenue").textContent=money(monthRevenue);
 if($("customerExpiringCount"))$("customerExpiringCount").textContent=String(soon.length);
 const linkedOrgIds=new Set();
 const records=customers.map(customer=>{
  const org=organizations.find(o=>o.owner_user_id&&o.owner_user_id===customer.auth_user_id)||null;
  if(org)linkedOrgIds.add(org.id);
  return {customer,org};
 });
 organizations.filter(org=>!linkedOrgIds.has(org.id)).forEach(org=>records.push({customer:null,org}));
 const rows=records.filter(record=>{
  const {customer,org}=record;
  const s=subscriptions.find(x=>org?x.org_id===org.id:x.customer_id===customer?.id),d=s?dateDiff(s.end_date):999;
  const state=!s?"none":s.status==="active"?(d<0?"expired":d<=2?"expiring":"active"):s.status==="cancelled"?"cancelled":s.status==="expired"?"expired":"pending";
  const haystack=[org?.name,customer?.full_name,org?.contact_email,org?.contact_phone,customer?.email,customer?.phone,org?.country,customer?.country,org?.city,customer?.city,org?.industry,customer?.industry].filter(Boolean).join(" ").toLowerCase();
  return haystack.includes(q)&&(statusFilter==="all"||state===statusFilter)&&(planFilter==="all"||s?.plan_id===planFilter);
 }).map(record=>{
  const {customer,org}=record;
  const s=subscriptions.find(x=>org?x.org_id===org.id:x.customer_id===customer?.id),d=s?dateDiff(s.end_date):999;
  const state=!s?"بدون اشتراك":s.status==="active"?(d<0?"منتهي":d<=2?"ينتهي قريباً":"نشط"):s.status==="cancelled"?"ملغي":s.status==="expired"?"منتهي":"قيد الانتظار";
  const paid=payments.filter(p=>(customer&&p.customer_id===customer.id)||(org&&p.org_id===org.id)).filter(p=>p.status==="paid").reduce((sum,p)=>sum+(Number(p.amount)||0),0);
  const name=org?.name||customer?.full_name||"منشأة";
  const countryValue=org?.country||customer?.country||"غير محددة";
  const contact=org?.contact_email||customer?.email||org?.contact_phone||customer?.phone||"";
  const edit=customer?'<button type="button" class="secondary mini" data-edit-customer="'+customer.id+'">تعديل</button>':'<span class="muted">—</span>';
  return '<tr><td><b>'+esc(name)+'</b><small>'+esc(countryFlag(countryValue)+" "+countryValue)+'</small><small>'+esc(contact)+'</small></td><td>'+esc(s?.plans?.name||"—")+'</td><td><span class="state">'+esc(state)+'</span></td><td>'+esc(s?.end_date||"—")+'</td><td>'+money(paid)+'</td><td>'+edit+'</td></tr>';
 }).join("");
 $("customerRows").innerHTML=rows||'<tr><td colspan="6" class="muted">لا توجد نتائج مطابقة.</td></tr>';
}
$("customerSearch").oninput=renderCustomers;
$("customerStatusFilter").onchange=renderCustomers;
$("customerPlanFilter").onchange=renderCustomers;
$("customerRows").onclick=e=>{const b=e.target.closest("[data-edit-customer]");if(!b)return;const c=customers.find(x=>x.id===b.dataset.editCustomer);if(!c)return;const s=subscriptions.find(x=>x.customer_id===c.id);editingCustomerId=c.id;$("customerName").value=c.full_name||"";$("customerEmail").value=c.email||"";$("customerPhone").value=c.phone||"";$("customerCountry").value=c.country||"";$("customerCity").value=c.city||"";$("customerLanguage").value=c.preferred_language||"ar";$("customerIndustry").value=c.industry||"";if(s){$("customerPlan").value=s.plan_id||"";$("startDate").value=s.start_date||"";$("endDate").value=s.end_date||"";}$("customerSubmit").textContent="حفظ التعديلات";$("cancelCustomerEdit").classList.remove("hidden");$("customerForm").scrollIntoView({behavior:"smooth",block:"center"});};
$("cancelCustomerEdit").onclick=()=>{editingCustomerId=null;$("customerForm").reset();$("customerSubmit").textContent="إضافة العميل والاشتراك";$("cancelCustomerEdit").classList.add("hidden");$("startDate").value=new Date().toISOString().slice(0,10);$("endDate").value=new Date(Date.now()+30*86400000).toISOString().slice(0,10);};
$("customerForm").onsubmit=async e=>{e.preventDefault();const btn=$("customerSubmit");btn.disabled=true;try{const plan=plans.find(p=>p.id===$("customerPlan").value);if(!plan)throw new Error("اختر باقة صالحة أولاً.");const payload={full_name:$("customerName").value.trim(),email:$("customerEmail").value.trim()||null,phone:$("customerPhone").value.trim()||null,country:$("customerCountry").value.trim()||null,city:$("customerCity").value.trim()||null,preferred_language:$("customerLanguage").value||"ar",industry:$("customerIndustry").value.trim()||null};if(!payload.full_name)throw new Error("اكتب اسم العميل.");if($("endDate").value<$("startDate").value)throw new Error("تاريخ الانتهاء يجب أن يكون بعد تاريخ البداية.");const {data:savedCustomerId,error:saveError}=await db.rpc("save_customer_subscription",{p_customer_id:editingCustomerId||null,p_full_name:payload.full_name,p_email:payload.email,p_phone:payload.phone,p_country:payload.country,p_plan_id:plan.id,p_start_date:$("startDate").value,p_end_date:$("endDate").value});if(saveError)throw saveError;if(!savedCustomerId)throw new Error("لم يؤكد النظام حفظ العميل والاشتراك.");const {error:localizationError}=await db.from("customers").update({city:payload.city,preferred_language:payload.preferred_language,industry:payload.industry,updated_at:new Date().toISOString()}).eq("id",savedCustomerId);if(localizationError)throw localizationError;editingCustomerId=null;e.target.reset();$("customerSubmit").textContent="إضافة العميل والاشتراك";$("cancelCustomerEdit").classList.add("hidden");$("startDate").value=new Date().toISOString().slice(0,10);$("endDate").value=new Date(Date.now()+30*86400000).toISOString().slice(0,10);await refreshData();alert("تم حفظ بيانات العميل والاشتراك بنجاح.");}catch(err){alert("تعذر حفظ بيانات العميل: "+err.message);}finally{btn.disabled=false;}};

$("planForm").onsubmit=async e=>{e.preventDefault();const btn=$("planSubmit");const name=$("planName").value.trim(),price=Number($("planPrice").value),duration=Number($("planDuration").value),description=$("planDescription").value.trim();if(!name){alert("اكتب اسم الباقة.");return;}const allowedPlans={"starter":400,"professional":500,"business":600,"enterprise":700,"ultimate":1300};const validPrice=allowedPlans[name.toLowerCase()]===price;if(!Number.isFinite(price)||!validPrice){alert("تحقق من اسم الباقة وسعرها: Starter 400$، Growth 500$، Professional 600$، Business 700$، Enterprise 1300$.");return;}if(!Number.isInteger(duration)||duration<1||duration>3650){alert("أدخل مدة صحيحة بالأيام.");return;}btn.disabled=true;try{const payload={name,price,duration_days:duration,currency:"USD",description:description||null};const wasEditing=!!editingPlanId;const result=editingPlanId?await db.from("plans").update(payload).eq("id",editingPlanId):await db.from("plans").insert(payload);if(result.error)throw result.error;resetPlanForm();await refreshData();alert(wasEditing?"تم تحديث الباقة بنجاح.":"تمت إضافة الباقة بنجاح.");}catch(err){alert("تعذر حفظ الباقة: "+err.message);}finally{btn.disabled=false;}};
$("refreshPlansBtn").onclick=refreshData;
function resetPlanForm(){editingPlanId=null;$("planForm").reset();$("planDuration").value=30;$("planSubmit").textContent="إضافة باقة";$("cancelPlanEdit").classList.add("hidden");}
$("cancelPlanEdit").onclick=resetPlanForm;
function renderPlans(){$("planList").innerHTML=plans.map(p=>'<article><div class="plan-info"><b>'+esc(p.name)+'</b><small>'+esc(p.description||"")+'</small><small>'+Number(p.duration_days)+' يوم · '+(p.is_active?"مفعلة":"متوقفة")+'</small></div><strong>'+money(p.price)+'</strong><div class="plan-actions"><button type="button" class="secondary" data-edit-plan="'+p.id+'">تعديل</button> <button type="button" class="secondary" data-toggle-plan="'+p.id+'">'+(p.is_active?"إيقاف":"تفعيل")+'</button></div></article>').join("")||'<p class="muted">لا توجد باقات بعد.</p>';}
$("planList").onclick=async e=>{const edit=e.target.closest("[data-edit-plan]"),toggle=e.target.closest("[data-toggle-plan]");if(!edit&&!toggle)return;const id=(edit||toggle).dataset.editPlan||(edit||toggle).dataset.togglePlan,p=plans.find(x=>x.id===id);if(!p)return;try{if(toggle){const {error}=await db.from("plans").update({is_active:!p.is_active}).eq("id",id);if(error)throw error;await refreshData();}else{editingPlanId=id;$("planName").value=p.name||"";$("planPrice").value=p.price;$("planDuration").value=p.duration_days;$("planDescription").value=p.description||"";$("planSubmit").textContent="حفظ تعديلات الباقة";$("cancelPlanEdit").classList.remove("hidden");$("planForm").scrollIntoView({behavior:"smooth",block:"center"});}}catch(err){alert("تعذر تحديث الباقة: "+err.message);}};
function renderSubscriptions(){const rows=subscriptions.map(s=>{const status=s.status||"pending";const effectiveStatus=status==="active"&&s.end_date&&s.end_date<new Date().toISOString().slice(0,10)?"expired":status;const options=[["active","نشط"],["pending","قيد الانتظار"],["cancelled","ملغي"],["expired","منتهي"]].map(([v,l])=>'<option value="'+v+'" '+(effectiveStatus===v?"selected":"")+'>'+l+'</option>').join("");return '<tr><td><b>'+esc(s.customers?.full_name||"—")+'</b><small>'+esc(s.customers?.email||"")+'</small></td><td>'+esc(s.plans?.name||"—")+'</td><td>'+esc(s.start_date||"—")+'</td><td>'+esc(s.end_date||"—")+'</td><td>'+money(s.price)+'</td><td><select class="subscription-status" data-sub-status="'+s.id+'">'+options+'</select></td><td><button type="button" class="secondary mini" data-save-sub="'+s.id+'">حفظ الحالة</button> <button type="button" class="secondary mini" data-renew-sub="'+s.id+'">تجديد</button></td></tr>';}).join("");$("subscriptionRows").innerHTML=rows||'<tr><td colspan="7" class="muted">لا توجد اشتراكات مسجلة بعد.</td></tr>';}
$("subscriptionRows").onclick=async e=>{const save=e.target.closest("[data-save-sub]"),renew=e.target.closest("[data-renew-sub]");if(!save&&!renew)return;const id=(save||renew).dataset.saveSub||(save||renew).dataset.renewSub,s=subscriptions.find(x=>x.id===id);if(!s)return;const btn=save||renew;btn.disabled=true;try{if(save){const select=$("subscriptionRows").querySelector('[data-sub-status="'+id+'"]');if(select.value==="active"&&s.end_date&&s.end_date<new Date().toISOString().slice(0,10))throw new Error("لا يمكن تفعيل اشتراك انتهى تاريخه. استخدم زر التجديد أولاً.");const {error}=await db.from("subscriptions").update({status:select.value}).eq("id",id);if(error)throw error;}else{const {error}=await db.rpc("renew_subscription_secure",{p_subscription_id:id});if(error)throw error;}await refreshData();alert(save?"تم تحديث حالة الاشتراك.":"تم تجديد الاشتراك وتحديث تاريخ الانتهاء.");}catch(err){alert("تعذر تحديث الاشتراك: "+err.message);}finally{btn.disabled=false;}};
$("paymentForm").onsubmit=async e=>{e.preventDefault();const btn=e.submitter,amount=Number($("paymentAmount").value),status=$("paymentStatus").value,customerId=$("paymentCustomer").value;if(!customerId){alert("اختر العميل أولاً.");return;}if(!Number.isFinite(amount)||amount<=0){alert("أدخل مبلغاً أكبر من صفر.");return;}btn.disabled=true;try{const payload={customer_id:customerId,subscription_id:$("paymentSubscription").value||null,amount,currency:"USD",status,method:$("paymentMethod").value,reference:$("paymentReference").value.trim()||null,paid_at:status==="paid"?new Date().toISOString():null};const {error}=await db.from("payments").insert(payload);if(error)throw error;e.target.reset();await refreshData();}catch(err){alert("لم يتم تسجيل الحركة المالية: "+err.message);}finally{btn.disabled=false;}};
function renderPayments(){const paid=payments.filter(p=>p.status==="paid").reduce((sum,p)=>sum+Number(p.amount),0),pending=payments.filter(p=>p.status==="pending").reduce((sum,p)=>sum+Number(p.amount),0),refunded=payments.filter(p=>p.status==="refunded").reduce((sum,p)=>sum+Number(p.amount),0);$("paymentPaidTotal").textContent=money(paid);$("paymentPendingTotal").textContent=money(pending);$("paymentRefundedTotal").textContent=money(refunded);const labels={paid:"مدفوع",pending:"قيد الانتظار",failed:"فاشل",refunded:"مسترد"};$("paymentRows").innerHTML=payments.map(p=>{const options=["pending","paid","failed","refunded"].map(v=>'<option value="'+v+'" '+(p.status===v?"selected":"")+'">'+esc(labels[v])+'</option>').join("");return '<tr><td>'+esc(p.customers?.full_name||"—")+'</td><td>'+money(p.amount)+'</td><td><select data-payment-status="'+p.id+'">'+options+'</select></td><td>'+esc(p.method||"—")+'</td><td>'+esc(p.reference||"—")+'</td><td>'+new Date(p.paid_at||p.created_at).toLocaleDateString(lang==="ar"?"ar-JO":"en-US")+'</td><td><button type="button" class="secondary mini" data-save-payment="'+p.id+'">حفظ الحالة</button></td></tr>';}).join("")||'<tr><td colspan="7" class="muted">لا توجد حركات مالية.</td></tr>';}
$("paymentRows").onclick=async e=>{const btn=e.target.closest("[data-save-payment]");if(!btn)return;const id=btn.dataset.savePayment,p=payments.find(x=>x.id===id),select=$("paymentRows").querySelector('[data-payment-status="'+id+'"]');if(!p||!select)return;btn.disabled=true;try{const status=select.value,payload={status};if(status==="paid"&&!p.paid_at)payload.paid_at=new Date().toISOString();if(status==="pending"||status==="failed")payload.paid_at=null;const {error}=await db.from("payments").update(payload).eq("id",id);if(error)throw error;await refreshData();alert("تم تحديث حالة الحركة المالية.");}catch(err){alert("تعذر تحديث الحركة المالية: "+err.message);}finally{btn.disabled=false;}};
function renderPaymentRequests(){
 const labels={pending:"بانتظار التحقق",approved:"مقبول",rejected:"مرفوض"};
 $("paymentRequestRows").innerHTML=paymentRequests.map(r=>{
  const method=r.payment_method==="orange_money"?"Orange Money":"البنك الإسلامي الأردني";
  const lead=publicSubscriptionRequests.find(x=>String(x.email||x.contact||"").toLowerCase()===String(r.email||"").toLowerCase());
  const local=[r.country,r.city,r.preferred_language,lead?.selected_service].filter(Boolean).join(" · ")||"—";
  const actions=r.status==="pending"?'<button type="button" class="primary mini" data-approve-request="'+r.id+'">تأكيد وصول الحوالة وتفعيل الاشتراك</button> <button type="button" class="secondary mini" data-reject-request="'+r.id+'">رفض</button>':"—";
  return '<tr><td>'+esc(r.full_name)+'<small>'+esc(r.email)+' · '+esc(r.phone)+'</small></td><td>'+esc(local)+'</td><td>'+esc(r.plan_name)+'<small>'+money(r.amount)+'</small></td><td>'+esc(method)+'</td><td>'+esc(r.sender_name)+'<small>'+phoneAction(r.sender_phone)+'</small></td><td>'+esc(r.transfer_reference)+'</td><td>'+esc(labels[r.status]||r.status)+'</td><td>'+actions+'</td></tr>';
 }).join("")||'<tr><td colspan="8" class="muted">لا توجد طلبات اشتراك حتى الآن.</td></tr>';
}
$("refreshPaymentRequests").onclick=()=>refreshData();
$("paymentRequestRows").onclick=async e=>{
 const approve=e.target.closest("[data-approve-request]"),reject=e.target.closest("[data-reject-request]");
 if(!approve&&!reject)return;
 const id=(approve||reject).dataset.approveRequest||(approve||reject).dataset.rejectRequest;
 if(approve&&!confirm("هل تحققت بنفسك من وصول المبلغ كاملاً؟ عند التأكيد سيتم إنشاء العميل والاشتراك وتسجيل الدفعة كمدفوعة."))return;
 const btn=approve||reject;btn.disabled=true;
 try{
  if(approve){const {error}=await db.rpc("approve_payment_request",{p_request_id:id});if(error)throw error;}
  else{const {error}=await db.from("payment_requests").update({status:"rejected",reviewed_at:new Date().toISOString(),reviewed_by:currentUser.id}).eq("id",id).eq("status","pending");if(error)throw error;}
  await refreshData();alert(approve?"تم اعتماد الحوالة وإنشاء الاشتراك وتسجيل الدفعة.":"تم رفض طلب الاشتراك.");
 }catch(err){alert("تعذر معالجة الطلب: "+(err.message||"خطأ غير معروف"));}
 finally{btn.disabled=false;}
};
function whatsappNumber(phone){
 const raw=String(phone||"").trim();
 if(!raw)return "";
 const hasInternationalPrefix=raw.startsWith("+")||raw.startsWith("00");
 let digits=raw.replace(/\D/g,"");
 if(raw.startsWith("00"))digits=digits.slice(2);
 // Convert Jordanian local mobile numbers; accept international numbers from every country.
 else if(/^07[0-9]{8}$/.test(digits))digits="962"+digits.slice(1);
 else if(/^7[0-9]{8}$/.test(digits))digits="962"+digits;
 // A number with an explicit international prefix or country code is used as supplied.
 // A plain local number from another country cannot be resolved reliably without its country code.
 if(!hasInternationalPrefix && !/^962/.test(digits) && !/^9627[0-9]{8}$/.test(digits) && digits.length<10)return "";
 return digits.length>=8?digits:"";
}
function phoneAction(phone,label){
 const raw=String(phone||"").trim();
 const number=raw.replace(/[^0-9+]/g,"");
 return number?'<a class="phone-contact" href="tel:'+number+'" aria-label="الاتصال هاتفياً">'+(label||esc(raw))+'</a>':esc(raw||"—");
}
function whatsappAction(phone,label){
 const number=whatsappNumber(phone);
 return number?'<a class="whatsapp-contact" href="https://wa.me/'+number+'" target="_blank" rel="noopener noreferrer" aria-label="فتح محادثة واتساب مع العميل">'+(label||esc(phone))+'</a>':esc(phone||"—");
}
function renderPublicSubscriptionRequests(){ $("publicSubscriptionRequestRows").innerHTML=publicSubscriptionRequests.map(r=>'<tr><td><b>'+esc(r.full_name)+'</b><small>البريد: '+esc(r.email||r.contact||"—")+'</small><small>الهاتف: '+phoneAction(r.phone)+'</small><small>واتساب: '+whatsappAction(r.whatsapp)+'</small></td><td>'+esc([r.country,r.city].filter(Boolean).join(" · ")||"—")+'</td><td>'+esc(r.preferred_language||"—")+'</td><td>'+esc(r.selected_service||"—")+'</td><td>'+esc(r.requested_plan)+'</td><td><b>تفاصيل العمل:</b><div style="white-space:pre-wrap;min-width:220px">'+esc(r.business_details||r.message||"—")+'</div></td><td>'+new Date(r.created_at).toLocaleString("ar-JO")+'</td><td><select data-public-request-status="'+r.id+'"><option value="new" '+(r.status==="new"?"selected":"")+ '>جديد</option><option value="contacted" '+(r.status==="contacted"?"selected":"")+ '>تم التواصل</option><option value="closed" '+(r.status==="closed"?"selected":"")+ '>مغلق</option></select></td></tr>').join("")||'<tr><td colspan="8" class="muted">لا توجد طلبات جديدة من الموقع حالياً.</td></tr>';}
$("publicSubscriptionRequestRows").onchange=async e=>{const s=e.target.closest("[data-public-request-status]");if(!s)return;s.disabled=true;try{const {error}=await db.from("public_subscription_requests").update({status:s.value}).eq("id",s.dataset.publicRequestStatus);if(error)throw error;await refreshData();}catch(err){alert("تعذر تحديث حالة الطلب: "+err.message);s.disabled=false;}};
function contactActionLinks(org){
 const actions=[];
 if(org.contact_email)actions.push('<a href="mailto:'+esc(org.contact_email)+'">البريد</a>');
 if(org.contact_phone)actions.push('<a href="tel:'+esc(org.contact_phone)+'">اتصال</a>');
 if(org.whatsapp_phone)actions.push(whatsappAction(org.whatsapp_phone,"واتساب"));
 return actions.join(" · ")||"لم يضف العميل وسائل تواصل";
}
function renderInboxOrganizations(){
 $("inboxOrganizationRows").innerHTML=organizations.map(o=>'<tr><td><b>'+esc(o.name)+'</b><small>'+esc([o.country,o.industry].filter(Boolean).join(" · "))+'</small></td><td>'+contactActionLinks(o)+'</td><td>'+new Date(o.created_at).toLocaleString("ar-JO")+'</td></tr>').join("")||'<tr><td colspan="3" class="muted">لا توجد تسجيلات عملاء حتى الآن.</td></tr>';
}
function renderCustomerRequests(){
 $("customerRequestRows").innerHTML=customerRequests.map(r=>{
  const org=r.organizations||{};
  const status=r.status||"new";
  const options='<option value="new" '+(status==="new"?"selected":"")+' >جديد</option>'+
   '<option value="in_progress" '+(status==="in_progress"?"selected":"")+' >قيد المعالجة</option>'+
   '<option value="answered" '+(status==="answered"?"selected":"")+' >تم الرد</option>'+
   '<option value="closed" '+(status==="closed"?"selected":"")+' >مغلق</option>';
  return '<tr><td><b>'+esc(r.title)+'</b><small>'+esc(org.name||"مساحة عميل")+' · '+esc(r.request_type)+'</small><small>'+contactActionLinks(org)+'</small></td><td>'+esc(r.details)+'</td><td>'+new Date(r.created_at).toLocaleString("ar-JO")+'</td><td><select data-customer-request-status="'+r.id+'">'+options+'</select></td></tr>';
 }).join("")||'<tr><td colspan="4" class="muted">لا توجد طلبات من لوحات العملاء حالياً.</td></tr>';
}
$("customerRequestRows").onchange=async e=>{const s=e.target.closest("[data-customer-request-status]");if(!s)return;s.disabled=true;try{const {error}=await db.from("customer_requests").update({status:s.value,updated_at:new Date().toISOString()}).eq("id",s.dataset.customerRequestStatus);if(error)throw error;await refreshData();}catch(err){alert("تعذر تحديث حالة طلب العميل: "+err.message);s.disabled=false;}};
function renderOwnerBookings(){const labels={pending:"بانتظار التأكيد",confirmed:"مؤكد",cancelled:"ملغي",completed:"مكتمل",no_show:"لم يحضر"};$("ownerBookingRows").innerHTML=bookings.map(b=>'<tr><td><b>'+esc(b.customer_name)+'</b><small>'+esc(b.organizations?.name||"مساحة عميل")+' · '+phoneAction(b.contact)+'</small></td><td>'+new Date(b.starts_at).toLocaleString("ar-JO")+' – '+new Date(b.ends_at).toLocaleString("ar-JO")+'</td><td><select data-owner-booking-status="'+b.id+'"><option value="pending" '+(b.status==="pending"?"selected":"")+'>بانتظار التأكيد</option><option value="confirmed" '+(b.status==="confirmed"?"selected":"")+'>مؤكد</option><option value="cancelled" '+(b.status==="cancelled"?"selected":"")+'>ملغي</option><option value="completed" '+(b.status==="completed"?"selected":"")+'>مكتمل</option><option value="no_show" '+(b.status==="no_show"?"selected":"")+'>لم يحضر</option></select></td></tr>').join("")||'<tr><td colspan="3" class="muted">لا توجد حجوزات واردة من العملاء حالياً.</td></tr>';}
$("ownerBookingRows").onchange=async e=>{const s=e.target.closest("[data-owner-booking-status]");if(!s)return;s.disabled=true;try{const {error}=await db.from("bookings").update({status:s.value}).eq("id",s.dataset.ownerBookingStatus);if(error)throw error;await refreshData();}catch(err){alert("تعذر تحديث حالة الحجز: "+err.message);s.disabled=false;}};
let ownerRequestsChannel=null;
function watchOwnerRequests(){if(ownerRequestsChannel)return;ownerRequestsChannel=db.channel("owner-customer-request-inbox").on("postgres_changes",{event:"*",schema:"public",table:"customer_requests"},()=>refreshData()).on("postgres_changes",{event:"*",schema:"public",table:"public_subscription_requests"},()=>refreshData()).on("postgres_changes",{event:"*",schema:"public",table:"bookings"},()=>refreshData()).subscribe();}
function renderAlerts(){const list=notifications.slice().sort((a,b)=>new Date(a.scheduled_for)-new Date(b.scheduled_for));$("alertList").innerHTML=list.map(n=>{const when=new Date(n.scheduled_for).toLocaleString(lang==="ar"?"ar-JO":"en-US",{dateStyle:"medium",timeStyle:"short"});const state=n.sent_at?"تم الإرسال":"مجدول بانتظار الإرسال";return '<article><b>'+esc(n.customers?.full_name||"عميل") +'</b><span>'+esc(n.title)+' · '+esc(when)+' · '+state+'</span><small>'+esc(n.message)+'</small></article>';}).join("")||'<p class="muted">لا توجد تذكيرات مجدولة حالياً. سيضيف النظام تذكيراً تلقائياً قبل انتهاء الاشتراك بيومين.</p>';}

function settingsMessage(id,msg,error=false){const el=$(id);if(!el)return;el.textContent=msg;el.classList.toggle("error",!!error);}
function browserLabel(){return (navigator.userAgent||"متصفح غير معروف").slice(0,180);}
async function writeSecurityLog(action){if(!currentUser)return;try{const {error}=await db.from("security_logs").insert({user_id:currentUser.id,action,device:browserLabel()});if(error)console.error("Security log write failed:",error);}catch(error){console.error("Security log exception:",error);}}
function openSettingsTab(id){document.querySelectorAll(".settings-tab").forEach(b=>b.classList.toggle("active",b.dataset.settingsTab===id));document.querySelectorAll(".settings-section").forEach(s=>s.classList.toggle("hidden",s.id!==id));}
document.querySelectorAll(".settings-tab").forEach(b=>b.addEventListener("click",()=>openSettingsTab(b.dataset.settingsTab)));
$("accountSettingsBtn").onclick=()=>{const b=document.querySelector('[data-panel="settingsPanel"]');if(b)b.click();openSettingsTab("profileSettings");loadAccountSettings();};
let emergencyLockdownEnabled=false;
async function refreshEmergencyLockdown(){
 const status=$("lockdownStatus"),button=$("toggleEmergencyLockdown");if(!currentUser||currentUser.id!==OWNER_UID){status.textContent="يلزم دخول المالك.";button.disabled=true;return;}
 try{const {data,error}=await db.rpc("is_platform_lockdown_active");if(error)throw error;emergencyLockdownEnabled=data===true;status.textContent=emergencyLockdownEnabled?"قفل الطوارئ مفعّل حالياً — وصول العملاء متوقف.":"قفل الطوارئ غير مفعّل — المنصة تعمل بالوضع المعتاد.";button.textContent=emergencyLockdownEnabled?"إلغاء قفل الطوارئ":"تفعيل قفل الطوارئ";button.classList.toggle("danger-button",!emergencyLockdownEnabled);button.classList.toggle("secondary",emergencyLockdownEnabled);button.disabled=false;}catch(err){status.textContent="تعذر قراءة حالة القفل: "+err.message;button.disabled=true;}
}
$("toggleEmergencyLockdown").onclick=async()=>{const next=!emergencyLockdownEnabled;const warning=next?"سيتم حجب وصول العملاء والزوار إلى بيانات المنصة وإيقاف المساعد العام واستقبال طلبات الدفع. هل تريد المتابعة؟":"سيتم إعادة فتح وصول العملاء والزوار. هل تريد المتابعة؟";if(!confirm(warning))return;const b=$("toggleEmergencyLockdown");b.disabled=true;settingsMessage("lockdownSettingsMsg","جارٍ تحديث حالة القفل...");try{const {data,error}=await db.rpc("set_platform_lockdown",{p_enabled:next});if(error)throw error;emergencyLockdownEnabled=data?.lockdown_enabled===true;settingsMessage("lockdownSettingsMsg",emergencyLockdownEnabled?"تم تفعيل قفل الطوارئ.":"تم إلغاء قفل الطوارئ.");await refreshEmergencyLockdown();}catch(err){settingsMessage("lockdownSettingsMsg","تعذر تغيير حالة القفل: "+err.message,true);b.disabled=false;}};
async function refreshMfaSettings(){
 const status=$("mfaStatus"),start=$("startMfaEnroll");if(!currentUser||currentUser.id!==OWNER_UID){status.textContent="يلزم دخول المالك.";start.disabled=true;return;}
 try{const {data,error}=await db.auth.mfa.listFactors();if(error)throw error;const active=(data?.totp||[]).find(f=>f.status==="verified");if(active){status.textContent="المصادقة الثنائية مفعّلة ✓";start.classList.add("hidden");}else{status.textContent="المصادقة الثنائية غير مفعّلة.";start.classList.remove("hidden");}}catch(err){status.textContent="تعذر قراءة حالة MFA: "+err.message;start.disabled=true;}
}
$("startMfaEnroll").onclick=async()=>{const b=$("startMfaEnroll");b.disabled=true;settingsMessage("mfaSettingsMsg","جارٍ إنشاء مفتاح المصادقة...");try{const {data,error}=await db.auth.mfa.enroll({factorType:"totp",friendlyName:"AHMAD GLOBAL AI Owner"});if(error)throw error;mfaEnrollFactorId=data.id;$("mfaQrCode").src=data.totp.qr_code;$("mfaSecret").textContent=data.totp.secret;$("mfaEnrollPanel").classList.remove("hidden");settingsMessage("mfaSettingsMsg","امسح الرمز ثم أدخل الرمز الحالي لإتمام التفعيل.");}catch(err){settingsMessage("mfaSettingsMsg","تعذر بدء MFA: "+err.message,true);}finally{b.disabled=false;}};
$("mfaVerifyEnrollForm").onsubmit=async e=>{e.preventDefault();const b=$("verifyMfaEnroll"),code=$("mfaEnrollCode").value.trim();if(!/^\d{6}$/.test(code)){settingsMessage("mfaSettingsMsg","أدخل رمزاً من 6 أرقام.",true);return;}b.disabled=true;try{const {data:challenge,error:challengeError}=await db.auth.mfa.challenge({factorId:mfaEnrollFactorId});if(challengeError)throw challengeError;const {error}=await db.auth.mfa.verify({factorId:mfaEnrollFactorId,challengeId:challenge.id,code});if(error)throw error;$("mfaEnrollPanel").classList.add("hidden");$("mfaEnrollCode").value="";await writeSecurityLog("mfa_totp_enabled");settingsMessage("mfaSettingsMsg","تم تفعيل المصادقة الثنائية بنجاح. سيُطلب الرمز عند الدخول القادم.");await refreshMfaSettings();}catch(err){settingsMessage("mfaSettingsMsg","لم يتم تفعيل MFA: "+err.message,true);}finally{b.disabled=false;}};
async function loadAccountSettings(){
 if(!currentUser)return showAuth();
 const {data:p,error}=await db.from("profiles").select("full_name,phone,phone_verified,email_backup,language").eq("id",currentUser.id).maybeSingle();
 if(error){settingsMessage("profileSettingsMsg","تعذر تحميل بيانات الحساب: "+error.message,true);return;}
 $("settingsFullName").value=p?.full_name||"";
 $("settingsLanguage").value=p?.language||"ar";
 $("settingsCurrentEmail").value=currentUser.email||"";
 phoneStatusMarkup(p?.phone||currentUser.phone||"",!!(p?.phone_verified&&currentUser.phone_confirmed_at&&currentUser.phone));
 $("emailCurrentValue").value=currentUser.email||"";
 $("emailBackupValue").value=p?.email_backup||"";
 $("currentSessionInfo").textContent="الجلسة الحالية · "+browserLabel()+" · "+new Date().toLocaleString(lang==="ar"?"ar-JO":"en-US");
 await loadSecurityLogs();await refreshMfaSettings();await refreshEmergencyLockdown();
}
async function loadSecurityLogs(){
 const {data,error}=await db.from("security_logs").select("action,device,ip,created_at").eq("user_id",currentUser.id).order("created_at",{ascending:false}).limit(30);
 if(error){$("securityLogRows").innerHTML='<tr><td colspan="4">تعذر تحميل سجل الأمان: '+esc(error.message)+'</td></tr>';return;}
 const names={profile_updated:"تحديث المعلومات الشخصية",phone_change_requested:"طلب تغيير الهاتف",phone_verified:"توثيق الهاتف",phone_removed:"حذف الهاتف",email_change_requested:"طلب تغيير البريد",password_changed:"تغيير كلمة المرور",sign_out_others:"تسجيل الخروج من الأجهزة الأخرى",language_changed:"تغيير اللغة"};
 $("securityLogRows").innerHTML=(data||[]).map(x=>'<tr><td>'+esc(names[x.action]||x.action)+'</td><td>'+esc(x.device||"—")+'</td><td>'+esc(x.ip||"—")+'</td><td>'+new Date(x.created_at).toLocaleString(lang==="ar"?"ar-JO":"en-US")+'</td></tr>').join("")||'<tr><td colspan="4">لا توجد عمليات مسجلة بعد.</td></tr>';
}
$("profileSettingsForm").onsubmit=async e=>{e.preventDefault();const b=$("saveProfileSettings");b.disabled=true;settingsMessage("profileSettingsMsg","جارٍ الحفظ...");try{const language=$("settingsLanguage").value;const previousLanguage=lang;const {error}=await db.from("profiles").update({full_name:$("settingsFullName").value.trim(),language,updated_at:new Date().toISOString()}).eq("id",currentUser.id);if(error)throw error;lang=language;applyLang();await writeSecurityLog("profile_updated");if(language!==previousLanguage)await writeSecurityLog("language_changed");settingsMessage("profileSettingsMsg","تم حفظ معلومات الحساب بنجاح.");await loadSecurityLogs();}catch(err){settingsMessage("profileSettingsMsg","تعذر الحفظ: "+err.message,true);}finally{b.disabled=false;}};
let phoneOtpTimer=null,phoneCountdown=0,pendingSettingsPhone="",phoneWebOtpAbort=null;
function phoneDigits(){return [...document.querySelectorAll(".phone-otp-digit")].map(x=>x.value).join("");}
function setPhoneOtpValue(value){const digits=String(value||"").replace(/\D/g,"").slice(0,6);document.querySelectorAll(".phone-otp-digit").forEach((el,i)=>{el.value=digits[i]||"";});}
function phoneStatusMarkup(phone,verified){$("settingsCurrentPhone").value=verified?phone:"";$("phoneVerifiedState").innerHTML=verified?'<span class="phone-verified">موثّق ✓</span><strong dir="ltr">'+esc(phone)+'</strong>':'<span class="phone-unverified">لم يتم توثيق رقم هاتف بعد</span>'; $("removeVerifiedPhone").classList.toggle("hidden",!verified);$("changeVerifiedPhone").classList.toggle("hidden",!verified);}
function startPhoneCountdown(){phoneCountdown=60;$("resendSettingsPhoneOtp").disabled=true;clearInterval(phoneOtpTimer);$("phoneOtpCountdown").textContent="يمكن إعادة الإرسال بعد 60 ثانية";phoneOtpTimer=setInterval(()=>{phoneCountdown--;if(phoneCountdown<=0){clearInterval(phoneOtpTimer);$("phoneOtpCountdown").textContent="يمكنك إعادة إرسال الرمز الآن";$("resendSettingsPhoneOtp").disabled=false;}else $("phoneOtpCountdown").textContent="إعادة الإرسال بعد "+phoneCountdown+" ثانية";},1000);}
function normalizeSettingsPhone(){const code=$("settingsPhoneCode").value;let local=$("settingsPhoneLocal").value.replace(/\D/g,"");if(local.startsWith("0"))local=local.slice(1);if(!/^\d{7,12}$/.test(local))throw new Error("صيغة الرقم غير صحيحة");const phone=code+local;if(!/^\+[1-9]\d{7,14}$/.test(phone))throw new Error("صيغة الرقم غير صحيحة");return phone;}
async function startPhoneWebOtp(){try{if(!("OTPCredential" in window)||!navigator.credentials)return;phoneWebOtpAbort=new AbortController();const credential=await navigator.credentials.get({otp:{transport:["sms"]},signal:phoneWebOtpAbort.signal});if(credential?.code){setPhoneOtpValue(credential.code);$("verifySettingsPhoneOtp").click();}}catch(error){if(error?.name!=="AbortError")console.info("WebOTP autofill unavailable:",error);}}
async function sendSettingsPhoneOtp(){let phone;try{phone=normalizeSettingsPhone();}catch(error){settingsMessage("phoneSettingsMsg","صيغة الرقم غير صحيحة. أدخل الرقم المحلي بدون رمز الدولة، مثل 0791234567.",true);return;}const b=$("sendSettingsPhoneOtp");if(b.disabled)return;b.disabled=true;b.textContent="جارٍ الإرسال...";settingsMessage("phoneSettingsMsg","جارٍ طلب رمز التحقق من Supabase...");try{const {error}=await db.auth.updateUser({phone});if(error)throw error;pendingSettingsPhone=phone;$("phoneOtpBox").classList.remove("hidden");setPhoneOtpValue("");startPhoneCountdown();await writeSecurityLog("phone_change_requested");settingsMessage("phoneSettingsMsg","تم طلب الرمز. أدخل رمز SMS المكوّن من 6 أرقام.");startPhoneWebOtp();}catch(error){console.error("Phone OTP send failed:",error);await writeSecurityLog("phone_send_failed");const m=String(error?.message||"");const friendly=/already|registered|exists|unique/i.test(m)?"هذا الرقم مرتبط بحساب آخر":/rate|too many|429/i.test(m)?"تم تجاوز حد طلب الرموز. انتظر قبل إعادة المحاولة.":m||"تعذّر إرسال الرمز؛ راجع إعداد مزود SMS في Supabase.";settingsMessage("phoneSettingsMsg",friendly,true);}finally{b.disabled=false;b.textContent="إرسال رمز التحقق";}}
$("sendSettingsPhoneOtp").onclick=sendSettingsPhoneOtp;
$("resendSettingsPhoneOtp").onclick=sendSettingsPhoneOtp;
document.querySelectorAll(".phone-otp-digit").forEach((input,index,all)=>{input.addEventListener("input",()=>{const raw=input.value.replace(/\D/g,"");if(raw.length>1){setPhoneOtpValue(raw);if(phoneDigits().length===6)$("verifySettingsPhoneOtp").focus();return;}input.value=raw.slice(0,1);if(input.value&&all[index+1])all[index+1].focus();if(phoneDigits().length===6)$("verifySettingsPhoneOtp").focus();});input.addEventListener("keydown",e=>{if(e.key==="Backspace"&&!input.value&&all[index-1])all[index-1].focus();});input.addEventListener("paste",e=>{const pasted=(e.clipboardData||window.clipboardData).getData("text");if(pasted){e.preventDefault();setPhoneOtpValue(pasted);all[Math.min(pasted.replace(/\D/g,"").length,5)].focus();}});});
$("verifySettingsPhoneOtp").onclick=async()=>{const token=phoneDigits(),b=$("verifySettingsPhoneOtp");if(!/^\d{6}$/.test(token)){settingsMessage("phoneSettingsMsg","أدخل رمز التحقق المكوّن من 6 أرقام.",true);return;}if(b.disabled)return;b.disabled=true;try{const {data,error}=await db.auth.verifyOtp({phone:pendingSettingsPhone,token,type:"phone_change"});if(error)throw error;phoneWebOtpAbort?.abort();const {data:verifiedData,error:fetchError}=await db.auth.getUser();if(fetchError)throw fetchError;const verifiedUser=verifiedData.user;if(!verifiedUser?.phone_confirmed_at||verifiedUser.phone!==pendingSettingsPhone)throw new Error("لم يؤكد خادم المصادقة ملكية الرقم بعد.");currentUser=verifiedUser;const {data:sync,error:syncError}=await db.functions.invoke("phone-account-sync",{body:{action:"sync_verified_phone"}});if(syncError)throw syncError;if(sync?.error)throw new Error(sync.error);if(!sync?.success||sync.phone!==pendingSettingsPhone)throw new Error("لم يتم تأكيد حفظ التوثيق في قاعدة البيانات.");$("phoneOtpBox").classList.add("hidden");clearInterval(phoneOtpTimer);phoneStatusMarkup(sync.phone,true);$("settingsCurrentPhone").value=sync.phone;settingsMessage("phoneSettingsMsg","تم توثيق رقم الهاتف وحفظه في الحساب بنجاح ✓"+(sync.email_notification_sent?" وتم إرسال تنبيه البريد.":" تنبيه البريد يحتاج إضافة مفتاح Resend في أسرار Edge Functions."));await loadSecurityLogs();}catch(error){console.error("Phone OTP verification failed:",error);await writeSecurityLog("phone_verify_failed");const m=String(error?.message||"");let friendly=/expired|otp_expired/i.test(m)?"انتهت صلاحية الرمز، اطلب رمزًا جديدًا":/invalid|token|otp/i.test(m)?"الرمز غير صحيح، تحقّق من الأرقام وحاول مجددًا":/23505|already|registered|exists|unique/i.test(m)?"هذا الرقم مرتبط بحساب آخر":m||"فشل التحقق من الرمز.";settingsMessage("phoneSettingsMsg",friendly,true);}finally{b.disabled=false;}};
$("changeVerifiedPhone").onclick=()=>{$("settingsPhoneLocal").value="";$("phoneOtpBox").classList.add("hidden");settingsMessage("phoneSettingsMsg","أدخل الرقم الجديد. سيبقى الرقم الحالي فعّالاً حتى توثيق الرقم الجديد.");$("settingsPhoneLocal").focus();};
$("removeVerifiedPhone").onclick=async()=>{if(!confirm("هل تريد حذف رقم الهاتف الموثق من حسابك؟"))return;const b=$("removeVerifiedPhone");b.disabled=true;settingsMessage("phoneSettingsMsg","جارٍ حذف الرقم من المصادقة وقاعدة البيانات...");try{const {data,error}=await db.functions.invoke("phone-account-sync",{body:{action:"remove_phone"}});if(error)throw error;if(data?.error)throw new Error(data.error);if(!data?.success)throw new Error("لم يؤكد الخادم حذف الرقم.");const {data:userData}=await db.auth.getUser();currentUser=userData.user;phoneStatusMarkup("",false);$("settingsPhoneLocal").value="";settingsMessage("phoneSettingsMsg","تم حذف رقم الهاتف بنجاح."+(data.email_notification_sent?" وتم إرسال تنبيه إلى بريدك.":" تنبيه البريد يحتاج إضافة مفتاح Resend في أسرار Edge Functions."));await loadSecurityLogs();}catch(error){console.error("Phone removal failed:",error);settingsMessage("phoneSettingsMsg","فشل حذف الرقم: "+(error.message||"خطأ غير معروف"),true);}finally{b.disabled=false;}};
$("emailSettingsForm").onsubmit=async e=>{e.preventDefault();const b=$("saveEmailSettings"),old=$("emailConfirmPassword").value,newEmail=$("emailNewValue").value.trim(),backup=$("emailBackupValue").value.trim();if(newEmail.toLowerCase()===(currentUser.email||"").toLowerCase()){settingsMessage("emailSettingsMsg","هذا هو بريدك الحالي بالفعل.",true);return;}b.disabled=true;settingsMessage("emailSettingsMsg","جارٍ التحقق من كلمة المرور...");try{const {error:reauthError}=await db.auth.signInWithPassword({email:currentUser.email,password:old});if(reauthError)throw new Error("كلمة المرور الحالية غير صحيحة.");const {error}=await db.auth.updateUser({email:newEmail});if(error)throw error;const {error:be}=await db.from("profiles").update({email_backup:backup||null,updated_at:new Date().toISOString()}).eq("id",currentUser.id);if(be)throw be;await writeSecurityLog("email_change_requested");settingsMessage("emailSettingsMsg","تم إرسال طلب تغيير البريد. افتح رسالة التأكيد في البريد الجديد (وقد يُطلب تأكيد البريد القديم أيضاً). لا يتغير بريد الدخول قبل إتمام التأكيد.");$("emailConfirmPassword").value="";await loadSecurityLogs();}catch(err){settingsMessage("emailSettingsMsg","تعذر تغيير البريد: "+err.message,true);}finally{b.disabled=false;}};
function settingsPasswordScore(v){let n=0;if(v.length>=12)n++;if(/[a-z]/.test(v)&&/[A-Z]/.test(v))n++;if(/\d/.test(v))n++;if(/[^A-Za-z0-9]/.test(v))n++;$("settingsStrengthBar").style.width=(n*25)+"%";$("settingsStrengthText").textContent="قوة كلمة المرور: "+(["ضعيفة","مقبولة","جيدة","قوية","قوية جداً"][n]);return n;}
$("settingsNewPassword").oninput=()=>settingsPasswordScore($("settingsNewPassword").value);
$("passwordSettingsForm").onsubmit=async e=>{e.preventDefault();const newPassword=$("settingsNewPassword").value,confirmPassword=$("settingsConfirmPassword").value,b=$("saveSettingsPassword");if(newPassword!==confirmPassword){settingsMessage("passwordSettingsMsg","كلمتا السر غير متطابقتين. تأكد من الحقلين.",true);return;}if(newPassword.length<12){settingsMessage("passwordSettingsMsg","كلمة السر الجديدة يجب ألا تقل عن 12 حرفاً.",true);return;}if(settingsPasswordScore(newPassword)<4){settingsMessage("passwordSettingsMsg","استخدم حروفاً كبيرة وصغيرة ورقماً ورمزاً لتقوية كلمة السر.",true);return;}if(!currentUser||currentUser.id!==OWNER_UID){settingsMessage("passwordSettingsMsg","هذه الصفحة متاحة لمالك المنصة المسجّل دخوله فقط.",true);return;}b.disabled=true;settingsMessage("passwordSettingsMsg","جارٍ حفظ كلمة السر الجديدة...");try{const {data:{user},error:authError}=await db.auth.getUser();if(authError)throw authError;if(!user||user.id!==OWNER_UID){throw new Error("انتهت جلسة المالك أو لا تملك صلاحية تغيير كلمة السر.");}const {error}=await db.auth.updateUser({password:newPassword});if(error)throw error;await writeSecurityLog("password_changed");$("settingsNewPassword").value="";$("settingsConfirmPassword").value="";settingsMessage("passwordSettingsMsg","تم تغيير كلمة السر بنجاح");await loadSecurityLogs();}catch(err){settingsMessage("passwordSettingsMsg","تعذر تغيير كلمة السر: "+(err.message||"حدث خطأ غير متوقع."),true);}finally{b.disabled=false;}};
async function signOutOtherDevices(target){const b=target;b.disabled=true;try{const {error}=await db.auth.signOut({scope:"others"});if(error)throw error;await writeSecurityLog("sign_out_others");settingsMessage("sessionsSettingsMsg","تم تسجيل الخروج من الجلسات الأخرى.");await loadSecurityLogs();}catch(err){settingsMessage("sessionsSettingsMsg","تعذر إنهاء الجلسات الأخرى: "+err.message,true);}finally{b.disabled=false;}}
$("signOutOtherSessions").onclick=()=>signOutOtherDevices($("signOutOtherSessions"));
$("signOutAllSessions").onclick=async()=>{if(!confirm("سيتم إنهاء جلسة هذا الجهاز وجميع الجلسات الأخرى. ستحتاج إلى تسجيل الدخول مجدداً. هل تريد المتابعة؟"))return;const b=$("signOutAllSessions");b.disabled=true;try{await writeSecurityLog("sign_out_all_devices");const {error}=await db.auth.signOut({scope:"global"});if(error)throw error;currentUser=null;showAuth();}catch(err){settingsMessage("sessionsSettingsMsg","تعذر إنهاء جميع الجلسات: "+err.message,true);b.disabled=false;}};
$("settingsLanguage").onchange=()=>{};


const ENGINE_FLEET_ENDPOINT="https://ldqyfoydrlktvzgcxiqn.supabase.co/functions/v1/engine-fleet-control";
async function engineFleetRequest(method="GET",body=null){
 const {data,error}=await db.auth.getSession();
 if(error||!data?.session?.access_token)throw new Error("انتهت جلسة الدخول. سجّل الدخول مجدداً.");
 const response=await fetch(ENGINE_FLEET_ENDPOINT,{method,headers:{"Authorization":"Bearer "+data.session.access_token,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(payload.error||("فشل الطلب ("+response.status+")."));
 return payload;
}
function fleetSetText(id,value){const el=$(id);if(el)el.textContent=value;}
async function loadEngineFleetPanel(){
 const status=$("engineFleetStatus");if(status)status.textContent="جارٍ قراءة الإعدادات والطوابير الفعلية...";
 try{
  const data=await engineFleetRequest("GET");
  const f=data.fleet||{};
  fleetSetText("fleetDesiredState",f.enabled?"مفعّل":"متوقف");
  fleetSetText("fleetComponents",Array.isArray(f.component_manifest)?f.component_manifest.length:"—");
  fleetSetText("fleetDesiredWorkers",(f.min_workers??"—")+" / "+(f.max_workers??"—"));
  fleetSetText("fleetHealthSamples",data.latest_measured_health?(data.latest_measured_health.status+" · "+(data.latest_measured_health.active_workers??0)+" عامل مقاس"):"لا توجد قياسات بعد");
  $("fleetEnabled").value=String(!!f.enabled);
  $("fleetMinWorkers").value=f.min_workers??1;
  $("fleetMaxWorkers").value=f.max_workers??2;
  $("fleetMaxConcurrency").value=f.resource_limits?.max_concurrency??20;
  $("fleetMaxRetries").value=f.resource_limits?.max_retries??2;
  const names={fleet_interactive:"طلبات العملاء الفورية",fleet_operations:"مهام التشغيل",fleet_background:"التحليلات والمهام الثقيلة",fleet_dead_letter:"المهام المعزولة بعد الفشل"};
  const rows=Array.isArray(data.queue_metrics)?data.queue_metrics:[];
  $("fleetQueueRows").innerHTML=rows.map(q=>"<tr><td>"+esc(names[q.queue_name]||q.queue_name)+"</td><td>"+esc(String(q.queue_length??0))+"</td><td>"+esc(q.oldest_msg_age_sec==null?"—":String(q.oldest_msg_age_sec))+"</td></tr>").join("")||'<tr><td colspan="3">لا توجد بيانات للطوابير.</td></tr>';
  if(status)status.textContent="تم تحميل إعدادات المنظومة وقراءة أطوال الطوابير من قاعدة البيانات. أعداد العمال النشطين غير متاحة لعدم تشغيل عمال مستقلين بعد.";
 }catch(err){if(status)status.textContent="تعذر تحميل حالة المحركات: "+(err.message||String(err));}
}
$("engineFleetRefresh")?.addEventListener("click",loadEngineFleetPanel);
$("engineFleetConfigForm")?.addEventListener("submit",async e=>{
 e.preventDefault();const button=$("fleetSaveConfig");button.disabled=true;
 try{
  const payload=await engineFleetRequest("POST",{
   enabled:$("fleetEnabled").value==="true",
   min_workers:Number($("fleetMinWorkers").value),
   max_workers:Number($("fleetMaxWorkers").value),
   resource_limits:{max_concurrency:Number($("fleetMaxConcurrency").value),request_timeout_ms:45000,max_retries:Number($("fleetMaxRetries").value)}
  });
  $("engineFleetStatus").textContent="تم حفظ الإعدادات بنجاح. رقم الإصدار: "+payload.fleet.config_version+" — هذه إعدادات مطلوبة وليست عمالاً منشورين.";
  await loadEngineFleetPanel();
 }catch(err){$("engineFleetStatus").textContent="تعذر حفظ الإعدادات: "+(err.message||String(err));}
 finally{button.disabled=false;}
});
$("engineFleetQueueTest")?.addEventListener("click",async()=>{
 const button=$("engineFleetQueueTest");button.disabled=true;$("engineFleetTestResult").textContent="جارٍ اختبار الطابور...";
 try{
  const result=await engineFleetRequest("POST",{action:"queue_self_test"});
  $("engineFleetTestResult").textContent=JSON.stringify(result.queue_test,null,2);
  await loadEngineFleetPanel();
 }catch(err){$("engineFleetTestResult").textContent="فشل الاختبار: "+(err.message||String(err));}
 finally{button.disabled=false;}
});
window.addEventListener("message",async event=>{if(event.origin!==location.origin||event.data?.type!=="ahmad-owner-growth-ready")return;const frame=document.querySelector("#ownerGrowthPanel iframe");if(!frame||event.source!==frame.contentWindow)return;try{const {data,error}=await db.auth.getSession();const session=data?.session;if(error||!session||session.user?.id!==OWNER_UID)return;frame.contentWindow.postMessage({type:"ahmad-owner-growth-session",access_token:session.access_token,refresh_token:session.refresh_token},location.origin);}catch(e){console.error("Owner growth session bridge failed:",e);}});
function openDashboardPanel(panelId){const nav=document.querySelector(`.navtab[data-panel="${panelId}"]`);if(!nav)return;document.querySelectorAll(".navtab").forEach(b=>b.classList.toggle("active",b===nav));document.querySelectorAll(".content-panel").forEach(p=>p.classList.toggle("hidden",p.id!==panelId));if(panelId==="settingsPanel")loadAccountSettings();if(panelId==="engineFleetPanel")loadEngineFleetPanel();}document.querySelectorAll(".navtab").forEach(btn=>btn.onclick=()=>openDashboardPanel(btn.dataset.panel));document.querySelectorAll("[data-goto]").forEach(btn=>btn.addEventListener("click",()=>openDashboardPanel(btn.dataset.goto)));
document.querySelectorAll("[data-sidebar-logout]").forEach(btn=>btn.addEventListener("click",()=>$("logoutBtn").click()));
document.querySelectorAll(".chart-periods button").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".chart-periods button").forEach(item=>item.classList.toggle("active",item===btn));revenuePeriod=btn.dataset.period||"month";renderRevenueChart();}));
$("year").textContent=new Date().getFullYear();$("startDate").value=new Date().toISOString().slice(0,10);$("endDate").value=new Date(Date.now()+30*86400000).toISOString().slice(0,10);$("orgSubscriptionStart").value=new Date().toISOString().slice(0,10);$("orgSubscriptionEnd").value=new Date(Date.now()+30*86400000).toISOString().slice(0,10);
$("customerPlan").onchange=()=>{const p=plans.find(x=>x.id===$("customerPlan").value);if(p&&$("startDate").value){const d=new Date($("startDate").value+"T00:00:00");d.setDate(d.getDate()+p.duration_days);$("endDate").value=d.toISOString().slice(0,10);}};
$("startDate").onchange=()=>$("customerPlan").dispatchEvent(new Event("change"));
db.auth.onAuthStateChange((event,session)=>{if(event==="PASSWORD_RECOVERY"){currentUser=session?.user||null;if(currentUser?.id!==OWNER_UID){db.auth.signOut();currentUser=null;showAuth();say("رابط الاستعادة غير صالح لحساب المالك.",true);return;}showRecovery();return;}if(event==="SIGNED_OUT"||!session){currentUser=null;showAuth();}});
db.auth.getSession().then(({data})=>{if(data.session)loadSession(data.session).catch(e=>say(e.message,true));else showAuth();});
applyLang();
$("resendConfirmationBtn").onclick=async()=>{const email=$("authEmail").value.trim();if(!email){say("اكتب بريدك الإلكتروني أولاً.",true);$("authEmail").focus();return;}const b=$("resendConfirmationBtn");b.disabled=true;try{const {error}=await db.auth.resend({type:"signup",email,options:{emailRedirectTo:"https://aalazzam312-dot.github.io/ahmed-global-ai/"}});if(error)throw error;say("إذا كان الحساب بانتظار التأكيد، أُعيد إرسال رسالة التأكيد. افحص الوارد والرسائل غير المرغوب فيها.");}catch(e){say(e.message||"تعذر إعادة إرسال رسالة التأكيد.",true);}finally{b.disabled=false;}};


/* AI gateway chat — authenticated, streamed, and conversation-persisted */
const aiChatHistory=[];
let activeAiFeature="assistant",aiConversationId=null,aiAbortController=null;
function addAiChatMessage(role,content){
 const box=$("aiChatMessages"),item=document.createElement("div");
 item.className="ai-message "+role;item.textContent=content;
 box.appendChild(item);box.scrollTop=box.scrollHeight;return item;
}
function stopAiGeneration(){if(aiAbortController){aiAbortController.abort();aiAbortController=null;}}
async function sendAiChatMessage(){
 const input=$("aiChatInput"),button=$("sendAiMessage"),stop=$("stopAiMessage"),status=$("aiChatStatus");
 const content=input.value.trim();if(!content)return;
 if(!currentUser){status.textContent="سجّل الدخول أولاً لاستخدام الذكاء الاصطناعي.";return;}
 if(content.length>4000){status.textContent="الرسالة طويلة جداً. اختصرها ثم أعد المحاولة.";return;}
 const {data:sessionData,error:sessionError}=await db.auth.getSession();
 const accessToken=sessionData?.session?.access_token;
 if(sessionError||!accessToken){status.textContent="انتهت جلسة الدخول. سجّل الدخول مجدداً.";return;}
 aiChatHistory.push({role:"user",content});addAiChatMessage("user",content);input.value="";
 button.disabled=true;if(stop)stop.hidden=false;status.textContent="جارٍ الاتصال بالمساعد الذكي...";
 aiAbortController=new AbortController();
 const assistantNode=addAiChatMessage("assistant","");let answer="";
 try{
  const response=await fetch(SUPABASE_URL+"/functions/v1/ai-gateway",{
   method:"POST",
   headers:{"Content-Type":"application/json","apikey":SUPABASE_KEY,"Authorization":"Bearer "+accessToken},
   body:JSON.stringify({messages:aiChatHistory.slice(-12),system_id:activeAiFeature,conversation_id:aiConversationId}),
   signal:aiAbortController.signal
  });
  if(!response.ok){
   const payload=await response.json().catch(()=>({}));
   throw new Error(payload.error||"تعذر الاتصال بالبوابة الآمنة ("+response.status+").");
  }
  aiConversationId=response.headers.get("X-Conversation-Id")||aiConversationId;
  const qUsed=response.headers.get("X-AI-Quota-Used"),qLimit=response.headers.get("X-AI-Quota-Limit");
  const quotaText=qLimit&&qLimit!=="unlimited"?" — استهلاك الباقة: "+Number(qUsed||0).toLocaleString()+" / "+Number(qLimit).toLocaleString()+" رمز":"";
  if(!response.body)throw new Error("المتصفح لا يدعم استقبال الرد التدريجي.");
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="";
  while(true){
   const {value,done}=await reader.read();if(done)break;
   buffer+=decoder.decode(value,{stream:true});
   const events=buffer.split("\n\n");buffer=events.pop()||"";
   for(const event of events){
    for(const line of event.split("\n")){
     if(!line.startsWith("data:"))continue;
     const raw=line.slice(5).trim();if(!raw||raw==="[DONE]")continue;
     try{const part=JSON.parse(raw);const delta=part.choices?.[0]?.delta?.content;if(typeof delta==="string"){answer+=delta;assistantNode.textContent=answer;const box=$("aiChatMessages");box.scrollTop=box.scrollHeight;}}catch(_){}
    }
   }
  }
  if(!answer.trim())throw new Error("انتهى الاتصال دون وصول نص الرد.");
  aiChatHistory.push({role:"assistant",content:answer});
  status.textContent="اكتمل الرد من النموذج الذكي."+quotaText;
 }catch(err){
  if(err.name==="AbortError"){status.textContent="تم إيقاف التوليد.";if(!answer)assistantNode.remove();}
  else{const message=err.message||"حدث خطأ غير متوقع.";if(!answer)assistantNode.remove();addAiChatMessage("system","تعذر إكمال الطلب: "+message);status.textContent=message;}
 }finally{aiAbortController=null;button.disabled=false;if(stop)stop.hidden=true;input.focus();}
}
document.querySelectorAll("[data-ai-feature]").forEach(cardButton=>cardButton.addEventListener("click",()=>{
 const nextFeature=cardButton.dataset.aiFeature||"assistant";
 if(nextFeature!==activeAiFeature){aiConversationId=null;aiChatHistory.length=0;$("aiChatMessages").replaceChildren();addAiChatMessage("assistant","بدأت محادثة جديدة في النظام المحدد.");}
 activeAiFeature=nextFeature;
 const input=$("aiChatInput");
 $("aiChatStatus").textContent="تم اختيار النظام: "+(cardButton.dataset.aiLabel||"المساعد الذكي")+". اكتب طلبك لتشغيله.";
 input.placeholder="اكتب طلبك لخدمة "+(cardButton.dataset.aiLabel||"المساعد الذكي")+"...";
 input.focus();
}));
$("refreshAiUsage")?.addEventListener("click",async()=>{
 const body=$("aiUsageRows");if(!body)return;
 if(!currentUser||currentUser.id!==OWNER_UID){body.innerHTML="<tr><td colspan='4'>غير مصرح.</td></tr>";return;}
 body.innerHTML="<tr><td colspan='4'>جارٍ تحميل سجل الاستخدام...</td></tr>";
 try{
  const [{data:usage,error:usageError},{data:customersData,error:customersError}]=await Promise.all([
   db.from("ai_usage").select("customer_id,total_tokens,created_at,status").order("created_at",{ascending:false}).limit(100),
   db.from("customers").select("id,full_name")
  ]);
  if(usageError)throw usageError;if(customersError)throw customersError;
  const names=new Map((customersData||[]).map(c=>[c.id,c.full_name]));
  const grouped=new Map();
  for(const row of usage||[]){
   const key=row.customer_id;
   if(!grouped.has(key))grouped.set(key,{name:names.get(key)||"عميل غير معروف",requests:0,tokens:0,last:row.created_at});
   const item=grouped.get(key);if(row.status==="completed"){item.requests++;item.tokens+=Number(row.total_tokens)||0;}
   if(new Date(row.created_at)>new Date(item.last))item.last=row.created_at;
  }
  body.replaceChildren();
  if(!grouped.size){body.innerHTML="<tr><td colspan='4'>لا توجد طلبات مسجلة بعد.</td></tr>";return;}
  for(const item of grouped.values()){
   const tr=document.createElement("tr");
   [item.name,String(item.requests),item.tokens.toLocaleString(),new Date(item.last).toLocaleString()].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.appendChild(td);});
   body.appendChild(tr);
  }
 }catch(e){body.innerHTML="";const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=4;td.textContent="تعذر تحميل الاستهلاك: "+(e.message||"خطأ غير معروف");tr.appendChild(td);body.appendChild(tr);}
});
$("testAiProviders")?.addEventListener("click",async()=>{
 const status=$("aiAdminStatus");
 if(!currentUser||currentUser.id!==OWNER_UID){status.textContent="هذه العملية متاحة لمالك المنصة فقط.";return;}
 const button=$("testAiProviders");button.disabled=true;status.textContent="جارٍ فحص المزوّد الأساسي والاحتياطيين واحداً تلو الآخر...";
 try{
  const {data,error}=await db.functions.invoke("test-ai-providers",{body:{}});
  if(error)throw error;
  const providers=Array.isArray(data?.providers)?data.providers:[];
  if(!providers.length){status.textContent="لم تصل نتائج فحص المزوّدين. أعد المحاولة لاحقاً.";return;}
  const labels={primary:"الأساسي",fallback2:"الاحتياطي الأول",fallback3:"الاحتياطي الثاني"};
  const lines=providers.map(p=>{
   const name=labels[p.name]||p.name;
   if(!p.configured)return name+": غير مكتمل الإعداد — "+((p.missing_fields||[]).join("، ")||"بيانات إعداد ناقصة");
   if(p.ok)return name+": يعمل فعلياً ("+(p.model||"النموذج المحدد")+")";
   return name+": فشل الاختبار"+(p.http_status?" — HTTP "+p.http_status:"")+(p.error?" — "+p.error:"");
  });
  const healthy=Number(data.healthy_provider_count)||0;
  const configured=Number(data.ready_provider_count)||0;
  status.textContent="نتيجة فحص المحرك: "+healthy+" مزوّد يعمل من أصل "+configured+" مكتمل الإعداد. "+lines.join(" | ")+(data.tavily?.ok?" | البحث الخارجي يعمل.":data.tavily?.configured?" | البحث الخارجي لم يجتز الاختبار.":"");
 }catch(e){status.textContent="تعذر تنفيذ الاختبار: "+(e.message||"خطأ غير معروف")+". تأكد من تسجيل الدخول كمالك وأن الجلسة صالحة.";}
 finally{button.disabled=false;}
});
$("loadAiAdminSettings")?.addEventListener("click",async()=>{
 const status=$("aiAdminStatus"),systemsBox=$("aiAdminSystems"),plansBox=$("aiAdminPlans");
 if(!currentUser||currentUser.id!==OWNER_UID){status.textContent="هذه الإعدادات متاحة لمالك المنصة فقط.";return;}
 status.textContent="جارٍ تحميل الإعدادات...";
 try{
  const [{data:systems,error:se},{data:plans,error:pe},{data:limits,error:le}]=await Promise.all([
   db.from("ai_systems").select("id,name_key,description,system_prompt,is_active").order("name_key"),
   db.from("plans").select("id,name,ai_monthly_token_limit,ai_monthly_request_limit").order("price"),
   db.from("plan_limits").select("plan_id,monthly_token_limit,allowed_system_ids")
  ]);
  if(se)throw se;if(pe)throw pe;if(le)throw le;
  systemsBox.replaceChildren();plansBox.replaceChildren();
  for(const system of systems||[]){
   const card=document.createElement("article");card.className="system-card";
   const heading=document.createElement("h3");heading.textContent=system.name_key+" — "+system.description;
   const enabled=document.createElement("label");enabled.style.cssText="display:flex;gap:8px;align-items:center;margin:8px 0";
   const toggle=document.createElement("input");toggle.type="checkbox";toggle.checked=!!system.is_active;
   enabled.append(toggle,document.createTextNode("النظام مفعّل"));
   const prompt=document.createElement("textarea");prompt.rows=5;prompt.value=system.system_prompt;prompt.maxLength=12000;prompt.style.cssText="width:100%;margin:8px 0";
   const save=document.createElement("button");save.type="button";save.className="secondary mini";save.textContent="حفظ تعليمات النظام";
   save.addEventListener("click",async()=>{save.disabled=true;try{const {error}=await db.from("ai_systems").update({system_prompt:prompt.value,is_active:toggle.checked,updated_at:new Date().toISOString()}).eq("id",system.id);if(error)throw error;status.textContent="تم حفظ إعدادات "+system.name_key+".";}catch(e){status.textContent="تعذر الحفظ: "+(e.message||"خطأ");}finally{save.disabled=false;}});
   card.append(heading,enabled,prompt,save);systemsBox.append(card);
  }
  for(const plan of plans||[]){
   const card=document.createElement("article");card.className="system-card";
   const heading=document.createElement("h3");heading.textContent="باقة "+plan.name;
   const limit=document.createElement("input");limit.type="number";limit.min="0";limit.step="1000";limit.value=String((limits||[]).find(x=>x.plan_id===plan.id)?.monthly_token_limit??plan.ai_monthly_token_limit??100000);limit.style.width="100%";
   const save=document.createElement("button");save.type="button";save.className="secondary mini";save.textContent="حفظ الحد الشهري للرموز";
   save.addEventListener("click",async()=>{const n=Number(limit.value);if(!Number.isInteger(n)||n<0){status.textContent="أدخل رقماً صحيحاً للحد الشهري.";return;}save.disabled=true;try{const [{error:e1},{error:e2}]=await Promise.all([db.from("plans").update({ai_monthly_token_limit:n}).eq("id",plan.id),db.from("plan_limits").update({monthly_token_limit:n,updated_at:new Date().toISOString()}).eq("plan_id",plan.id)]);if(e1)throw e1;if(e2)throw e2;status.textContent="تم تحديث حد باقة "+plan.name+".";}catch(e){status.textContent="تعذر حفظ الحد: "+(e.message||"خطأ");}finally{save.disabled=false;}});
   const requestLimit=document.createElement("input");requestLimit.type="number";requestLimit.min="0";requestLimit.step="1";requestLimit.value=String(plan.ai_monthly_request_limit??100);requestLimit.style.width="100%";
   const saveRequests=document.createElement("button");saveRequests.type="button";saveRequests.className="secondary mini";saveRequests.textContent="حفظ حد عدد الطلبات";
   saveRequests.addEventListener("click",async()=>{const n=Number(requestLimit.value);if(!Number.isInteger(n)||n<0){status.textContent="أدخل عدداً صحيحاً لحد الطلبات.";return;}saveRequests.disabled=true;try{const {error}=await db.from("plans").update({ai_monthly_request_limit:n,updated_at:new Date().toISOString()}).eq("id",plan.id);if(error)throw error;status.textContent="تم تحديث حد الطلبات لباقة "+plan.name+".";}catch(e){status.textContent="تعذر حفظ حد الطلبات: "+(e.message||"خطأ");}finally{saveRequests.disabled=false;}});
   const systemWrap=document.createElement("div");systemWrap.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:10px 0";
   const row=(limits||[]).find(x=>x.plan_id===plan.id);
   const allowed=new Set(row?.allowed_system_ids||[]);
   for(const system of systems||[]){
    const label=document.createElement("label");label.style.cssText="display:flex;gap:6px;align-items:center;font-size:13px";
    const checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.value=system.id;checkbox.checked=allowed.has(system.id);
    label.append(checkbox,document.createTextNode(system.name_key));systemWrap.append(label);
   }
   const saveSystems=document.createElement("button");saveSystems.type="button";saveSystems.className="secondary mini";saveSystems.textContent="حفظ الأنظمة المسموحة";
   saveSystems.addEventListener("click",async()=>{const selected=[...systemWrap.querySelectorAll('input[type="checkbox"]:checked')].map(x=>x.value);if(!selected.length){status.textContent="يجب اختيار نظام واحد على الأقل.";return;}saveSystems.disabled=true;try{const [{error:e1},{error:e2}]=await Promise.all([db.from("plans").update({included_system_ids:selected,updated_at:new Date().toISOString()}).eq("id",plan.id),db.from("plan_limits").update({allowed_system_ids:selected,updated_at:new Date().toISOString()}).eq("plan_id",plan.id)]);if(e1)throw e1;if(e2)throw e2;status.textContent="تم تحديث الأنظمة المسموحة لباقة "+plan.name+"."; }catch(e){status.textContent="تعذر حفظ الأنظمة: "+(e.message||"خطأ");}finally{saveSystems.disabled=false;}});
   card.append(heading,document.createTextNode("الحد الشهري للرموز"),limit,save,document.createTextNode("الحد الشهري لعدد الطلبات"),requestLimit,saveRequests,document.createElement("hr"),document.createTextNode("الأنظمة المتاحة في هذه الباقة"),systemWrap,saveSystems);plansBox.append(card);
  }
  status.textContent="تم تحميل إعدادات الأنظمة والباقات.";
 }catch(e){status.textContent="تعذر تحميل الإعدادات: "+(e.message||"خطأ غير معروف");}
});
$("loadAiConversations")?.addEventListener("click",async()=>{
 const box=$("aiConversationHistory");box.replaceChildren();
 if(!currentUser){$("aiChatStatus").textContent="سجّل الدخول أولاً.";return;}
 $("aiChatStatus").textContent="جارٍ تحميل المحادثات السابقة...";
 try{
  const {data:conversations,error}=await db.from("ai_conversations").select("id,title,system_id,created_at").eq("user_id",currentUser.id).order("created_at",{ascending:false}).limit(30);
  if(error)throw error;
  for(const conversation of conversations||[]){
   const btn=document.createElement("button");btn.type="button";btn.className="secondary mini";btn.textContent=conversation.title+" — "+new Date(conversation.created_at).toLocaleDateString();
   btn.addEventListener("click",async()=>{
    try{
     const [{data:messages,error:me},{data:system,error:se}]=await Promise.all([
      db.rpc("read_my_ai_messages_encrypted",{p_conversation_id:conversation.id}),
      db.from("ai_systems").select("name_key").eq("id",conversation.system_id).maybeSingle()
     ]);
     if(me)throw me;if(se)throw se;
     aiConversationId=conversation.id;activeAiFeature=system?.name_key||"assistant";
     aiChatHistory.length=0;aiChatHistory.push(...(messages||[]));
     const chat=$("aiChatMessages");chat.replaceChildren();for(const m of messages||[])addAiChatMessage(m.role,m.content);
     $("aiChatStatus").textContent="تم فتح المحادثة السابقة.";
    }catch(e){$("aiChatStatus").textContent="تعذر فتح المحادثة: "+(e.message||"خطأ");}
   });
   box.append(btn);
  }
  $("aiChatStatus").textContent=(conversations||[]).length?"تم تحميل المحادثات السابقة. اختر محادثة لفتحها.":"لا توجد محادثات محفوظة بعد.";
 }catch(e){$("aiChatStatus").textContent="تعذر تحميل المحادثات: "+(e.message||"خطأ");}
});
$("sendAiMessage").addEventListener("click",sendAiChatMessage);
$("stopAiMessage")?.addEventListener("click",stopAiGeneration);
$("aiChatInput").addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();sendAiChatMessage();}});
$("clearAiChat").addEventListener("click",()=>{stopAiGeneration();aiConversationId=null;aiChatHistory.length=0;$("aiChatMessages").replaceChildren();addAiChatMessage("assistant","بدأنا محادثة جديدة. كيف أساعدك في أعمالك؟");$("aiChatStatus").textContent="محادثة جديدة — اكتب طلبك.";});

function renderOrganizations(){
 const rows=organizations.map(o=>{
  const sub=subscriptions.find(x=>x.org_id===o.id&&x.status==="active");
  return '<tr><td><b>'+esc(o.name)+'</b><small>'+esc(o.id)+'</small></td><td>'+esc(o.country||"—")+'</td><td>'+esc(o.industry||"—")+'</td><td><span class="state">'+esc(o.status)+'</span></td><td>'+esc(sub?.plans?.name||"بدون اشتراك")+(sub?" · حتى "+esc(sub.end_date||""):"")+'</td></tr>';
 }).join("");
 $("organizationRows").innerHTML=rows||'<tr><td colspan="5" class="muted">لا توجد مؤسسات مسجلة حتى الآن.</td></tr>';
 $("addonCatalogue").innerHTML=addons.map(a=>'<article><div class="plan-info"><b>'+esc(a.name)+'</b><small>إضافة شهرية · '+esc(a.currency)+'</small></div><strong>'+money(a.price_monthly)+'</strong><span class="state">'+(a.is_active?"متاحة":"متوقفة")+'</span></article>').join("")||'<p class="muted">لا توجد إضافات.</p>';
 if(ownerAiUsage){
  const cost=Number(ownerAiUsage.known_cost||0);
  $("ownerAiUsageSummary").textContent="آخر 30 يوماً: "+Number(ownerAiUsage.request_count||0)+" طلب · "+Number(ownerAiUsage.tokens_in||0).toLocaleString()+" رموز إدخال · "+Number(ownerAiUsage.tokens_out||0).toLocaleString()+" رموز إخراج · تكلفة معروفة "+money(cost)+" ("+Number(ownerAiUsage.cost_known_requests||0)+" طلبات ذات تكلفة محسوبة).";
 }else $("ownerAiUsageSummary").textContent="لا توجد بيانات استخدام كافية أو لم تُسجّل تكلفة المزوّد بعد.";
}
$("refreshOrganizations").onclick=refreshData;
$("orgSubscriptionForm").onsubmit=async e=>{
 e.preventDefault();const button=$("activateOrgSubscription");button.disabled=true;
 try{
  const {data,error}=await db.rpc("activate_org_subscription",{
   p_org_id:$("orgSubscriptionOrg").value,p_plan_id:$("orgSubscriptionPlan").value,
   p_start_date:$("orgSubscriptionStart").value,p_end_date:$("orgSubscriptionEnd").value,
   p_payment_method:$("orgPaymentMethod").value,p_payment_reference:$("orgPaymentReference").value.trim(),
   p_payment_verified:$("orgPaymentVerified").checked
  });
  if(error)throw error;
  $("orgPaymentReference").value="";$("orgPaymentVerified").checked=false;
  $("orgSubscriptionMessage").textContent="تم تسجيل الدفعة وتفعيل الاشتراك. المبلغ: "+money(data?.amount)+" "+(data?.currency||"USD");
  await refreshData();
 }catch(err){$("orgSubscriptionMessage").textContent=err.message||"تعذر تفعيل الاشتراك.";}
 finally{button.disabled=false;}
};
