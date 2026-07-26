-- Founder social links (twitter_url, linkedin_url) already exist on listings.
-- These add the startup/product's own social profiles, kept separate since
-- directory submissions often want to distinguish company vs founder proof.
alter table listings add column if not exists company_twitter_url text;
alter table listings add column if not exists company_linkedin_url text;
