import "server-only";
import { query } from "@/lib/db";
import type { LeadData } from "@/lib/validate";

/** то, что лежит в jsonb-поле data */
type LeadContent = Omit<LeadData, "type">;

/** Бесплатные заявки (консультация, сотрудничество) в таблице leads. */
export type LeadRow = { id: string; type: LeadData["type"]; status: string; data: LeadContent; createdAt: Date; tgSent: boolean };

type Db = { id: string | number; type: LeadData["type"]; status: string; data: LeadContent; created_at: string | Date; tg_sent: boolean };

const toLead = (r: Db): LeadRow => ({
  id: String(r.id),
  type: r.type,
  status: r.status,
  data: r.data,
  createdAt: new Date(r.created_at),
  tgSent: r.tg_sent,
});

export async function saveLead(lead: LeadData): Promise<LeadRow> {
  const rows = await query<Db>(`INSERT INTO leads (type, status, data) VALUES ($1, 'new', $2::jsonb) RETURNING *`, [
    lead.type,
    JSON.stringify({ name: lead.name, phone: lead.phone, program: lead.program }),
  ]);
  return toLead(rows[0]);
}

export async function setLeadTgSent(id: string) {
  await query(`UPDATE leads SET tg_sent = true WHERE id = $1`, [id]);
}

/** Заявки, сообщение о которых не ушло в Telegram (старше 2 минут, чтобы не пересечься с первой отправкой). */
export async function unsentLeads(limit = 20): Promise<LeadRow[]> {
  const rows = await query<Db>(
    `SELECT * FROM leads WHERE tg_sent = false AND created_at < now() - interval '2 minutes' ORDER BY created_at LIMIT $1`,
    [limit],
  );
  return rows.map(toLead);
}

/** Последняя заявка (только для dev-проверок). */
export async function lastLead(): Promise<LeadRow | null> {
  const rows = await query<Db>(`SELECT * FROM leads ORDER BY id DESC LIMIT 1`);
  return rows[0] ? toLead(rows[0]) : null;
}
