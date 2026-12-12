import { groupById, groupForAge, serviceById, site, type GroupId, type PayMode, type ProgramId, type ServiceId } from "@/content/site";

/** Данные формы записи (одинаковы в попапе и на странице). */
export type LeadInput = {
  service: ServiceId;
  group: GroupId | null;
  /** программа, из попапа которой открыли форму */
  program?: ProgramId | null;
  /** имя родителя: только платные услуги + группа с parent: true (малыши, PRO, подростки) */
  parentName: string;
  /** возраст ребёнка строкой из поля ввода (те же условия, что у parentName) */
  childAge: string;
  /** имя ученика (или просто «Имя» для взрослых и бесплатных заявок) */
  name: string;
  phone: string;
  /** только для «3 месяцев»: сразу со скидкой или рассрочка Kaspi */
  payMode: PayMode;
};

export type LeadField = "group" | "parentName" | "childAge" | "name" | "phone";

/** лимиты, общие для формы и сервера (lib/validate.ts) */
export const NAME_MIN = 2;
export const NAME_MAX = 60;
export const AGE_MIN = 3;
export const AGE_MAX = 99;

/** Нужен ли выбор группы: для пробного и абонементов - да, для консультации и сотрудничества - нет. */
export function needsGroup(service: ServiceId | null): boolean {
  return service === "trial" || service === "month" || service === "quarter";
}

export function isPaid(service: ServiceId | null): boolean {
  return !!serviceById(service)?.paid;
}

/** Есть ли выбор «сразу / рассрочка» (только «3 месяца»). */
export function hasPayModes(service: ServiceId | null): boolean {
  return !!serviceById(service)?.fullPrice;
}

/** Поля «Имя родителя» и «Возраст ребёнка»: платная услуга + группа, где нужен родитель (site.groups[].parent). */
export function needsParent(service: ServiceId | null, group: GroupId | null): boolean {
  return isPaid(service) && !!groupById(group)?.parent;
}

/** Только цифры телефона: 77XXXXXXXXX (11 цифр, мобильный Казахстана). */
export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

/** Телефон Казахстана: +7 7XX XXX XX XX. */
export function phoneValid(phone: string): boolean {
  return /^77\d{9}$/.test(phoneDigits(phone));
}

/** Возраст из поля: целое число или null. */
export function parseAge(value: string): number | null {
  const t = value.trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  return Number(t);
}

/**
 * Подходит ли возраст выбранной группе. Если нет - какая группа подойдёт (для подсказки «Выбрать»).
 * null у suggest - моложе всех групп.
 */
export function ageFit(age: number, group: GroupId | null): { fits: boolean; suggest: GroupId | null } {
  const g = groupById(group);
  if (g && age >= g.minAge && age <= g.maxAge) return { fits: true, suggest: null };
  return { fits: false, suggest: groupForAge(age)?.id ?? null };
}

/** Проверка полей формы. Возвращает поля с ошибкой по порядку сверху вниз (сервер проверяет то же через zod). */
export function leadErrors(s: Omit<LeadInput, "payMode">): LeadField[] {
  const errors: LeadField[] = [];
  if (needsGroup(s.service) && !s.group) errors.push("group");
  if (needsParent(s.service, s.group)) {
    const p = s.parentName.trim().length;
    if (p < NAME_MIN || p > NAME_MAX) errors.push("parentName");
    const age = parseAge(s.childAge);
    if (age === null || age < AGE_MIN || age > AGE_MAX || !ageFit(age, s.group).fits) errors.push("childAge");
  }
  const n = s.name.trim().length;
  if (n < NAME_MIN || n > NAME_MAX) errors.push("name");
  if (!phoneValid(s.phone)) errors.push("phone");
  return errors;
}

/** «лет» / «года» после числа в родительном падеже: «для 14 лет», «для 21 года». */
export function yearsGen(n: number): string {
  return n % 10 === 1 && n % 100 !== 11 ? site.booking.form.yearOne : site.booking.form.yearMany;
}
