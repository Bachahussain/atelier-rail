-- Existing singleton settings row is publicly readable and admin-writable via RLS.
alter table public.store_settings
 add column if not exists store_name text not null default 'VELMORA' check(char_length(trim(store_name)) between 2 and 40),
 add column if not exists tagline text not null default 'Objects to wear' check(char_length(tagline)<=100),
 add column if not exists logo_url text not null default '' check(char_length(logo_url)<=500 and (logo_url='' or logo_url ~ '^https://')),
 add column if not exists brand_accent text not null default '#a34f6b' check(brand_accent ~ '^#[0-9a-fA-F]{6}$'),
 add column if not exists brand_background text not null default '#fff4f6' check(brand_background ~ '^#[0-9a-fA-F]{6}$'),
 add column if not exists public_contact text not null default '' check(char_length(public_contact)<=120);
