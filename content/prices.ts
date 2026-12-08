// Цены академии - единственное место, где они заданы.
// Импортируют два места: content/site.ts (показ на сайте) и lib/prices.ts (сервер, суммы заказов).
// Сумму к оплате сервер берёт только отсюда, с клиента сумма не принимается.

/** TODO: цену пробного занятия уточнить у заказчика */
export const TRIAL_PRICE = 5000;
export const MONTH_PRICE = 80000;
/** 3 месяца в рассрочку Kaspi: 240 000 */
export const QUARTER_FULL = MONTH_PRICE * 3;
/** скидка в % при полной оплате 3 месяцев */
export const QUARTER_DISCOUNT = 10;
/** 3 месяца сразу: 216 000 */
export const QUARTER_PRICE = QUARTER_FULL - (QUARTER_FULL * QUARTER_DISCOUNT) / 100;

export const CURRENCY = "KZT";

/** платные услуги и их суммы; для «3 месяцев» - два варианта оплаты */
export const PAID_PRICES = {
  trial: TRIAL_PRICE,
  month: MONTH_PRICE,
  quarter: { full: QUARTER_PRICE, installment: QUARTER_FULL },
} as const;
