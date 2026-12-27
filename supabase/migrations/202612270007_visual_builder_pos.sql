alter table public.store_settings add column home_sections jsonb
 check(home_sections is null or (jsonb_typeof(home_sections)='array' and jsonb_array_length(home_sections) between 1 and 12 and octet_length(home_sections::text)<20000));
create table public.storefront_drafts(
 id int primary key check(id=1), sections jsonb not null check(jsonb_typeof(sections)='array' and jsonb_array_length(sections) between 1 and 12 and octet_length(sections::text)<20000), updated_at timestamptz not null default now()
);
alter table public.storefront_drafts enable row level security;
revoke all on public.storefront_drafts from anon,authenticated;
grant select,insert,update on public.storefront_drafts to authenticated;
create policy draft_admin on public.storefront_drafts for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create table public.pos_sales(
 id uuid primary key, cashier_id uuid not null references auth.users(id),
 payment_method text not null check(payment_method in ('cash','external_card')),
 total_cents int not null check(total_cents>=0), lines jsonb not null, created_at timestamptz not null default now()
);
alter table public.pos_sales enable row level security;
revoke all on public.pos_sales from anon,authenticated;
grant select on public.pos_sales to authenticated;
create policy pos_read on public.pos_sales for select to authenticated using(public.is_store_admin());
create function public.record_pos_sale(request_key uuid,cart jsonb,method text,expected_total int) returns jsonb
language plpgsql security definer set search_path='' as $$
declare item record; p record; receipt public.pos_sales%rowtype; total bigint:=0; lines jsonb:='[]'::jsonb; qty int;
begin
 if not public.is_store_admin() then raise exception 'Administrator required'; end if;
 if request_key is null or method not in ('cash','external_card') or method is null or expected_total is null or jsonb_typeof(cart) is distinct from 'array' then raise exception 'Invalid sale'; end if;
 if jsonb_array_length(cart) not between 1 and 50 then raise exception 'Invalid cart'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(request_key::text,0));
 select * into receipt from public.pos_sales where id=request_key;
 if found then
  if receipt.cashier_id<>auth.uid() then raise exception 'Invalid sale reference'; end if;
  return to_jsonb(receipt);
 end if;
 for item in select * from jsonb_to_recordset(cart) as x(product_id text,size text,quantity int) order by product_id,size loop
  if item.product_id is null or item.size is null or item.quantity is null or item.quantity not between 1 and 100 then raise exception 'Invalid quantity or variant'; end if;
  if exists(select 1 from jsonb_array_elements(lines) as a where a->>'product_id'=item.product_id and a->>'size'=item.size) then raise exception 'Duplicate variant'; end if;
  select pr.name,pr.price_cents,v.stock into p from public.products pr join public.product_variants v on v.product_id=pr.id where pr.id=item.product_id and v.size=item.size for update of v,pr;
  if not found or p.stock<item.quantity then raise exception 'Variant unavailable or insufficient stock'; end if;
  total:=total+p.price_cents::bigint*item.quantity;
  lines:=lines||jsonb_build_array(jsonb_build_object('product_id',item.product_id,'size',item.size,'quantity',item.quantity,'name',p.name,'unit_price_cents',p.price_cents));
  qty:=public.record_stock_movement(item.product_id,item.size,-item.quantity,'physical_sale','POS '||request_key::text);
 end loop;
 if total<>expected_total then raise exception 'Prices changed; refresh the register'; end if;
 insert into public.pos_sales(id,cashier_id,payment_method,total_cents,lines) values(request_key,auth.uid(),method,total::int,lines) returning * into receipt;
 return to_jsonb(receipt);
end $$;
revoke all on function public.record_pos_sale(uuid,jsonb,text,int) from public,anon;
grant execute on function public.record_pos_sale(uuid,jsonb,text,int) to authenticated;
create table public.campaign_drafts(
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 1 and 120),
 subject text not null check(char_length(subject) between 1 and 160),
 body text not null check(char_length(body) between 1 and 5000),
 segment text not null check(segment in ('all','repeat','new')), created_at timestamptz not null default now()
);
alter table public.campaign_drafts enable row level security;
revoke all on public.campaign_drafts from anon,authenticated;
grant select,insert,update,delete on public.campaign_drafts to authenticated;
create policy campaign_admin on public.campaign_drafts for all to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
