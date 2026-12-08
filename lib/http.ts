import "server-only";
import { createHash } from "node:crypto";

/** JSON-ответ без лишнего: внутренние ошибки и стек наружу не уходят. */
export function json(data: Record<string, unknown>, status = 200): Response {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

/** Ответ на неразрешённый метод. */
export function methodNotAllowed(allow: string): Response {
  return new Response(JSON.stringify({ ok: false, error: "method_not_allowed" }), {
    status: 405,
    headers: { Allow: allow, "Content-Type": "application/json" },
  });
}

/** Роуту разрешены только перечисленные методы: остальные экспортируем этим обработчиком. */
export const only = (allow: string) => () => methodNotAllowed(allow);

const MAX_BODY = 8 * 1024;

/** Тело запроса JSON-объектом (до 8 КБ). null - не JSON, не объект или слишком большое. */
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return null;
    const v: unknown = JSON.parse(text);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * IP клиента для rate limit, сразу хэшем (сам адрес не храним).
 * На Vercel первый адрес в x-forwarded-for ставит сама платформа.
 */
export function clientKey(req: Request): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}
