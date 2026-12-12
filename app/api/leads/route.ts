import { clientKey, json, only, readJson } from "@/lib/http";
import { dbConfigured } from "@/lib/db";
import { saveLead, type LeadRow } from "@/lib/leads";
import { deliverWithoutDb, noDbId } from "@/lib/no-db";
import { leadMessage } from "@/lib/telegram";
import { logEvent } from "@/lib/log";
import { notifyLead } from "@/lib/notify";
import { rateLimit } from "@/lib/rate-limit";
import { validateLead } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Бесплатная заявка (консультация, сотрудничество): проверка → БД (status new) → Telegram. */
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    if (!body) return json({ ok: false, error: "bad_request" }, 400);

    // honeypot: поле видят только боты - отвечаем «успех» и ничего не сохраняем
    if (typeof body.company === "string" && body.company.trim()) {
      logEvent("honeypot", { route: "leads" });
      return json({ ok: true });
    }

    if (!(await rateLimit("lead", clientKey(req)))) {
      logEvent("rate_limited", { route: "leads" }, "warn");
      return json({ ok: false, error: "rate_limited" }, 429);
    }

    const v = validateLead(body);
    if (!v.ok) return json({ ok: false, errors: v.errors }, 422);

    if (!dbConfigured()) {
      // продакшен без БД: не падаем, заявка уходит в Telegram (или в лог), пользователь видит «Спасибо»
      const lead: LeadRow = { id: noDbId("L"), type: v.data.type, status: "new", data: { name: v.data.name, phone: v.data.phone, program: v.data.program }, createdAt: new Date(), tgSent: false };
      await deliverWithoutDb(leadMessage(lead), { leadId: lead.id });
      return json({ ok: true });
    }

    const lead = await saveLead(v.data);
    const sent = await notifyLead(lead);
    logEvent("lead_created", { leadId: lead.id, type: lead.type, tg: sent });
    return json({ ok: true });
  } catch (e) {
    logEvent("lead_error", { message: e instanceof Error ? e.message : "unknown" }, "error");
    return json({ ok: false, error: "server_error" }, 500);
  }
}

export const GET = only("POST");
export const PUT = only("POST");
export const PATCH = only("POST");
export const DELETE = only("POST");
