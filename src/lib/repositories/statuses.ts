import type { SqlDatabase } from "@/lib/db/types";

export interface Status {
  id: number;
  name: string;
  sort_order: number;
  is_terminal: number;
}

export async function listStatuses(db: SqlDatabase): Promise<Status[]> {
  return db.select<Status>(
    "SELECT id, name, sort_order, is_terminal FROM statuses ORDER BY sort_order",
  );
}

export async function getStatusByName(
  db: SqlDatabase,
  name: string,
): Promise<Status | undefined> {
  const rows = await db.select<Status>(
    "SELECT id, name, sort_order, is_terminal FROM statuses WHERE name = ?",
    [name],
  );
  return rows[0];
}
