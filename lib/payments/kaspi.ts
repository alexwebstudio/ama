import "server-only";
import { invalidCallback, type CallbackResult, type PaymentProvider } from "./provider";

/**
 * Kaspi Pay (PAYMENTS_MODE=live). Заготовка: после договора заказчика с Kaspi заполнить env
 * (KASPI_MERCHANT_ID, KASPI_SECRET_KEY, KASPI_CALLBACK_SECRET, KASPI_PAY_URL) и дописать три места ниже.
 * Всё остальное (заказы, сверка суммы и валюты, идемпотентность, Telegram, страница результата) уже работает
 * и одинаково для mock и Kaspi.
 */

const env = () => ({
  merchantId: process.env.KASPI_MERCHANT_ID || "",
  secretKey: process.env.KASPI_SECRET_KEY || "",
  callbackSecret: process.env.KASPI_CALLBACK_SECRET || "",
  payUrl: process.env.KASPI_PAY_URL || "",
  siteUrl: process.env.SITE_URL || "https://amodeling.kz",
});

const configured = () => {
  const e = env();
  return !!(e.merchantId && e.secretKey && e.callbackSecret && e.payUrl);
};

export const kaspi: PaymentProvider = {
  name: "kaspi",

  async createPayment(order) {
    if (!configured()) throw new Error("kaspi_not_configured");
    const e = env();
    // TODO(KASPI): ссылка на оплату по документации Kaspi: параметры (merchant, сумма order.amount в тенге,
    // номер order.orderId, адрес возврата `${e.siteUrl}/pay/result/${order.orderId}`, callback `${e.siteUrl}/api/payments/callback`)
    // и подпись запроса ключом e.secretKey. Если Kaspi выдаёт ссылку через API - запрос отсюда же.
    const url = new URL(e.payUrl);
    url.searchParams.set("merchant", e.merchantId);
    url.searchParams.set("order", order.orderId);
    url.searchParams.set("amount", String(order.amount));
    return { url: url.toString() };
  },

  async verifyCallback() {
    if (!configured()) return invalidCallback("not_configured");
    // TODO(KASPI): алгоритм подписи уведомления (поле/заголовок, HMAC или RSA) и её проверка ключом
    // env().callbackSecret через timingSafeEqual - по образцу lib/payments/mock.ts. Пока подпись не проверена,
    // уведомление отклоняется: заказ не станет paid.
    return invalidCallback("bad_signature");
  },

  formatResponse(result: CallbackResult) {
    // TODO(KASPI): названия полей уведомления (номер заказа, сумма, валюта, статус, id платежа - разбор в verifyCallback)
    // и формат ответа сервису: методы check / pay и коды результата Kaspi вместо JSON ниже.
    const ok = result === "ok" || result === "duplicate";
    return Response.json({ ok, result }, { status: ok ? 200 : 400, headers: { "Cache-Control": "no-store" } });
  },
};
