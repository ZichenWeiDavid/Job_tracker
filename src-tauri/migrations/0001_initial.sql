CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE statuses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  is_terminal INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  status_id   INTEGER NOT NULL REFERENCES statuses(id)   ON DELETE RESTRICT,
  applied_date TEXT NOT NULL,
  last_updated TEXT NOT NULL DEFAULT (datetime('now')),
  job_url TEXT,
  notes TEXT
);
CREATE INDEX idx_applications_category ON applications(category_id);
CREATE INDEX idx_applications_status   ON applications(status_id);

CREATE TABLE status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  changed_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_status_history_app ON status_history(application_id);

INSERT INTO statuses (name, sort_order, is_terminal) VALUES
  ('Applied',                     1, 0),
  ('Online Assessment Awaiting',  2, 0),
  ('Online Assessment Completed', 3, 0),
  ('Interview - Round 1',         4, 0),
  ('Interview - Round 2',         5, 0),
  ('Interview - Final',           6, 0),
  ('Offer',                       7, 1),
  ('Rejected',                    8, 1),
  ('Withdrawn',                   9, 1),
  ('Ghosted',                    10, 1);

INSERT INTO categories (name, color) VALUES
  ('Project Manager',  '#3b82f6'),
  ('Consultant',       '#10b981'),
  ('Software Engineer','#8b5cf6');
