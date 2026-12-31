-- Guide records never enter journal_meals or the public feed.
-- A fresh revision on every write prevents stale writes after delete + recreate.
CREATE TABLE guide_records (
  version INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT NOT NULL,
  record_key TEXT NOT NULL,
  record_time INTEGER NOT NULL,
  data TEXT NOT NULL CHECK (json_valid(data) AND json_type(data) = 'object'),
  photo_key TEXT,
  photo_object TEXT,
  UNIQUE (uid, record_key),
  CHECK ((photo_key IS NULL) = (photo_object IS NULL))
);
CREATE INDEX guide_timeline ON guide_records (uid, record_time DESC, record_key);
