// Общие помощники форм: телефон.

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** Маска +7 (___) ___-__-__ */
export function maskPhone(input: string, deleting = false): string {
  const raw = input.trim();
  let r: string;
  if (raw.startsWith("+7")) {
    r = phoneDigits(raw.slice(2));
    if (r.startsWith("8")) r = r.slice(1); // «+7» + набранная по привычке 8
  } else {
    r = phoneDigits(raw);
    if (r.length === 11 || r.startsWith("8")) r = r.slice(1); // 8 700… или 7 700… (11 цифр)
  }
  r = r.slice(0, 10);
  let out = "+7";
  if (r.length > 0) out += " (" + r.slice(0, 3);
  if (r.length >= 3) out += ")";
  if (r.length > 3) out += " " + r.slice(3, 6);
  if (r.length > 6) out += "-" + r.slice(6, 8);
  if (r.length > 8) out += "-" + r.slice(8, 10);
  // при удалении не дописываем скобку/разделитель обратно
  return deleting ? out.replace(/[^\d]+$/, "") : out;
}
