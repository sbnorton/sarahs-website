-- Migration number: 0007 	 2026-12-06T12:00:00.000Z
-- The shop price list now lives in code (api/src/shopItems.ts), so its table is no longer used.
DROP TABLE IF EXISTS shop_items;
