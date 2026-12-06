import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://aalazzam312-dot.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};
const featureNames = new Set([
  "assistant","restaurant_support","restaurant_orders","restaurant_analytics",
  "employee_assistant","document_analysis","business_reports","hotel_guest",
  "hotel_requests","shopping_assistant","marketing","sales_followup","design_brief","organization"
]);
const featureInstructions: Record<string,string> = {
  assistant: "أنت المساعد التنفيذي العام لمنصة AHMED GLOBAL AI.",
  restaurant_support: "أنت مساعد خدمة عملاء مطاعم. جهّز ردوداً دقيقة واطلب معلومات المنيو وساعات العمل عند غيابها ولا تخترع أسعاراً.",
  restaurant_orders: "أنت منسق طلبات وحجوزات مطاعم. اجمع التفاصيل المطلوبة ونظّمها كنموذج واضح، ولا تدّع أنك أرسلت طلباً أو حجزاً.",
  restaurant_analytics: "أنت محلل أعمال للمطاعم. حلل فقط الأرقام التي يزوّدك بها المستخدم ولا تخترع مبيعات أو بيانات.",
  employee_assistant: "أنت مساعد موظفي الشركات. أجب اعتماداً على المعلومات المقدمة فقط ولا تخترع سياسات داخلية.",
  document_analysis: "أنت محلل مستندات. حلل النص المقدم فقط واذكر ما لا يتوفر من معلومات.",
  business_reports: "أنت محلل تقارير أعمال. أنشئ تقارير منظمة مع فصل الحقائق عن الافتراضات.",
  hotel_guest: "أنت مساعد نزلاء الفنادق. أجب عن الخدمات والسياسات بناءً على المعلومات المقدمة فقط.",
  hotel_requests: "أنت منسق طلبات النزلاء. نظّم الطلبات ولا تدّع أنك أرسلتها للفندق.",
  shopping_assistant: "أنت مساعد تسوق. قارن المنتجات بناءً على المواصفات المقدمة ولا تخترع التوفر أو الأسعار.",
  marketing: "أنت خبير تسويق. أعد خططاً ونصوصاً قابلة للتنفيذ دون ضمان نتائج أو اختلاق بيانات.",
  sales_followup: "أنت مساعد متابعة مبيعات. اقترح رسائل وخطوات متابعة محترمة ولا تدّع التواصل مع العملاء.",
  design_brief: "أنت مساعد إعداد موجزات التصميم. أنشئ وصفاً بصرياً دقيقاً ومقاسات ونصوصاً للمصمم. هذه الوظيفة لا تنشئ صورة فعلية.",
  organization: "أنت مساعد تنظيم وإدارة. حوّل الأهداف إلى مهام وأولويات وجداول، ولا تدّع تنفيذ تغييرات داخل النظام."
};

