-- CivicFix shared-data schema. Example records contain fictional locations.
CREATE TABLE IF NOT EXISTS reports (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, department TEXT NOT NULL,
 location TEXT NOT NULL, description TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('Submitted','Assigned','In progress','Completed')),
 image TEXT, officer TEXT NOT NULL, citizen TEXT NOT NULL, sample INTEGER NOT NULL DEFAULT 0,
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS report_workers (
 report_id TEXT NOT NULL REFERENCES reports(id), worker TEXT NOT NULL,
 PRIMARY KEY(report_id, worker)
);
CREATE TABLE IF NOT EXISTS report_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT, report_id TEXT NOT NULL REFERENCES reports(id),
 message TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_report_events_report ON report_events(report_id,id);
CREATE INDEX IF NOT EXISTS idx_report_workers_worker ON report_workers(worker,report_id);
