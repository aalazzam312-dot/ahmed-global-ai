import { createClient } from "npm:@supabase/supabase-js@2";
const ORIGIN="https://aalazzam312-dot.github.io";
const cors={"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"الطريقة غير مدعومة."},405);
 if(req.headers.get("Origin")&&req.headers.get("Origin")!==ORIGIN)return reply({error:"Origin not allowed"},403);
 try{
  const auth=req.headers.get("Authorization")||"";if(!auth.startsWith("Bearer "))return reply({error:"سجّل الدخول أولاً."},401);
  const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!service)return reply({error:"إعدادات الخادم غير مكتملة."},500);
  const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false}});
  const {data:userResult,error:userError}=await userClient.auth.getUser(auth.slice(7));if(userError||!userResult.user)return reply({error:"جلسة الدخول غير صالحة."},401);
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:profile}=await admin.from("profiles").select("role").eq("id",userResult.user.id).maybeSingle();if(profile?.role!=="admin")return reply({error:"هذه الوظيفة لمدير المنصة فقط."},403);
  const body=await req.json().catch(()=>null);
  const country=String(body?.country||"").trim().slice(0,80),industry=String(body?.industry||"").trim().slice(0,100),extra=String(body?.keywords||"").trim().slice(0,180);
  if(!country||!industry)return reply({error:"حدد الدولة والقطاع للبحث."},400);
  const tavily=Deno.env.get("TAVILY_API_KEY");
  if(!tavily)return reply({code:"SEARCH_PROVIDER_NOT_CONFIGURED",error:"يلزم إعداد TAVILY_API_KEY في أسرار Supabase لتشغيل البحث العالمي."},503);
  const query=["companies",industry,"in",country,"business website",extra].filter(Boolean).join(" ");
  const search=await fetch("https://api.tavily.com/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({api_key:tavily,query,max_results:10,search_depth:"basic",include_answer:false,include_raw_content:false}),signal:AbortSignal.timeout(25000)});
  const searchData=await search.json().catch(()=>null);
  if(!search.ok)return reply({error:"تعذر تنفيذ البحث الخارجي.",provider_status:search.status},502);
  const results=Array.isArray(searchData?.results)?searchData.results.slice(0,10):[];
  if(!results.length){await admin.from("owner_growth_search_runs").insert({query_text:query,country,industry,provider:"tavily",results_found:0,leads_created:0,created_by:userResult.user.id});return reply({ok:true,results_found:0,leads_created:0,leads:[]});}
  const system="أنت باحث شركات B2B. استخرج شركات حقيقية فقط من نتائج البحث. لا تخترع شركات أو مواقع أو بيانات اتصال. لا تعتبر الدليل أو صفحة التصنيف شركة. أعد JSON فقط بالشكل {prospects:[{company_name,website,source_url,industry,country,business_need,reason}]} واجعل source_url رابط نتيجة موجوداً حرفياً، وwebsite فقط إن كان نطاق الشركة واضحاً من النتائج، وإلا null. لا تخترع البريد أو اسم شخص.";
  const routed=await fetch(url+"/functions/v1/ai-provider-router",{method:"POST",headers:{"Authorization":"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({messages:[{role:"system",content:system},{role:"user",content:JSON.stringify({query,results:results.map((r:any)=>({title:r.title,url:r.url,content:String(r.content||"").slice(0,1800)}))})}],temperature:0.1,max_tokens:1800}),signal:AbortSignal.timeout(55000)});
  const payload=await routed.json().catch(()=>null);
  if(!routed.ok)return reply({error:"وصلت نتائج البحث لكن تعذر تحليلها بمحرك الذكاء الاصطناعي.",provider_status:routed.status,provider_errors:payload?.provider_errors||[]},502);
  const answer=payload?.answer;
  if(typeof answer!=="string")return reply({error:"نتيجة تحليل البحث غير صالحة."},502);
  let parsed:any;try{const m=answer.match(/\{[\s\S]*\}/);parsed=JSON.parse(m?m[0]:answer);}catch{return reply({error:"تعذر قراءة الشركات المستخرجة من نتائج البحث."},502);}
  const prospects=Array.isArray(parsed?.prospects)?parsed.prospects.slice(0,10):[];
  const saved:any[]=[];
  for(const item of prospects){
   const name=String(item.company_name||"").trim().slice(0,200),source=String(item.source_url||"").trim();
   if(!name||!results.some((r:any)=>r.url===source))continue;
   let website:string|null=null;try{const w=new URL(String(item.website||""));if(w.protocol==="https:"&&!w.username&&!w.password)website=w.toString().slice(0,500);}catch{}
   const {data:existing}=await admin.from("owner_growth_leads").select("id").eq("source_url",source).maybeSingle();
   if(existing){saved.push({id:existing.id,company_name:name,duplicate:true});continue;}
   const {data:lead,error}=await admin.from("owner_growth_leads").insert({company_name:name,website,country:String(item.country||country).slice(0,80),industry:String(item.industry||industry).slice(0,100),source_url:source,business_need:String(item.business_need||"").slice(0,1500),notes:"مصدر اكتشاف آلي: بحث ويب عام. سبب الترشيح: "+String(item.reason||"").slice(0,1000),status:"new",created_by:userResult.user.id}).select("id,company_name,website,country,industry,source_url").single();
   if(!error&&lead)saved.push(lead);
  }
  await admin.from("owner_growth_search_runs").insert({query_text:query,country,industry,provider:"tavily",results_found:results.length,leads_created:saved.filter(x=>!x.duplicate).length,created_by:userResult.user.id});
  await admin.from("owner_growth_activities").insert(saved.filter(x=>!x.duplicate).map(x=>({lead_id:x.id,activity_type:"created",created_by:userResult.user.id,details:{source:"web_search",query}})));
  return reply({ok:true,query,results_found:results.length,leads_created:saved.filter(x=>!x.duplicate).length,leads:saved});
 }catch(e){console.error("search-owner-prospects",e instanceof Error?e.message:"unknown");return reply({error:e instanceof Error?e.message:"حدث خطأ داخلي أثناء البحث."},500);}
});