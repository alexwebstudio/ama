"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { groupById, priceFor, programById, serviceById, site, type GroupId, type ProgramId, type ServiceId } from "@/content/site";
import { gsap, useGSAP, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import { AGE_MIN, ageFit, hasPayModes, isPaid, leadErrors, needsGroup, needsParent, parseAge, phoneDigits, yearsGen, type LeadField } from "@/lib/lead";
import { formatTenge } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { PhoneField, TextField } from "@/components/ui/FormFields";
import { BOOKING_STORAGE_KEY, type BookingState } from "./types";

const b = site.booking;
const f = b.form;
const SERVICES: ServiceId[] = ["consult", "trial", "month", "quarter", "partner"];

export type BookingFormStatus = { dirty: boolean; done: boolean };

/** Данные из sessionStorage могли остаться от старой версии формы - берём только понятные поля. */
function normalize(raw: Partial<BookingState> | undefined, fallback: BookingState): BookingState {
  if (!raw || !serviceById(raw.service)) return fallback;
  return {
    service: raw.service!,
    group: groupById(raw.group ?? null)?.id ?? null,
    program: programById(raw.program ?? "")?.id ?? null,
    parentName: typeof raw.parentName === "string" ? raw.parentName : "",
    childAge: typeof raw.childAge === "string" ? raw.childAge : "",
    name: typeof raw.name === "string" ? raw.name : "",
    phone: typeof raw.phone === "string" ? raw.phone : "",
    payMode: raw.payMode === "installment" ? "installment" : "full",
  };
}

/** Чип-radio высотой 52px. Выбранный - золотая рамка и мягкий фон. */
function Chip({ selected, onClick, children, className = "" }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`font-heading flex h-[52px] min-w-0 items-center justify-center rounded-chip border px-3 text-center t-label leading-[1.15] transition-colors duration-300 ${
        selected ? "border-accent bg-accent-soft text-ink" : "border-line text-ink-soft hover:border-ink-soft hover:text-ink"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function GroupLabel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="t-label mb-3 text-ink-soft">
      {children}
    </div>
  );
}

function FieldErr({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="t-small mt-2 text-accent">
      {text}
    </p>
  );
}

/** Плавное появление блока (высота + opacity, .5s): группа, поля родителя и способ оплаты. */
function useReveal(show: boolean, ref: RefObject<HTMLDivElement | null>) {
  const first = useRef(true);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (first.current) {
        first.current = false;
        return;
      }
      gsap.killTweensOf(el);
      const vars = show ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 };
      if (prefersReducedMotion()) gsap.set(el, vars);
      else gsap.to(el, { ...vars, duration: 0.5, ease: "power2.inOut", onComplete: () => ScrollTrigger.refresh() });
    },
    { dependencies: [show] },
  );
}

/**
 * Форма записи - один экран, без шагов (до 520px, по центру). Одна и та же в попапе и на странице.
 * Что интересует → группа (только для пробного и абонементов) → имя родителя и возраст ребёнка (платные + дети/подростки)
 * → имя (ученика) → телефон → кнопка.
 * Бесплатные (консультация, сотрудничество) → /api/leads → «Спасибо!»; платные → /api/payments/create → страница оплаты.
 * Скрытое поле company - ловушка для ботов (люди его не видят и не заполняют).
 * Кнопка всегда активна; ошибки - под полями после попытки отправки, со скроллом к первой.
 */
export function BookingForm({
  idp,
  variant,
  initialService,
  initialGroup,
  initialProgram,
  restore,
  onClose,
  onStatus,
}: {
  /** префикс id полей: форма может быть на странице и в попапе одновременно */
  idp: string;
  variant: "modal" | "inline";
  initialService?: ServiceId;
  initialGroup?: GroupId;
  initialProgram?: ProgramId;
  /** данные прошлой попытки оплаты (страница «Оплата не прошла») */
  restore?: Partial<BookingState>;
  /** кнопка «Закрыть» на экране «Спасибо!» в попапе */
  onClose?: () => void;
  /** для попапа: есть ли введённые данные и завершена ли запись */
  onStatus?: (st: BookingFormStatus) => void;
}) {
  const initial = useCallback(
    (): BookingState =>
      normalize(restore, {
        service: initialService ?? "consult",
        group: initialGroup ?? null,
        program: initialProgram ?? null,
        parentName: "",
        childAge: "",
        name: "",
        phone: "",
        payMode: "full",
      }),
    [restore, initialService, initialGroup, initialProgram],
  );
  const [s, setS] = useState<BookingState>(initial);
  const [initialShow] = useState(() => ({ group: needsGroup(s.service), parent: needsParent(s.service, s.group), pay: hasPayModes(s.service) }));
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState<false | "lead" | "pay">(false);
  const [sendError, setSendError] = useState<false | "error" | "rate">(false);
  const [company, setCompany] = useState("");
  const [done, setDone] = useState(false);

  const rootRef = useRef<HTMLFormElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const parentRef = useRef<HTMLDivElement>(null);
  const payRef = useRef<HTMLDivElement>(null);

  const update = (patch: Partial<BookingState>) => setS((prev) => ({ ...prev, ...patch }));
  const withGroup = needsGroup(s.service);
  const withPay = hasPayModes(s.service);
  const withParent = needsParent(s.service, s.group);
  useReveal(withGroup, groupRef);
  useReveal(withParent, parentRef);
  useReveal(withPay, payRef);

  const paid = isPaid(s.service);
  const amount = priceFor(s.service, s.payMode);
  const errors = tried ? leadErrors(s) : [];
  const err = (k: LeadField) => (errors.includes(k) ? f.errors[k] : undefined);
  // 11 цифр, но не мобильный Казахстана - отдельный текст
  const phoneErr = errors.includes("phone") && phoneDigits(s.phone).length === 11 ? f.errors.phoneKz : err("phone");

  // возраст не по группе: подсказка «Для 14 лет подойдёт подростковая группа» + «Выбрать» (сразу, без попытки отправки)
  const age = parseAge(s.childAge);
  const fit = withParent && age !== null && age >= AGE_MIN ? ageFit(age, s.group) : null;
  const ageHint =
    fit && !fit.fits && age !== null
      ? fit.suggest
        ? f.ageHint(age, yearsGen(age), f.groupInHint[fit.suggest])
        : f.ageTooYoung(site.groups[0].minAge)
      : undefined;
  const ageErr = ageHint ?? err("childAge");

  const dirty = s.name.trim() !== "" || s.parentName.trim() !== "" || s.phone.replace(/\D/g, "").length > 1;
  // тело в фигурных скобках: эффект не должен ничего возвращать (иначе React примет результат за cleanup)
  useEffect(() => {
    onStatus?.({ dirty, done });
  }, [dirty, done, onStatus]);

  /** к первой ошибке: прокрутка и фокус */
  const focusFirstError = (first: LeadField) => {
    requestAnimationFrame(() => {
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      if (!el) return;
      el.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
      el.querySelector<HTMLElement>("input, [aria-checked='true'], button")?.focus({ preventScroll: true });
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setTried(true);
    const list = leadErrors(s);
    if (list.length) return focusFirstError(list[0]);
    setSending(paid ? "pay" : "lead");
    setSendError(false);
    const body: BookingState = {
      ...s,
      group: withGroup ? s.group : null,
      parentName: withParent ? s.parentName : "",
      childAge: withParent ? s.childAge : "",
      payMode: withPay ? s.payMode : "full",
    };
    try {
      // сумму не отправляем: сервер берёт её из своего прайса
      const res = await fetch(paid ? "/api/payments/create" : "/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, company }),
      });
      if (res.status === 429) {
        setSendError("rate");
        setSending(false);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; paymentUrl?: string | null };
      if (!res.ok || !data.ok) throw new Error(`bad response ${res.status}`);
      if (paid && data.paymentUrl) {
        // для «Попробовать снова» на странице результата оплаты
        try {
          sessionStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(body));
        } catch {}
        window.location.assign(data.paymentUrl);
        return; // кнопка остаётся в состоянии «Переходим к оплате…»
      }
      // бесплатная заявка - ушла менеджеру
      setDone(true);
      setSending(false);
    } catch (error) {
      console.error("[booking]", error);
      setSendError("error");
      setSending(false);
    }
  };

  const again = () => {
    setS(initial());
    setTried(false);
    setDone(false);
  };

  if (done) {
    return (
      <div role="status" className="mx-auto flex w-full max-w-[520px] flex-col items-center py-10 text-center">
        <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full border border-accent t-h3 text-accent">
          ✓
        </span>
        <h3 id={variant === "modal" ? undefined : `${idp}-done`} className="t-h2 mt-6">
          {b.done.title}
        </h3>
        <p className="t-body mt-3 text-ink-soft">{b.done.text}</p>
        <div className="mt-8">
          {variant === "modal" && onClose ? (
            <Button onClick={onClose} arrow={false}>
              {b.done.close}
            </Button>
          ) : (
            <Button variant="link" arrow={false} onClick={again}>
              {b.done.again}
            </Button>
          )}
        </div>
      </div>
    );
  }

  const label = sending === "pay" ? f.redirecting : sending ? f.sending : paid ? f.submitPay(formatTenge(amount)) : f.submitLead;

  return (
    <form ref={rootRef} noValidate onSubmit={submit} className="relative mx-auto flex w-full max-w-[520px] flex-col scroll-mt-28">
      {/* форму открыли из попапа программы */}
      {s.program && (
        <p className="t-label mb-6 text-ink-soft">
          {f.program}: <span className="text-ink">{programById(s.program)?.title}</span>
        </p>
      )}
      {/* 1. Что вас интересует? */}
      <div data-field="service">
        <GroupLabel id={`${idp}-service`}>{f.service}</GroupLabel>
        <div role="radiogroup" aria-labelledby={`${idp}-service`} className="grid grid-cols-2 gap-2">
          {SERVICES.map((id) => (
            <Chip
              key={id}
              selected={s.service === id}
              onClick={() => update({ service: id })}
              className={id === "partner" ? "col-span-2" : ""}
            >
              {b.serviceLabels[id]}
            </Chip>
          ))}
        </div>
      </div>

      {/* 2. Группа - только для пробного и абонементов */}
      <div
        ref={groupRef}
        className="overflow-hidden"
        style={{ height: initialShow.group ? "auto" : 0, opacity: initialShow.group ? 1 : 0 }}
        inert={!withGroup}
      >
        <div data-field="group" className="pt-7">
          <GroupLabel id={`${idp}-group`}>{f.group}</GroupLabel>
          <div
            role="radiogroup"
            aria-labelledby={`${idp}-group`}
            aria-describedby={err("group") ? `${idp}-group-err` : undefined}
            className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          >
            {site.groups.map((g) => (
              <Chip key={g.id} selected={s.group === g.id} onClick={() => update({ group: g.id })}>
                {b.groupLabel(g)}
              </Chip>
            ))}
          </div>
          <FieldErr id={`${idp}-group-err`} text={err("group")} />
        </div>
      </div>

      {/* 3. Имя родителя и возраст ребёнка - платные услуги + дети или подростки */}
      <div
        ref={parentRef}
        className="overflow-hidden"
        style={{ height: initialShow.parent ? "auto" : 0, opacity: initialShow.parent ? 1 : 0 }}
        inert={!withParent}
      >
        <div data-field="parentName" className="pt-7">
          <TextField
            id={`${idp}-parent`}
            label={f.parentName}
            name="parent-name"
            autoComplete="name"
            maxLength={60}
            value={s.parentName}
            onChange={(e) => update({ parentName: e.target.value })}
            error={err("parentName")}
          />
        </div>
        <div data-field="childAge" className="pt-6">
          <TextField
            id={`${idp}-age`}
            label={f.childAge}
            name="child-age"
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            value={s.childAge}
            onChange={(e) => update({ childAge: e.target.value.replace(/\D/g, "").slice(0, 2) })}
            error={ageErr}
          />
          {fit && !fit.fits && fit.suggest && (
            <button
              type="button"
              onClick={() => update({ group: fit.suggest })}
              className="t-label hit mt-2 text-ink underline underline-offset-4 hover:text-accent"
            >
              {f.ageChoose}
            </button>
          )}
        </div>
      </div>

      {/* 4. Имя (ученика), 5. Телефон */}
      <div data-field="name" className="mt-7">
        <TextField
          id={`${idp}-name`}
          label={withParent ? f.studentName : f.name}
          name="name"
          autoComplete="name"
          value={s.name}
          onChange={(e) => update({ name: e.target.value })}
          error={err("name")}
        />
      </div>
      <div data-field="phone" className="mt-6">
        <PhoneField id={`${idp}-phone`} value={s.phone} onChange={(v) => update({ phone: v })} error={phoneErr} />
      </div>

      {/* 5. Для «3 месяцев» - сразу или в рассрочку */}
      <div
        ref={payRef}
        className="overflow-hidden"
        style={{ height: initialShow.pay ? "auto" : 0, opacity: initialShow.pay ? 1 : 0 }}
        inert={!withPay}
      >
        <div className="pt-7">
          <GroupLabel id={`${idp}-pay`}>{f.payMode}</GroupLabel>
          <div role="radiogroup" aria-labelledby={`${idp}-pay`} className="grid grid-cols-2 gap-2">
            <Chip selected={s.payMode === "full"} onClick={() => update({ payMode: "full" })}>
              {f.payFull} · {formatTenge(priceFor("quarter", "full"))}
            </Chip>
            <Chip selected={s.payMode === "installment"} onClick={() => update({ payMode: "installment" })}>
              {f.payInstallment} · {formatTenge(priceFor("quarter", "installment"))}
            </Chip>
          </div>
        </div>
      </div>

      {/* ловушка для ботов: людям не видна, с клавиатуры не достать */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0">
        <label>
          company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
        </label>
      </div>

      {sendError && (
        <p role="alert" className="t-small mt-6 text-accent">
          {sendError === "rate" ? f.rateLimited : f.sendError}
        </p>
      )}
      <Button type="submit" arrow={paid ? "up-right" : "right"} className="mt-8 w-full" ariaBusy={!!sending}>
        {label}
      </Button>
      <p className="t-small mt-4 text-center text-ink-soft">
        {f.agreePrefix}
        <Link href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-ink">
          {f.agreeLink}
        </Link>
      </p>
    </form>
  );
}
