-- Optional map details belong to the owner, even when the meal is published.
ALTER TABLE journal_meals ADD COLUMN map_info TEXT CHECK (
  map_info IS NULL OR (json_valid(map_info) AND json_type(map_info) = 'object')
);
