import type { Order } from "./orders";

/** Итог проверки уведомления платёжного сервиса. raw - тело без секретов и подписи (для raw_callback). */
export type VerifiedCallback = {
  valid: boolean;
  /** почему не прошла проверка (для лога, без секретов) */
  reason?: "bad_signature" | "bad_request" | "not_configured";
  orderId: string | null;
  amount: number | null;
  currency: string | null;
  status: "paid" | "failed" | null;
  providerPaymentId: string | null;
  raw: Record<string, unknown> | null;
};

/** Чем ответить сервису на callback. Формат ответа (JSON, коды Kaspi check / pay) - дело адаптера. */
export type CallbackResult =
  | "ok" // приняли оплату или отказ
  | "duplicate" // заказ уже оплачен: идемпотентный «успех»
  | "bad_signature"
  | "bad_request"
  | "not_found"
  | "expired"
  | "closed" // заказ уже failed
  | "amount_mismatch"
  | "error";

export interface PaymentProvider {
  readonly name: "mock" | "kaspi";
  /** ссылка, куда отправить покупателя платить */
  createPayment(order: Order): Promise<{ url: string }>;
  /** проверка подписи и разбор тела уведомления */
  verifyCallback(req: Request): Promise<VerifiedCallback>;
  /** ответ сервису в его протоколе */
  formatResponse(result: CallbackResult, order?: Order | null): Response;
}

export const invalidCallback = (reason: VerifiedCallback["reason"]): VerifiedCallback => ({
  valid: false,
  reason,
  orderId: null,
  amount: null,
  currency: null,
  status: null,
  providerPaymentId: null,
  raw: null,
});
