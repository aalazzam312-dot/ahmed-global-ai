import { createClient } from "npm:@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"https://aalazzam312-dot.github.io","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
Deno.serve(async (req: Request) => {
  const origin=req.headers.get("Origin");
  if(origin && origin!=="https://aalazzam312-dot.github.io") return new Response("Origin not allowed",{status:403});
  if (req.method === "OPTIONS") return new Response("ok", {headers:cors});
  const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
  try {
    const jwt=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
    if(!jwt)return json({error:"جلسة الدخول غير موجودة."},401);
    const url=Deno.env.get("SUPABASE_URL")!, anon=Deno.env.get("SUPABASE_ANON_KEY")!, service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const userClient=createClient(url,anon,{global:{headers:{Authorization:`Bearer ${jwt}`}},auth:{persistSession:false}});
    const admin=createClient(url,service,{auth:{persistSession:false}});
    const {data:userData,error:userError}=await userClient.auth.getUser(jwt);
    if(userError||!userData.user)return json({error:"انتهت جلسة الدخول. سجّل الدخول مجدداً."},401);
    const body=await req.json(), action=body?.action, user=userData.user;
    const device=String(req.headers.get("user-agent")||"Unknown device").slice(0,180);
    const notify=async(subject:string,message:string)=>{
      const key=Deno.env.get("RESEND_API_KEY"), from=Deno.env.get("RESEND_FROM_EMAIL")||"onboarding@resend.dev";
      if(!key||!user.email)return false;
      const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from,to:[user.email],subject,text:message})});
      if(!response.ok)console.error("Resend notification failed:",await response.text());
      return response.ok;
    };
    if(action==="sync_verified_phone"){
      const phone=user.phone;
      if(!phone||!user.phone_confirmed_at)return json({error:"لم يؤكد Supabase ملكية رقم الهاتف بعد."},409);
      const {error}=await admin.from("profiles").update({phone,phone_verified:true,phone_verified_at:user.phone_confirmed_at,updated_at:new Date().toISOString()}).eq("id",user.id);
      if(error){console.error("Profile phone sync failed:",error);if(error.code==="23505")return json({error:"هذا الرقم مرتبط بحساب آخر."},409);return json({error:"تم توثيق الهاتف في Auth لكن تعذّر مزامنة ملف الحساب."},500);}
      await admin.from("security_logs").insert({user_id:user.id,action:"phone_verified",device});
      const emailSent=await notify("تم توثيق رقم الهاتف في AHMAD GLOBAL AI",`تم توثيق رقم الهاتف ${phone} في حسابك بتاريخ ${new Date().toISOString()}.`);
      return json({success:true,phone,phone_verified_at:user.phone_confirmed_at,email_notification_sent:emailSent});
    }
    if(action==="remove_phone"){
      const {error:authError}=await admin.auth.admin.updateUserById(user.id,{phone:null});
      if(authError){console.error("Auth phone removal failed:",authError);return json({error:authError.message||"تعذّر حذف الرقم من المصادقة."},400);}
      const {error}=await admin.from("profiles").update({phone:null,phone_verified:false,phone_verified_at:null,updated_at:new Date().toISOString()}).eq("id",user.id);
      if(error){console.error("Profile phone removal failed:",error);return json({error:"حُذف الرقم من المصادقة لكن تعذّر تحديث الملف الشخصي."},500);}
      await admin.from("security_logs").insert({user_id:user.id,action:"phone_removed",device});
      const emailSent=await notify("تم حذف رقم الهاتف من AHMAD GLOBAL AI","تم حذف رقم الهاتف المرتبط بحسابك. إذا لم تكن أنت من نفّذ ذلك، غيّر كلمة مرورك فوراً.");
      return json({success:true,email_notification_sent:emailSent});
    }
    return json({error:"طلب غير معروف."},400);
  } catch(error) { console.error("phone-account-sync:",error); return json({error:"حدث خطأ داخلي أثناء معالجة رقم الهاتف."},500); }
});