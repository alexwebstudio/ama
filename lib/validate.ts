import "server-only";
import { z } from "zod";
import { site, type GroupId, type PayMode, type ProgramId } from "@/content/site";
import { AGE_MAX, AGE_MIN, NAME_MAX, NAME_MIN, ageFit, needsParent, parseAge, phoneDigits, type LeadField } from "@/lib/lead";
import { PAID_SERVICE_IDS, type PaidServiceId } from "@/lib/prices";

/**
 * Серверная проверка формы записи (zod). Те же правила, что в форме (lib/lead.ts), но клиенту не доверяем.
 * Ответ при ошибке - только список полей, без деталей.
 */

const name = z.string().trim().min(NAME_MIN).max(NAME_MAX);

/** телефон Казахстана +7 7XX XXX XX XX → +77XXXXXXXXX */
const phone = z
  .string()
  .max(30)
  .transform(phoneDigits)
  .refine((d) => /^77\d{9}$/.test(d))
  .transform((d) => `+${d}`);

// группы - из site.groups (тот же список, что в форме)
const group = z.enum(site.groups.map((g) => g.id) as [GroupId, ...GroupId[]]);

// программа необязательна: незнакомое значение просто не сохраняем
const program = z.enum(site.programs.map((p) => p.id) as [ProgramId, ...ProgramId[]]).nullish().catch(null);

const leadSchema = z.object({
  service: z.enum(["consult", "partner"]),
  program,
  name,
  phone,
});

const paymentSchema = z.object({
  service: z.enum(PAID_SERVICE_IDS),
  group,
  program,
  payMode: z.enum(["full", "installment"]).optional(),
  parentName: z.string().max(200).optional(),
  childAge: z.union([z.string().max(5), z.number()]).optional(),
  name,
  phone,
});

export type LeadData = { type: "consult" | "partner"; name: string; phone: string; program?: ProgramId };

export type PaymentRequest = {
  serviceId: PaidServiceId;
  payVariant: PayMode | null;
  lead: { group: GroupId; studentName: string; parentName: string | null; childAge: number | null; phone: string; program?: ProgramId };
};

type Result<T> = { ok: true; data: T } | { ok: false; errors: LeadField[] | ["service"] };

const fieldsOf = (error: z.ZodError): LeadField[] => {
  const known: LeadField[] = ["group", "parentName", "childAge", "name", "phone"];
  const set = new Set(error.issues.map((i) => String(i.path[0])));
  return known.filter((f) => set.has(f));
};

/** Бесплатная заявка: консультация или сотрудничество. */
export function validateLead(body: Record<string, unknown>): Result<LeadData> {
  const r = leadSchema.safeParse(body);
  if (!r.success) {
    const errors = fieldsOf(r.error);
    return { ok: false, errors: errors.length ? errors : ["service"] };
  }
  return { ok: true, data: { type: r.data.service, name: r.data.name, phone: r.data.phone, ...(r.data.program ? { program: r.data.program } : {}) } };
}

/** Платная запись: услуга из прайса, группа из списка, для детей и подростков - родитель и возраст в диапазоне группы. */
export function validatePayment(body: Record<string, unknown>): Result<PaymentRequest> {
  const r = paymentSchema.safeParse(body);
  if (!r.success) {
    const errors = fieldsOf(r.error);
    return { ok: false, errors: errors.length ? errors : ["service"] };
  }
  const d = r.data;
  const errors: LeadField[] = [];
  let parentName: string | null = null;
  let childAge: number | null = null;
  if (needsParent(d.service, d.group)) {
    parentName = (d.parentName ?? "").trim();
    if (parentName.length < NAME_MIN || parentName.length > NAME_MAX) errors.push("parentName");
    childAge = parseAge(String(d.childAge ?? ""));
    if (childAge === null || childAge < AGE_MIN || childAge > AGE_MAX || !ageFit(childAge, d.group).fits) errors.push("childAge");
  }
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      serviceId: d.service,
      payVariant: d.service === "quarter" ? (d.payMode ?? "full") : null,
      lead: { group: d.group, studentName: d.name, parentName, childAge, phone: d.phone, ...(d.program ? { program: d.program } : {}) },
    },
  };
}
