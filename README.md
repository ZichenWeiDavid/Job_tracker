# Job Tracker

A personal, offline-first job-application tracker. macOS desktop app built with Tauri 2.

- Quick-add with ⌘N (log a new application in seconds)
- Sortable, filterable table of all applications
- Per-application detail panel with editable fields and a status history timeline
- Category management with color picker
- Dashboard: counts by status & category, weekly bar chart, stale list
- Global search across company / position / notes (⌘F)
- Keyboard shortcuts cheatsheet (⌘/)
- JSON + CSV export, JSON import (full roundtrip backup)
- No login, no cloud, no accounts. SQLite file on your disk.

## Stack

- Tauri 2 (Rust shell, ~5 MB binary on macOS)
- React + TypeScript + Vite
- SQLite via `tauri-plugin-sql`
- Tailwind CSS + shadcn-style primitives
- Zustand for state

## Prerequisites

- macOS (Apple Silicon or Intel)
- [Node.js](https://nodejs.org/) 20+
- [Rust](https://rustup.rs/) (stable toolchain) — install with `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`
- Xcode Command Line Tools — `xcode-select --install`

## Setup

```bash
npm install
```

## Run in development

```bash
npm run tauri dev
```

The first build takes a few minutes (Rust compiles ~400 crates). Subsequent runs are seconds.

## Build a distributable .dmg

```bash
npm run tauri build
```

The .dmg lands at `src-tauri/target/release/bundle/dmg/Job Tracker_0.1.0_aarch64.dmg`
(or `x64.dmg` on Intel). Double-click to install into `/Applications`.

## Tests

```bash
npm test
```

Repository tests run against an in-memory SQLite via `better-sqlite3`, so the
SQL is exercised against real SQLite, not mocked.

## Where data lives

```
~/Library/Application Support/com.zichenwei.jobtracker/
├── job_tracker.db
├── job_tracker.db-shm
└── job_tracker.db-wal
```

This is your single source of truth. To **back up**, copy the whole folder (the
WAL and SHM files matter while the app is running — quit the app first, or use
the in-app **Export everything as JSON** button which writes a self-contained
backup to `~/Downloads/`).

To **restore**: in the app, click the gear icon (top-right) → **Import JSON**.
Pick the file. Confirm. All current data is replaced.

To **wipe everything** and start fresh: quit the app, delete the folder above,
relaunch. The migration will recreate the schema and seed the default
statuses + 3 starter categories.

## Project layout

```
src/                    React + TypeScript frontend
├── lib/db/             SqlDatabase interface + connection
├── lib/repositories/   Per-table query functions (+ tests)
├── lib/export.ts       JSON / CSV export
├── lib/import.ts       JSON import + DB repopulate
├── lib/shortcuts.ts    Global keyboard shortcut registry
├── stores/             Zustand store
├── components/         UI components (incl. shadcn-style primitives under ui/)
└── pages/              Top-level routes

src-tauri/              Rust shell
├── migrations/         SQL files (referenced by include_str! from lib.rs)
├── capabilities/       Tauri 2 permission grants
└── src/lib.rs          Plugin registration entry point

scripts/seed-dev-data.mjs   Insert 6 sample applications (dev convenience)
```

## Keyboard shortcuts

| Action               | Shortcut |
| -------------------- | -------- |
| New application      | ⌘ N      |
| Search applications  | ⌘ F      |
| Show this cheatsheet | ⌘ /      |
| Close any dialog     | Esc      |

Press ⌘/ in the app to see the live, registry-driven version of this list.

## Notes

- The default editable status list is seeded at first run: Applied, Online
  Assessment Awaiting, Online Assessment Completed, Interview - Round 1,
  Interview - Round 2, Interview - Final, Offer, Rejected, Withdrawn, Ghosted.
  The last four are flagged as terminal — they're excluded from the Dashboard's
  stale list.
- `applications.status_id` is an FK to the `statuses` table (renames are free).
  `status_history.status` is stored as a TEXT snapshot of the status name at
  the time, so the timeline survives later status renames or deletes.
