import { describe, it, expect, beforeEach } from "vitest";
import { makeTestDb } from "./_helpers";
import {
  createCategory,
  listCategories,
  renameCategory,
  deleteCategory,
} from "../categories";
import { createApplication } from "../applications";
import { listStatuses } from "../statuses";
import type { SqlDatabase } from "@/lib/db/types";

describe("categories repository", () => {
  let db: SqlDatabase;

  beforeEach(() => {
    db = makeTestDb();
  });

  it("create() and list() round-trip", async () => {
    const id = await createCategory(db, "Design", "#ff0000");
    const cats = await listCategories(db);
    const found = cats.find((c) => c.id === id);
    expect(found?.name).toBe("Design");
    expect(found?.color).toBe("#ff0000");
  });

  it("rename() updates the name", async () => {
    const id = await createCategory(db, "Old", "#000000");
    await renameCategory(db, id, "New");
    const cats = await listCategories(db);
    expect(cats.find((c) => c.id === id)?.name).toBe("New");
  });

  it("delete() is blocked when the category is referenced by an application", async () => {
    const id = await createCategory(db, "InUse", "#000000");
    const [status] = await listStatuses(db);
    await createApplication(db, {
      company: "X",
      position: "Y",
      category_id: id,
      status_id: status.id,
      applied_date: "2026-05-01",
    });
    await expect(deleteCategory(db, id)).rejects.toThrow();
  });

  it("delete() succeeds when no application references the category", async () => {
    const id = await createCategory(db, "Unused", "#000000");
    await deleteCategory(db, id);
    const cats = await listCategories(db);
    expect(cats.find((c) => c.id === id)).toBeUndefined();
  });
});
