import "server-only";
import { setLeadTgSent, type LeadRow } from "@/lib/leads";
import { isMock } from "@/lib/payments";
import { setOrderTgSent, type Order } from "@/lib/payments/orders";
import { leadMessage, notifyFailed, orderMessage, sendTelegram } from "@/lib/telegram";

/** Сообщение о заявке; при успехе tg_sent=true. Ошибка Telegram не ломает ответ пользователю. */
export async function notifyLead(lead: LeadRow): Promise<boolean> {
  const ok = await sendTelegram(leadMessage(lead), { leadId: lead.id });
  if (ok) await setLeadTgSent(lead.id);
  return ok;
}

/** Сообщение о текущем статусе заказа (в mock с пометкой «ТЕСТ»); «Не оплачено» только при TELEGRAM_NOTIFY_FAILED=true. */
export async function notifyOrder(order: Order): Promise<boolean> {
  if (order.status === "failed" && !notifyFailed()) return true;
  const text = orderMessage(order, { test: isMock() });
  if (!text) return true;
  const ok = await sendTelegram(text, { orderId: order.orderId });
  if (ok) await setOrderTgSent(order.orderId, order.status);
  return ok;
}
