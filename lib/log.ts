import "server-only";

/**
 * Журнал событий одной JSON-строкой: событие, orderId, результат проверки.
 * Никаких ключей, подписей, телефонов и имён - только то, что передано в data (передавать только безопасное).
 * В разработке строки дублируются в .data/events.log (их читает scripts/test-payments.mjs).
 */
type Value = string | number | boolean | null | undefined;

export function logEvent(event: string, data: Record<string, Value> = {}, level: "info" | "warn" | "error" = "info") {
  const line = JSON.stringify({ t: new Date().toISOString(), event, ...data });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
  if (process.env.NODE_ENV === "development") void devAppend("events.log", line);
}

/** Дописать строку в файл в .data (только разработка). */
export async function devAppend(file: string, text: string) {
  try {
    const [fs, path] = await Promise.all([import("node:fs/promises"), import("node:path")]);
    const dir = path.join(process.cwd(), ".data");
    await fs.mkdir(dir, { recursive: true });
    await fs.appendFile(path.join(dir, file), text + "\n", "utf8");
  } catch {
    // журнал разработки не должен ломать запрос
  }
}
