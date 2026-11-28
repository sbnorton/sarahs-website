-- Migration number: 0005 	 2026-11-28T12:00:00.000Z
-- Price list for the password-protected shop page. Kept in D1 so prices never live in the public repo.
CREATE TABLE shop_items (
  id          TEXT PRIMARY KEY,
  section     TEXT NOT NULL CHECK (section IN ('shoots', 'prints', 'other')),
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_nok   INTEGER CHECK (price_nok IS NULL OR price_nok >= 0), -- NULL = price on request
  price_note  TEXT NOT NULL DEFAULT '',                             -- e.g. "from", "per hour"
  sort_order  INTEGER NOT NULL DEFAULT 0,
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
