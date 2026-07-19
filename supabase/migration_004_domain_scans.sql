-- Run this in the Supabase SQL Editor.
-- Caches landing-page domain scans (scraped meta + DataForSEO backlink count)
-- so repeat lookups of the same domain don't re-scrape or re-hit DataForSEO.
create table if not exists domain_scans (
  id                  uuid primary key default gen_random_uuid(),
  hostname            text unique not null,
  name                text,
  tagline             text,
  description         text,
  description_found   boolean not null default false,
  logo_url            text,
  logo_fallback_url   text,
  backlink_count      integer,
  scanned_at          timestamptz not null default now()
);

alter table domain_scans enable row level security;
