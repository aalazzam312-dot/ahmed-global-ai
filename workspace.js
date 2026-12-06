const SUPABASE_URL="https://ldqyfoydrlktvzgcxiqn.supabase.co";
const SUPABASE_KEY="sb_publishable_hiHjChyOou8HGC8-IdDsgg_YrAfyiG-";
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const $=id=>document.getElementById(id);
let currentUser=null,organizations=[],activeOrg=null;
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
 const {data:isOwner,error:ownerErr}=await db.rpc("is_admin");
 if(!ownerErr&&isOwner){location.href="./index.html";return;}
 show("auth",false);show("logout",true);
 const {data:members,error:memberErr}=await db.from("members").select("org_id,role").eq("user_id",user.id);
 if(memberErr)throw memberErr;
 const ids=(members||[]).map(m=>m.org_id);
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
}
async function loadBookings(){
 if(!activeOrg)return;
 const {data,error}=await db.from("bookings").select("id,customer_name,contact,starts_at,ends_at,status").eq("org_id",activeOrg.id).order("starts_at",{ascending:true}).limit(100);
 if(error)throw error;
 $("bookingList").innerHTML=data.length?data.map(b=>'<div class="booking"><strong>'+esc(b.customer_name)+'</strong><div class="muted">'+esc(b.contact||"بدون رقم")+' · '+new Date(b.starts_at).toLocaleString()+' — '+new Date(b.ends_at).toLocaleString()+'</div><small>'+esc(b.status)+'</small></div>').join(""):"لا توجد حجوزات بعد.";
}
$("loginForm").onsubmit=async e=>{e.preventDefault();const b=$("loginBtn");b.disabled=true;try{const {data,error}=await db.auth.signInWithPassword({email:$("loginEmail").value.trim(),password:$("loginPassword").value});if(error)throw error;await loadWorkspace();}catch(err){msg("authNotice",err.message||"تعذر تسجيل الدخول.",true);}finally{b.disabled=false;}};
$("signupForm").onsubmit=async e=>{e.preventDefault();const b=$("signupBtn");b.disabled=true;try{
 const email=$("signupEmail").value.trim(),password=$("signupPassword").value;
 const {data,error}=await db.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname, data:{full_name:$("fullName").value.trim(),organization_name:$("orgName").value.trim(),country:$("country").value.trim(),industry:$("industry").value.trim(),language:"ar"}}});
 if(error)throw error;
 if(data.session){await loadWorkspace();}else{msg("authNotice","تم إنشاء الحساب. افتح رسالة التأكيد في بريدك، ثم ارجع إلى هذه الصفحة وسجّل الدخول.");}
 }catch(err){msg("authNotice",err.message||"تعذر إنشاء الحساب.",true);}finally{b.disabled=false;}};
$("setupForm").onsubmit=async e=>{e.preventDefault();try{activeOrg=await createWorkspace({name:$("setupOrgName").value.trim(),country:$("setupCountry").value.trim(),industry:$("setupIndustry").value.trim(),language:$("setupLanguage").value});organizations=[activeOrg];renderWorkspace();msg("workspaceNotice","تم إنشاء مساحة العمل وحفظها في قاعدة البيانات.");await loadBookings();}catch(err){msg("setupNotice",err.message||"تعذر إنشاء مساحة العمل.",true);}};
$("orgPicker").onchange=async()=>{activeOrg=organizations.find(o=>o.id===$("orgPicker").value)||organizations[0];renderWorkspace();try{await loadBookings();}catch(err){msg("workspaceNotice",err.message,true);}};
$("bookingForm").onsubmit=async e=>{e.preventDefault();if(!activeOrg)return;try{
 const start=new Date($("bookingStart").value),end=new Date($("bookingEnd").value);if(!(end>start))throw new Error("وقت نهاية الحجز يجب أن يكون بعد بدايته.");
 const {error}=await db.from("bookings").insert({org_id:activeOrg.id,customer_name:$("bookingName").value.trim(),contact:$("bookingContact").value.trim()||null,starts_at:start.toISOString(),ends_at:end.toISOString(),status:"pending"});
 if(error)throw error;$("bookingForm").reset();msg("workspaceNotice","تم حفظ الحجز.");await loadBookings();
 }catch(err){msg("workspaceNotice",err.message||"تعذر حفظ الحجز.",true);}};
$("refreshBookings").onclick=()=>loadBookings().catch(e=>msg("workspaceNotice",e.message,true));
$("logout").onclick=async()=>{await db.auth.signOut();currentUser=null;displayAuth();};
db.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||!session){currentUser=null;displayAuth();}});
db.auth.getSession().then(({data,error})=>{if(error)throw error;if(data.session)return loadWorkspace();displayAuth();}).catch(e=>msg("authNotice",e.message||"تعذر تحميل الحساب.",true));