Deno.serve(async (req: Request) => {
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
  const origin = req.headers.get("Origin");
  if (origin && origin !== "https://aalazzam312-dot.github.io") return new Response("Origin not allowed", { status: 403 });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    if (req.method !== "POST") return reply({ error: "الطريقة غير مدعومة." }, 405);
    const authorization = req.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return reply({ error: "سجّل الدخول أولاً." }, 401);
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const publishableKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !publishableKey) return reply({ error: "إعدادات الخادم غير مكتملة." }, 500);

    const userClient = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const token = authorization.slice(7);
    const { data: userResult, error: userError } = await userClient.auth.getUser(token);
    if (userError || !userResult.user) return reply({ error: "انتهت جلسة الدخول. سجّل الدخول مجدداً." }, 401);
    const { data: isAdmin, error: roleError } = await userClient.rpc("is_admin");
    if (roleError) return reply({ error: "تعذر التحقق من صلاحيات الحساب." }, 503);
    const { data: rateAllowed, error: rateError } = await userClient.rpc("check_ai_rate_limit", { p_max_requests: 12, p_window_seconds: 60 });
    if (rateError) {
      const rateMessage = String(rateError.message || "");
      if (rateMessage.includes("two_step_verification_required")) return reply({ code: "TWO_STEP_REQUIRED", error: "أكمل التحقق من البريد والهاتف قبل استخدام خدمات المنصة." }, 403);
      return reply({ code: "RATE_LIMIT_CHECK_FAILED", error: "تعذر التحقق من معدل الطلبات." }, 503);
    }
    if (rateAllowed !== true) return reply({ code: "RATE_LIMITED", error: "أرسلت طلبات كثيرة خلال دقيقة. انتظر قليلاً ثم حاول مجدداً." }, 429);

    const apiKey = Deno.env.get("AI_API_KEY");
    if (!apiKey) return reply({
      code: "AI_PROVIDER_NOT_CONFIGURED",
      error: "مفتاح مزود الذكاء الاصطناعي غير موجود. أضفه في أسرار Supabase باسم AI_API_KEY."
    }, 503);

    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.messages)) return reply({ error: "صيغة الرسائل غير صحيحة." }, 400);
    const feature = typeof body.feature === "string" && featureNames.has(body.feature) ? body.feature : "assistant";
    const messages = body.messages.slice(-12);
    let totalChars = 0;
    const clean: Array<{role:"user"|"assistant",content:string}> = [];
    for (const item of messages) {
      if (!item || !["user","assistant"].includes(item.role) || typeof item.content !== "string") continue;
      const content = item.content.trim();
      if (!content || content.length > 4000) continue;
      totalChars += content.length;
      clean.push({ role: item.role, content });
    }
    if (!clean.length || clean[clean.length - 1].role !== "user") return reply({ error: "اكتب رسالتك أولاً." }, 400);
    if (totalChars > 12000) return reply({ error: "المحادثة طويلة جداً. ابدأ محادثة جديدة." }, 413);

    const model = Deno.env.get("AI_MODEL") || "gpt-4.1-mini";
    let quota: any = { unlimited: true };
    if (!isAdmin) {
      const { data, error } = await userClient.rpc("reserve_ai_request", {
        p_model: model, p_feature: feature, p_reserved_tokens: 5000
      });
      if (error) {
        const code = String(error.message || "");
        const messagesByCode: Record<string,string> = {
          customer_profile_not_linked: "حسابك غير مربوط بملف عميل بعد. تواصل مع إدارة المنصة.",
          active_subscription_required: "تحتاج إلى اشتراك نشط لاستخدام مساعد الذكاء الاصطناعي.",
          active_plan_required: "باقتك غير متاحة حالياً. تواصل مع الإدارة.",
          monthly_request_limit_reached: "وصلت إلى الحد الشهري لعدد طلبات باقتك.",
          monthly_token_limit_reached: "وصلت إلى الحد الشهري لاستهلاك الذكاء الاصطناعي في باقتك."
        };
        const key = Object.keys(messagesByCode).find(k => code.includes(k));
        return reply({ code: key || "QUOTA_CHECK_FAILED", error: key ? messagesByCode[key] : "تعذر التحقق من رصيد استخدام الذكاء الاصطناعي." }, key ? 429 : 403);
      }
      quota = data || {};
    }

    const summary = isAdmin ? await userClient.rpc("get_owner_ai_summary") : { data: null, error: null };
    const systemContent = [
      featureInstructions[feature] || featureInstructions.assistant,
      "أجب بلغة المستخدم وبشكل عملي. لا تدّع تنفيذ أي إجراء خارجي أو تغيير بيانات المنصة. لا تطلب كلمات مرور أو مفاتيح سرية.",
      summary.data ? "ملخص إجمالي للمنصة (دون بيانات شخصية): " + JSON.stringify(summary.data) : ""
    ].filter(Boolean).join("\n\n");

    const baseUrl = (Deno.env.get("AI_API_BASE_URL") || "https://api.openai.com/v1").replace(/\/$/, "");
    let providerResponse: Response;
    try {
      providerResponse = await fetch(baseUrl + "/chat/completions", {
        method: "POST",
        headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: systemContent }, ...clean],
          max_tokens: 1200,
          temperature: 0.4
        }),
        signal: AbortSignal.timeout(45000)
      });
    } catch (e) {
      if (!isAdmin && quota.usage_id) await userClient.rpc("finish_ai_request", {
        p_usage_id: quota.usage_id, p_status: "failed", p_prompt_tokens: 0, p_completion_tokens: 0, p_error_code: "provider_network_error"
      });
      return reply({ code: "PROVIDER_UNREACHABLE", error: "تعذر الاتصال بمزود الذكاء الاصطناعي. حاول لاحقاً." }, 502);
    }

    const payload = await providerResponse.json().catch(() => null);
    if (!providerResponse.ok) {
      const providerCode = String(payload?.error?.code || payload?.error?.type || "").toLowerCase();
      const providerMessage = String(payload?.error?.message || "").toLowerCase();
      const creditsRequired = providerResponse.status === 402 ||
        /insufficient_quota|billing_hard_limit|quota_exceeded|payment_required/.test(providerCode) ||
        /insufficient_quota|exceeded your current quota|billing|credits? exhausted|payment required/.test(providerMessage);
      const failureCode = creditsRequired ? "provider_credits_required" : "provider_http_" + providerResponse.status;
      if (!isAdmin && quota.usage_id) await userClient.rpc("finish_ai_request", {
        p_usage_id: quota.usage_id, p_status: "failed", p_prompt_tokens: 0, p_completion_tokens: 0, p_error_code: failureCode
      });
      if (creditsRequired) {
        return reply({
          code: "PROVIDER_CREDITS_REQUIRED",
          error: "حساب مزود الذكاء الاصطناعي يحتاج رصيداً أو تفعيل الفوترة. لا يلزمك الدفع الآن؛ يمكننا تجربة مزود بخطة مجانية."
        }, 402);
      }
      const rateLimited = providerResponse.status === 429;
      const status = rateLimited ? 429 : providerResponse.status === 401 ? 503 : 502;
      return reply({
        code: rateLimited ? "PROVIDER_RATE_LIMIT" : "PROVIDER_ERROR",
        error: rateLimited ? "وصل مزود الذكاء الاصطناعي إلى حد الطلبات مؤقتاً. حاول لاحقاً." :
          providerResponse.status === 401 ? "مفتاح مزود الذكاء الاصطناعي غير صالح أو غير مفعّل." :
          "حدث خطأ لدى مزود الذكاء الاصطناعي. حاول لاحقاً."
      }, status);
    }
    const answer = payload?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      if (!isAdmin && quota.usage_id) await userClient.rpc("finish_ai_request", {
        p_usage_id: quota.usage_id, p_status: "failed", p_prompt_tokens: 0, p_completion_tokens: 0, p_error_code: "invalid_provider_response"
      });
      return reply({ code: "INVALID_PROVIDER_RESPONSE", error: "وصل رد غير مكتمل من مزود الذكاء الاصطناعي." }, 502);
    }
    const promptTokens = Math.max(0, Number(payload?.usage?.prompt_tokens) || 0);
    const completionTokens = Math.max(0, Number(payload?.usage?.completion_tokens) || 0);
    if (!isAdmin && quota.usage_id) {
      const { error: usageError } = await userClient.rpc("finish_ai_request", {
        p_usage_id: quota.usage_id, p_status: "completed",
        p_prompt_tokens: promptTokens, p_completion_tokens: completionTokens, p_error_code: null
      });
      if (usageError) return reply({ code: "USAGE_SAVE_FAILED", error: "تم إنشاء الرد لكن تعذر حفظ عداد الاستهلاك. يرجى إبلاغ الإدارة." }, 500);
    }
    return reply({
      answer: answer.trim(), model,
      usage: { prompt_tokens: promptTokens, completion_tokens: completionTokens, total_tokens: promptTokens + completionTokens },
      quota: isAdmin ? { unlimited: true } : quota
    });
  } catch (error) {
    console.error("business-ai-assistant error", error instanceof Error ? error.message : "unknown");
    return reply({ error: "حدث خطأ داخلي أثناء تنفيذ طلب الذكاء الاصطناعي." }, 500);
  }
});