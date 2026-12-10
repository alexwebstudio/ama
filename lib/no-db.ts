import "server-only";
import { randomBytes } from "node:crypto";
import { logEvent } from "@/lib/log";
import { sendTelegram } from "@/lib/telegram";

/**
 * Продакшен без DATABASE_URL: заявку негде сохранить, поэтому она уходит в Telegram сразу.
 * Если и Telegram не настроен или не ответил, текст заявки пишется в лог сервера (Vercel → Logs),
 * чтобы контакт не потерялся. Это единственный случай, когда в лог попадают имя и телефон.
 */
export const noDbId = (prefix: string) => `${prefix}-${randomBytes(4).toString("hex").toUpperCase()}`;

export async function deliverWithoutDb(text: string, ref: { leadId?: string; orderId?: string }): Promise<boolean> {
  const sent = await sendTelegram(text, ref);
  if (!sent) console.warn(JSON.stringify({ t: new Date().toISOString(), event: "lead_fallback_log", ...ref, text }));
  logEvent("no_db_delivery", { ...ref, tg: sent }, "warn");
  return sent;
}
