-- Meals recorded before sensory notes remain valid without a tasting.
ALTER TABLE journal_meals ADD COLUMN tasting TEXT CHECK (
  tasting IS NULL OR (json_valid(tasting) AND json_type(tasting) = 'object')
);
