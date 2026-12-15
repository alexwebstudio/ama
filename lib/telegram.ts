import "server-only";
import { groupById, programById, serviceById, site } from "@/content/site";
import { formatTenge } from "@/lib/format";
import { devAppend, logEvent } from "@/lib/log";
import type { LeadRow } from "@/lib/leads";
import type { Order } from "@/lib/payments/orders";

/**
 * Сообщения владельцу в Telegram (Bot API sendMessage), только с сервера.
 * Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, TELEGRAM_NOTIFY_FAILED.
 * Без токена в разработке сообщение пишется в .data/tg-dry-run.log и считается доставленным;
 * в продакшене без токена - не доставлено (tg_sent=false, повторит /api/cron/tg-retry).
 */
const tg = site.payment.tg;

export const notifyFailed = () => process.env.TELEGRAM_NOTIFY_FAILED === "true";

const time = (d: Date) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(d);

const money = (n: number) => formatTenge(n).replace(/ /g, " ");

const lines = (title: string, rows: [string, string | number | null | undefined][]) =>
  [title, ...rows.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => `${k}: ${v}`)].join("\n");

export function leadMessage(lead: LeadRow): string {
  return lines(lead.type === "partner" ? tg.partner : tg.consult, [
    [tg.program, lead.data.program && programById(lead.data.program)?.title],
    [tg.name, lead.data.name],
    [tg.phone, lead.data.phone],
    [tg.time, time(lead.createdAt)],
  ]);
}

/** «Ожидает оплаты», «Оплачено» или «Не оплачено» по текущему статусу заказа. */
export function orderMessage(order: Order, opts: { test?: boolean } = {}): string | null {
  const kind = order.status === "paid" ? "paid" : order.status === "failed" ? "failed" : order.status === "pending" ? "pending" : null;
  if (!kind) return null;
  const g = groupById(order.lead.group);
  const title = `${opts.test ? tg.testPrefix : ""}${tg[kind]}`;
  return lines(title, [
    [tg.service, serviceById(order.serviceId)?.title],
    [tg.program, order.lead.program && programById(order.lead.program)?.title],
    [tg.payVariant, order.payVariant ? site.payment.payVariant[order.payVariant] : null],
    [tg.group, g ? `${g.title} (${g.ages})` : null],
    [tg.student, order.lead.studentName],
    [tg.age, order.lead.childAge],
    [tg.phone, order.lead.phone],
    [tg.amount, money(order.amount)],
    [tg.order, `#${order.orderId}`],
    [tg.paymentId, kind === "paid" ? order.providerPaymentId : null],
    [tg.time, time(kind === "paid" && order.paidAt ? order.paidAt : order.createdAt)],
  ]);
}

/** Режим kaspi_link: заявка ушла платить по ссылке Kaspi (заказа на сайте нет, оплату сайт не видит). */
export function kaspiLinkMessage(order: Order): string {
  const g = groupById(order.lead.group);
  return lines(tg.kaspiLink, [
    [tg.service, serviceById(order.serviceId)?.title],
    [tg.program, order.lead.program && programById(order.lead.program)?.title],
    [tg.payVariant, order.payVariant ? site.payment.payVariant[order.payVariant] : null],
    [tg.group, g ? `${g.title} (${g.ages})` : null],
    [tg.student, order.lead.studentName],
    [tg.age, order.lead.childAge],
    [tg.phone, order.lead.phone],
    [tg.amount, money(order.amount)],
    [tg.time, time(order.createdAt)],
  ]);
}

/** true - доставлено. Ошибки только в лог (без токена и текста сообщения). */
export async function sendTelegram(text: string, ref: { orderId?: string; leadId?: string }): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    if (process.env.NODE_ENV === "production") {
      logEvent("tg_not_configured", ref, "warn");
      return false;
    }
    await devAppend("tg-dry-run.log", `${text}\n---`);
    logEvent("tg_dry_run", ref);
    return true;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) logEvent("tg_failed", { ...ref, status: res.status }, "warn");
    return res.ok;
  } catch {
    logEvent("tg_failed", { ...ref, status: "network" }, "warn");
    return false;
  }
}
