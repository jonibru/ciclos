CREATE TABLE IF NOT EXISTS licenses(
  device TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL CHECK(state IN ('pending','active','gift','revoked')),
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  rev TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS quotas(
  id TEXT PRIMARY KEY,
  day INTEGER NOT NULL,
  uses INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS notes(
  code TEXT PRIMARY KEY,
  note TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS settings(
  name TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS licenses_created ON licenses(created);
CREATE INDEX IF NOT EXISTS licenses_updated ON licenses(updated DESC);
CREATE INDEX IF NOT EXISTS licenses_state ON licenses(state,updated DESC);

CREATE INDEX IF NOT EXISTS quotas_day ON quotas(day);
CREATE TABLE IF NOT EXISTS visitors(
  id TEXT PRIMARY KEY,
  first INTEGER NOT NULL,
  last INTEGER NOT NULL,
  installed INTEGER,
  added INTEGER,
  limited INTEGER,
  returned INTEGER
);
CREATE TABLE IF NOT EXISTS sales(
  code TEXT PRIMARY KEY,
  cents INTEGER NOT NULL,
  currency TEXT NOT NULL,
  at INTEGER NOT NULL
);
INSERT OR IGNORE INTO sales(code,cents,currency,at) SELECT code,0,'ARS',updated FROM licenses WHERE state='active';
