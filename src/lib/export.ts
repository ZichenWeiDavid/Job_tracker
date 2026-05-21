import { writeTextFile, BaseDirectory } from "@tauri-apps/plugin-fs";
import type { SqlDatabase } from "@/lib/db/types";
import type { Application } from "@/lib/repositories/applications";
import type { Category } from "@/lib/repositories/categories";
import type { Status } from "@/lib/repositories/statuses";
import type { StatusHistoryEntry } from "@/lib/repositories/statusHistory";

export const EXPORT_VERSION = 1;

export interface ExportPayload {
  version: number;
  exported_at: string;
  categories: Category[];
  statuses: Status[];
  applications: Application[];
  status_history: StatusHistoryEntry[];
}

function timestampSlug(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  );
}

async function collectAll(db: SqlDatabase): Promise<ExportPayload> {
  const [categories, statuses, applications, status_history] =
    await Promise.all([
      db.select<Category>(
        "SELECT id, name, color, created_at FROM categories ORDER BY id",
      ),
      db.select<Status>(
        "SELECT id, name, sort_order, is_terminal FROM statuses ORDER BY id",
      ),
      db.select<Application>(
        "SELECT id, company, position, category_id, status_id, applied_date, last_updated, job_url, notes FROM applications ORDER BY id",
      ),
      db.select<StatusHistoryEntry>(
        "SELECT id, application_id, status, note, changed_at FROM status_history ORDER BY id",
      ),
    ]);

  return {
    version: EXPORT_VERSION,
    exported_at: new Date().toISOString(),
    categories,
    statuses,
    applications,
    status_history,
  };
}

export async function exportJsonToDownloads(db: SqlDatabase): Promise<string> {
  const payload = await collectAll(db);
  const filename = `job-tracker_${timestampSlug()}.json`;
  await writeTextFile(filename, JSON.stringify(payload, null, 2), {
    baseDir: BaseDirectory.Download,
  });
  return `~/Downloads/${filename}`;
}

function escapeCsvField(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function exportCsvToDownloads(db: SqlDatabase): Promise<string> {
  const rows = await db.select<{
    id: number;
    company: string;
    position: string;
    category: string;
    status: string;
    applied_date: string;
    last_updated: string;
    job_url: string | null;
    notes: string | null;
  }>(
    `SELECT a.id, a.company, a.position,
            c.name AS category,
            s.name AS status,
            a.applied_date, a.last_updated, a.job_url, a.notes
     FROM applications a
     JOIN categories c ON c.id = a.category_id
     JOIN statuses   s ON s.id = a.status_id
     ORDER BY a.applied_date DESC, a.id DESC`,
  );

  const headers = [
    "id",
    "company",
    "position",
    "category",
    "status",
    "applied_date",
    "last_updated",
    "job_url",
    "notes",
  ];
  const lines = [headers.join(",")];
  for (const r of rows) {
    lines.push(
      headers.map((h) => escapeCsvField((r as never)[h])).join(","),
    );
  }
  const filename = `job-tracker_${timestampSlug()}.csv`;
  await writeTextFile(filename, lines.join("\n") + "\n", {
    baseDir: BaseDirectory.Download,
  });
  return `~/Downloads/${filename}`;
}
