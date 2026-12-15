import "server-only";

/**
 * Режим оплаты: PAYMENTS_MODE=mock | live | kaspi_link.
 *  mock       - тестовая страница /pay/mock;
 *  live       - Kaspi Pay по API (lib/payments/kaspi.ts, после договора);
 *  kaspi_link - без заказа на сайте: человек выбирает услугу и группу, видит сумму и платит по ссылке
 *               Kaspi Платежей (KASPI_PAY_LINK), сумму вводит сам в приложении Kaspi.
 * Не задан: в разработке mock, в продакшене live (чтобы тестовая оплата не включилась на боевом сайте случайно).
 */
export type PaymentsMode = "mock" | "live" | "kaspi_link";

/** Значение переменной без пробелов и случайных кавычек по краям (так их иногда вставляют в панель Vercel). */
const env = (name: string) => process.env[name]?.trim().replace(/^["']|["']$/g, "").trim() ?? "";

export function paymentsMode(): PaymentsMode {
  const v = env("PAYMENTS_MODE").toLowerCase();
  if (v === "mock" || v === "live" || v === "kaspi_link") return v;
  return process.env.NODE_ENV === "production" ? "live" : "mock";
}

export const isMock = () => paymentsMode() === "mock";

/** Ссылка Kaspi Платежей для режима kaspi_link. null: режим другой или ссылка не задана / не https (форма работает по-старому). */
export function kaspiPayLink(): string | null {
  if (paymentsMode() !== "kaspi_link") return null;
  const raw = env("KASPI_PAY_LINK");
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
