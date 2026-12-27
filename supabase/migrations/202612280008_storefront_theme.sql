-- Both drafts and live settings use the same bounded JSON representation.
-- Existing settings RLS permits public reading but admin-only updates;
-- storefront_drafts remains admin-only for all operations.
alter table public.store_settings add column storefront_theme jsonb
 check(storefront_theme is null or (jsonb_typeof(storefront_theme)='object' and octet_length(storefront_theme::text)<=18000));
alter table public.storefront_drafts add column theme jsonb
 check(theme is null or (jsonb_typeof(theme)='object' and octet_length(theme::text)<=18000));
