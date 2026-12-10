const NBSP = " ";

/** 12000 → «12 000 ₸» (неразрывные пробелы) */
export function formatTenge(value: number): string {
  const digits = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${digits}${NBSP}₸`;
}

/** Заменяет обычные пробелы вокруг чисел и ₸ на неразрывные. */
export function nbspPrice(text: string): string {
  return text.replace(/(\d) (\d)/g, `$1${NBSP}$2`).replace(/ ₸/g, `${NBSP}₸`);
}

export function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}

/**
 * Неразрывный дефис внутри слов (FASHION‑ОБРАЗОВАНИЯ): заголовок не рвётся на дефисе,
 * и перенос одинаковый до и после Split Stagger. Прогонять через него все заголовки.
 */
export function nbHyphen(text: string): string {
  return text.replace(/(\p{L})-(?=\p{L})/gu, "$1\u2011");
}

/** Короткие слова (предлоги, союзы, частицы), после которых пробел неразрывный: не висят в конце строки. */
const SHORT = "в|во|с|со|к|ко|о|об|обо|у|и|а|но|на|по|за|из|от|до|для|не|ни|же|ли|бы|что|как|без|при|про|над|под|или|это|их|её|его|мы|вы|он|она|я";
const SHORT_RE = new RegExp(`(^|[\\s(«"])(${SHORT}) `, "giu");

/** Неразрывный пробел после коротких слов и перед тире-подобными «-» в тексте. */
export function typograph(text: string): string {
  // дважды: «и в академии» - два коротких слова подряд
  return text.replace(SHORT_RE, `$1$2${NBSP}`).replace(SHORT_RE, `$1$2${NBSP}`).replace(/ - /g, `${NBSP}- `).replace(/(\d) (?=\p{L})/gu, `$1${NBSP}`);
}

/** Прогоняет все строки объекта контента через typograph (функции, числа, пути и ссылки не трогает). */
export function typographDeep<T>(value: T): T {
  if (typeof value === "string") return (/^(\/|https?:|mailto:|tel:|#)/.test(value) ? value : typograph(value)) as T;
  if (Array.isArray(value)) return value.map(typographDeep) as T;
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = typographDeep(v);
    return out as T;
  }
  return value;
}
