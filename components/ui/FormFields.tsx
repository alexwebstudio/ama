"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { site } from "@/content/site";
import { maskPhone } from "@/lib/booking";

const f = site.booking.form;

export const inputCls =
  "h-[52px] w-full border-0 border-b border-line bg-transparent text-[16px] tracking-[.02em] outline-none transition-colors focus-visible:border-ink";

/** Ошибка под полем: Manrope 13px, --accent; показывается после попытки отправки. */
export function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-2 font-sans text-[13px] leading-[1.4] text-accent">
      {text}
    </p>
  );
}

export function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="t-caps text-[12px] text-ink-soft">
      {children}
    </label>
  );
}

/** Текстовое поле с подписью и ошибкой. */
export function TextField({
  id,
  label,
  error,
  ...rest
}: { id: string; label: ReactNode; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`${inputCls} placeholder:text-ink-soft/60`}
        {...rest}
      />
      <FieldError id={`${id}-err`} text={error} />
    </div>
  );
}

/** Телефон с маской +7. */
export function PhoneField({
  id,
  value,
  onChange,
  onBlur,
  error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  error?: string;
}) {
  return (
    <TextField
      id={id}
      label={f.phone}
      name="tel"
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder={f.phonePlaceholder}
      value={value}
      onFocus={() => !value && onChange("+7")}
      onChange={(e) => onChange(maskPhone(e.target.value, (e.nativeEvent as InputEvent).inputType?.startsWith("delete")))}
      onBlur={onBlur}
      error={error}
    />
  );
}
