-- Patient files (folders) ordered alongside the letterhead pads.
ALTER TABLE submissions ADD COLUMN files_qty INTEGER NOT NULL DEFAULT 0;
