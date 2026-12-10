import "server-only";
import { dbConfigured, query } from "@/lib/db";

/** Лимиты по IP: 5 заявок и 5 платежей за 10 минут. Счётчики в таблице rate_limits (фиксированное окно). */
export const RATE_LIMIT = { max: 5, windowSec: 10 * 60 };

/** true - запрос разрешён. Атомарно увеличивает счётчик; окно сбрасывается, когда истекло. */
export async function rateLimit(kind: "lead" | "pay", clientKey: string): Promise<boolean> {
  if (!dbConfigured()) return memoryLimit(`${kind}:${clientKey}`);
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

/** Без БД (продакшен без DATABASE_URL): тот же лимит в памяти экземпляра функции. */
const hits = new Map<string, { start: number; count: number }>();
function memoryLimit(key: string): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.start > RATE_LIMIT.windowSec * 1000) {
    hits.set(key, { start: now, count: 1 });
    if (hits.size > 5000) hits.clear();
    return true;
  }
  h.count += 1;
  return h.count <= RATE_LIMIT.max;
}

/** Уборка старых счётчиков (вызывается из cron). */
export async function cleanupRateLimits() {
  await query(`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`);
}
