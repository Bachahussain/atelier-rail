-- Atelier Rail: all purchase totals and stock updates are server-authoritative.
create table public.categories (
 id text primary key check (id ~ '^[a-z0-9-]+$'), label text not null, title text not null,
 eyebrow text not null default 'THE COLLECTION', description text not null default '',
 mode text not null default 'hanging' check (mode in ('hanging','floating')),
 active boolean not null default true, sort_order int not null default 0
);
create table public.products (
 id text primary key check (id ~ '^[a-z0-9-]+$'), category_id text not null references public.categories(id),
 name text not null, description text not null, price_cents integer not null check(price_cents>0),
 compare_at_cents integer check(compare_at_cents>=price_cents), front_url text not null, back_url text not null,
 details jsonb not null default '{}', published boolean not null default false, sort_order int not null default 0,
 created_at timestamptz not null default now()
);
create table public.product_variants (
 product_id text references public.products(id) on delete cascade, size text not null,
 stock integer not null default 0 check(stock>=0), primary key(product_id,size)
);
create table public.store_admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.store_settings (
 id integer primary key check(id=1), checkout_enabled boolean not null default false,
 shipping_cents integer not null default 0 check(shipping_cents>=0),
 tax_basis_points integer not null default 0 check(tax_basis_points between 0 and 10000),
 delivery_country text not null default '', currency text not null default 'USD' check(currency='USD')
);
insert into public.store_settings(id) values(1);
create table public.orders (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
 request_id uuid not null, created_at timestamptz not null default now(), status text not null default 'pending' check(status in ('pending','processing','shipped','delivered','cancelled')),
 payment_status text not null default 'unpaid' check(payment_status in ('unpaid','paid','refunded')),
 payment_method text not null default 'cod' check(payment_method='cod'), email text not null, delivery jsonb not null,
 subtotal_cents integer not null, shipping_cents integer not null, tax_cents integer not null, total_cents integer not null,
 tracking_number text, unique(user_id,request_id)
);
create table public.order_items (
 order_id uuid references public.orders(id), product_id text not null references public.products(id),
 name text not null, size text not null, quantity integer not null check(quantity between 1 and 20),
 unit_price_cents integer not null check(unit_price_cents>0), primary key(order_id,product_id,size)
);
create table public.order_events (
 id bigint generated always as identity primary key, order_id uuid not null references public.orders(id),
 status text not null, created_at timestamptz not null default now()
);
create table public.reviews (
 id uuid primary key default gen_random_uuid(), product_id text not null references public.products(id),
 user_id uuid not null references auth.users(id), rating int not null check(rating between 1 and 5),
 body text not null check(char_length(body) between 5 and 1000), approved boolean not null default false,
 created_at timestamptz not null default now(), unique(product_id,user_id)
);
create table public.wishlist (user_id uuid references auth.users(id) on delete cascade, product_id text references public.products(id) on delete cascade, primary key(user_id,product_id));
create table public.discounts (
 code text primary key check(code ~ '^[A-Z0-9-]{3,30}$'), percentage integer not null check(percentage between 1 and 80),
 active boolean not null default true, expires_at timestamptz
);
alter table public.orders add column discount_cents int not null default 0 check(discount_cents>=0), add column discount_code text;
create or replace function public.is_store_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.store_admins where user_id=auth.uid());
$$;
revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to authenticated, anon;
do $$ declare t text; begin
 foreach t in array array['categories','products','product_variants','store_admins','store_settings','orders','order_items','order_events','reviews','wishlist','discounts'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from anon, authenticated',t);
 end loop;
end $$;
grant select on public.categories,public.products,public.product_variants,public.store_settings,public.reviews to anon,authenticated;
grant insert,update,delete on public.categories,public.products,public.product_variants to authenticated;
grant update on public.store_settings to authenticated;
grant select on public.orders,public.order_items,public.order_events to authenticated;
grant insert,update,delete on public.wishlist to authenticated; grant select on public.wishlist to authenticated;
grant select,insert,update,delete on public.discounts to authenticated;
grant insert on public.reviews to authenticated; grant update(approved) on public.reviews to authenticated;
create policy categories_read on public.categories for select using (active or public.is_store_admin());
create policy categories_admin on public.categories for all to authenticated using (public.is_store_admin()) with check(public.is_store_admin());
create policy products_read on public.products for select using ((published and exists(select 1 from public.categories c where c.id=category_id and c.active)) or public.is_store_admin());
create policy products_admin on public.products for all to authenticated using (public.is_store_admin()) with check(public.is_store_admin());
create policy variants_read on public.product_variants for select using (exists(select 1 from public.products p where p.id=product_id));
create policy variants_admin on public.product_variants for all to authenticated using (public.is_store_admin()) with check(public.is_store_admin());
create policy settings_read on public.store_settings for select using (true);
create policy settings_admin on public.store_settings for update to authenticated using (public.is_store_admin()) with check(public.is_store_admin());
create policy orders_owner on public.orders for select to authenticated using (user_id=auth.uid() or public.is_store_admin());
create policy items_owner on public.order_items for select to authenticated using (exists(select 1 from public.orders o where o.id=order_id));
create policy events_owner on public.order_events for select to authenticated using (exists(select 1 from public.orders o where o.id=order_id));
create policy reviews_read on public.reviews for select using (approved or user_id=auth.uid() or public.is_store_admin());
create policy reviews_purchase on public.reviews for insert to authenticated with check(user_id=auth.uid() and not approved and exists(select 1 from public.order_items i join public.orders o on o.id=i.order_id where i.product_id=reviews.product_id and o.user_id=auth.uid() and o.status='delivered'));
create policy reviews_admin on public.reviews for update to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create policy wishlist_owner on public.wishlist for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy discounts_admin on public.discounts for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());

