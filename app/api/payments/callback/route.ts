import { only } from "@/lib/http";
import { logEvent } from "@/lib/log";
import { notifyFailed } from "@/lib/telegram";
import { notifyOrder } from "@/lib/notify";
import { provider } from "@/lib/payments";
import { findOrder, markFailed, markPaid } from "@/lib/payments/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Уведомление платёжного сервиса - единственное место, где заказ становится paid или failed.
 * Порядок: подпись → заказ → срок → сумма и валюта → атомарная смена статуса → Telegram.
 * Повтор по оплаченному заказу - «успех» без второго сообщения. Ответ сервису - в формате провайдера.
 */
export async function POST(req: Request) {
  const p = provider();
  try {
    const cb = await p.verifyCallback(req);
    if (!cb.valid || !cb.orderId) {
      logEvent("callback_rejected", { reason: cb.reason ?? "bad_request", provider: p.name }, "warn");
      return p.formatResponse(cb.reason === "bad_signature" ? "bad_signature" : "bad_request");
    }
    const orderId = cb.orderId;

    const order = await findOrder(orderId);
    if (!order) {
      logEvent("callback_rejected", { orderId, reason: "not_found" }, "warn");
      return p.formatResponse("not_found");
    }

    if (order.status === "paid") {
      logEvent("callback_duplicate", { orderId, status: cb.status });
      return p.formatResponse("duplicate", order);
    }
    if (order.status === "expired") {
      logEvent("callback_rejected", { orderId, reason: "expired" }, "warn");
      return p.formatResponse("expired", order);
    }
    if (order.status === "failed") {
      logEvent("callback_rejected", { orderId, reason: "closed" }, "warn");
      return p.formatResponse("closed", order);
    }

    // pending: сумма и валюта должны совпасть с сохранённым заказом
    if (cb.amount !== order.amount || cb.currency !== order.currency) {
      logEvent("SUSPICIOUS", { orderId, reason: "amount_mismatch", expected: order.amount, got: cb.amount, currency: cb.currency }, "error");
      return p.formatResponse("amount_mismatch", order);
    }

    if (cb.status === "paid") {
      const paid = await markPaid(orderId, cb.providerPaymentId, cb.raw);
      if (!paid) {
        // параллельный callback успел раньше или срок истёк ровно сейчас
        const now = await findOrder(orderId);
        logEvent("callback_race", { orderId, status: now?.status ?? "missing" });
        return p.formatResponse(now?.status === "paid" ? "duplicate" : "expired", now);
      }
      const sent = await notifyOrder(paid);
      logEvent("order_paid", { orderId, tg: sent });
      return p.formatResponse("ok", paid);
    }

    const failed = await markFailed(orderId, cb.raw, notifyFailed());
    if (!failed) {
      const now = await findOrder(orderId);
      return p.formatResponse(now?.status === "paid" ? "duplicate" : "closed", now);
    }
    const sent = await notifyOrder(failed);
    logEvent("order_failed", { orderId, tg: sent });
    return p.formatResponse("ok", failed);
  } catch (e) {
    logEvent("callback_error", { message: e instanceof Error ? e.message : "unknown" }, "error");
    return p.formatResponse("error");
  }
}

export const GET = only("POST");
export const PUT = only("POST");
export const PATCH = only("POST");
export const DELETE = only("POST");
