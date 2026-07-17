-- Run this in the Supabase SQL Editor after schema.sql.
-- Needed so `listings` can be upserted on order_id (one listing per order).
alter table listings add constraint listings_order_id_key unique (order_id);
