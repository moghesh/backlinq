-- Run this in the Supabase SQL Editor.
-- Adds live backlink tracking to listings, synced daily via /api/sync-backlinks
-- (DataForSEO Backlinks Summary Live endpoint).
alter table listings add column if not exists backlink_count integer not null default 0;
alter table listings add column if not exists last_scraped_at timestamptz;
