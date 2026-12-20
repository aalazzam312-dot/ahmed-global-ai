import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://aalazzam312-dot.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (req.headers.get("origin") !== "https://aalazzam312-dot.github.io") return json(403, { error: "origin_not_allowed" });

  const length = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(length) && length > 8192) return json(413, { error: "حجم الطلب أكبر من المسموح." });

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "صيغة الطلب غير صحيحة." });

    const full_name = String(body.full_name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const country = String(body.country ?? "").trim();
    const city = String(body.city ?? "").trim();
    const preferred_language = String(body.preferred_language ?? "en").trim();
    const plan_id = String(body.plan_id ?? "").trim();
    const payment_method = String(body.payment_method ?? "").trim();
    const sender_name = String(body.sender_name ?? "").trim();
    const sender_phone = String(body.sender_phone ?? "").trim();
    const transfer_reference = String(body.transfer_reference ?? "").trim();

    if (full_name.length < 2 || full_name.length > 120) return json(400, { error: "يرجى إدخال الاسم الكامل بشكل صحيح." });
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || email.length > 254) return json(400, { error: "يرجى إدخال بريد إلكتروني صحيح." });
    if (phone.length < 5 || phone.length > 32 || country.length < 2 || country.length > 80 || city.length < 2 || city.length > 100 || preferred_language.length > 12) return json(400, { error: "يرجى التحقق من الهاتف والدولة." });
    if (!/^[0-9a-f-]{36}$/i.test(plan_id)) return json(400, { error: "الباقة المختارة غير صحيحة." });
    if (!["orange_money", "bank_transfer"].includes(payment_method)) return json(400, { error: "طريقة الدفع غير مدعومة." });
    if (sender_name.length < 2 || sender_name.length > 120 || sender_phone.length < 5 || sender_phone.length > 32 || transfer_reference.length < 3 || transfer_reference.length > 160) {
      return json(400, { error: "أدخل اسم المحوّل ورقم هاتفه ورقم العملية." });
    }

    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return json(503, { error: "خدمة استقبال طلبات الدفع غير مهيأة على الخادم." });
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

    const clientIp = req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-real-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
    const rateKey = await sha256(clientIp ? "ip:" + clientIp : "email:" + email);
    const { data: rateAllowed, error: rateError } = await admin.rpc("consume_public_request_rate_limit", { p_ip_hash: rateKey });
    if (rateError) {
      console.error("public payment request rate-limit check failed", rateError.code);
      return json(503, { error: "تعذر التحقق من حماية الطلبات حالياً. حاول لاحقاً." });
    }
    if (rateAllowed !== true) return json(429, { error: "وصلت إلى الحد المؤقت للطلبات. انتظر 10 دقائق ثم حاول مجدداً." });

    const { data: plan, error: planError } = await admin.from("plans")
      .select("id,name,price,currency,is_active")
      .eq("id", plan_id).eq("is_active", true).maybeSingle();
    if (planError || !plan) return json(400, { error: "هذه الباقة غير متاحة حالياً." });

    const { data, error } = await admin.from("payment_requests").insert({
      full_name, email, phone, country, city, preferred_language, plan_id, plan_name: plan.name,
      amount: plan.price, currency: plan.currency || "USD", payment_method,
      sender_name, sender_phone, transfer_reference, status: "pending"
    }).select("id,created_at,plan_name,amount,currency").single();

    if (error) {
      console.error("payment request insert failed", error.code);
      return json(500, { error: "تعذر حفظ طلب الدفع حالياً. حاول مرة أخرى لاحقاً." });
    }
    return json(201, { ok: true, request: data, message: "تم استلام طلبك وهو بانتظار التحقق من وصول الحوالة." });
  } catch (_error) {
    return json(400, { error: "تعذر قراءة الطلب. تحقق من البيانات وحاول مرة أخرى." });
  }
});
