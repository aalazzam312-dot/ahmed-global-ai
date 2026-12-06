import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
const cors={"Access-Control-Allow-Origin":"https://aalazzam312-dot.github.io","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const out=(status:number,data:Record<string,unknown>)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async(req)=>{
 const origin=req.headers.get("Origin");if(origin&&origin!=="https://aalazzam312-dot.github.io")return new Response("Origin not allowed",{status:403});
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return out(405,{error:"Method not allowed"});
 const auth=req.headers.get("Authorization")||"",jwt=auth.replace(/^Bearer\s+/i,"");
 const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
 const client=createClient(url,anon,{global:{headers:{Authorization:auth}}});
 const {data:{user},error}=await client.auth.getUser(jwt);
 if(error||!user)return out(401,{error:"Authentication required"});
 const sid=Deno.env.get("TWILIO_ACCOUNT_SID"),secret=Deno.env.get("TWILIO_AUTH_TOKEN"),verify=Deno.env.get("TWILIO_VERIFY_SERVICE_SID");
 if(!sid||!secret||!verify)return out(503,{error:"Twilio Verify is not configured"});
 let body:any;try{body=await req.json()}catch{return out(400,{error:"Invalid request"})}
 const requestedPhone=String(body.phone||"").trim(),channel=String(body.channel||"");
 if(!["sms","whatsapp"].includes(channel))return out(400,{error:"Invalid channel"});
 const admin=createClient(url,service);const {data:profile}=await admin.from("profiles").select("phone_verified").eq("id",user.id).maybeSingle();let targetPhone="";
 if(profile?.phone_verified){
  const {data:stored,error:storedError}=await admin.rpc("get_verified_phone",{p_user_id:user.id});
  if(storedError||!stored)return out(500,{error:"تعذر قراءة وسيلة التحقق المسجلة بأمان."});
  if(requestedPhone&&requestedPhone!==stored)return out(400,{error:"تعذر التحقق من بيانات الهاتف المسجلة."});
  targetPhone=stored;
 }else{
  targetPhone=requestedPhone||String(user.user_metadata?.phone_number||"").trim();
  if(!/^\\+[1-9]\\d{7,14}$/.test(targetPhone))return out(400,{error:"أدخل رقم الهاتف بالصيغة الدولية قبل طلب الرمز."});
  const {error:pendingError}=await admin.rpc("set_pending_phone",{p_user_id:user.id,p_phone:targetPhone});
  if(pendingError)return out(500,{error:"تعذر حفظ رقم الهاتف المشفر."});
 }
 const now=Date.now(),ip=(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||null;
 const {data:t}=await admin.from("phone_otp_throttle").select("*").eq("user_id",user.id).maybeSingle();
 if(t?.locked_until&&new Date(t.locked_until).getTime()>now)return out(429,{error:"تم إيقاف المحاولات مؤقتاً لمدة 30 دقيقة."});
 if(t?.last_sent_at&&now-new Date(t.last_sent_at).getTime()<60000)return out(429,{error:"انتظر 60 ثانية قبل إعادة الإرسال."});
 const sameUserWindow=!!t&&now-new Date(t.window_started_at).getTime()<3600000;
 const {data:ipRow}=ip?await admin.from("phone_otp_ip_throttle").select("*").eq("ip",ip).maybeSingle():{data:null};
 const sameIpWindow=!!ipRow&&now-new Date(ipRow.window_started_at).getTime()<3600000;
 const userSends=sameUserWindow?(t.sends||0):0,ipSends=sameIpWindow?(ipRow.sends||0):0;
 if(userSends>=5||ipSends>=5)return out(429,{error:"تجاوزت الحد الأقصى وهو 5 رسائل خلال ساعة لهذا الحساب أو الاتصال."});
 const resp=await fetch("https://verify.twilio.com/v2/Services/"+verify+"/Verifications",{method:"POST",headers:{Authorization:"Basic "+btoa(sid+":"+secret),"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({To:targetPhone,Channel:channel})});
 const result=await resp.json();
 await admin.from("auth_audit_events").insert({user_id:user.id,event:"phone_code_send_"+channel,success:resp.ok,ip,user_agent:req.headers.get("user-agent")});
 if(!resp.ok)return out(502,{error:"تعذر إرسال رمز التحقق. جرّب القناة الأخرى."});
 await admin.from("phone_otp_throttle").upsert({user_id:user.id,window_started_at:sameUserWindow?t.window_started_at:new Date().toISOString(),sends:userSends+1,failed_checks:t?.failed_checks||0,locked_until:null,last_sent_at:new Date().toISOString(),ip,ip_window_started_at:sameIpWindow?ipRow.window_started_at:new Date().toISOString(),ip_sends:ipSends+1});
 if(ip)await admin.from("phone_otp_ip_throttle").upsert({ip,window_started_at:sameIpWindow?ipRow.window_started_at:new Date().toISOString(),sends:ipSends+1},{onConflict:"ip"});
 return out(200,{ok:true,channel,phone_hint:targetPhone.slice(-3),status:result.status||"pending",resend_after:60});
});