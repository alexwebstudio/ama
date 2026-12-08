// Миграция БД: применяет db/schema.sql к базе из DATABASE_URL (Neon). Повторный запуск безопасен.
// Запуск: npm run db:migrate   (переменная берётся из окружения или из .env.local)
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL не задан. Локально без него база создаётся сама в .data/pglite при запуске npm run dev.");
  process.exit(1);
}

const sql = neon(url);
const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
// убираем комментарии и делим на отдельные команды (HTTP-драйвер выполняет по одной)
const statements = schema
  .split("\n")
  .map((l) => l.replace(/--.*$/, ""))
  .join("\n")
  .split(";")
  .map((s) => s.trim())
  .filter(Boolean);

for (const s of statements) await sql.query(s);
console.log(`ok: ${statements.length} statements`);
