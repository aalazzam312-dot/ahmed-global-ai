const SUPABASE_URL="https://ldqyfoydrlktvzgcxiqn.supabase.co";
const SUPABASE_KEY="sb_publishable_hiHjChyOou8HGC8-IdDsgg_YrAfyiG-";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage:window.sessionStorage,storageKey:"ahmed-global-ai-customer-session-v3",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
let currentUser=null,organizations=[],activeOrg=null,currentMemberships=[];
const show=(id,on=true)=>$(id).classList.toggle("hidden",!on);
const msg=(id,text,error=false)=>{$(id).textContent=text||"";$(id).className="notice"+(error?" error":"");};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function displayAuth(){show("auth");show("setup",false);show("workspace",false);show("logout",false);}
async function createWorkspace(data){
 const {data:org,error:orgErr}=await db.from("organizations").insert({name:data.name,country:data.country,industry:data.industry,language:data.language||"ar",owner_user_id:currentUser.id,status:"setup"}).select("*").single();
 if(orgErr)throw orgErr;
 const {error:memberErr}=await db.from("members").insert({org_id:org.id,user_id:currentUser.id,role:"customer_admin"});
 if(memberErr)throw memberErr;
 return org;
}
async function loadWorkspace(){
 const {data:{user},error}=await db.auth.getUser();if(error)throw error;currentUser=user;
 if(!user){displayAuth();return;}
 const {data:{session:authSession}}=await db.auth.getSession();
 const tokenPayload=authSession?.access_token?.split(".")[1];
 let currentSessionId=null;
 try{currentSessionId=JSON.parse(atob(tokenPayload.replace(/-/g,"+").replace(/_/g,"/"))).session_id||null;}catch(_){}
 let verified=false;
 if(currentSessionId){
  const {data:verifiedRow,error:verifiedErr}=await db.from("verified_sessions").select("session_id").eq("session_id",currentSessionId).maybeSingle();
  verified=!verifiedErr&&!!verifiedRow;
 }
 if(!verified){
  pendingSignupPhone=sessionStorage.getItem(pendingPhoneStorageKey)||user.phone||"";
  if(pendingSignupPhone){
   show("auth");show("setup",false);show("workspace",false);show("logout");
   $("signupForm").classList.add("hidden");$("loginForm").classList.add("hidden");$("otpForm").classList.add("hidden");$("phoneOtpForm").classList.remove("hidden");
   msg("authNotice","تم تأكيد البريد. يجب إكمال التحقق الثاني قبل فتح أي بيانات.");
   return;
  }
  show("auth");show("setup",false);show("workspace",false);show("logout");
  msg("authNotice","يلزم إكمال التحقق الثنائي قبل الوصول إلى المنصة.",true);
  return;
 }
 const {data:isOwner,error:ownerErr}=await db.rpc("is_admin");
 if(!ownerErr&&isOwner){
  show("auth");show("setup",false);show("workspace",false);show("logout");
  msg("authNotice","أنت داخل بحساب مالك المنصة. مساحة العملاء مخصصة لحساب شركة منفصل. سجّل الخروج من الزر بالأعلى، ثم أنشئ حساب العميل ببريد مختلف.");
  return;
 }
 show("auth",false);show("logout",true);
 const {data:members,error:memberErr}=await db.from("members").select("org_id,role").eq("user_id",user.id);
 if(memberErr)throw memberErr;
 currentMemberships=members||[];
 const ids=currentMemberships.map(m=>m.org_id);
 const {data:owned,error:ownedErr}=await db.from("organizations").select("*").eq("owner_user_id",user.id);
 if(ownedErr)throw ownedErr;
 const combined=[...(owned||[])];
 if(ids.length){const {data:joined,error:joinedErr}=await db.from("organizations").select("*").in("id",ids);if(joinedErr)throw joinedErr;for(const o of joined||[])if(!combined.some(x=>x.id===o.id))combined.push(o);}
 organizations=combined;
 if(!organizations.length){
   const meta=user.user_metadata||{};
   $("setupOrgName").value=meta.organization_name||"";
   $("setupCountry").value=meta.country||"";
   $("setupIndustry").value=meta.industry||"";
   show("setup");show("workspace",false);return;
 }
 activeOrg=organizations[0];renderWorkspace();await loadBookings();
}
function renderWorkspace(){
 show("setup",false);show("workspace");
 $("orgTitle").textContent=activeOrg.name;
 $("orgMeta").textContent=[activeOrg.country,activeOrg.industry,activeOrg.status].filter(Boolean).join(" • ");
 $("orgPicker").innerHTML=organizations.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.name)+'</option>').join("");
 $("orgPicker").value=activeOrg.id;
 const role=currentMemberships.find(m=>m.org_id===activeOrg.id)?.role||null;
 show("supportPanel",role==="customer_admin");
 if(role==="customer_admin") loadSupportGrants().catch(err=>msg("supportGrantNotice",err.message||"تعذر تحميل أذونات الدعم.",true));
}
async function loadSupportGrants(){
 if(!activeOrg||!currentMemberships.some(m=>m.org_id===activeOrg.id&&m.role==="customer_admin"))return;
 const {data,error}=await db.from("support_access_grants").select("id,purpose,granted_at,expires_at,revoked_at").eq("org_id",activeOrg.id).order("granted_at",{ascending:false}).limit(20);
 if(error)throw error;
 const list=$("supportGrantList");
 if(!data.length){list.textContent="لا توجد أذونات سابقة.";return;}
 list.innerHTML=data.map(g=>{
  const active=!g.revoked_at&&new Date(g.expires_at)>new Date();
  return '<div class="booking"><strong>'+esc(g.purpose)+'</strong><div class="muted">بدأ: '+new Date(g.granted_at).toLocaleString()+' · ينتهي: '+new Date(g.expires_at).toLocaleString()+'</div><div class="row"><small>'+ (active?"إذن ساري":"منتهي أو ملغي") +'</small>'+(active?'<button type="button" class="secondary" data-revoke-support="'+esc(g.id)+'">إلغاء الإذن</button>':"")+'</div></div>';
 }).join("");
 list.querySelectorAll("[data-revoke-support]").forEach(button=>button.onclick=async()=>{
  button.disabled=true;
  try{
   const {error}=await db.from("support_access_grants").update({revoked_at:new Date().toISOString()}).eq("id",button.dataset.revokeSupport).eq("org_id",activeOrg.id);
   if(error)throw error;
   msg("supportGrantNotice","تم إلغاء إذن الدعم.");
   await loadSupportGrants();
  }catch(err){msg("supportGrantNotice",err.message||"تعذر إلغاء الإذن.",true);button.disabled=false;}
 });
}
$("supportGrantForm").onsubmit=async e=>{
 e.preventDefault();
 if(!activeOrg||!currentUser)return;
 const button=$("supportGrantBtn");button.disabled=true;
 try{
  const hours=Number($("supportHours").value);
  if(![1,4,24].includes(hours))throw new Error("مدة الإذن غير صالحة.");
  const expires=new Date(Date.now()+hours*60*60*1000).toISOString();
  const {error}=await db.from("support_access_grants").insert({
   org_id:activeOrg.id,granted_by:currentUser.id,
   purpose:$("supportPurpose").value.trim(),expires_at:expires
  });
  if(error)throw error;
  $("supportPurpose").value="";
  msg("supportGrantNotice","تم منح إذن الدعم للمدة المحددة، ويمكنك إلغاؤه في أي وقت.");
  await loadSupportGrants();
 }catch(err){msg("supportGrantNotice",err.message||"تعذر منح إذن الدعم.",true);}
 finally{button.disabled=false;}
};
async function loadBookings(){
 if(!activeOrg)return;
 const {data,error}=await db.from("bookings").select("id,customer_name,contact,starts_at,ends_at,status").eq("org_id",activeOrg.id).order("starts_at",{ascending:true}).limit(100);
 if(error)throw error;
 $("bookingList").innerHTML=data.length?data.map(b=>'<div class="booking"><strong>'+esc(b.customer_name)+'</strong><div class="muted">'+esc(b.contact||"بدون رقم")+' · '+new Date(b.starts_at).toLocaleString()+' — '+new Date(b.ends_at).toLocaleString()+'</div><small>'+esc(b.status)+'</small></div>').join(""):"لا توجد حجوزات بعد.";
}
$("loginForm").onsubmit=async e=>{e.preventDefault();const b=$("loginBtn");b.disabled=true;try{pendingSignupEmail=$("loginEmail").value.trim().toLowerCase();pendingSignupPhone=$("loginPhone").value.trim();if(!/^\+[1-9]\d{7,14}$/.test(pendingSignupPhone))throw new Error("أدخل رقم الهاتف بصيغة دولية صحيحة.");pendingOtpType="email";sessionStorage.setItem(pendingTypeStorageKey,"email");const {error}=await db.auth.signInWithOtp({email:pendingSignupEmail,options:{shouldCreateUser:false}});if(error)throw error;sessionStorage.setItem(pendingEmailStorageKey,pendingSignupEmail);sessionStorage.setItem(pendingPhoneStorageKey,pendingSignupPhone);$("loginForm").classList.add("hidden");$("signupForm").classList.add("hidden");$("otpForm").classList.remove("hidden");msg("authNotice","أرسلنا رمز الدخول إلى بريدك الإلكتروني. أدخله للانتقال إلى التحقق الثاني.");startSignupOtpCooldown();}catch(err){msg("authNotice","تعذر إتمام الطلب. تحقق من البيانات أو حاول لاحقاً.",true);}finally{b.disabled=false;}};
let pendingSignupEmail="";
let pendingOtpType="signup";
let pendingPhoneChannel="sms";
let pendingSignupPhone="";
let pendingSignupPassword="";
let signupOtpCooldown=null;
const pendingPhoneStorageKey="ahmed-global-ai-pending-phone-v1";
const pendingEmailStorageKey="ahmed-global-ai-pending-email-v1";
const pendingTypeStorageKey="ahmed-global-ai-pending-type-v1";
function setupOtpGroup(id){
 const group=document.querySelector('[data-otp-group="'+id+'"]');if(!group)return;
 const cells=[...group.querySelectorAll(".otp-cell")],hidden=$(id);
 const sync=()=>hidden.value=cells.map(x=>x.value).join("");
 cells.forEach((cell,index)=>{
  cell.addEventListener("input",()=>{
   const digits=cell.value.replace(/\D/g,"");
   if(digits.length>1){digits.slice(0,6-index).split("").forEach((d,k)=>{if(cells[index+k])cells[index+k].value=d;});}
   else cell.value=digits.slice(-1);
   sync();if(cell.value&&cells[index+1])cells[index+1].focus();
  });
  cell.addEventListener("keydown",e=>{if(e.key==="Backspace"&&!cell.value&&cells[index-1])cells[index-1].focus();});
  cell.addEventListener("paste",e=>{const raw=(e.clipboardData||window.clipboardData).getData("text").replace(/\D/g,"").slice(0,6);if(raw){e.preventDefault();raw.split("").forEach((d,k)=>{if(cells[k])cells[k].value=d;});sync();cells[Math.min(raw.length,5)].focus();}});
 });
}
setupOtpGroup("signupOtp");setupOtpGroup("phoneOtp");
function clearOtpGroup(id){const group=document.querySelector('[data-otp-group="'+id+'"]');if(group)group.querySelectorAll(".otp-cell").forEach(x=>x.value="");$(id).value="";}
function signupMetadata(){return {full_name:$("fullName").value.trim(),organization_name:$("orgName").value.trim(),country:$("country").value.trim(),industry:$("industry").value.trim(),language:"ar"};}
function startSignupOtpCooldown(seconds=60){
 const button=$("resendOtpBtn");button.disabled=true;
 const until=Date.now()+seconds*1000;
 if(signupOtpCooldown)clearInterval(signupOtpCooldown);
 const tick=()=>{const left=Math.max(0,Math.ceil((until-Date.now())/1000));button.textContent=left?"إعادة إرسال الرمز ("+left+")":"إعادة إرسال الرمز";if(!left){button.disabled=false;clearInterval(signupOtpCooldown);signupOtpCooldown=null;}};
 tick();signupOtpCooldown=setInterval(tick,1000);
}
async function sendSignupOtp(){
 const email=$("signupEmail").value.trim().toLowerCase();
 const password=$("signupPassword").value;
 const phone=$("signupPhone").value.trim();
 if(!email)throw new Error("أدخل البريد الإلكتروني أولاً.");
 if(!/^\+[1-9]\d{7,14}$/.test(phone))throw new Error("أدخل رقم هاتف بصيغة دولية صحيحة، مثل +9627XXXXXXXX.");
 if(password.length<50)throw new Error("كلمة المرور يجب أن تكون 50 حرفاً على الأقل. عدد الأحرف المدخل: "+password.length);
 pendingSignupPassword=password;
 pendingSignupPhone=phone;
 
 const {data,error}=await db.auth.signUp({email,password,options:{data:signupMetadata()}});
 if(error)throw error;
 if(data?.session)throw new Error("تأكيد البريد غير مفعّل في إعدادات المشروع؛ لا يمكن إكمال تسجيل OTP بأمان قبل تفعيل تأكيد البريد.");
 pendingSignupEmail=email;
 sessionStorage.setItem(pendingPhoneStorageKey,phone);
 sessionStorage.setItem(pendingEmailStorageKey,email);
 sessionStorage.setItem(pendingTypeStorageKey,"signup");
 $("signupForm").classList.add("hidden");
 $("otpForm").classList.remove("hidden");
 document.querySelector('[data-otp-group="signupOtp"] .otp-cell')?.focus();
 msg("authNotice","أرسلنا رمز التحقق إلى بريدك. افحص الوارد والرسائل غير المرغوب فيها.");
 startSignupOtpCooldown();
}
$("signupForm").onsubmit=async e=>{e.preventDefault();const b=$("signupBtn");b.disabled=true;try{await sendSignupOtp();}catch(err){msg("authNotice",err.message||"تعذر إرسال رمز التحقق. حاول لاحقاً.",true);}finally{b.disabled=false;}};
$("resendOtpBtn").onclick=async()=>{
 const b=$("resendOtpBtn");b.disabled=true;
 try{
  if(!pendingSignupEmail)throw new Error("ارجع لخطوة التسجيل وأدخل بريدك من جديد.");
  const {error}=await db.auth.resend({type:"signup",email:pendingSignupEmail});
  if(error)throw error;
  msg("authNotice","تم طلب إعادة إرسال رمز التأكيد إلى بريدك. إذا وصلك رابط بدل الرمز، فإعداد قالب البريد في Supabase يحتاج إلى تحويله إلى رمز OTP.");
  startSignupOtpCooldown();
 }catch(err){msg("authNotice",err.message||"تعذر إعادة إرسال الرمز.",true);b.disabled=false;}
};
$("backToSignupBtn").onclick=()=>{$("otpForm").classList.add("hidden");$("signupForm").classList.remove("hidden");pendingSignupEmail="";clearOtpGroup("signupOtp");msg("authNotice","يمكنك تعديل بيانات التسجيل.");};
$("otpForm").onsubmit=async e=>{e.preventDefault();const b=$("verifyOtpBtn");b.disabled=true;try{
 const token=$("signupOtp").value.trim();
 const chosenPassword=pendingSignupPassword;
 if(pendingOtpType==="signup"&&chosenPassword.length<50)throw new Error("كلمة المرور يجب أن تكون 50 حرفاً على الأقل. عدد الأحرف المحفوظ: "+chosenPassword.length);
 if(!/^\d{6}$/.test(token))throw new Error("أدخل رمزاً صحيحاً مكوّناً من 6 أرقام.");
 const {data,error}=await db.auth.verifyOtp({email:pendingSignupEmail,token,type:pendingOtpType});
 if(error)throw error;
 if(!data.session)throw new Error("تم التحقق من البريد، لكن تعذر إنشاء جلسة الدخول. أعد المحاولة.");
 $("otpForm").classList.add("hidden");
 $("phoneOtpForm").classList.remove("hidden");
 $("phoneOtp").focus();
 msg("authNotice","تم تأكيد البريد. اختر SMS أو WhatsApp لإرسال رمز الخطوة الثانية.");
 }catch(err){msg("authNotice",err.message||"الرمز غير صحيح أو انتهت صلاحيته.",true);}finally{b.disabled=false;}};

