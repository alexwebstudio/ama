import "server-only";
import { kaspi } from "./kaspi";
import { mock } from "./mock";
import type { PaymentProvider } from "./provider";

/**
 * Режим оплаты: PAYMENTS_MODE=mock | live.
 * Не задан: в разработке mock, в продакшене live (чтобы тестовая оплата не включилась на боевом сайте случайно).
 */
export type PaymentsMode = "mock" | "live";

export function paymentsMode(): PaymentsMode {
  const v = process.env.PAYMENTS_MODE;
  if (v === "mock" || v === "live") return v;
  return process.env.NODE_ENV === "production" ? "live" : "mock";
}

export const isMock = () => paymentsMode() === "mock";

/** Провайдер текущего режима. */
export function provider(): PaymentProvider {
  return isMock() ? mock : kaspi;
}

export type { PaymentProvider, CallbackResult, VerifiedCallback } from "./provider";
