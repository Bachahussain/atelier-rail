-- Role membership is private. Only the verified store owner may delegate access.
alter table public.store_admins add column is_owner boolean not null default false;
create unique index store_single_owner on public.store_admins(is_owner) where is_owner;
create schema if not exists merchant_private;
revoke all on schema merchant_private from public;
grant usage on schema merchant_private to authenticated;

create function merchant_private.is_owner() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.store_admins a join auth.users u on u.id=a.user_id
 where a.user_id=auth.uid() and a.is_owner and u.email_confirmed_at is not null);
$$;
create function merchant_private.list_admins() returns table(email text,is_owner boolean) language plpgsql stable security definer set search_path='' as $$
begin
 if not merchant_private.is_owner() then raise exception 'Store owner required' using errcode='42501'; end if;
 return query select u.email::text,a.is_owner from public.store_admins a join auth.users u on u.id=a.user_id order by a.is_owner desc,u.email;
end;
$$;
create function merchant_private.set_admin(target_email text, grant_access boolean) returns void language plpgsql security definer set search_path='' as $$
declare target_id uuid;
begin
 if not merchant_private.is_owner() then raise exception 'Store owner required' using errcode='42501'; end if;
 if target_email is null or grant_access is null then raise exception 'Email and action required'; end if;
 select u.id into target_id from auth.users u where lower(u.email)=lower(trim(target_email)) and u.email_confirmed_at is not null;
 if target_id is null then raise exception 'Staff must have a verified account before access can be granted'; end if;
 if exists(select 1 from public.store_admins a where a.user_id=target_id and a.is_owner) then raise exception 'The store owner cannot be modified'; end if;
 if grant_access then insert into public.store_admins(user_id) values(target_id) on conflict do nothing;
 else delete from public.store_admins where user_id=target_id and not is_owner; end if;
end;
$$;
revoke all on all functions in schema merchant_private from public,anon,authenticated;
grant execute on function merchant_private.is_owner(),merchant_private.list_admins(),merchant_private.set_admin(text,boolean) to authenticated;
create function public.is_store_owner() returns boolean language sql stable security invoker set search_path='' as $$ select merchant_private.is_owner() $$;
create function public.list_store_admins() returns table(email text,is_owner boolean) language sql stable security invoker set search_path='' as $$ select * from merchant_private.list_admins() $$;
create function public.set_store_admin(target_email text, grant_access boolean) returns void language sql security invoker set search_path='' as $$ select merchant_private.set_admin(target_email,grant_access) $$;
revoke all on function public.is_store_owner(),public.list_store_admins(),public.set_store_admin(text,boolean) from public,anon,authenticated;
grant execute on function public.is_store_owner(),public.list_store_admins(),public.set_store_admin(text,boolean) to authenticated;
-- Bootstrap the owner separately in the live database; never commit an owner's private email.
