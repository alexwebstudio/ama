import "server-only";
import { CURRENCY, PAID_PRICES } from "@/content/prices";
import type { PayMode } from "@/content/site";

/**
 * Серверный прайс - единственный источник сумм заказов. Значения из content/prices.ts
 * (тот же файл показывает цены на сайте). Сумму с клиента сервер не принимает.
 */
export type PaidServiceId = keyof typeof PAID_PRICES;

export const PAID_SERVICE_IDS = Object.keys(PAID_PRICES) as [PaidServiceId, ...PaidServiceId[]];

export type ServerPrice = { amount: number; currency: string; payVariant: PayMode | null };

/** Сумма по услуге; вариант оплаты есть только у «3 месяцев» (сразу 216 000 или рассрочка 240 000). */
export function serverPrice(serviceId: PaidServiceId, payVariant: PayMode | null | undefined): ServerPrice {
  const p = PAID_PRICES[serviceId];
  if (typeof p === "number") return { amount: p, currency: CURRENCY, payVariant: null };
  const v: PayMode = payVariant === "installment" ? "installment" : "full";
  return { amount: p[v], currency: CURRENCY, payVariant: v };
}
