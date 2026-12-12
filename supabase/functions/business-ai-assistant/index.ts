const cors={ "Access-Control-Allow-Origin":"https://aalazzam312-dot.github.io","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin" };
Deno.serve((req:Request)=>{
 if(req.method==="OPTIONS") return new Response("ok",{headers:cors});
 return new Response(JSON.stringify({error:"تم إيقاف هذا المسار القديم. استخدم بوابة الذكاء الاصطناعي الحالية."}),{
  status:410,
  headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY"}
 });
});
