CREATE TABLE rooms (
  code TEXT PRIMARY KEY NOT NULL,
  host TEXT NOT NULL,
  guest TEXT,
  host_seen INTEGER NOT NULL,
  guest_seen INTEGER,
  state TEXT,
  command TEXT
);
