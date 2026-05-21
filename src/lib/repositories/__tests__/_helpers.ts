import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { SqlDatabase } from "@/lib/db/types";

const here = path.dirname(fileURLToPath(import.meta.url));
const MIGRATION_SQL = fs.readFileSync(
  path.resolve(here, "../../../../src-tauri/migrations/0001_initial.sql"),
  "utf-8",
);

export function makeTestDb(): SqlDatabase {
  const db = new Database(":memory:");
  db.pragma("foreign_keys = ON");
  db.exec(MIGRATION_SQL);

  return {
    async execute(query, params = []) {
      const result = db.prepare(query).run(...(params as unknown[]));
      return {
        rowsAffected: result.changes,
        lastInsertId: Number(result.lastInsertRowid),
      };
    },
    async select<T>(query: string, params: unknown[] = []) {
      return db.prepare(query).all(...params) as T[];
    },
  };
}
