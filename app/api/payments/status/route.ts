import { json, only, readJson } from "@/lib/http";
import { logEvent } from "@/lib/log";
import { findOrder, isOrderId } from "@/lib/payments/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Статус заказа для страницы результата. Только чтение; наружу - только статус, без данных заявки. */
async function status(orderId: unknown) {
  if (!isOrderId(orderId)) return json({ ok: false, error: "bad_request" }, 400);
  try {
    const order = await findOrder(orderId);
    if (!order) return json({ ok: false, error: "not_found" }, 404);
    return json({ ok: true, status: order.status });
  } catch (e) {
    logEvent("status_error", { orderId, message: e instanceof Error ? e.message : "unknown" }, "error");
    return json({ ok: false, error: "server_error" }, 500);
  }
}

export async function GET(req: Request) {
  return status(new URL(req.url).searchParams.get("orderId"));
}

export async function POST(req: Request) {
  return status((await readJson(req))?.orderId);
}

export const PUT = only("GET, POST");
export const PATCH = only("GET, POST");
export const DELETE = only("GET, POST");
