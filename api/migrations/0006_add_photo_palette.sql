-- Migration number: 0006 	 2026-11-28T13:00:00.000Z
-- Up to 6 hex colors measured at upload, most dominant first (dominant_color/hue/... hold the first).
ALTER TABLE photos ADD COLUMN palette TEXT NOT NULL DEFAULT '[]';
