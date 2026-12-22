-- Paper size the pads are printed on, and an optional clinic logo.
ALTER TABLE submissions ADD COLUMN paper_size TEXT NOT NULL DEFAULT 'A4';
ALTER TABLE submissions ADD COLUMN has_logo INTEGER NOT NULL DEFAULT 0;
-- Kept apart from submissions so listing orders never loads image data.
CREATE TABLE submission_logos (
  submission_id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);
