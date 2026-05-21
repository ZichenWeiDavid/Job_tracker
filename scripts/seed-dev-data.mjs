import Database from "better-sqlite3";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";

const dbPath = path.join(
  os.homedir(),
  "Library/Application Support/com.zichenwei.jobtracker/job_tracker.db",
);

if (!fs.existsSync(dbPath)) {
  console.error(`No DB found at ${dbPath}`);
  console.error(
    "Run `npm run tauri dev` once to let the app create the file and apply migrations.",
  );
  process.exit(1);
}

let db;
try {
  db = new Database(dbPath, { timeout: 5000 });
} catch (e) {
  console.error("Failed to open DB:", e.message);
  console.error(
    "If the dev app is running and holds a lock, quit it and retry.",
  );
  process.exit(1);
}
db.pragma("foreign_keys = ON");

const categories = db
  .prepare("SELECT id, name FROM categories ORDER BY id")
  .all();
const statuses = db
  .prepare("SELECT id, name FROM statuses ORDER BY sort_order")
  .all();

if (categories.length === 0 || statuses.length === 0) {
  console.error("Seeds missing. Did the app run and migrate at least once?");
  process.exit(1);
}

const existing = db
  .prepare("SELECT COUNT(*) AS n FROM applications")
  .get().n;
if (existing > 0) {
  console.log(
    `Already ${existing} applications in DB — refusing to seed twice. Delete the DB file to re-seed.`,
  );
  process.exit(0);
}

const samples = [
  { company: "Stripe",     position: "Senior PM",         cat: "Project Manager",   status: "Interview - Round 1",        daysAgo: 5,  url: "https://stripe.com/jobs", notes: "Recruiter: Alex" },
  { company: "Anthropic",  position: "Software Engineer", cat: "Software Engineer", status: "Online Assessment Awaiting", daysAgo: 2,  url: null,                      notes: null },
  { company: "Vercel",     position: "Staff Engineer",    cat: "Software Engineer", status: "Offer",                      daysAgo: 14, url: null,                      notes: "$$$ pending" },
  { company: "Notion",     position: "PM, Growth",        cat: "Project Manager",   status: "Rejected",                   daysAgo: 22, url: null,                      notes: "Final round, didn't click." },
  { company: "McKinsey",   position: "Engagement Manager",cat: "Consultant",        status: "Applied",                    daysAgo: 1,  url: null,                      notes: null },
  { company: "Linear",     position: "Senior PM",         cat: "Project Manager",   status: "Ghosted",                    daysAgo: 35, url: null,                      notes: "No response in 5 weeks." },
];

const insertApp = db.prepare(
  `INSERT INTO applications
     (company, position, category_id, status_id, applied_date, last_updated, job_url, notes)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
);
const insertHistory = db.prepare(
  `INSERT INTO status_history (application_id, status, note, changed_at)
   VALUES (?, ?, ?, ?)`,
);

const insertAll = db.transaction(() => {
  for (const s of samples) {
    const cat = categories.find((c) => c.name === s.cat);
    const st = statuses.find((x) => x.name === s.status);
    if (!cat || !st) {
      console.warn(`skipping ${s.company}: missing category/status seed`);
      continue;
    }
    const t = Date.now() - s.daysAgo * 86_400_000;
    const appliedDate = new Date(t).toISOString().slice(0, 10);
    const lastUpdated = new Date(t).toISOString().slice(0, 19).replace("T", " ");
    const result = insertApp.run(
      s.company,
      s.position,
      cat.id,
      st.id,
      appliedDate,
      lastUpdated,
      s.url,
      s.notes,
    );
    insertHistory.run(
      result.lastInsertRowid,
      st.name,
      "Application created",
      lastUpdated,
    );
  }
});
insertAll();

console.log(`Seeded ${samples.length} sample applications into ${dbPath}`);
