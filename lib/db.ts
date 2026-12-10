import "server-only";
import { neon } from "@neondatabase/serverless";

/**
 * Клиент БД. Продакшен и превью: Neon Postgres по DATABASE_URL (HTTP-драйвер, подходит для serverless).
 * Локальная разработка без DATABASE_URL: встроенный Postgres (PGlite) в папке .data/pglite, схема из db/schema.sql
 * применяется сама. В продакшене без DATABASE_URL - ошибка: в памяти ничего не храним.
 * Интерфейс один - query(text, params) → rows, поэтому БД можно заменить (Supabase и т. п.) без правки роутов.
 */
export type Row = Record<string, unknown>;

type Query = <T = Row>(text: string, params?: unknown[]) => Promise<T[]>;

type DevDb = { query: (text: string, params?: unknown[]) => Promise<{ rows: unknown[] }>; exec: (sql: string) => Promise<unknown> };

const g = globalThis as typeof globalThis & { __amaDevDb?: Promise<DevDb> };

async function devDb(): Promise<DevDb> {
  // один экземпляр на процесс dev-сервера (переживает горячую перезагрузку модулей)
  g.__amaDevDb ??= (async () => {
    const [{ PGlite }, fs, path] = await Promise.all([import("@electric-sql/pglite"), import("node:fs"), import("node:path")]);
    const dir = path.join(process.cwd(), ".data", "pglite");
    fs.mkdirSync(dir, { recursive: true });
    const db = new PGlite(dir);
    await db.exec(fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8"));
    return db as unknown as DevDb;
  })();
  return g.__amaDevDb;
}

/**
 * Есть ли где хранить данные: DATABASE_URL задан или это разработка (PGlite).
 * false только в продакшене без DATABASE_URL: тогда формы работают без БД (см. lib/no-db.ts), а не падают с 500.
 */
export const dbConfigured = () => Boolean(process.env.DATABASE_URL) || process.env.NODE_ENV !== "production";

let neonQuery: Query | null = null;

export const query: Query = async <T = Row>(text: string, params: unknown[] = []) => {
  const url = process.env.DATABASE_URL;
  if (url) {
    if (!neonQuery) {
      const sql = neon(url);
      neonQuery = async <R = Row>(t: string, p: unknown[] = []) => (await sql.query(t, p)) as R[];
    }
    return neonQuery<T>(text, params);
  }
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is not set");
  const db = await devDb();
  return (await db.query(text, params)).rows as T[];
};
