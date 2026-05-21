import Database from "@tauri-apps/plugin-sql";
import type { SqlDatabase } from "./types";

export const DB_URL = "sqlite:job_tracker.db";

let dbPromise: Promise<SqlDatabase> | null = null;

export function getDb(): Promise<SqlDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await Database.load(DB_URL);
      // SQLite has foreign_keys OFF by default; enable per connection.
      await db.execute("PRAGMA foreign_keys = ON");
      return db as unknown as SqlDatabase;
    })();
  }
  return dbPromise;
}
