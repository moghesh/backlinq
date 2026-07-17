-- LaunchJet schema. Paste this into the Supabase SQL Editor and run it.
-- Identity is handled by Supabase Auth (auth.users) via magic-link sign-in,
-- so there is no separate users/magic_links table here.

create table if not exists orders (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  stripe_session_id   text unique not null,
  tier                smallint not null check (tier in (1, 2, 3)),
  amount_cents        integer not null,
  status              text not null default 'paid' check (status in ('paid', 'refunded')),
  created_at          timestamptz not null default now()
);
create index if not exists orders_user_id_idx on orders (user_id);

create table if not exists listings (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references orders(id) on delete cascade,
  app_name          text not null,
  tagline           text,
  short_desc        text,
  logo_url          text,
  website_url       text,
  pricing_model     text,
  target_categories text,
  twitter_url       text,
  linkedin_url      text,
  created_at        timestamptz not null default now()
);
create index if not exists listings_order_id_idx on listings (order_id);

create table if not exists directories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  url           text not null,
  dr            smallint not null,
  category      text,
  min_tier      smallint not null check (min_tier in (1, 2, 3)),
  featured      boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists directories_min_tier_idx on directories (min_tier);

create table if not exists submissions (
  id             uuid primary key default gen_random_uuid(),
  listing_id     uuid not null references listings(id) on delete cascade,
  directory_id   uuid not null references directories(id) on delete cascade,
  status         text not null default 'queued'
                 check (status in ('queued', 'submitting', 'submitted', 'live', 'failed')),
  submitted_at   timestamptz,
  live_at        timestamptz,
  proof_url      text,
  created_at     timestamptz not null default now(),
  unique (listing_id, directory_id)
);
create index if not exists submissions_listing_id_idx on submissions (listing_id);
create index if not exists submissions_status_idx on submissions (status);

-- RLS on, no policies yet: only the service_role key (used by our Next.js
-- API routes, never exposed to the browser) can read/write. The browser only
-- ever talks to Supabase directly for auth (signInWithOtp), never for data.
alter table orders enable row level security;
alter table listings enable row level security;
alter table directories enable row level security;
alter table submissions enable row level security;
