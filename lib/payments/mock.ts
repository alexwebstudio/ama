import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { invalidCallback, type CallbackResult, type PaymentProvider, type VerifiedCallback } from "./provider";

/**
 * Тестовый провайдер (PAYMENTS_MODE=mock): оплата на /pay/mock/[orderId].
 * Тело callback подписывается HMAC-SHA256 секретом MOCK_CALLBACK_SECRET (заголовок X-Mock-Signature, hex).
 * Подпись считает только сервер (/api/payments/mock-sign), секрет на клиент не попадает.
 */
export const MOCK_SIGNATURE_HEADER = "x-mock-signature";

const secret = () => process.env.MOCK_CALLBACK_SECRET || "";

export function mockSign(body: string): string | null {
  const s = secret();
  if (!s) return null;
  return createHmac("sha256", s).update(body).digest("hex");
}

/** Номер платежа «как у сервиса», чтобы проверить provider_payment_id в сообщении. */
export const mockPaymentId = () => `MOCK-${randomBytes(5).toString("hex").toUpperCase()}`;

const bodySchema = z.object({
  orderId: z.string().max(40),
  amount: z.number().int(),
  currency: z.string().max(8),
  status: z.enum(["paid", "failed"]),
  paymentId: z.string().max(40),
});

export type MockCallbackBody = z.infer<typeof bodySchema>;

const STATUS: Record<CallbackResult, number> = {
  ok: 200,
  duplicate: 200,
  bad_signature: 401,
  bad_request: 400,
  not_found: 404,
  expired: 409,
  closed: 409,
  amount_mismatch: 409,
  error: 500,
};

export const mock: PaymentProvider = {
  name: "mock",

  async createPayment(order) {
    return { url: `/pay/mock/${order.orderId}` };
  },

  async verifyCallback(req): Promise<VerifiedCallback> {
    if (!secret()) return invalidCallback("not_configured");
    const text = await req.text();
    if (text.length > 4096) return invalidCallback("bad_request");
    // подпись проверяется всегда и до разбора тела
    const got = req.headers.get(MOCK_SIGNATURE_HEADER) ?? "";
    const want = mockSign(text) ?? "";
    const a = Buffer.from(got, "utf8");
    const b = Buffer.from(want, "utf8");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return invalidCallback("bad_signature");
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return invalidCallback("bad_request");
    }
    const r = bodySchema.safeParse(parsed);
    if (!r.success) return invalidCallback("bad_request");
    return {
      valid: true,
      orderId: r.data.orderId,
      amount: r.data.amount,
      currency: r.data.currency,
      status: r.data.status,
      providerPaymentId: r.data.paymentId,
      raw: { ...r.data },
    };
  },

  formatResponse(result) {
    const ok = result === "ok" || result === "duplicate";
    return Response.json({ ok, result }, { status: STATUS[result], headers: { "Cache-Control": "no-store" } });
  },
};
