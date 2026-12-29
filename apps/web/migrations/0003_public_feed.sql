-- Existing meals remain private. Publish and revoke in the meal revision itself.
ALTER TABLE journal_meals ADD COLUMN post_id TEXT;
ALTER TABLE journal_meals ADD COLUMN public_author TEXT;
ALTER TABLE journal_meals ADD COLUMN published_at INTEGER CHECK (
  (published_at IS NULL AND post_id IS NULL AND public_author IS NULL)
  OR (published_at IS NOT NULL AND published_at > 0
      AND post_id IS NOT NULL AND public_author IS NOT NULL
      AND length(trim(public_author)) BETWEEN 1 AND 24)
);

CREATE UNIQUE INDEX meal_public_id ON journal_meals (post_id)
WHERE post_id IS NOT NULL;

CREATE INDEX meal_public_timeline ON journal_meals (published_at DESC, post_id DESC)
WHERE published_at IS NOT NULL;
