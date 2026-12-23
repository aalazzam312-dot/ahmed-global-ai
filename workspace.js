const SUPABASE_URL="https://ldqyfoydrlktvzgcxiqn.supabase.co";
const SUPABASE_KEY="sb_publishable_hiHjChyOou8HGC8-IdDsgg_YrAfyiG-";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage:window.sessionStorage,storageKey:"ahmed-global-ai-customer-session-v3",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
const callingCountries=[
["JO","+962"],["SA","+966"],["AE","+971"],["KW","+965"],["QA","+974"],["BH","+973"],["OM","+968"],["IQ","+964"],["PS","+970"],["LB","+961"],["SY","+963"],["YE","+967"],["EG","+20"],["US","+1"],["CA","+1"],["GB","+44"],["AU","+61"],["NZ","+64"],["TR","+90"],["DE","+49"],["FR","+33"],["IT","+39"],["ES","+34"],["NL","+31"],["BE","+32"],["CH","+41"],["AT","+43"],["SE","+46"],["NO","+47"],["DK","+45"],["FI","+358"],["IE","+353"],["PT","+351"],["GR","+30"],["CY","+357"],["RU","+7"],["UA","+380"],["PL","+48"],["CZ","+420"],["SK","+421"],["HU","+36"],["RO","+40"],["BG","+359"],["HR","+385"],["SI","+386"],["RS","+381"],["BA","+387"],["ME","+382"],["MK","+389"],["AL","+355"],["XK","+383"],["GE","+995"],["AM","+374"],["AZ","+994"],["KZ","+7"],["UZ","+998"],["KG","+996"],["TJ","+992"],["TM","+993"],["IN","+91"],["PK","+92"],["BD","+880"],["LK","+94"],["NP","+977"],["AF","+93"],["CN","+86"],["HK","+852"],["MO","+853"],["TW","+886"],["JP","+81"],["KR","+82"],["SG","+65"],["MY","+60"],["ID","+62"],["TH","+66"],["VN","+84"],["PH","+63"],["KH","+855"],["LA","+856"],["MM","+95"],["BN","+673"],["MN","+976"],["IR","+98"],["IL","+972"],["ZA","+27"],["NG","+234"],["KE","+254"],["TZ","+255"],["UG","+256"],["GH","+233"],["ET","+251"],["MA","+212"],["DZ","+213"],["TN","+216"],["LY","+218"],["SD","+249"],["SS","+211"],["SN","+221"],["CI","+225"],["CM","+237"],["CD","+243"],["CG","+242"],["AO","+244"],["MZ","+258"],["ZW","+263"],["ZM","+260"],["BW","+267"],["NA","+264"],["RW","+250"],["BI","+257"],["SO","+252"],["ER","+291"],["DJ","+253"],["MU","+230"],["MG","+261"],["SC","+248"],["CV","+238"],["GM","+220"],["GN","+224"],["SL","+232"],["LR","+231"],["TG","+228"],["BJ","+229"],["NE","+227"],["BF","+226"],["ML","+223"],["MR","+222"],["GA","+241"],["GQ","+240"],["CF","+236"],["TD","+235"],["MW","+265"],["LS","+266"],["SZ","+268"],["KM","+269"],["BR","+55"],["AR","+54"],["CL","+56"],["CO","+57"],["PE","+51"],["VE","+58"],["EC","+593"],["BO","+591"],["PY","+595"],["UY","+598"],["GY","+592"],["SR","+597"],["MX","+52"],["GT","+502"],["BZ","+501"],["HN","+504"],["SV","+503"],["NI","+505"],["CR","+506"],["PA","+507"],["CU","+53"],["DO","+1"],["HT","+509"],["JM","+1"],["TT","+1"],["BS","+1"],["BB","+1"],["AG","+1"],["DM","+1"],["GD","+1"],["KN","+1"],["LC","+1"],["VC","+1"],["PR","+1"],["IS","+354"],["MT","+356"],["LU","+352"],["EE","+372"],["LV","+371"],["LT","+370"],["BY","+375"],["MD","+373"],["FO","+298"],["GL","+299"],["GI","+350"],["MC","+377"],["AD","+376"],["SM","+378"],["VA","+39"],["LI","+423"],["IM","+44"],["JE","+44"],["GG","+44"],["GI","+350"],["FJ","+679"],["PG","+675"],["SB","+677"],["VU","+678"],["WS","+685"],["TO","+676"],["KI","+686"],["TV","+688"],["NR","+674"],["MH","+692"],["FM","+691"],["PW","+680"],["CK","+682"],["NU","+683"],["PF","+689"],["NC","+687"],["GU","+1"],["AS","+1"],["MP","+1"],["VI","+1"],["AI","+1"],["BM","+1"],["KY","+1"],["TC","+1"],["VG","+1"],["VG","+1"],["AW","+297"],["CW","+599"],["SX","+1"],["BQ","+599"],["GP","+590"],["MQ","+596"],["GF","+594"],["RE","+262"],["YT","+262"],["PF","+689"],["AX","+358"]
];
function fillCountrySelect(id,preferred="JO"){
 const select=$(id);if(!select)return;
 const names=new Intl.DisplayNames(["ar"],{type:"region"});
 const unique=new Map(callingCountries);
 select.replaceChildren();[...unique.entries()].sort((a,b)=>(names.of(a[0])||a[0]).localeCompare(names.of(b[0])||b[0],"ar")).forEach(([iso,dial])=>{const option=document.createElement("option");option.value=dial;option.dataset.iso=iso;option.textContent=(names.of(iso)||iso)+" ("+dial+")";select.appendChild(option);});
 const option=[...select.options].find(o=>o.dataset.iso===preferred);if(option)select.value=option.value;
}
fillCountrySelect("loginCountryCode");fillCountrySelect("signupCountryCode");fillCountrySelect("signupWhatsappCountryCode");
function internationalPhone(countrySelectId,phoneInputId){
 const code=$(countrySelectId).value;
 let local=$(phoneInputId).value.replace(/[^0-9]/g,"");
 if(local.startsWith("00"))local=local.slice(2);
 if(local.startsWith("0"))local=local.replace(/^0+/,"");
 const full=code+local;
 if(!/^\+[1-9]\d{7,14}$/.test(full))throw new Error("تأكد من اختيار الدولة وكتابة رقم هاتف صحيح.");
 return full;
}