-- Public product images are not sensitive. Only store admins can write them.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('product-images','product-images',true,5242880,array['image/png','image/webp','image/jpeg']) on conflict(id) do nothing;
create policy atelier_product_upload on storage.objects for insert to authenticated with check(bucket_id='product-images' and public.is_store_admin());
create policy atelier_product_update on storage.objects for update to authenticated using(bucket_id='product-images' and public.is_store_admin()) with check(bucket_id='product-images' and public.is_store_admin());
create policy atelier_product_delete on storage.objects for delete to authenticated using(bucket_id='product-images' and public.is_store_admin());

-- Authenticated cash-on-delivery checkout; validates all data and reserves stock atomically.
create or replace function public.place_cod_order(request_key uuid, cart jsonb, address jsonb, expected_total integer, coupon text default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); oid uuid; row_item record; item record; settings public.store_settings%rowtype;
 subtotal bigint:=0; tax bigint; discount bigint:=0; percent int; buyer_email text;
begin
 if uid is null then raise exception 'Sign in before checkout'; end if;
 if request_key is null then raise exception 'Missing request key'; end if;
 -- Serialize repeat requests for this buyer, even when network retries overlap.
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select id into oid from public.orders where user_id=uid and request_id=request_key;
 if found then return oid; end if;
 select * into settings from public.store_settings where id=1;
 if not settings.checkout_enabled or settings.delivery_country='' then raise exception 'Checkout is not open'; end if;
 if jsonb_typeof(cart)<>'array' or jsonb_array_length(cart) not between 1 and 30 then raise exception 'Invalid cart'; end if;
 if jsonb_typeof(address)<>'object' or length(address::text)>3000 or coalesce(length(trim(address->>'name')),0)<2 or coalesce(length(trim(address->>'phone')),0)<7 or coalesce(length(trim(address->>'street')),0)<5 or coalesce(length(trim(address->>'city')),0)<2 or coalesce(address->>'country','')<>settings.delivery_country then raise exception 'Invalid delivery details'; end if;
 select email into buyer_email from auth.users where id=uid;
 insert into public.orders(user_id,request_id,email,delivery,subtotal_cents,shipping_cents,tax_cents,total_cents)
 values(uid,request_key,buyer_email,address,0,settings.shipping_cents,0,0) returning id into oid;
 for row_item in select x.product_id,x.size,sum(x.quantity)::int as quantity from jsonb_to_recordset(cart) as x(product_id text,size text,quantity int) group by x.product_id,x.size order by x.product_id,x.size loop
  if row_item.quantity is null or row_item.quantity not between 1 and 20 then raise exception 'Invalid quantity'; end if;
  select p.name,p.price_cents,v.stock into item from public.products p join public.categories c on c.id=p.category_id join public.product_variants v on v.product_id=p.id where p.id=row_item.product_id and v.size=row_item.size and p.published and c.active and coalesce((p.details->>'detailsVerified')::boolean,false) for update of v;
  if not found or item.stock<row_item.quantity then raise exception 'A selected product or size is out of stock'; end if;
  update public.product_variants set stock=stock-row_item.quantity where product_id=row_item.product_id and size=row_item.size;
  insert into public.order_items values(oid,row_item.product_id,item.name,row_item.size,row_item.quantity,item.price_cents);
  subtotal:=subtotal+item.price_cents::bigint*row_item.quantity;
 end loop;
 if nullif(trim(coupon),'') is not null then
  select percentage into percent from public.discounts where code=upper(trim(coupon)) and active and (expires_at is null or expires_at>now());
  if not found then raise exception 'Discount code is invalid or expired'; end if;
  discount:=round(subtotal*percent/100.0);
 end if;
 tax:=round((subtotal-discount)*settings.tax_basis_points/10000.0);
 if subtotal+settings.shipping_cents+tax>2147483647 then raise exception 'Order total exceeds limit'; end if;
 if expected_total is null or expected_total<>subtotal-discount+settings.shipping_cents+tax then raise exception 'Order total changed; request a new quote'; end if;
 update public.orders set subtotal_cents=subtotal,tax_cents=tax,discount_cents=discount,discount_code=nullif(upper(trim(coupon)),''),total_cents=subtotal-discount+settings.shipping_cents+tax where id=oid;
 insert into public.order_events(order_id,status) values(oid,'pending');
 return oid;
