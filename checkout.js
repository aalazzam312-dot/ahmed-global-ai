const SUPABASE_URL="https://ldqyfoydrlktvzgcxiqn.supabase.co";
const SUPABASE_KEY="sb_publishable_hiHjChyOou8HGC8-IdDsgg_YrAfyiG-";
const supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
let plans=[];
function money(value,currency="USD"){return new Intl.NumberFormat("en-US",{style:"currency",currency}).format(Number(value));}
async function loadPlans(){
 const {data,error}=await supabaseClient.from("plans").select("id,name,price,currency,duration_days,description").eq("is_active",true).gt("price",0).order("price");
 if(error)throw error;
 plans=data||[];
 $("plan").innerHTML='<option value="">اختر الباقة</option>'+plans.map(p=>'<option value="'+p.id+'">'+p.name+' · '+money(p.price,p.currency)+' · '+p.duration_days+' يوم</option>').join("");
 if(!plans.length)$("plan").innerHTML='<option value="">لا توجد باقات متاحة حالياً</option>';
}
$("checkoutForm").addEventListener("submit",async event=>{
 event.preventDefault();
 const button=$("submitRequest"),planId=$("plan").value;
 const plan=plans.find(p=>p.id===planId);
 if(!plan){$("checkoutMessage").textContent="اختر باقة متاحة أولاً.";return;}
 const payload={
  full_name:$("fullName").value.trim(),email:$("email").value.trim(),phone:$("phone").value.trim(),
  country:$("country").value.trim(),city:$("city").value.trim(),preferred_language:$("preferredLanguage").value,plan_id:planId,payment_method:$("method").value,
  sender_name:$("senderName").value.trim(),sender_phone:$("senderPhone").value.trim(),
  transfer_reference:$("reference").value.trim()
 };
 button.disabled=true;$("checkoutMessage").textContent="جارٍ إرسال طلبك بأمان...";
 try{
  const {data,error}=await supabaseClient.functions.invoke("submit-payment-request",{body:payload});
  if(error){let msg=error.message||"تعذر إرسال الطلب.";try{if(error.context?.json){const b=await error.context.json();if(b.error)msg=b.error;}}catch(_){}throw new Error(msg);}
  if(data?.error)throw new Error(data.error);
  $("checkoutMessage").textContent="تم استلام طلبك بنجاح. رقم الطلب: "+data.request.id+"\nالحالة: بانتظار التحقق من وصول الحوالة. لن يتفعّل الاشتراك قبل اعتماد المالك.";
  $("checkoutForm").reset();
 }catch(err){$("checkoutMessage").textContent="لم يتم إرسال الطلب: "+(err.message||"خطأ غير معروف");}
 finally{button.disabled=false;}
});
document.querySelectorAll("[data-copy]").forEach(button=>button.addEventListener("click",async()=>{
 const value=button.dataset.copy;
 try{await navigator.clipboard.writeText(value);button.textContent="تم النسخ";}
 catch(_){button.textContent=value+" — انسخه يدوياً";}
 setTimeout(()=>button.textContent="نسخ الرقم",1800);
}));
loadPlans().catch(error=>{$("plan").innerHTML='<option value="">تعذر تحميل الباقات</option>';$("checkoutMessage").textContent="تعذر تحميل الباقات: "+error.message;});
