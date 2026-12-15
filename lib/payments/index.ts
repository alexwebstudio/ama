import "server-only";
import { kaspi } from "./kaspi";
import { mock } from "./mock";
import type { PaymentProvider } from "./provider";
import { isMock } from "./mode";

export { paymentsMode, isMock, kaspiPayLink, type PaymentsMode } from "./mode";

/** Провайдер текущего режима (заказы через API; в режиме kaspi_link форма их не создаёт). */
export function provider(): PaymentProvider {
  return isMock() ? mock : kaspi;
}

export type { PaymentProvider, CallbackResult, VerifiedCallback } from "./provider";
