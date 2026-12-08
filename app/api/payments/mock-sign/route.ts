import { json, only, readJson } from "@/lib/http";
import { logEvent } from "@/lib/log";
import { isMock } from "@/lib/payments";
import { mockPaymentId, mockSign, type MockCallbackBody } from "@/lib/payments/mock";
import { findOrder, isOrderId } from "@/lib/payments/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Только PAYMENTS_MODE=mock: собирает тело callback по сохранённому заказу и подписывает его секретом
 * MOCK_CALLBACK_SECRET. Симулятор /pay/mock отправляет это тело в /api/payments/callback как есть.
 * amount можно подменить (проверка «другая сумма» в scripts/test-payments.mjs) - callback такой отклонит.
 * В live - 404.
 */
export async function POST(req: Request) {
  if (!isMock()) return new Response("Not Found", { status: 404 });
  const body = await readJson(req);
  const orderId = body?.orderId;
  const status = body?.status;
  if (!isOrderId(orderId) || (status !== "paid" && status !== "failed")) return json({ ok: false, error: "bad_request" }, 400);
  try {
    const order = await findOrder(orderId);
    if (!order) return json({ ok: false, error: "not_found" }, 404);
    const amount = typeof body?.amount === "number" && Number.isInteger(body.amount) ? body.amount : order.amount;
    const payload: MockCallbackBody = { orderId, amount, currency: order.currency, status, paymentId: mockPaymentId() };
    const text = JSON.stringify(payload);
    const signature = mockSign(text);
    if (!signature) {
      logEvent("mock_sign_unavailable", { orderId, reason: "no_secret" }, "error");
      return json({ ok: false, error: "not_configured" }, 503);
    }
    return json({ ok: true, body: text, signature });
  } catch (e) {
    logEvent("mock_sign_error", { orderId, message: e instanceof Error ? e.message : "unknown" }, "error");
    return json({ ok: false, error: "server_error" }, 500);
  }
}

export const GET = only("POST");
export const PUT = only("POST");
export const PATCH = only("POST");
export const DELETE = only("POST");
