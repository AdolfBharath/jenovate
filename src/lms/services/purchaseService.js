import { getLmsPlatformClient } from "./supabaseClient.js";

const PURCHASE_FUNCTION = "course-purchase";
const CASHFREE_SCRIPT = "https://sdk.cashfree.com/js/v3/cashfree.js";

let cashfreeLoadPromise = null;

export function loadCashfreeScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser required."));
  if (window.Cashfree) return Promise.resolve(window.Cashfree);
  if (cashfreeLoadPromise) return cashfreeLoadPromise;

  cashfreeLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${CASHFREE_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Cashfree));
      existing.addEventListener("error", () => reject(new Error("Unable to load payment gateway.")));
      return;
    }
    const script = document.createElement("script");
    script.src = CASHFREE_SCRIPT;
    script.async = true;
    script.onload = () => resolve(window.Cashfree);
    script.onerror = () => {
      cashfreeLoadPromise = null;
      reject(new Error("Unable to load payment gateway."));
    };
    document.head.appendChild(script);
  });
  return cashfreeLoadPromise;
}

async function normalizeFunctionError(error) {
  const response = error?.context;
  if (response?.json) {
    try {
      const body = await response.json();
      const message = body?.error || body?.message || "";
      if (message) {
        const next = new Error(message);
        next.code = body?.code || error.code || "";
        next.status = response.status || error.status || 0;
        return next;
      }
    } catch {
      // Keep original error if response body cannot be parsed.
    }
  }
  return error;
}

export async function invokePurchase(action, payload = {}, requireAuth = true) {
  const client = getLmsPlatformClient();
  if (requireAuth) {
    const { data } = await client.auth.getSession();
    if (!data?.session?.access_token) {
      throw new Error("Please log in to continue checkout.");
    }
  }
  const { data, error } = await client.functions.invoke(PURCHASE_FUNCTION, {
    body: { action, ...payload },
  });
  if (error) throw await normalizeFunctionError(error);
  return data;
}

export async function fetchCourseForPurchase(courseSlugOrId) {
  const res = await invokePurchase("course", { course_slug: courseSlugOrId }, false);
  return res?.course || null;
}

export async function checkCourseAccess(courseId) {
  const res = await invokePurchase("access", { course_id: courseId }, true);
  return res?.enrollment || null;
}

export async function createCourseOrder(courseSlugOrId) {
  return invokePurchase("create_order", { course_slug: courseSlugOrId }, true);
}

export async function verifyCoursePayment(orderId, providerOrderId = "") {
  return invokePurchase(
    "verify_payment",
    {
      order_id: orderId,
      ...(providerOrderId ? { provider_order_id: providerOrderId } : {}),
    },
    true
  );
}

export function isCancelledGatewayResult(result) {
  const text = JSON.stringify(result || {}).toLowerCase();
  return /cancel|user_dropped|dropped|closed/.test(text);
}

export async function openCashfreeCheckout(paymentSessionId, mode = "sandbox") {
  await loadCashfreeScript();
  if (!window.Cashfree) throw new Error("Payment SDK did not load.");
  const cashfree = window.Cashfree({ mode: mode === "production" ? "production" : "sandbox" });
  const result = await cashfree.checkout({
    paymentSessionId,
    redirectTarget: "_self",
  });
  if (result?.error && !isCancelledGatewayResult(result)) {
    throw new Error(result.error.message || "Payment failed.");
  }
  return result;
}
