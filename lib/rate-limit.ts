import "server-only";
import { query } from "@/lib/db";

/** Лимиты по IP: 5 заявок и 5 платежей за 10 минут. Счётчики в таблице rate_limits (фиксированное окно). */
export const RATE_LIMIT = { max: 5, windowSec: 10 * 60 };

/** true - запрос разрешён. Атомарно увеличивает счётчик; окно сбрасывается, когда истекло. */
export async function rateLimit(kind: "lead" | "pay", clientKey: string): Promise<boolean> {
  const rows = await query<{ count: number }>(
    `INSERT INTO rate_limits (key, window_start, count) VALUES ($1, now(), 1)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN rate_limits.window_start < now() - ($2::int * interval '1 second') THEN 1 ELSE rate_limits.count + 1 END,
       window_start = CASE WHEN rate_limits.window_start < now() - ($2::int * interval '1 second') THEN now() ELSE rate_limits.window_start END
     RETURNING count`,
    [`${kind}:${clientKey}`, RATE_LIMIT.windowSec],
  );
  return Number(rows[0]?.count ?? 0) <= RATE_LIMIT.max;
}

/** Уборка старых счётчиков (вызывается из cron). */
export async function cleanupRateLimits() {
  await query(`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`);
}
