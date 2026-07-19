-- Run this in the Supabase SQL Editor.
-- Broader submission-profile fields, modeled as a superset of what directories
-- like Product Hunt ask for (excluding PH-specific mechanics like Hunter/Maker
-- attribution or promo codes, which don't generalize to other directories).
alter table listings add column if not exists additional_links jsonb not null default '[]'::jsonb;
alter table listings add column if not exists gallery_images jsonb not null default '[]'::jsonb;
alter table listings add column if not exists video_url text;
