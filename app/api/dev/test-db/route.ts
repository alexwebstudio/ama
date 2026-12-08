import { query } from "@/lib/db";
import { json, readJson } from "@/lib/http";
import { lastLead } from "@/lib/leads";
import { isMock } from "@/lib/payments";
import { isOrderId } from "@/lib/payments/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Только для scripts/test-payments.mjs: npm run dev + PAYMENTS_MODE=mock. В остальных случаях (в том числе
 * в любой продакшен-сборке) - 404. Читает заказ / последнюю заявку как есть и «состаривает» заказ (пункт 9).
 */
const enabled = () => process.env.NODE_ENV === "development" && isMock();
const notFound = () => new Response("Not Found", { status: 404 });

export async function GET(req: Request) {
  if (!enabled()) return notFound();
  const sp = new URL(req.url).searchParams;
  const orderId = sp.get("order");
  if (isOrderId(orderId)) {
    // напрямую, без findOrder: проверяем, что статус меняет именно чтение / callback
    const rows = await query(`SELECT * FROM orders WHERE order_id = $1`, [orderId]);
    return json({ ok: true, order: rows[0] ?? null });
  }
  if (sp.get("lead") === "last") return json({ ok: true, lead: await lastLead() });
  return json({ ok: false }, 400);
}

export async function POST(req: Request) {
  if (!enabled()) return notFound();
  const body = await readJson(req);
  const hours = Number(body?.ageHours);
  if (!isOrderId(body?.orderId) || !Number.isFinite(hours)) return json({ ok: false }, 400);
  await query(`UPDATE orders SET created_at = now() - ($2::int * interval '1 hour') WHERE order_id = $1`, [body.orderId, Math.round(hours)]);
  return json({ ok: true });
}
