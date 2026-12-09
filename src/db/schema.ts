export const SCHEMA_VERSION = 1;

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  dow INTEGER,               -- hari terjadwal 0=Min..6=Sab, NULL = tidak terjadwal
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS template_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id INTEGER NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'weight',   -- 'weight' | 'time'
  muscle TEXT NOT NULL,                  -- kaki | dada | punggung | bahu | lengan | core
  default_sets INTEGER NOT NULL DEFAULT 3,
  default_weight REAL NOT NULL DEFAULT 0,
  default_seconds INTEGER NOT NULL DEFAULT 0,
  each INTEGER NOT NULL DEFAULT 0,
  eachable INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id INTEGER,
  name TEXT NOT NULL,
  started_at INTEGER NOT NULL,           -- epoch ms
  duration_sec INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS session_sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  exercise_position INTEGER NOT NULL,
  muscle TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'weight',
  set_index INTEGER NOT NULL,
  weight REAL NOT NULL DEFAULT 0,
  reps INTEGER NOT NULL DEFAULT 0,
  seconds INTEGER NOT NULL DEFAULT 0,
  each INTEGER NOT NULL DEFAULT 0,
  done INTEGER NOT NULL DEFAULT 0,
  is_pr INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sets_session ON session_sets(session_id);
CREATE INDEX IF NOT EXISTS idx_sets_exercise ON session_sets(exercise_name);
CREATE INDEX IF NOT EXISTS idx_sessions_started ON sessions(started_at);
`;
