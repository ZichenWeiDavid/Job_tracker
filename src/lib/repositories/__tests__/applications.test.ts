import { describe, it, expect, beforeEach } from "vitest";
import { makeTestDb } from "./_helpers";
import {
  createApplication,
  listApplications,
  updateApplication,
  getApplication,
} from "../applications";
import { listHistory } from "../statusHistory";
import { listCategories } from "../categories";
import { listStatuses } from "../statuses";
import type { SqlDatabase } from "@/lib/db/types";

describe("applications repository", () => {
  let db: SqlDatabase;

  beforeEach(() => {
    db = makeTestDb();
  });

  it("create() inserts an application and writes initial status history", async () => {
    const [cat] = await listCategories(db);
    const [status] = await listStatuses(db);

    const id = await createApplication(db, {
      company: "Acme",
      position: "PM",
      category_id: cat.id,
      status_id: status.id,
      applied_date: "2026-05-01",
    });

    expect(id).toBeGreaterThan(0);

    const row = await getApplication(db, id);
    expect(row?.company).toBe("Acme");
    expect(row?.status_name).toBe(status.name);
    expect(row?.category_name).toBe(cat.name);

    const history = await listHistory(db, id);
    expect(history).toHaveLength(1);
    expect(history[0].status).toBe(status.name);
    expect(history[0].note).toBe("Application created");
  });

  it("update() with new status_id writes a history row", async () => {
    const [cat] = await listCategories(db);
    const statuses = await listStatuses(db);

    const id = await createApplication(db, {
      company: "Acme",
      position: "PM",
      category_id: cat.id,
      status_id: statuses[0].id,
      applied_date: "2026-05-01",
    });

    await updateApplication(db, id, {
      status_id: statuses[3].id,
      status_change_note: "Got an interview",
    });

    const history = await listHistory(db, id);
    expect(history).toHaveLength(2);
    expect(history[0].status).toBe(statuses[3].name);
    expect(history[0].note).toBe("Got an interview");
  });

  it("update() without status change does NOT write history", async () => {
    const [cat] = await listCategories(db);
    const [status] = await listStatuses(db);

    const id = await createApplication(db, {
      company: "Acme",
      position: "PM",
      category_id: cat.id,
      status_id: status.id,
      applied_date: "2026-05-01",
    });

    await updateApplication(db, id, { notes: "Cool place" });

    const history = await listHistory(db, id);
    expect(history).toHaveLength(1);
  });

  it("update() bumps last_updated", async () => {
    const [cat] = await listCategories(db);
    const [status] = await listStatuses(db);

    const id = await createApplication(db, {
      company: "Acme",
      position: "PM",
      category_id: cat.id,
      status_id: status.id,
      applied_date: "2026-05-01",
    });
    const before = await getApplication(db, id);

    // Wait a tick so datetime('now') (second precision) advances reliably.
    await new Promise((r) => setTimeout(r, 1100));

    await updateApplication(db, id, { notes: "later" });
    const after = await getApplication(db, id);

    expect((after?.last_updated ?? "") > (before?.last_updated ?? "")).toBe(
      true,
    );
  });

  it("listApplications filters by status_id", async () => {
    const [cat] = await listCategories(db);
    const statuses = await listStatuses(db);

    await createApplication(db, {
      company: "A",
      position: "P1",
      category_id: cat.id,
      status_id: statuses[0].id,
      applied_date: "2026-05-01",
    });
    await createApplication(db, {
      company: "B",
      position: "P2",
      category_id: cat.id,
      status_id: statuses[1].id,
      applied_date: "2026-05-02",
    });

    const filtered = await listApplications(db, { status_id: statuses[0].id });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].company).toBe("A");
  });
});
