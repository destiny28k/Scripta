-- Scripta initial schema (multi-tenant: every row belongs to an organization)

CREATE TABLE orgs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  phone TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'Owner',
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_users_org ON users(org_id);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,               -- SHA-256 of the cookie token
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

CREATE TABLE reps (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '',
  token TEXT NOT NULL UNIQUE,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_reps_org ON reps(org_id);

CREATE TABLE submissions (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES orgs(id) ON DELETE CASCADE,
  rep_id TEXT REFERENCES reps(id) ON DELETE SET NULL,
  rep_name TEXT NOT NULL,
  doctor TEXT NOT NULL,
  degree TEXT NOT NULL DEFAULT '',
  specialization TEXT NOT NULL DEFAULT '',
  registration TEXT NOT NULL DEFAULT '',
  clinic TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT '',
  pin TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  timings TEXT NOT NULL DEFAULT '',
  design TEXT NOT NULL DEFAULT 'heritage',
  pads INTEGER NOT NULL DEFAULT 4,
  sheets_per_pad INTEGER NOT NULL DEFAULT 100,
  instructions TEXT NOT NULL DEFAULT '',
  file_key TEXT,
  file_name TEXT,
  status TEXT NOT NULL DEFAULT 'New',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_subs_org_created ON submissions(org_id, created_at DESC);
CREATE INDEX idx_subs_rep ON submissions(rep_id);