function startPhoneOtpCooldown(seconds=60){
 const buttons=[$("resendPhoneOtpBtn"),$("sendSmsBtn"),$("sendWhatsappBtn")];buttons.forEach(b=>b.disabled=true);
 const until=Date.now()+seconds*1000;if(window.phoneOtpCooldown)clearInterval(window.phoneOtpCooldown);
 const tick=()=>{const left=Math.max(0,Math.ceil((until-Date.now())/1000));$("resendPhoneOtpBtn").textContent=left?"إعادة إرسال الرمز ("+left+")":"إعادة إرسال الرمز";if(!left){buttons.forEach(b=>b.disabled=false);clearInterval(window.phoneOtpCooldown);window.phoneOtpCooldown=null;}};
 tick();window.phoneOtpCooldown=setInterval(tick,1000);
}
async function requestPhoneCode(channel){
 const {data:{session}}=await db.auth.getSession();if(!session)throw new Error("انتهت جلسة الدخول. أعد تسجيل الدخول.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/send-phone-code",{method:"POST",headers:{Authorization:"Bearer "+session.access_token,apikey:SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({phone:pendingSignupPhone,channel})});
 const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"تعذر إرسال رمز الهاتف.");pendingPhoneChannel=channel;startPhoneOtpCooldown(Number(data.resend_after)||60);msg("authNotice","أرسلنا الرمز عبر "+(channel==="whatsapp"?"WhatsApp":"SMS")+" إلى الرقم المنتهي بـ "+data.phone_hint+".");
}
$("sendSmsBtn").onclick=async()=>{try{await requestPhoneCode("sms");}catch(err){msg("authNotice",err.message,true);}};
$("sendWhatsappBtn").onclick=async()=>{try{await requestPhoneCode("whatsapp");}catch(err){msg("authNotice",err.message+" يمكنك المحاولة عبر SMS.",true);}};
$("resendPhoneOtpBtn").onclick=async()=>{const b=$("resendPhoneOtpBtn");b.disabled=true;try{await requestPhoneCode(pendingPhoneChannel);}catch(err){msg("authNotice",err.message,true);}finally{b.disabled=false;}};
$("phoneOtpForm").onsubmit=async e=>{e.preventDefault();const b=$("verifyPhoneOtpBtn");b.disabled=true;try{
 const token=$("phoneOtp").value.trim();
 if(!/^\d{6}$/.test(token))throw new Error("أدخل رمز SMS صحيحاً من 6 أرقام.");
 const {data:{session}}=await db.auth.getSession();if(!session)throw new Error("انتهت جلسة الدخول.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/check-phone-code",{method:"POST",headers:{Authorization:"Bearer "+session.access_token,apikey:SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({phone:pendingSignupPhone,code:token})});
 const result=await response.json().catch(()=>({}));if(!response.ok||!result.verified)throw new Error(result.error||"تعذر تأكيد الهاتف.");
 pendingSignupPassword="";pendingSignupPhone="";sessionStorage.removeItem(pendingPhoneStorageKey);sessionStorage.removeItem(pendingEmailStorageKey);sessionStorage.removeItem(pendingTypeStorageKey);
 $("signupPassword").value="";
 $("phoneOtpForm").classList.add("hidden");
 await loadWorkspace();
 msg("workspaceNotice","تم تأكيد البريد ورقم الهاتف بنجاح وإنشاء الحساب.");
 }catch(err){msg("authNotice",err.message||"رمز SMS غير صحيح أو منتهي الصلاحية.",true);}finally{b.disabled=false;}};

$("setupForm").onsubmit=async e=>{e.preventDefault();try{activeOrg=await createWorkspace({name:$("setupOrgName").value.trim(),country:$("setupCountry").value.trim(),industry:$("setupIndustry").value.trim(),language:$("setupLanguage").value});organizations=[activeOrg];renderWorkspace();msg("workspaceNotice","تم إنشاء مساحة العمل وحفظها في قاعدة البيانات.");await loadBookings();}catch(err){msg("setupNotice",err.message||"تعذر إنشاء مساحة العمل.",true);}};
$("orgPicker").onchange=async()=>{activeOrg=organizations.find(o=>o.id===$("orgPicker").value)||organizations[0];renderWorkspace();if(typeof resetAiChat==="function")resetAiChat();try{await loadBookings();}catch(err){msg("workspaceNotice",err.message,true);}};
$("bookingForm").onsubmit=async e=>{e.preventDefault();if(!activeOrg)return;try{
 const start=new Date($("bookingStart").value),end=new Date($("bookingEnd").value);if(!(end>start))throw new Error("وقت نهاية الحجز يجب أن يكون بعد بدايته.");
 const {error}=await db.from("bookings").insert({org_id:activeOrg.id,customer_name:$("bookingName").value.trim(),contact:$("bookingContact").value.trim()||null,starts_at:start.toISOString(),ends_at:end.toISOString(),status:"pending"});
 if(error)throw error;$("bookingForm").reset();msg("workspaceNotice","تم حفظ الحجز.");await loadBookings();
 }catch(err){msg("workspaceNotice",err.code==="23P01"?"يوجد حجز آخر يتعارض مع هذا الوقت في مساحة العمل. اختر وقتاً مختلفاً.":(err.message||"تعذر حفظ الحجز."),true);}};
$("refreshBookings").onclick=()=>loadBookings().catch(e=>msg("workspaceNotice",e.message,true));
$("logout").onclick=async()=>{await db.auth.signOut();currentUser=null;pendingSignupPhone="";sessionStorage.removeItem(pendingPhoneStorageKey);sessionStorage.removeItem(pendingEmailStorageKey);sessionStorage.removeItem(pendingTypeStorageKey);displayAuth();};
db.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"){currentUser=null;displayAuth();}});
db.auth.getSession().then(({data,error})=>{if(error)throw error;if(data.session)return loadWorkspace();displayAuth();const savedEmail=sessionStorage.getItem(pendingEmailStorageKey);if(savedEmail){pendingSignupEmail=savedEmail;pendingSignupPhone=sessionStorage.getItem(pendingPhoneStorageKey)||"";pendingOtpType=sessionStorage.getItem(pendingTypeStorageKey)||"signup";$("signupForm").classList.add("hidden");$("phoneOtpForm").classList.add("hidden");$("otpForm").classList.remove("hidden");msg("authNotice","لديك تسجيل غير مكتمل. أدخل رمز البريد الذي وصلك أو أعد إرساله.");}}).catch(e=>msg("authNotice",e.message||"تعذر تحميل الحساب.",true));

let aiHistory=[],aiConversationId=null,aiAbortController=null;
function resetAiChat(){
 aiHistory=[];aiConversationId=null;
 const box=$("aiMessages");box.textContent="ابدأ محادثة جديدة.";
}
function addAiBubble(role,text){
 const box=$("aiMessages"),item=document.createElement("div");
 item.style.cssText="padding:10px 12px;margin:8px 0;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere;background:"+(role==="user"?"#f2f4f7":"#fff5f5");
 item.textContent=(role==="user"?"أنت: ":"المساعد: ")+text;
 box.appendChild(item);box.scrollTop=box.scrollHeight;return item;
}
$("aiSystem").onchange=resetAiChat;
$("aiStop").onclick=()=>{if(aiAbortController)aiAbortController.abort();};
$("aiForm").onsubmit=async e=>{
 e.preventDefault();
 if(!activeOrg){msg("aiNotice","اختر مساحة عمل أولاً.",true);return;}
 const textValue=$("aiInput").value.trim();if(!textValue)return;
 const {data:{session}}=await db.auth.getSession();if(!session){msg("aiNotice","انتهت الجلسة. سجّل الدخول مجدداً.",true);return;}
 const userMessage={role:"user",content:textValue};aiHistory.push(userMessage);addAiBubble("user",textValue);
 $("aiInput").value="";$("aiSend").disabled=true;show("aiStop");msg("aiNotice","جارٍ الاتصال بالمساعد...");
 const assistantNode=addAiBubble("assistant","جارٍ إعداد الرد...");
 aiAbortController=new AbortController();
 try{
  const response=await fetch(SUPABASE_URL+"/functions/v1/ai-gateway",{
   method:"POST",signal:aiAbortController.signal,
   headers:{"Authorization":"Bearer "+session.access_token,"apikey":SUPABASE_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({org_id:activeOrg.id,system_id:$("aiSystem").value,messages:aiHistory.slice(-12),conversation_id:aiConversationId})
  });
  if(!response.ok){
   const payload=await response.json().catch(()=>({}));
   throw new Error(payload.error||"تعذر تشغيل المساعد ("+response.status+").");
  }
  aiConversationId=response.headers.get("X-Conversation-Id")||aiConversationId;
  if(!response.body)throw new Error("الرد المتدفق غير متاح في هذا المتصفح.");
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="",answer="";
  assistantNode.textContent="المساعد: ";
  while(true){
   const {value,done}=await reader.read();if(done)break;
   buffer+=decoder.decode(value,{stream:true});
   const events=buffer.split("\n\n");buffer=events.pop()||"";
   for(const event of events){
    for(const line of event.split("\n")){
     if(!line.startsWith("data:"))continue;
     const raw=line.slice(5).trim();if(!raw||raw==="[DONE]")continue;
     try{const part=JSON.parse(raw),delta=part.choices?.[0]?.delta?.content;if(typeof delta==="string"){answer+=delta;assistantNode.textContent="المساعد: "+answer;}}
     catch(_){}
    }
   }
  }
  if(!answer)throw new Error("لم يصل رد من المزوّد.");
  aiHistory.push({role:"assistant",content:answer});msg("aiNotice","اكتمل الرد.");
 }catch(err){
  if(err.name==="AbortError"){assistantNode.textContent="المساعد: تم إيقاف الطلب.";msg("aiNotice","تم إيقاف الطلب.");}
  else{assistantNode.textContent="المساعد: "+(err.message||"حدث خطأ.");msg("aiNotice",err.message||"تعذر تشغيل المساعد.",true);}
 }finally{$("aiSend").disabled=false;show("aiStop",false);aiAbortController=null;}
};
