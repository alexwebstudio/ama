import { clientKey, json, only, readJson } from "@/lib/http";
import { logEvent } from "@/lib/log";
import { notifyOrder } from "@/lib/notify";
import { kaspiPayLink, paymentsMode, provider } from "@/lib/payments";
import { createOrder, type Order } from "@/lib/payments/orders";
import { dbConfigured } from "@/lib/db";
import { deliverWithoutDb, noDbId } from "@/lib/no-db";
import { kaspiLinkMessage, orderMessage } from "@/lib/telegram";
import { serverPrice } from "@/lib/prices";
import { rateLimit } from "@/lib/rate-limit";
import { validatePayment } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Платная запись: проверка → сумма из серверного прайса (с клиента не принимается) → заказ pending
 * → «Ожидает оплаты» в Telegram → ссылка на оплату (mock: /pay/mock/[orderId], live: Kaspi).
 * Режим kaspi_link: без заказа - заявка с суммой в Telegram, в ответ ссылка Kaspi Платежей.
 */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    if (!body) return json({ ok: false, error: "bad_request" }, 400);

    if (typeof body.company === "string" && body.company.trim()) {
      logEvent("honeypot", { route: "payments/create" });
      return json({ ok: true, paymentUrl: null });
    }

    if (!(await rateLimit("pay", clientKey(req)))) {
      logEvent("rate_limited", { route: "payments/create" }, "warn");
      return json({ ok: false, error: "rate_limited" }, 429);
    }

    const v = validatePayment(body);
    if (!v.ok) return json({ ok: false, errors: v.errors }, 422);

    const price = serverPrice(v.data.serviceId, v.data.payVariant);

    // режим kaspi_link: заказ на сайте не создаём - заявка с суммой уходит менеджеру, человек платит по ссылке Kaspi
    const link = kaspiPayLink();
    if (link) {
      const order: Order = {
        orderId: noDbId("K"), serviceId: v.data.serviceId, payVariant: price.payVariant, amount: price.amount, currency: price.currency,
        status: "pending", lead: v.data.lead, createdAt: new Date(), paidAt: null, providerPaymentId: null, tgSent: false,
      };
      const sent = await deliverWithoutDb(kaspiLinkMessage(order), { orderId: order.orderId });
      logEvent("kaspi_link_lead", { orderId: order.orderId, service: order.serviceId, amount: order.amount, tg: sent });
      return json({ ok: true, paymentUrl: link });
    }

    if (!dbConfigured()) {
      // продакшен без БД: заказ негде хранить, оплату не начинаем. Заявка уходит менеджеру, он перезвонит
      const order: Order = {
        orderId: noDbId("AMA"), serviceId: v.data.serviceId, payVariant: price.payVariant, amount: price.amount, currency: price.currency,
        status: "pending", lead: v.data.lead, createdAt: new Date(), paidAt: null, providerPaymentId: null, tgSent: false,
      };
      await deliverWithoutDb(`⚠️ Без оплаты на сайте, перезвонить
${orderMessage(order) ?? ""}`, { orderId: order.orderId });
      return json({ ok: true, paymentUrl: null });
    }

    const order = await createOrder({ ...v.data, payVariant: price.payVariant }, price);
    // сообщение уходит сразу: заявка не потеряется, даже если оплата не дойдёт
    const sent = await notifyOrder(order);
    logEvent("order_created", { orderId: order.orderId, service: order.serviceId, amount: order.amount, mode: paymentsMode(), tg: sent });

    try {
      const { url } = await provider().createPayment(order);
      return json({ ok: true, orderId: order.orderId, paymentUrl: url });
    } catch (e) {
      // заказ и сообщение уже есть - менеджер перезвонит
      // пользователю «Спасибо» вместо ошибки: заявка уже у менеджера
      logEvent("payment_link_failed", { orderId: order.orderId, message: e instanceof Error ? e.message : "unknown" }, "error");
      return json({ ok: true, orderId: order.orderId, paymentUrl: null, fallback: "manager" });
    }
  } catch (e) {
    logEvent("order_error", { message: e instanceof Error ? e.message : "unknown" }, "error");
    return json({ ok: false, error: "server_error" }, 500);
  }
}

export const GET = only("POST");
export const PUT = only("POST");
export const PATCH = only("POST");
export const DELETE = only("POST");