end $$;
revoke all on function public.place_cod_order(uuid,jsonb,jsonb,integer,text) from public,anon;
grant execute on function public.place_cod_order(uuid,jsonb,jsonb,integer,text) to authenticated;

-- Only staff may advance fulfilment or cancel. Cancellation restores inventory once.
create or replace function public.manage_order(order_key uuid,new_status text,tracking text default null,confirm_paid boolean default false) returns void
language plpgsql security definer set search_path='' as $$
declare old public.orders%rowtype;
begin
 if not public.is_store_admin() then raise exception 'Administrator required'; end if;
 select * into old from public.orders where id=order_key for update;
 if not found then raise exception 'Order not found'; end if;
 if not ((old.status='pending' and new_status in ('processing','cancelled')) or (old.status='processing' and new_status in ('shipped','cancelled')) or (old.status='shipped' and new_status='delivered') or (old.status=new_status and old.status='delivered')) then raise exception 'Invalid order transition'; end if;
 if confirm_paid and new_status<>'delivered' then raise exception 'Confirm payment only upon delivery'; end if;
 if new_status='cancelled' then
  update public.product_variants v set stock=v.stock+i.quantity from public.order_items i where i.order_id=order_key and v.product_id=i.product_id and v.size=i.size;
 end if;
 update public.orders set status=new_status,tracking_number=coalesce(nullif(tracking,''),old.tracking_number),payment_status=case when confirm_paid then 'paid' else old.payment_status end where id=order_key;
 if old.status<>new_status then insert into public.order_events(order_id,status) values(order_key,new_status); end if;
end $$;
revoke all on function public.manage_order(uuid,text,text,boolean) from public,anon;
grant execute on function public.manage_order(uuid,text,text,boolean) to authenticated;

-- Quote is read-only; the purchase function repeats all validation under locks.
create or replace function public.quote_cod_order(cart jsonb,coupon text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s public.store_settings%rowtype; row_item record; item record; subtotal bigint:=0; discount bigint:=0; tax bigint; percent int;
begin
 if auth.uid() is null then raise exception 'Sign in before checkout'; end if;
 select * into s from public.store_settings where id=1;
 if not s.checkout_enabled or s.delivery_country='' then raise exception 'Checkout is not open'; end if;
 if jsonb_typeof(cart)<>'array' or jsonb_array_length(cart) not between 1 and 30 then raise exception 'Invalid cart'; end if;
 for row_item in select x.product_id,x.size,sum(x.quantity)::int as quantity from jsonb_to_recordset(cart) as x(product_id text,size text,quantity int) group by x.product_id,x.size loop
  if row_item.quantity is null or row_item.quantity not between 1 and 20 then raise exception 'Invalid quantity'; end if;
  select p.price_cents,v.stock into item from public.products p join public.categories c on c.id=p.category_id join public.product_variants v on v.product_id=p.id where p.id=row_item.product_id and v.size=row_item.size and p.published and c.active and coalesce((p.details->>'detailsVerified')::boolean,false);
  if not found or item.stock<row_item.quantity then raise exception 'A selected product or size is out of stock'; end if;
  subtotal:=subtotal+item.price_cents::bigint*row_item.quantity;
 end loop;
 if nullif(trim(coupon),'') is not null then
  select percentage into percent from public.discounts where code=upper(trim(coupon)) and active and (expires_at is null or expires_at>now());
  if not found then raise exception 'Discount code is invalid or expired'; end if;
  discount:=round(subtotal*percent/100.0);
 end if;
 tax:=round((subtotal-discount)*s.tax_basis_points/10000.0);
 if subtotal+s.shipping_cents+tax>2147483647 then raise exception 'Order total exceeds limit'; end if;
 return jsonb_build_object('subtotal',subtotal,'discount',discount,'shipping',s.shipping_cents,'tax',tax,'total',subtotal-discount+s.shipping_cents+tax,'country',s.delivery_country);
end $$;
revoke all on function public.quote_cod_order(jsonb,text) from public,anon;
grant execute on function public.quote_cod_order(jsonb,text) to authenticated;
