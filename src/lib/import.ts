import type { SqlDatabase } from "@/lib/db/types";
import { EXPORT_VERSION, type ExportPayload } from "@/lib/export";

export class ImportError extends Error {}

function asArray<T>(v: unknown, name: string): T[] {
  if (!Array.isArray(v)) {
    throw new ImportError(`"${name}" must be an array`);
  }
  return v as T[];
}

function requireFields(
  obj: Record<string, unknown>,
  fields: string[],
  ctx: string,
): void {
  for (const f of fields) {
    if (!(f in obj)) {
      throw new ImportError(`${ctx}: missing field "${f}"`);
    }
  }
}

export function parsePayload(text: string): ExportPayload {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new ImportError(
      "File is not valid JSON: " + (e instanceof Error ? e.message : String(e)),
    );
  }
  if (typeof raw !== "object" || raw === null) {
    throw new ImportError("File is not an object");
  }
  const p = raw as Record<string, unknown>;
  if (typeof p.version !== "number") {
    throw new ImportError('Missing or invalid "version"');
  }
  if (p.version !== EXPORT_VERSION) {
    throw new ImportError(
      `Unsupported export version ${p.version} (expected ${EXPORT_VERSION})`,
    );
  }
  const categories = asArray<Record<string, unknown>>(p.categories, "categories");
  const statuses = asArray<Record<string, unknown>>(p.statuses, "statuses");
  const applications = asArray<Record<string, unknown>>(
    p.applications,
    "applications",
  );
  const status_history = asArray<Record<string, unknown>>(
    p.status_history,
    "status_history",
  );

  categories.forEach((c, i) =>
    requireFields(c, ["id", "name", "color"], `categories[${i}]`),
  );
  statuses.forEach((s, i) =>
    requireFields(s, ["id", "name", "sort_order"], `statuses[${i}]`),
  );
  applications.forEach((a, i) =>
    requireFields(
      a,
      ["id", "company", "position", "category_id", "status_id", "applied_date"],
      `applications[${i}]`,
    ),
  );
  status_history.forEach((h, i) =>
    requireFields(
      h,
      ["id", "application_id", "status", "changed_at"],
      `status_history[${i}]`,
    ),
  );

  return p as unknown as ExportPayload;
}

export async function importIntoDb(
  db: SqlDatabase,
  payload: ExportPayload,
): Promise<{ counts: { categories: number; statuses: number; applications: number; status_history: number } }> {
  // FK temporarily off so we can wipe + re-insert in any order.
  await db.execute("PRAGMA foreign_keys = OFF");
  try {
    await db.execute("BEGIN");
    await db.execute("DELETE FROM status_history");
    await db.execute("DELETE FROM applications");
    await db.execute("DELETE FROM categories");
    await db.execute("DELETE FROM statuses");
    // Reset autoincrement counters so explicit IDs below don't collide later.
    await db.execute("DELETE FROM sqlite_sequence");

    for (const s of payload.statuses) {
      await db.execute(
        "INSERT INTO statuses (id, name, sort_order, is_terminal) VALUES (?, ?, ?, ?)",
        [s.id, s.name, s.sort_order, s.is_terminal ?? 0],
      );
    }
    for (const c of payload.categories) {
      await db.execute(
        "INSERT INTO categories (id, name, color, created_at) VALUES (?, ?, ?, ?)",
        [c.id, c.name, c.color, c.created_at ?? new Date().toISOString()],
      );
    }
    for (const a of payload.applications) {
      await db.execute(
        `INSERT INTO applications (id, company, position, category_id, status_id, applied_date, last_updated, job_url, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          a.id,
          a.company,
          a.position,
          a.category_id,
          a.status_id,
          a.applied_date,
          a.last_updated ?? new Date().toISOString(),
          a.job_url ?? null,
          a.notes ?? null,
        ],
      );
    }
    for (const h of payload.status_history) {
      await db.execute(
        "INSERT INTO status_history (id, application_id, status, note, changed_at) VALUES (?, ?, ?, ?, ?)",
        [h.id, h.application_id, h.status, h.note ?? null, h.changed_at],
      );
    }
    await db.execute("COMMIT");
  } catch (e) {
    await db.execute("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    await db.execute("PRAGMA foreign_keys = ON");
  }
  return {
    counts: {
      categories: payload.categories.length,
      statuses: payload.statuses.length,
      applications: payload.applications.length,
      status_history: payload.status_history.length,
    },
  };
}
