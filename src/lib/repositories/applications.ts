import type { SqlDatabase } from "@/lib/db/types";

export interface Application {
  id: number;
  company: string;
  position: string;
  category_id: number;
  status_id: number;
  applied_date: string;
  last_updated: string;
  job_url: string | null;
  notes: string | null;
}

export interface ApplicationRow extends Application {
  category_name: string;
  category_color: string;
  status_name: string;
}

export interface CreateApplicationInput {
  company: string;
  position: string;
  category_id: number;
  status_id: number;
  applied_date: string;
  job_url?: string | null;
  notes?: string | null;
}

export interface UpdateApplicationInput {
  company?: string;
  position?: string;
  category_id?: number;
  status_id?: number;
  applied_date?: string;
  job_url?: string | null;
  notes?: string | null;
  status_change_note?: string;
}

export interface ListFilters {
  category_id?: number;
  status_id?: number;
}

const BASE_SELECT = `
  SELECT a.id, a.company, a.position, a.category_id, a.status_id,
         a.applied_date, a.last_updated, a.job_url, a.notes,
         c.name  AS category_name,
         c.color AS category_color,
         s.name  AS status_name
  FROM applications a
  JOIN categories c ON c.id = a.category_id
  JOIN statuses   s ON s.id = a.status_id
`;

export async function listApplications(
  db: SqlDatabase,
  filters: ListFilters = {},
): Promise<ApplicationRow[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (filters.category_id !== undefined) {
    where.push("a.category_id = ?");
    params.push(filters.category_id);
  }
  if (filters.status_id !== undefined) {
    where.push("a.status_id = ?");
    params.push(filters.status_id);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return db.select<ApplicationRow>(
    `${BASE_SELECT} ${whereSql} ORDER BY a.applied_date DESC, a.id DESC`,
    params,
  );
}

export async function getApplication(
  db: SqlDatabase,
  id: number,
): Promise<ApplicationRow | undefined> {
  const rows = await db.select<ApplicationRow>(
    `${BASE_SELECT} WHERE a.id = ?`,
    [id],
  );
  return rows[0];
}

export async function createApplication(
  db: SqlDatabase,
  input: CreateApplicationInput,
): Promise<number> {
  const result = await db.execute(
    `INSERT INTO applications
       (company, position, category_id, status_id, applied_date, job_url, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.company,
      input.position,
      input.category_id,
      input.status_id,
      input.applied_date,
      input.job_url ?? null,
      input.notes ?? null,
    ],
  );
  if (result.lastInsertId === undefined) {
    throw new Error("createApplication: INSERT did not return an id");
  }
  const id = result.lastInsertId;

  const statusRows = await db.select<{ name: string }>(
    "SELECT name FROM statuses WHERE id = ?",
    [input.status_id],
  );
  const statusName = statusRows[0]?.name;
  if (statusName) {
    await db.execute(
      "INSERT INTO status_history (application_id, status, note) VALUES (?, ?, ?)",
      [id, statusName, "Application created"],
    );
  }
  return id;
}

const UPDATABLE_COLUMNS = [
  "company",
  "position",
  "category_id",
  "status_id",
  "applied_date",
  "job_url",
  "notes",
] as const;

export async function updateApplication(
  db: SqlDatabase,
  id: number,
  input: UpdateApplicationInput,
): Promise<void> {
  let oldStatusId: number | undefined;
  if (input.status_id !== undefined) {
    const rows = await db.select<{ status_id: number }>(
      "SELECT status_id FROM applications WHERE id = ?",
      [id],
    );
    oldStatusId = rows[0]?.status_id;
  }

  const sets: string[] = [];
  const params: unknown[] = [];
  for (const col of UPDATABLE_COLUMNS) {
    const value = input[col];
    if (value !== undefined) {
      sets.push(`${col} = ?`);
      params.push(value);
    }
  }
  if (sets.length === 0) return;
  sets.push("last_updated = datetime('now')");
  params.push(id);
  await db.execute(
    `UPDATE applications SET ${sets.join(", ")} WHERE id = ?`,
    params,
  );

  if (input.status_id !== undefined && input.status_id !== oldStatusId) {
    const statusRows = await db.select<{ name: string }>(
      "SELECT name FROM statuses WHERE id = ?",
      [input.status_id],
    );
    const statusName = statusRows[0]?.name;
    if (statusName) {
      await db.execute(
        "INSERT INTO status_history (application_id, status, note) VALUES (?, ?, ?)",
        [id, statusName, input.status_change_note ?? null],
      );
    }
  }
}

export async function deleteApplication(
  db: SqlDatabase,
  id: number,
): Promise<void> {
  // status_history cascades via FK.
  await db.execute("DELETE FROM applications WHERE id = ?", [id]);
}
