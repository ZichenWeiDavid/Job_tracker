import type { SqlDatabase } from "@/lib/db/types";

export interface StatusHistoryEntry {
  id: number;
  application_id: number;
  status: string;
  note: string | null;
  changed_at: string;
}

export async function listHistory(
  db: SqlDatabase,
  applicationId: number,
): Promise<StatusHistoryEntry[]> {
  return db.select<StatusHistoryEntry>(
    `SELECT id, application_id, status, note, changed_at
     FROM status_history
     WHERE application_id = ?
     ORDER BY changed_at DESC, id DESC`,
    [applicationId],
  );
}

export async function addHistoryNote(
  db: SqlDatabase,
  applicationId: number,
  status: string,
  note: string | null,
): Promise<void> {
  await db.execute(
    "INSERT INTO status_history (application_id, status, note) VALUES (?, ?, ?)",
    [applicationId, status, note],
  );
}