function optionalInternationalPhone(countrySelectId,phoneInputId){return $(phoneInputId).value.trim()?internationalPhone(countrySelectId,phoneInputId):"";}

let currentUser=null,organizations=[],activeOrg=null,currentMemberships=[];
let pendingAccountFlow="login";
const show=(id,on=true)=>$(id).classList.toggle("hidden",!on);
const msg=(id,text,error=false)=>{$(id).textContent=text||"";$(id).className="notice"+(error?" error":"");};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function displayAuth(){show("auth");show("setup",false);show("workspace",false);show("logout",false);}
async function createWorkspace(data){
 const {data:org,error}=await db.rpc("create_customer_workspace_with_trial",{
  p_name:data.name,p_country:data.country,p_industry:data.industry,p_language:data.language||"ar"
 });
 if(error)throw error;
 const created=Array.isArray(org)?org[0]:org;
 if(!created?.id)throw new Error("تعذر إنشاء مساحة العمل والاشتراك التجريبي.");
 return created;
}
async function loadWorkspace(){
 const {data:{user},error}=await db.auth.getUser();if(error)throw error;currentUser=user;
 if(!user){displayAuth();return;}
 const {data:verified,error:verifiedErr}=await db.rpc("has_my_verified_session");if(verifiedErr)throw verifiedErr;
 if(!verified){
  pendingSignupPhone=sessionStorage.getItem(pendingPhoneStorageKey)||user.phone||"";
  if(pendingSignupPhone){
   show("auth");show("setup",false);show("workspace",false);show("logout");
   $("signupForm").classList.add("hidden");$("loginForm").classList.add("hidden");$("otpForm").classList.add("hidden");
   const needsPassword=sessionStorage.getItem(pendingPasswordSetupKey)==="true";
   $("phoneOtpForm").classList.toggle("hidden",needsPassword);$("customerPasswordForm").classList.toggle("hidden",!needsPassword);
   msg("authNotice",needsPassword?"تم تأكيد البريد. أنشئ كلمة المرور أولاً ثم أكمل التحقق من الهاتف.":"تم تأكيد البريد. يجب إكمال التحقق الثاني قبل فتح أي بيانات.");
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
 activeOrg=organizations[0];renderWorkspace();await loadBookings();await loadKnowledge();await loadSubscriptionSummary();await loadMyCustomerRequests();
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
async function loadSubscriptionSummary(){
 if(!activeOrg)return;
 const box=$("subscriptionSummary");if(!box)return;
 box.textContent="جارٍ تحميل الاشتراك والاستهلاك...";
 const {data,error}=await db.rpc("get_my_org_ai_usage",{p_org_id:activeOrg.id});
 if(error)throw error;
 if(!data?.has_subscription){box.textContent="لا يوجد اشتراك مسجل لهذه الشركة بعد.";return;}
 const locale=activeOrg.language==="en"?"en-US":"ar-JO";
 const heading=document.createElement("strong");heading.textContent=(data.plan_name||"الباقة الحالية")+" · "+(data.is_trial?"تجريبي":({active:"فعّال",pending:"بانتظار التفعيل",expired:"منتهٍ",cancelled:"ملغى"}[data.status]||data.status));
 const expiryLine=document.createElement("p");expiryLine.textContent="تاريخ الانتهاء: "+(data.expires_at?new Date(data.expires_at).toLocaleString(locale):"غير محدد");
 const requestUsed=Number(data.request_used)||0,requestLimit=Number(data.request_limit)||0;
 const tokenUsed=Number(data.token_used)||0,tokenLimit=Number(data.token_limit)||0;
 const requestLine=document.createElement("p");requestLine.textContent="الطلبات هذا الشهر: "+requestUsed+" / "+(requestLimit||"غير محدد");
 const requestBar=document.createElement("div");requestBar.style.cssText="height:7px;background:#e6ebf3;border-radius:8px;overflow:hidden;margin:6px 0 12px";
 const requestFill=document.createElement("div");requestFill.style.cssText="height:100%;background:#1e6bff;width:"+Math.min(100,requestLimit?requestUsed/requestLimit*100:0)+"%";requestBar.append(requestFill);
 const tokenLine=document.createElement("p");tokenLine.textContent="الرموز المستخدمة: "+tokenUsed.toLocaleString(locale)+" / "+(tokenLimit?tokenLimit.toLocaleString(locale):"غير محدد");
 const tokenBar=document.createElement("div");tokenBar.style.cssText="height:7px;background:#e6ebf3;border-radius:8px;overflow:hidden;margin:6px 0 12px";
 const tokenFill=document.createElement("div");tokenFill.style.cssText="height:100%;background:#16a34a;width:"+Math.min(100,tokenLimit?tokenUsed/tokenLimit*100:0)+"%";tokenBar.append(tokenFill);
 const upgrade=document.createElement("a");upgrade.href="./subscribe.html";upgrade.textContent="طلب ترقية أو تجديد الباقة";upgrade.style.display="inline-block";upgrade.style.marginTop="10px";upgrade.style.color="#1e6bff";box.replaceChildren(heading,expiryLine,requestLine,requestBar,tokenLine,tokenBar,upgrade);
 if((requestLimit&&requestUsed>=requestLimit)||(tokenLimit&&tokenUsed>=tokenLimit)){const warning=document.createElement("p");warning.textContent="وصلت إلى الحد الشهري لهذه الباقة. اطلب ترقية الباقة لمتابعة الاستخدام.";warning.style.color="#b91c1c";box.append(warning);}
 else if((requestLimit&&requestUsed/requestLimit>=.8)||(tokenLimit&&tokenUsed/tokenLimit>=.8)){const warning=document.createElement("p");warning.textContent="تنبيه: تجاوز استهلاكك 80% من الحصة الشهرية.";warning.style.color="#9a6700";box.append(warning);}
}
async function loadKnowledge(){
 if(!activeOrg)return;
 const list=$("knowledgeList");list.textContent="جارٍ تحميل معلومات الشركة...";
 const {data,error}=await db.rpc("read_my_knowledge_base_encrypted",{p_org_id:activeOrg.id});
 if(error)throw error;
 list.replaceChildren();
 if(!data||!data.length){list.textContent="لا توجد معلومات محفوظة بعد. أضف الخدمات والأسعار أو ارفع ملفاً ليستخدمه المساعد.";return;}
 for(const entry of data){
  const card=document.createElement("article");card.className="booking";
  const title=document.createElement("strong");title.textContent=entry.title||"معلومة";
  const type=document.createElement("small");type.textContent=" · "+(entry.type||"معلومة");
  const content=document.createElement("p");const full=String(entry.content||"");content.textContent=full.length>260?full.slice(0,260)+"…":full;
  const actions=document.createElement("div");actions.className="row";
  if(entry.source_file_path){
   const download=document.createElement("button");download.type="button";download.className="secondary";download.textContent="تنزيل الملف الأصلي";
   download.onclick=async()=>{download.disabled=true;try{const {data:signed,error}=await db.storage.from("organization-documents").createSignedUrl(entry.source_file_path,60);if(error)throw error;const a=document.createElement("a");a.href=signed.signedUrl;a.target="_blank";a.rel="noopener noreferrer";a.click();}catch(err){msg("knowledgeNotice",err.message||"تعذر إنشاء رابط تنزيل آمن.",true);}finally{download.disabled=false;}};
   actions.append(download);
  }
  const remove=document.createElement("button");remove.type="button";remove.className="secondary";remove.textContent="حذف";
  remove.onclick=async()=>{remove.disabled=true;try{const {error}=await db.from("knowledge_base").delete().eq("id",entry.id).eq("org_id",activeOrg.id);if(error)throw error;if(entry.source_file_path){const {error:storageError}=await db.storage.from("organization-documents").remove([entry.source_file_path]);if(storageError)msg("knowledgeNotice","حُذفت المعلومة، لكن تعذّر حذف الملف الأصلي من التخزين.",true);else msg("knowledgeNotice","تم حذف المعلومة والملف الأصلي.");}else msg("knowledgeNotice","تم حذف المعلومة.");await loadKnowledge();}catch(err){msg("knowledgeNotice",err.message||"تعذر حذف المعلومة.",true);remove.disabled=false;}};
  actions.append(remove);
  const heading=document.createElement("div");heading.append(title,type);
  card.append(heading,content,actions);list.append(card);
 }
}
async function extractDocumentText(file){
 const ext=file.name.split(".").pop().toLowerCase();
 let text="";
 if(ext==="txt"||ext==="csv"){text=await file.text();}
 else if(ext==="pdf"){
  const pdfjs=await import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";
  const pdf=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise;
  if(pdf.numPages>30)throw new Error("الملف يتجاوز 30 صفحة. قسّمه إلى ملفات أصغر.");
  const pages=[];
  for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n);const content=await page.getTextContent();pages.push(content.items.map(item=>item.str||"").join(" "));if(pages.join("\n").length>12000)break;}
  text=pages.join("\n");
 }else if(ext==="docx"){
  if(!window.mammoth)throw new Error("مكتبة قراءة Word لم تُحمّل. تحقق من اتصال الإنترنت ثم أعد المحاولة.");
  const result=await window.mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});text=result.value||"";
 }else if(ext==="xlsx"){
  if(!window.XLSX)throw new Error("مكتبة قراءة Excel لم تُحمّل. تحقق من اتصال الإنترنت ثم أعد المحاولة.");
  const workbook=window.XLSX.read(await file.arrayBuffer(),{type:"array"});
  text=workbook.SheetNames.slice(0,8).map(name=>"ورقة: "+name+"\n"+window.XLSX.utils.sheet_to_csv(workbook.Sheets[name])).join("\n\n");
 }else throw new Error("نوع الملف غير مدعوم. استخدم PDF أو DOCX أو XLSX أو CSV أو TXT.");
 text=String(text).replace(/\u0000/g,"").trim();
 if(text.length<10)throw new Error("لم أستطع استخراج نص كافٍ من الملف. تأكد أنه يحتوي على نص قابل للقراءة وليس صوراً فقط.");
 return text.slice(0,11000);
}
$("knowledgeForm").onsubmit=async e=>{
 e.preventDefault();if(!activeOrg){msg("knowledgeNotice","اختر مساحة عمل أولاً.",true);return;}
 const button=$("saveKnowledgeBtn");button.disabled=true;
 try{
  const {error}=await db.rpc("save_my_knowledge_base_encrypted",{
   p_org_id:activeOrg.id,p_type:$("knowledgeType").value,
   p_title:$("knowledgeTitle").value.trim(),p_content:$("knowledgeContent").value.trim()
  });
  if(error)throw error;
  $("knowledgeForm").reset();msg("knowledgeNotice","تم حفظ المعلومة مشفّرة بنجاح.");await loadKnowledge();
 }catch(err){
  const message=String(err?.message||"");
  const friendly=message.includes("two_step_verification_required")?"يلزم إكمال التحقق الثنائي قبل حفظ معلومات الشركة.":message.includes("knowledge_base_limit_reached")?"وصلت مساحة العمل إلى الحد الأقصى للمعلومات المحفوظة.":message.includes("encryption_key_unavailable")?"مفتاح التشفير غير متاح على الخادم.":message||"تعذر حفظ المعلومة.";
  msg("knowledgeNotice",friendly,true);
 }finally{button.disabled=false;}
};
$("documentForm").onsubmit=async e=>{
 e.preventDefault();if(!activeOrg){msg("knowledgeNotice","اختر مساحة عمل أولاً.",true);return;}
 const input=$("documentFile"),file=input.files?.[0];if(!file)return;
 const button=$("uploadDocumentBtn");button.disabled=true;msg("knowledgeNotice","جارٍ فحص الملف واستخراج النص...");
 let uploadedPath=null;
 try{
  if(file.size>10*1024*1024)throw new Error("حجم الملف يتجاوز 10 MB.");
  const ext=file.name.split(".").pop().toLowerCase();
  const mimeMap={pdf:"application/pdf",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",csv:"text/csv",txt:"text/plain"};
  if(!mimeMap[ext])throw new Error("نوع الملف غير مدعوم.");
  const extracted=await extractDocumentText(file);
  const safeName=file.name.replace(/[^\w.\-\u0600-\u06FF]+/g,"_").slice(0,90)||("document."+ext);
  uploadedPath=activeOrg.id+"/"+crypto.randomUUID()+"-"+safeName;
  const {error:uploadError}=await db.storage.from("organization-documents").upload(uploadedPath,file,{upsert:false,contentType:mimeMap[ext]});
  if(uploadError)throw uploadError;
  const {error:saveError}=await db.rpc("save_my_knowledge_base_encrypted",{
   p_org_id:activeOrg.id,p_type:"document",p_title:file.name.slice(0,120),
   p_content:"محتوى مستخرج من الملف "+file.name+":\n"+extracted,p_source_file_path:uploadedPath
  });
  if(saveError)throw saveError;
  $("documentForm").reset();msg("knowledgeNotice","تم رفع الملف واستخراج نصه وحفظه مشفّراً. يستطيع المساعد الاستناد إلى محتواه.");
  await loadKnowledge();
 }catch(err){
  if(uploadedPath)await db.storage.from("organization-documents").remove([uploadedPath]).catch(()=>{});
  const message=String(err?.message||"");
  const friendly=message.includes("two_step_verification_required")?"يلزم إكمال التحقق الثنائي قبل رفع الملفات.":message.includes("organization_access_denied")?"ليس لديك صلاحية الوصول إلى مساحة العمل.":message.includes("source_file_not_found")?"تعذر التحقق من الملف بعد رفعه.":message||"تعذر معالجة الملف.";
  msg("knowledgeNotice",friendly,true);
 }finally{button.disabled=false;}
};
async function loadMyCustomerRequests(){if(!activeOrg)return;const {data,error}=await db.from("customer_requests").select("id,title,details,request_type,status,created_at").eq("org_id",activeOrg.id).order("created_at",{ascending:false}).limit(30);if(error)throw error;const labels={new:"جديد",in_progress:"قيد المعالجة",answered:"تم الرد",closed:"مغلق"};$("myCustomerRequests").innerHTML=data.length?data.map(r=>'<div class="booking"><strong>'+esc(r.title)+'</strong><p>'+esc(r.details)+'</p><small>'+esc(labels[r.status]||r.status)+' · '+new Date(r.created_at).toLocaleString()+'</small></div>').join(""):"لا توجد طلبات سابقة.";}
$("customerRequestForm").onsubmit=async e=>{e.preventDefault();if(!activeOrg||!currentUser){msg("customerRequestNotice","سجّل الدخول واختر مساحة عمل أولاً.",true);return;}const button=$("sendCustomerRequestBtn");button.disabled=true;try{const title=$("customerRequestTitle").value.trim(),details=$("customerRequestDetails").value.trim();const {error}=await db.from("customer_requests").insert({org_id:activeOrg.id,user_id:currentUser.id,request_type:$("customerRequestType").value,title,details});if(error)throw error;$("customerRequestForm").reset();msg("customerRequestNotice","تم إرسال طلبك بنجاح، وسيظهر في لوحة المالك مباشرة.");await loadMyCustomerRequests();}catch(err){msg("customerRequestNotice",err.message||"تعذر إرسال الطلب حالياً.",true);}finally{button.disabled=false;}};
async function loadBookings(){
 if(!activeOrg)return;
 const {data,error}=await db.from("bookings").select("id,customer_name,contact,starts_at,ends_at,status").eq("org_id",activeOrg.id).order("starts_at",{ascending:true}).limit(100);
 if(error)throw error;
 $("bookingList").innerHTML=data.length?data.map(b=>'<div class="booking"><strong>'+esc(b.customer_name)+'</strong><div class="muted">'+esc(b.contact||"بدون رقم")+' · '+new Date(b.starts_at).toLocaleString()+' — '+new Date(b.ends_at).toLocaleString()+'</div><small>'+esc(b.status)+'</small></div>').join(""):"لا توجد حجوزات بعد.";
}
$("loginForm").onsubmit=async e=>{e.preventDefault();const b=$("loginBtn");b.disabled=true;try{pendingSignupEmail=$("loginEmail").value.trim().toLowerCase();pendingSignupPhone=internationalPhone("loginCountryCode","loginPhone");pendingOtpType="email";pendingAccountFlow="login";sessionStorage.setItem(pendingAccountFlowKey,"login");sessionStorage.setItem(pendingPasswordSetupKey,"false");sessionStorage.setItem(pendingTypeStorageKey,"email");const {error}=await db.auth.signInWithOtp({email:pendingSignupEmail,options:{shouldCreateUser:false,emailRedirectTo:"https://aalazzam312-dot.github.io/ahmed-global-ai/workspace.html"}});if(error)throw error;sessionStorage.setItem(pendingEmailStorageKey,pendingSignupEmail);sessionStorage.setItem(pendingPhoneStorageKey,pendingSignupPhone);$("loginForm").classList.add("hidden");$("signupForm").classList.add("hidden");$("otpForm").classList.remove("hidden");msg("authNotice","أرسلنا رمز الدخول إلى بريدك الإلكتروني. أدخله للانتقال إلى التحقق الثاني.");startSignupOtpCooldown();}catch(err){msg("authNotice",err.message||"تعذر إتمام الطلب. تحقق من البيانات أو حاول لاحقاً.",true);}finally{b.disabled=false;}};
let pendingSignupEmail="";
let pendingOtpType="signup";
let pendingPhoneChannel="sms";
let pendingSignupPhone="";
let pendingSignupPassword="";
let signupOtpCooldown=null;
const pendingPhoneStorageKey="ahmed-global-ai-pending-phone-v1";
const pendingEmailStorageKey="ahmed-global-ai-pending-email-v1";
const pendingTypeStorageKey="ahmed-global-ai-pending-type-v1";
const pendingAccountFlowKey="ahmed-global-ai-pending-account-flow-v1";
const pendingPasswordSetupKey="ahmed-global-ai-pending-password-setup-v1";
pendingAccountFlow=sessionStorage.getItem(pendingAccountFlowKey)||"login";
function setupOtpGroup(id){
 const group=document.querySelector('[data-otp-group="'+id+'"]');if(!group)return;
 const cells=[...group.querySelectorAll(".otp-cell")],hidden=$(id);
 const sync=()=>hidden.value=cells.map(x=>x.value).join("");
 cells.forEach((cell,index)=>{
  cell.addEventListener("input",()=>{
   const digits=cell.value.replace(/\D/g,"");
   if(digits.length>1){digits.slice(0,cells.length-index).split("").forEach((d,k)=>{if(cells[index+k])cells[index+k].value=d;});}
   else cell.value=digits.slice(-1);
   sync();if(cell.value&&cells[index+1])cells[index+1].focus();
  });
  cell.addEventListener("keydown",e=>{if(e.key==="Backspace"&&!cell.value&&cells[index-1])cells[index-1].focus();});
  cell.addEventListener("paste",e=>{const raw=(e.clipboardData||window.clipboardData).getData("text").replace(/\D/g,"").slice(0,cells.length);if(raw){e.preventDefault();raw.split("").forEach((d,k)=>{if(cells[k])cells[k].value=d;});sync();cells[Math.min(raw.length,cells.length-1)].focus();}});
 });
}
setupOtpGroup("signupOtp");setupOtpGroup("phoneOtp");
function clearOtpGroup(id){const group=document.querySelector('[data-otp-group="'+id+'"]');if(group)group.querySelectorAll(".otp-cell").forEach(x=>x.value="");$(id).value="";}
function signupMetadata(){return {full_name:$("fullName").value.trim(),organization_name:$("orgName").value.trim(),country:$("country").value.trim(),industry:$("industry").value.trim(),contact_phone:internationalPhone("signupCountryCode","signupPhone"),whatsapp_phone:optionalInternationalPhone("signupWhatsappCountryCode","signupWhatsappPhone"),language:"ar"};}
function startSignupOtpCooldown(seconds=60){
 const button=$("resendOtpBtn");button.disabled=true;
 const until=Date.now()+seconds*1000;
 if(signupOtpCooldown)clearInterval(signupOtpCooldown);
 const tick=()=>{const left=Math.max(0,Math.ceil((until-Date.now())/1000));button.textContent=left?"إعادة إرسال الرمز ("+left+")":"إعادة إرسال الرمز";if(!left){button.disabled=false;clearInterval(signupOtpCooldown);signupOtpCooldown=null;}};
 tick();signupOtpCooldown=setInterval(tick,1000);
}
async function sendSignupOtp(){
 const email=$("signupEmail").value.trim().toLowerCase();
 const phone=internationalPhone("signupCountryCode","signupPhone");
 if(!email)throw new Error("أدخل البريد الإلكتروني أولاً.");
 pendingSignupPassword="";
 pendingAccountFlow="signup";sessionStorage.setItem(pendingAccountFlowKey,"signup");sessionStorage.setItem(pendingPasswordSetupKey,"true");
 pendingSignupPhone=phone;
 const {data,error}=await db.auth.signInWithOtp({email,options:{shouldCreateUser:true,data:signupMetadata(),emailRedirectTo:"https://aalazzam312-dot.github.io/ahmed-global-ai/workspace.html"}});
 if(error)throw error;
 pendingSignupEmail=email;
 pendingOtpType="signup";
 sessionStorage.setItem(pendingPhoneStorageKey,phone);
 sessionStorage.setItem(pendingEmailStorageKey,email);
 sessionStorage.setItem(pendingTypeStorageKey,pendingOtpType);
 $("signupForm").classList.add("hidden");
 $("otpForm").classList.remove("hidden");
 document.querySelector('[data-otp-group="signupOtp"] .otp-cell')?.focus();
 msg("authNotice","تم إرسال رمز التحقق إلى بريدك الإلكتروني. افحص الوارد والرسائل غير المرغوب فيها.");
 startSignupOtpCooldown();
}
$("signupForm").onsubmit=async e=>{e.preventDefault();const b=$("signupBtn");b.disabled=true;try{await sendSignupOtp();}catch(err){console.error("Customer signup email OTP failed:",err);msg("authNotice","تعذر إرسال رمز التحقق حالياً. تحقق من البريد الإلكتروني وحاول مرة أخرى.",true);}finally{b.disabled=false;}};
$("resendOtpBtn").onclick=async()=>{
 const b=$("resendOtpBtn");b.disabled=true;
 try{
  if(!pendingSignupEmail)throw new Error("ارجع لخطوة التسجيل وأدخل بريدك من جديد.");
  const resendType=pendingAccountFlow==="signup"?"signup":(pendingOtpType==="email_change"?"email_change":"signup");pendingOtpType=resendType;sessionStorage.setItem(pendingTypeStorageKey,resendType);const {error}=await db.auth.resend({type:resendType,email:pendingSignupEmail});
  if(error)throw error;
  msg("authNotice","تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني.");
  startSignupOtpCooldown();
 }catch(err){console.error("Customer email OTP resend failed:",err);msg("authNotice","تعذر إرسال الرمز حالياً. تأكد من البريد وحاول مرة أخرى بعد قليل.",true);b.disabled=false;}
};
$("backToSignupBtn").onclick=()=>{$("otpForm").classList.add("hidden");$("signupForm").classList.remove("hidden");pendingSignupEmail="";pendingAccountFlow="signup";sessionStorage.removeItem(pendingEmailStorageKey);sessionStorage.removeItem(pendingPhoneStorageKey);sessionStorage.removeItem(pendingAccountFlowKey);sessionStorage.removeItem(pendingPasswordSetupKey);clearOtpGroup("signupOtp");msg("authNotice","يمكنك تعديل بيانات التسجيل.");};
$("otpForm").onsubmit=async e=>{e.preventDefault();const b=$("verifyOtpBtn");b.disabled=true;try{
 const token=$("signupOtp").value.trim();
 if(!/^\d{8}$/.test(token))throw new Error("أدخل رمز البريد الصحيح المكوّن من 8 أرقام.");
 const {data,error}=await db.auth.verifyOtp({email:pendingSignupEmail,token,type:pendingOtpType});
 if(error)throw error;
 if(!data.session)throw new Error("تم التحقق من البريد، لكن تعذر إنشاء جلسة الدخول. أعد المحاولة.");
 $("otpForm").classList.add("hidden");
 if(pendingAccountFlow==="signup"){sessionStorage.setItem(pendingPasswordSetupKey,"true");$("customerPasswordForm").classList.remove("hidden");$("customerPassword").focus();msg("authNotice","تم تأكيد البريد. أنشئ كلمة مرور قوية قبل التحقق من الهاتف.");}
 else{$("phoneOtpForm").classList.remove("hidden");$("phoneOtp").focus();msg("authNotice","تم تأكيد البريد. اختر SMS أو WhatsApp لإرسال رمز الخطوة الثانية.");}
 }catch(err){console.error("Customer email OTP verification failed:",err);msg("authNotice","الرمز غير صحيح أو انتهت صلاحيته. تحقق منه وحاول مرة أخرى.",true);}finally{b.disabled=false;}};

function customerPasswordScore(value){let score=0;if(value.length>=12)score++;if(/[a-z]/.test(value)&&/[A-Z]/.test(value))score++;if(/\d/.test(value))score++;if(/[^A-Za-z0-9]/.test(value))score++;return score;}
$("customerPassword").addEventListener("input",()=>{const value=$("customerPassword").value;const score=customerPasswordScore(value);const labels=["ضعيفة","مقبولة","جيدة","قوية","قوية جداً"];$("customerPasswordStrength").textContent=value?"قوة كلمة المرور: "+labels[score]:"قوة كلمة المرور";$("customerPasswordStrengthBar").style.width=(score*25)+"%";});
$("showCustomerPassword").onclick=()=>{const input=$("customerPassword");input.type=input.type==="password"?"text":"password";$("showCustomerPassword").textContent=input.type==="password"?"إظهار كلمة المرور":"إخفاء كلمة المرور";};
$("showCustomerPasswordConfirm").onclick=()=>{const input=$("customerPasswordConfirm");input.type=input.type==="password"?"text":"password";$("showCustomerPasswordConfirm").textContent=input.type==="password"?"إظهار التأكيد":"إخفاء التأكيد";};
$("customerPasswordForm").onsubmit=async e=>{e.preventDefault();const button=$("saveCustomerPasswordBtn");button.disabled=true;try{const password=$("customerPassword").value,confirm=$("customerPasswordConfirm").value;if(password.length<12)throw new Error("كلمة المرور يجب أن تكون 12 حرفاً على الأقل.");if(customerPasswordScore(password)<4)throw new Error("استخدم حروفاً كبيرة وصغيرة ورقماً ورمزاً.");if(password!==confirm)throw new Error("كلمتا المرور غير متطابقتين.");const {error}=await db.auth.updateUser({password});if(error)throw error;sessionStorage.setItem(pendingPasswordSetupKey,"false");$("customerPasswordForm").classList.add("hidden");$("phoneOtpForm").classList.remove("hidden");$("sendSmsBtn").focus();msg("authNotice","تم حفظ كلمة المرور. أكمل التحقق من الهاتف لفتح مساحة شركتك.");}catch(err){msg("authNotice",err.message||"تعذر حفظ كلمة المرور.",true);}finally{button.disabled=false;}};
$("loginPasswordBtn").onclick=async()=>{const button=$("loginPasswordBtn");button.disabled=true;try{pendingSignupEmail=$("loginEmail").value.trim().toLowerCase();pendingSignupPhone=internationalPhone("loginCountryCode","loginPhone");const password=$("loginPassword").value;if(!pendingSignupEmail||!password)throw new Error("أدخل البريد وكلمة المرور.");const {data,error}=await db.auth.signInWithPassword({email:pendingSignupEmail,password});if(error)throw error;if(!data.session)throw new Error("تعذر إنشاء جلسة الدخول.");pendingAccountFlow="login";sessionStorage.setItem(pendingAccountFlowKey,"login");sessionStorage.setItem(pendingPasswordSetupKey,"false");sessionStorage.setItem(pendingEmailStorageKey,pendingSignupEmail);sessionStorage.setItem(pendingPhoneStorageKey,pendingSignupPhone);$("loginForm").classList.add("hidden");$("signupForm").classList.add("hidden");$("otpForm").classList.add("hidden");$("phoneOtpForm").classList.remove("hidden");msg("authNotice","تم التحقق من كلمة المرور. اختر SMS أو WhatsApp لإكمال التحقق الثاني.");}catch(err){msg("authNotice",err.message||"تعذر تسجيل الدخول.",true);}finally{button.disabled=false;}};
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
$("resendPhoneOtpBtn").onclick=async()=>{const b=$("resendPhoneOtpBtn");b.disabled=true;try{await requestPhoneCode(pendingPhoneChannel);}catch(err){msg("authNotice",err.message,true);b.disabled=false;}};
$("phoneOtpForm").onsubmit=async e=>{e.preventDefault();const b=$("verifyPhoneOtpBtn");b.disabled=true;try{
 const token=$("phoneOtp").value.trim();
 if(!/^\d{6}$/.test(token))throw new Error("أدخل رمز SMS صحيحاً من 6 أرقام.");
 const {data:{session}}=await db.auth.getSession();if(!session)throw new Error("انتهت جلسة الدخول.");
 const response=await fetch(SUPABASE_URL+"/functions/v1/check-phone-code",{method:"POST",headers:{Authorization:"Bearer "+session.access_token,apikey:SUPABASE_KEY,"Content-Type":"application/json"},body:JSON.stringify({phone:pendingSignupPhone,code:token})});
 const result=await response.json().catch(()=>({}));if(!response.ok||!result.verified)throw new Error(result.error||"تعذر تأكيد الهاتف.");
 pendingSignupPassword="";pendingSignupPhone="";sessionStorage.removeItem(pendingPhoneStorageKey);sessionStorage.removeItem(pendingEmailStorageKey);sessionStorage.removeItem(pendingTypeStorageKey);sessionStorage.removeItem(pendingAccountFlowKey);sessionStorage.removeItem(pendingPasswordSetupKey);
 $("phoneOtpForm").classList.add("hidden");
 await loadWorkspace();
 msg("workspaceNotice","تم تأكيد البريد ورقم الهاتف بنجاح وإنشاء الحساب.");
 }catch(err){msg("authNotice",err.message||"رمز SMS غير صحيح أو منتهي الصلاحية.",true);}finally{b.disabled=false;}};

$("setupForm").onsubmit=async e=>{e.preventDefault();try{activeOrg=await createWorkspace({name:$("setupOrgName").value.trim(),country:$("setupCountry").value.trim(),industry:$("setupIndustry").value.trim(),language:$("setupLanguage").value});const meta=currentUser?.user_metadata||{};const contactEmail=currentUser?.email||null,contactPhone=meta.contact_phone||currentUser?.phone||null,whatsappPhone=meta.whatsapp_phone||null;const contactUpdate=await db.from("organizations").update({contact_email:contactEmail,contact_phone:contactPhone,whatsapp_phone:whatsappPhone}).eq("id",activeOrg.id);if(contactUpdate.error)console.warn("Contact details were not saved:",contactUpdate.error.message);else Object.assign(activeOrg,{contact_email:contactEmail,contact_phone:contactPhone,whatsapp_phone:whatsappPhone});organizations=[activeOrg];renderWorkspace();msg("workspaceNotice",contactUpdate.error?"تم إنشاء مساحة العمل، لكن تعذر حفظ بعض وسائل التواصل.":"تم إنشاء مساحة العمل وحفظ البريد والهاتف والواتساب، وتفعيل التجربة المجانية لمدة 48 ساعة.");await loadBookings();await loadKnowledge();await loadSubscriptionSummary();await loadMyCustomerRequests();}catch(err){const m=String(err?.message||"");const friendly=m.includes("free_trial_already_used")?"استخدمت التجربة المجانية مسبقاً. تواصل مع الإدارة لتفعيل باقة مدفوعة.":m.includes("two_step_verification_required")?"أكمل التحقق الثنائي ثم أعد المحاولة.":m||"تعذر إنشاء مساحة العمل.";msg("setupNotice",friendly,true);}};
$("orgPicker").onchange=async()=>{activeOrg=organizations.find(o=>o.id===$("orgPicker").value)||organizations[0];renderWorkspace();if(typeof resetAiChat==="function")resetAiChat();try{await loadBookings();await loadKnowledge();await loadSubscriptionSummary();await loadMyCustomerRequests();}catch(err){msg("workspaceNotice",err.message,true);}};
$("bookingForm").onsubmit=async e=>{e.preventDefault();if(!activeOrg)return;try{
 const start=new Date($("bookingStart").value),end=new Date($("bookingEnd").value);if(!(end>start))throw new Error("وقت نهاية الحجز يجب أن يكون بعد بدايته.");
 const {error}=await db.from("bookings").insert({org_id:activeOrg.id,customer_name:$("bookingName").value.trim(),contact:$("bookingContact").value.trim()||null,starts_at:start.toISOString(),ends_at:end.toISOString(),status:"pending"});
 if(error)throw error;$("bookingForm").reset();msg("workspaceNotice","تم حفظ الحجز.");await loadBookings();
 }catch(err){msg("workspaceNotice",err.code==="23P01"?"يوجد حجز آخر يتعارض مع هذا الوقت في مساحة العمل. اختر وقتاً مختلفاً.":(err.message||"تعذر حفظ الحجز."),true);}};
$("refreshBookings").onclick=()=>loadBookings().catch(e=>msg("workspaceNotice",e.message,true));
$("logout").onclick=async()=>{await db.auth.signOut();currentUser=null;pendingSignupPhone="";sessionStorage.removeItem(pendingPhoneStorageKey);sessionStorage.removeItem(pendingEmailStorageKey);sessionStorage.removeItem(pendingTypeStorageKey);sessionStorage.removeItem(pendingAccountFlowKey);sessionStorage.removeItem(pendingPasswordSetupKey);displayAuth();};
db.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"){currentUser=null;displayAuth();}});
db.auth.getSession().then(({data,error})=>{if(error)throw error;if(data.session)return loadWorkspace();displayAuth();const savedEmail=sessionStorage.getItem(pendingEmailStorageKey);if(savedEmail){pendingSignupEmail=savedEmail;pendingSignupPhone=sessionStorage.getItem(pendingPhoneStorageKey)||"";pendingAccountFlow=sessionStorage.getItem(pendingAccountFlowKey)||"signup";const savedType=sessionStorage.getItem(pendingTypeStorageKey)||"signup";pendingOtpType=pendingAccountFlow==="signup"?"signup":(savedType==="email_change"?"email_change":"signup");sessionStorage.setItem(pendingTypeStorageKey,pendingOtpType);$("signupForm").classList.add("hidden");$("phoneOtpForm").classList.add("hidden");$("otpForm").classList.remove("hidden");msg("authNotice","لديك تسجيل غير مكتمل. أدخل رمز البريد الذي وصلك أو أعد إرساله.");}}).catch(e=>msg("authNotice",e.message||"تعذر تحميل الحساب.",true));

let aiHistory=[],aiConversationId=null,aiAbortController=null,lastAiAnswer="",aiSpeechRecognition=null;
$("openAiAssistantBtn").onclick=()=>{const panel=$("aiAssistantPanel");panel.scrollIntoView({behavior:"smooth",block:"start"});$("aiInput").focus({preventScroll:true});};
function resetAiChat(){
 aiHistory=[];aiConversationId=null;lastAiAnswer="";
 if(window.speechSynthesis)window.speechSynthesis.cancel();
 const box=$("aiMessages");box.textContent="ابدأ محادثة جديدة.";
}
function addAiBubble(role,text){
 const box=$("aiMessages"),item=document.createElement("div");
 item.style.cssText="padding:10px 12px;margin:8px 0;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere;background:"+(role==="user"?"#f2f4f7":"#fff5f5");
 item.textContent=(role==="user"?"أنت: ":"المساعد: ")+text;
 box.appendChild(item);box.scrollTop=box.scrollHeight;return item;
}
$("aiVoiceInput").onclick=()=>{
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SpeechRecognition){msg("aiNotice","الإملاء الصوتي غير مدعوم في هذا المتصفح. استخدم الكتابة أو افتح مساحة العملاء في Chrome.");return;}
 if(aiSpeechRecognition){aiSpeechRecognition.stop();return;}
 const recognition=new SpeechRecognition();aiSpeechRecognition=recognition;
 recognition.lang=activeOrg?.language==="en"?"en-US":"ar-JO";
 recognition.interimResults=false;recognition.maxAlternatives=1;
 const button=$("aiVoiceInput");button.disabled=true;button.textContent="🎙️ أستمع الآن...";
 recognition.onresult=event=>{const transcript=event.results?.[0]?.[0]?.transcript||"";if(transcript){const input=$("aiInput");input.value=(input.value?input.value+" ":"")+transcript;input.focus();msg("aiNotice","تم تحويل كلامك إلى نص. راجعه ثم اضغط إرسال.");}};
 recognition.onerror=event=>msg("aiNotice","تعذر الإملاء الصوتي: "+(event.error||"تحقق من إذن الميكروفون والإنترنت."),true);
 recognition.onend=()=>{aiSpeechRecognition=null;button.disabled=false;button.textContent="🎙️ إملاء صوتي";};
 try{recognition.start();}catch(e){aiSpeechRecognition=null;button.disabled=false;button.textContent="🎙️ إملاء صوتي";msg("aiNotice","تعذر بدء الميكروفون. حاول مرة أخرى.",true);}
};
$("aiSpeakLast").onclick=()=>{
 if(!lastAiAnswer){msg("aiNotice","لا يوجد رد لقراءته بعد.");return;}
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){msg("aiNotice","قراءة الرد صوتياً غير مدعومة في هذا المتصفح.",true);return;}
 window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(lastAiAnswer);
 utterance.lang=activeOrg?.language==="en"?"en-US":"ar-JO";window.speechSynthesis.speak(utterance);
 msg("aiNotice","تتم قراءة آخر رد صوتياً.");
};
$("aiSystem").onchange=resetAiChat;
$("aiStop").onclick=()=>{if(aiAbortController)aiAbortController.abort();};
$("aiForm").onsubmit=async e=>{
 e.preventDefault();
 const sendButton=$("aiSend"),input=$("aiInput");
 if(sendButton.disabled)return;
 const textValue=input.value.trim();
 if(!textValue){input.focus();return;}
 if(!activeOrg){msg("aiNotice","افتح مساحة شركة العميل أولاً. حساب مالك المنصة لا يفتح محادثة العملاء.",true);return;}
 sendButton.disabled=true;
 let userMessageAdded=false;
 try{
  const {data:{session},error:sessionError}=await db.auth.getSession();
  if(sessionError)throw sessionError;
  if(!session)throw new Error("انتهت جلسة الدخول. سجّل الدخول بحساب العميل أولاً.");
  const userMessage={role:"user",content:textValue};
  aiHistory.push(userMessage);userMessageAdded=true;addAiBubble("user",textValue);
  input.value="";
  show("aiStop");msg("aiNotice","جارٍ الاتصال بالمساعد...");
  const assistantNode=addAiBubble("assistant","جارٍ إعداد الرد...");
  aiAbortController=new AbortController();
  const {error:linkError}=await db.rpc("link_my_customer_account");
  if(linkError&&!String(linkError.message||"").includes("customer_email_not_found"))throw linkError;
  const {data:orgSubscription,error:orgSubscriptionError}=await db.from("subscriptions").select("id").eq("org_id",activeOrg.id).eq("status","active").gte("end_date",new Date().toISOString().slice(0,10)).limit(1).maybeSingle();
  if(orgSubscriptionError)throw orgSubscriptionError;
  const billingOrgId=orgSubscription?activeOrg.id:null;
  const response=await fetch(SUPABASE_URL+"/functions/v1/ai-gateway",{
   method:"POST",signal:aiAbortController.signal,
   headers:{"Authorization":"Bearer "+session.access_token,"apikey":SUPABASE_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({org_id:billingOrgId,system_id:$("aiSystem").value,messages:aiHistory.slice(-12),conversation_id:aiConversationId})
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
   const events=buffer.split(/\r?\n\r?\n/);buffer=events.pop()||"";
   for(const event of events){
    for(const line of event.split(/\r?\n/)){
     if(!line.startsWith("data:"))continue;
     const raw=line.slice(5).trim();if(!raw||raw==="[DONE]")continue;
     try{const part=JSON.parse(raw),delta=part.choices?.[0]?.delta?.content;if(typeof delta==="string"){answer+=delta;assistantNode.textContent="المساعد: "+answer;}}
     catch(_){}
    }
   }
  }
  buffer+=decoder.decode();
  if(buffer.trim().startsWith("data:")){
   const raw=buffer.trim().slice(5).trim();
   if(raw&&raw!=="[DONE]"){try{const part=JSON.parse(raw),delta=part.choices?.[0]?.delta?.content;if(typeof delta==="string")answer+=delta;}catch(_){}}
  }
  if(!answer)throw new Error("لم يصل رد من مزوّد الذكاء الاصطناعي. تحقق من إعداد المفتاح والاشتراك وحدود الاستخدام.");
  aiHistory.push({role:"assistant",content:answer});lastAiAnswer=answer;msg("aiNotice","وصل رد المساعد بنجاح.");
 }catch(err){
  if(err.name==="AbortError"){msg("aiNotice","تم إيقاف الطلب.");}
  else{msg("aiNotice",err.message||"تعذر تشغيل المساعد.",true);}
  if(userMessageAdded)aiHistory=aiHistory.slice(0,-1);
  if(!input.value)input.value=textValue;
 }finally{
  sendButton.disabled=false;show("aiStop",false);aiAbortController=null;
 }
};
