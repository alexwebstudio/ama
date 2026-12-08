import "server-only";
import { randomBytes } from "node:crypto";
import { query } from "@/lib/db";
import type { PayMode } from "@/content/site";
import type { PaidServiceId } from "@/lib/prices";
import type { PaymentRequest } from "@/lib/validate";

/**
 * Заказы в таблице orders. Статус pending → paid / failed меняет только callback (атомарный UPDATE ... WHERE status = 'pending'),
 * pending старше 24 часов становится expired при любом чтении и в callback.
 */
export type OrderStatus = "pending" | "paid" | "failed" | "expired";

export type Order = {
  orderId: string;
  serviceId: PaidServiceId;
  payVariant: PayMode | null;
  amount: number;
  currency: string;
  status: OrderStatus;
  lead: PaymentRequest["lead"];
  createdAt: Date;
  paidAt: Date | null;
  providerPaymentId: string | null;
  tgSent: boolean;
};

export const ORDER_TTL_HOURS = 24;
const TTL = `interval '${ORDER_TTL_HOURS} hours'`;

type Db = {
  order_id: string;
  service_id: PaidServiceId;
  pay_variant: PayMode | null;
  amount: number;
  currency: string;
  status: OrderStatus;
  lead: PaymentRequest["lead"];
  created_at: string | Date;
  paid_at: string | Date | null;
  provider_payment_id: string | null;
  tg_sent: boolean;
};

const toOrder = (r: Db): Order => ({
  orderId: r.order_id,
  serviceId: r.service_id,
  payVariant: r.pay_variant,
  amount: Number(r.amount),
  currency: r.currency,
  status: r.status,
  lead: r.lead,
  createdAt: new Date(r.created_at),
  paidAt: r.paid_at ? new Date(r.paid_at) : null,
  providerPaymentId: r.provider_payment_id,
  tgSent: r.tg_sent,
});

// без похожих символов (0/O, 1/I)
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Случайный номер заказа, 12 символов в верхнем регистре: AMA-XXXXXXXX. Угадать чужой нельзя (~40 бит). */
function newOrderId(): string {
  const bytes = randomBytes(8);
  let s = "";
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length];
  return `AMA-${s}`;
}

/** Номер заказа из внешних данных: только наш формат. */
export const isOrderId = (v: unknown): v is string => typeof v === "string" && /^AMA-[A-Z2-9]{8}$/.test(v);

export async function createOrder(req: PaymentRequest, price: { amount: number; currency: string }): Promise<Order> {
  const rows = await query<Db>(
    `INSERT INTO orders (order_id, service_id, pay_variant, amount, currency, status, lead)
     VALUES ($1, $2, $3, $4, $5, 'pending', $6::jsonb) RETURNING *`,
    [newOrderId(), req.serviceId, req.payVariant, price.amount, price.currency, JSON.stringify(req.lead)],
  );
  return toOrder(rows[0]);
}

/** pending старше 24 ч → expired (один заказ или все). */
export async function expireStale(orderId?: string) {
  if (orderId) {
    await query(`UPDATE orders SET status = 'expired' WHERE order_id = $1 AND status = 'pending' AND created_at < now() - ${TTL}`, [orderId]);
  } else {
    await query(`UPDATE orders SET status = 'expired' WHERE status = 'pending' AND created_at < now() - ${TTL}`);
  }
}

/** Заказ по номеру (с проверкой срока жизни). */
export async function findOrder(orderId: string): Promise<Order | null> {
  if (!isOrderId(orderId)) return null;
  await expireStale(orderId);
  const rows = await query<Db>(`SELECT * FROM orders WHERE order_id = $1`, [orderId]);
  return rows[0] ? toOrder(rows[0]) : null;
}

/**
 * pending → paid. Срабатывает ровно один раз: повторный или параллельный callback получит null.
 * tg_sent сбрасывается: теперь должно уйти «Оплачено».
 */
export async function markPaid(orderId: string, providerPaymentId: string | null, raw: unknown): Promise<Order | null> {
  const rows = await query<Db>(
    `UPDATE orders SET status = 'paid', paid_at = now(), provider_payment_id = $2, raw_callback = $3::jsonb, tg_sent = false
     WHERE order_id = $1 AND status = 'pending' AND created_at >= now() - ${TTL} RETURNING *`,
    [orderId, providerPaymentId, JSON.stringify(raw ?? null)],
  );
  return rows[0] ? toOrder(rows[0]) : null;
}

/** pending → failed (один раз). tgSent: нужно ли ещё сообщение «Не оплачено». */
export async function markFailed(orderId: string, raw: unknown, notify: boolean): Promise<Order | null> {
  const rows = await query<Db>(
    `UPDATE orders SET status = 'failed', raw_callback = $2::jsonb, tg_sent = $3
     WHERE order_id = $1 AND status = 'pending' RETURNING *`,
    [orderId, JSON.stringify(raw ?? null), !notify],
  );
  return rows[0] ? toOrder(rows[0]) : null;
}

export async function setOrderTgSent(orderId: string, status: OrderStatus) {
  // статус в условии: если заказ уже ушёл дальше (pending → paid), флаг нового статуса не трогаем
  await query(`UPDATE orders SET tg_sent = true WHERE order_id = $1 AND status = $2`, [orderId, status]);
}

/** Заказы, сообщение о текущем статусе которых не ушло в Telegram (старше 2 минут). */
export async function unsentOrders(limit = 20): Promise<Order[]> {
  const rows = await query<Db>(
    `SELECT * FROM orders WHERE tg_sent = false AND status IN ('pending', 'paid', 'failed')
       AND coalesce(paid_at, created_at) < now() - interval '2 minutes'
     ORDER BY created_at LIMIT $1`,
    [limit],
  );
  return rows.map(toOrder);
}
