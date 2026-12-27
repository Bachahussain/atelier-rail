-- Additional public theme settings; defaults preserve the existing storefront.
alter table public.store_settings add column font_style text not null default 'inter' check(font_style in ('inter','serif','system')),
 add column announcement text not null default '' check(char_length(announcement)<=140),
 add column home_title text not null default '' check(char_length(home_title)<=100),
 add column home_category text not null default 'essentials' check(home_category ~ '^[a-z0-9-]+$'),
 add column home_layout text not null default 'rail' check(home_layout in ('rail','editorial')),
 add column social_instagram text not null default '' check(social_instagram='' or social_instagram ~ '^https://(www\.)?instagram\.com/'),
 add column social_facebook text not null default '' check(social_facebook='' or social_facebook ~ '^https://(www\.)?facebook\.com/'),
 add column seo_description text not null default '' check(char_length(seo_description)<=160);
create table public.customer_addresses (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 label text not null check(char_length(label) between 1 and 40),
 name text not null check(char_length(name) between 1 and 140), phone text not null check(char_length(phone) between 1 and 140),
 street text not null check(char_length(street) between 1 and 140), city text not null check(char_length(city) between 1 and 140),
 postal text not null check(char_length(postal) between 1 and 140), country text not null check(char_length(country) between 1 and 140),
 created_at timestamptz not null default now()
);
alter table public.customer_addresses enable row level security;
revoke all on public.customer_addresses from anon,authenticated;
grant select,insert,update,delete on public.customer_addresses to authenticated;
create policy address_own on public.customer_addresses for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
alter table public.product_variants add column sku text check(char_length(sku)<=80), add column barcode text check(char_length(barcode)<=80);
create unique index unique_variant_sku on public.product_variants(sku) where sku is not null and sku<>'';
create unique index unique_variant_barcode on public.product_variants(barcode) where barcode is not null and barcode<>'';
create table public.stock_movements (
 id uuid primary key default gen_random_uuid(), actor_id uuid not null references auth.users(id), product_id text not null,
 size text not null, delta int not null check(delta<>0 and delta between -10000 and 10000),
 kind text not null check(kind in ('receipt','physical_sale','correction')),
 amount_cents int not null default 0 check(amount_cents>=0), note text not null default '' check(char_length(note)<=300),
 created_at timestamptz not null default now()
);
alter table public.stock_movements enable row level security;
revoke all on public.stock_movements from anon,authenticated;
grant select,insert on public.stock_movements to authenticated;
create policy movement_read on public.stock_movements for select to authenticated using(public.is_store_admin());
create policy movement_insert on public.stock_movements for insert to authenticated with check(public.is_store_admin() and actor_id=auth.uid());
create function public.record_stock_movement(product_key text,variant_size text,change_qty int,movement_kind text,reference_note text) returns int
language plpgsql security invoker set search_path='' as $$
declare remaining int; price int;
begin
 if not public.is_store_admin() then raise exception 'Administrator required'; end if;
 if change_qty is null or change_qty=0 or abs(change_qty)>10000 or movement_kind not in ('receipt','physical_sale','correction') or (movement_kind='receipt' and change_qty<0) or (movement_kind='physical_sale' and change_qty>0) then raise exception 'Invalid movement'; end if;
 select price_cents into price from public.products where id=product_key;
 update public.product_variants set stock=stock+change_qty where product_id=product_key and size=variant_size and stock+change_qty>=0 returning stock into remaining;
 if not found then raise exception 'Variant unavailable or insufficient stock'; end if;
 insert into public.stock_movements(actor_id,product_id,size,delta,kind,amount_cents,note)
 values(auth.uid(),product_key,variant_size,change_qty,movement_kind,case when movement_kind='physical_sale' then -change_qty*price else 0 end,left(coalesce(reference_note,''),300));
 return remaining;
end $$;
revoke all on function public.record_stock_movement(text,text,int,text,text) from public,anon;
grant execute on function public.record_stock_movement(text,text,int,text,text) to authenticated;
create table public.store_expenses (
 id uuid primary key default gen_random_uuid(), label text not null check(char_length(label) between 1 and 140),
 amount_cents int not null check(amount_cents>0), spent_on date not null default current_date
);
alter table public.store_expenses enable row level security;
revoke all on public.store_expenses from anon,authenticated;
grant select,insert,delete on public.store_expenses to authenticated;
create policy expense_admin on public.store_expenses for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create table public.marketing_preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 opted_in boolean not null default false, updated_at timestamptz not null default now()
);
alter table public.marketing_preferences enable row level security;
revoke all on public.marketing_preferences from anon,authenticated;
grant select,insert,update on public.marketing_preferences to authenticated;
create policy marketing_read on public.marketing_preferences for select to authenticated using(user_id=auth.uid() or public.is_store_admin());
create policy marketing_insert on public.marketing_preferences for insert to authenticated with check(user_id=auth.uid());
create policy marketing_update on public.marketing_preferences for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());

-- Preserve existing records while adding an explicit packed milestone.
alter table public.orders drop constraint orders_status_check;
alter table public.orders add constraint orders_status_check check(status in ('pending','processing','packed','shipped','delivered','cancelled'));
create or replace function public.manage_order(order_key uuid,new_status text,tracking text default null,confirm_paid boolean default false) returns void
language plpgsql security definer set search_path='' as $$
declare old public.orders%rowtype;
begin
 if not public.is_store_admin() then raise exception 'Administrator required'; end if;
 select * into old from public.orders where id=order_key for update;
 if not found then raise exception 'Order not found'; end if;
 if not ((old.status='pending' and new_status in ('processing','cancelled')) or (old.status='processing' and new_status in ('packed','shipped','cancelled')) or (old.status='packed' and new_status in ('shipped','cancelled')) or (old.status='shipped' and new_status='delivered') or (old.status=new_status and old.status='delivered')) then raise exception 'Invalid order transition'; end if;
 if confirm_paid and new_status<>'delivered' then raise exception 'Confirm payment only upon delivery'; end if;
 if new_status='cancelled' then
  update public.product_variants v set stock=v.stock+i.quantity from public.order_items i where i.order_id=order_key and v.product_id=i.product_id and v.size=i.size;
 end if;
 update public.orders set status=new_status,tracking_number=coalesce(nullif(tracking,''),old.tracking_number),payment_status=case when confirm_paid then 'paid' else old.payment_status end where id=order_key;
 if old.status<>new_status then insert into public.order_events(order_id,status) values(order_key,new_status); end if;
end $$;
revoke all on function public.manage_order(uuid,text,text,boolean) from public,anon;
grant execute on function public.manage_order(uuid,text,text,boolean) to authenticated;

