-- The authenticated Firebase UID is part of every lookup, including image reads.
CREATE TABLE journal_meals (
  uid TEXT NOT NULL,
  id TEXT NOT NULL,
  meal_time INTEGER NOT NULL,
  place TEXT NOT NULL,
  dish TEXT NOT NULL,
  note TEXT NOT NULL,
  likes INTEGER NOT NULL CHECK (likes IN (0, 1)),
  scores TEXT NOT NULL CHECK (json_valid(scores) AND json_array_length(scores) = 5),
  photo_key TEXT,
  photo_object TEXT,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (uid, id),
  CHECK ((photo_key IS NULL) = (photo_object IS NULL))
);

CREATE INDEX journal_meals_timeline ON journal_meals (uid, meal_time DESC, id);

-- Answers, survey history and any unfinished form share one revision.
CREATE TABLE taste_profiles (
  uid TEXT PRIMARY KEY NOT NULL,
  data TEXT NOT NULL CHECK (json_valid(data) AND json_type(data) = 'object'),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
