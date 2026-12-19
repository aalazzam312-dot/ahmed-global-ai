import { createClient } from "npm:@supabase/supabase-js@2";
const ORIGIN = "https://aalazzam312-dot.github.io";
const cors = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
function cleanHtml(html:string){return html.replace(/<(script|style|svg|noscript|nav|footer|header|form)[\s\S]*?<\/\1>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/\s+/g," ").trim().slice(0,18000);}
function safeUrl(raw:string){const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||(u.port&&u.port!=="443"))throw new Error("استخدم رابط موقع عام يبدأ بـ https فقط.");const h=u.hostname.toLowerCase();if(h==="localhost"||h.endsWith(".local")||h.endsWith(".internal")||/^\d{1,3}(\.\d{1,3}){3}$/.test(h)||h.includes(":"))throw new Error("هذا النطاق غير مسموح.");return u;}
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
  const body=await req.json().catch(()=>null),leadId=typeof body?.lead_id==="string"?body.lead_id:"";if(!leadId)return reply({error:"معرّف الشركة مطلوب."},400);
  const {data:lead,error:leadError}=await admin.from("owner_growth_leads").select("*").eq("id",leadId).maybeSingle();if(leadError||!lead)return reply({error:"الشركة غير موجودة."},404);
  if(lead.status==="do_not_contact"||lead.do_not_contact_at)return reply({error:"هذه الشركة ضمن قائمة عدم التواصل."},409);
  let websiteText="",websiteTitle="";
  if(lead.website){
   let target:URL;try{target=safeUrl(lead.website)}catch(e){return reply({error:e instanceof Error?e.message:"رابط الموقع غير صالح."},400)}
   try{
    const res=await fetch(target.toString(),{headers:{"User-Agent":"AHMED-GLOBAL-AI-Research/1.0","Accept":"text/html,application/xhtml+xml"},redirect:"manual",signal:AbortSignal.timeout(10000)});
    if(res.status>=300&&res.status<400)return reply({error:"الموقع يحوّل إلى نطاق آخر؛ لم نتبعه لأسباب أمنية. أدخل الرابط النهائي مباشرة."},400);
    if(!res.ok)return reply({error:"تعذر فتح الموقع العام (HTTP "+res.status+")."},502);
    const type=res.headers.get("content-type")||"";if(!type.includes("text/html")&&!type.includes("application/xhtml+xml"))return reply({error:"الرابط لا يعرض صفحة HTML قابلة للتحليل."},415);
    const reader=res.body?.getReader();if(!reader)throw new Error("empty");const chunks:Uint8Array[]=[];let total=0;
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>800000){await reader.cancel();break;}chunks.push(value);}
    const bytes=new Uint8Array(total);let offset=0;for(const ch of chunks){bytes.set(ch,offset);offset+=ch.length;}
    const html=new TextDecoder().decode(bytes);websiteText=cleanHtml(html);websiteTitle=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g," ").trim().slice(0,250)||"";
   }catch(e){return reply({error:"تعذر جلب الموقع: "+(e instanceof Error?e.message:"خطأ اتصال")},502)}
  }
  const context={company:lead.company_name,website:lead.website,website_title:websiteTitle,website_content:websiteText,country:lead.country,industry:lead.industry,contact_name:lead.contact_name,public_contact_email:lead.contact_email,owner_notes:lead.notes,known_need:lead.business_need};
  const system="أنت محلل مبيعات B2B لمنصة AHMAD GLOBAL AI. حلل البيانات المقدمة فقط. ميّز الحقائق عن الفرضيات. لا تخترع أرقاماً أو أشخاصاً أو عناوين بريد. لا تعتبر البريد المنشور موافقة للتواصل. اقترح خدمات ذكاء اصطناعي وأتمتة مناسبة. أجب بالعربية وأعد JSON فقط بالمفاتيح: company_summary, likely_needs (array), recommended_services (array), fit_score (integer 0-100), fit_reason, outreach_draft (رسالة تتضمن تجربة مجانية 48 ساعة وعدم الدفع دون موافقة), next_action, research_caveats.";
  const routed=await fetch(url+"/functions/v1/ai-provider-router",{method:"POST",headers:{"Authorization":"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({messages:[{role:"system",content:system},{role:"user",content:JSON.stringify(context)}],temperature:0.2,max_tokens:1400}),signal:AbortSignal.timeout(55000)});
  const payload=await routed.json().catch(()=>null);
  if(!routed.ok)return reply({error:payload?.error||"تعذر على محرك الذكاء الاصطناعي تنفيذ التحليل.",provider_status:routed.status,provider_errors:payload?.provider_errors||[]},502);
  const answer=payload?.answer;
  const model=String(payload?.model||"central-router");
  if(typeof answer!=="string")return reply({error:"وصل رد غير صالح من محرك الذكاء الاصطناعي."},502);
  let result:any;try{const match=answer.match(/\{[\s\S]*\}/);result=JSON.parse(match?match[0]:answer);}catch{return reply({error:"تعذر قراءة نتيجة التحليل المنسقة."},502)}
  const score=Math.max(0,Math.min(100,Math.round(Number(result.fit_score)||0))),draft=String(result.outreach_draft||"");
  const {error:updateError}=await admin.from("owner_growth_leads").update({website_summary:String(result.company_summary||"").slice(0,5000),business_need:Array.isArray(result.likely_needs)?result.likely_needs.join("\n").slice(0,5000):lead.business_need,proposed_solution:Array.isArray(result.recommended_services)?result.recommended_services.join("\n").slice(0,5000):lead.proposed_solution,fit_score:score,fit_reason:String(result.fit_reason||"").slice(0,2000),outreach_draft:draft.slice(0,5000),next_action:String(result.next_action||"").slice(0,1000),researched_at:new Date().toISOString(),status:"researched",updated_at:new Date().toISOString()}).eq("id",leadId);
  if(updateError)return reply({error:"اكتمل التحليل لكن تعذر حفظه."},500);
  await admin.from("owner_growth_activities").insert({lead_id:leadId,activity_type:"ai_analyzed",created_by:userResult.user.id,details:{fit_score:score,website_fetched:Boolean(websiteText),model}});
  return reply({ok:true,fit_score:score,website_fetched:Boolean(websiteText),result});
 }catch(e){console.error("research-owner-lead",e instanceof Error?e.message:"unknown");return reply({error:e instanceof Error?e.message:"حدث خطأ داخلي."},500)}
});