import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
const cors={"Access-Control-Allow-Origin":"https://aalazzam312-dot.github.io","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const out=(status:number,data:Record<string,unknown>)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY"}});
function claims(token:string){try{return JSON.parse(atob(token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")))}catch{return null}}
Deno.serve(async(req)=>{
 const origin=req.headers.get("Origin");if(origin&&origin!=="https://aalazzam312-dot.github.io")return new Response("Origin not allowed",{status:403});
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return out(405,{error:"Method not allowed"});
 const auth=req.headers.get("Authorization")||"",jwt=auth.replace(/^Bearer\s+/i,""),sessionId=claims(jwt)?.session_id;
 if(!sessionId)return out(401,{error:"Session claim missing; sign in again"});
 const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
 const client=createClient(url,anon,{global:{headers:{Authorization:auth}}});
 const {data:{user},error}=await client.auth.getUser(jwt);
 if(error||!user)return out(401,{error:"Authentication required"});
 const sid=Deno.env.get("TWILIO_ACCOUNT_SID"),secret=Deno.env.get("TWILIO_AUTH_TOKEN"),verify=Deno.env.get("TWILIO_VERIFY_SERVICE_SID");
 if(!sid||!secret||!verify)return out(503,{error:"Twilio Verify is not configured"});
 let body:any;try{body=await req.json()}catch{return out(400,{error:"Invalid request"})}
 const phone=String(body.phone||user.user_metadata?.phone_number||"").trim(),code=String(body.code||"").trim();
 if((phone&&!/^\+[1-9]\d{7,14}$/.test(phone))||!/^\d{6}$/.test(code))return out(400,{error:"Invalid phone or code"});
 const admin=createClient(url,service);const {data:profile}=await admin.from("profiles").select("phone_verified").eq("id",user.id).maybeSingle();const {data:stored,error:storedError}=await admin.rpc(profile?.phone_verified?"get_verified_phone":"get_pending_phone",{p_user_id:user.id});if(storedError||!stored)return out(400,{error:"لا يوجد رقم هاتف محفوظ لطلب التحقق."});if(phone&&phone!==stored)return out(400,{error:"تعذر التحقق من بيانات الهاتف المسجلة."});const targetPhone=stored;const ip=(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||null;
 const {data:t}=await admin.from("phone_otp_throttle").select("*").eq("user_id",user.id).maybeSingle();
 if(t?.locked_until&&new Date(t.locked_until).getTime()>Date.now())return out(429,{error:"تم إيقاف المحاولات مؤقتاً لمدة 30 دقيقة."});
 const resp=await fetch("https://verify.twilio.com/v2/Services/"+verify+"/VerificationCheck",{method:"POST",headers:{Authorization:"Basic "+btoa(sid+":"+secret),"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({To:targetPhone,Code:code})});
 const result=await resp.json(),ok=resp.ok&&result.status==="approved";
 await admin.from("auth_audit_events").insert({user_id:user.id,event:"phone_code_check",success:ok,ip,user_agent:req.headers.get("user-agent")});
 if(!ok){
  const failures=(t?.failed_checks||0)+1,locked=failures>=10;
  await admin.from("phone_otp_throttle").upsert({user_id:user.id,window_started_at:t?.window_started_at||new Date().toISOString(),sends:t?.sends||0,last_sent_at:t?.last_sent_at||null,failed_checks:locked?0:failures,locked_until:locked?new Date(Date.now()+30*60*1000).toISOString():null,ip:t?.ip||ip,ip_window_started_at:t?.ip_window_started_at||new Date().toISOString(),ip_sends:t?.ip_sends||0});
  return out(locked?429:400,{error:locked?"تم قفل المحاولات لمدة 30 دقيقة بسبب تكرار الرموز الخاطئة.":"الرمز غير صحيح أو منتهي الصلاحية."});
 }
 const {error:authPhoneError}=await admin.auth.admin.updateUserById(user.id,{phone:targetPhone,phone_confirm:true});
 if(authPhoneError)return out(409,{error:"تعذر ربط رقم الهاتف بحساب الدخول. قد يكون الرقم مستخدماً بحساب آخر."});
 const expires=new Date(Date.now()+12*60*60*1000).toISOString();
 const {error:saveError}=await admin.from("verified_sessions").upsert({user_id:user.id,session_id:sessionId,verified_at:new Date().toISOString(),expires_at:expires},{onConflict:"user_id,session_id"});
 if(saveError)return out(500,{error:"Could not activate verified session"});
 await admin.from("phone_otp_throttle").upsert({user_id:user.id,window_started_at:new Date().toISOString(),sends:0,failed_checks:0,locked_until:null,last_sent_at:null,ip,ip_window_started_at:new Date().toISOString(),ip_sends:0});
 const {error:phoneSaveError}=await admin.rpc("set_verified_phone",{p_user_id:user.id,p_phone:targetPhone});if(phoneSaveError)return out(500,{error:"تم قبول الرمز لكن تعذر حفظ الهاتف المشفر."});
 return out(200,{ok:true,verified:true,expires_at:expires});
});