import { timingSafeEqual } from "node:crypto";
import { json, only } from "@/lib/http";
import { unsentLeads } from "@/lib/leads";
import { logEvent } from "@/lib/log";
import { notifyLead, notifyOrder } from "@/lib/notify";
import { expireStale, unsentOrders } from "@/lib/payments/orders";
import { cleanupRateLimits } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Vercel Cron шлёт заголовок Authorization: Bearer <CRON_SECRET>. Без секрета роут закрыт. */
function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(req.headers.get("authorization") ?? "", "utf8");
  const want = Buffer.from(`Bearer ${secret}`, "utf8");
  return got.length === want.length && timingSafeEqual(got, want);
}

/**
 * Раз в сутки (vercel.json, 04:00 UTC = 09:00 Алматы; тариф Hobby разрешает только ежедневный cron): повторная отправка в Telegram того, что не ушло (tg_sent=false),
 * перевод просроченных заказов в expired, уборка старых счётчиков rate limit.
 */
export async function GET(req: Request) {
  if (!authorized(req)) return json({ ok: false, error: "unauthorized" }, 401);
  try {
    await expireStale();
    let leads = 0;
    let orders = 0;
    for (const l of await unsentLeads()) if (await notifyLead(l)) leads++;
    for (const o of await unsentOrders()) if (await notifyOrder(o)) orders++;
    await cleanupRateLimits();
    logEvent("tg_retry", { leads, orders });
    return json({ ok: true, leads, orders });
  } catch (e) {
    logEvent("tg_retry_error", { message: e instanceof Error ? e.message : "unknown" }, "error");
    return json({ ok: false, error: "server_error" }, 500);
  }
}

export const POST = only("GET");
export const PUT = only("GET");
export const PATCH = only("GET");
export const DELETE = only("GET");
