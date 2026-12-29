-- Keep cancellations as versioned rows so older devices can remove their marks.
CREATE TABLE journal_activities (
  uid TEXT NOT NULL,
  activity_key TEXT NOT NULL,
  data TEXT NOT NULL CHECK (json_valid(data) AND json_type(data) = 'object'),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (uid, activity_key)
);
