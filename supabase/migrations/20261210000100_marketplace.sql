create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  phone text not null default '',
  account_type text not null default 'customer'
    check (account_type in ('customer', 'restaurant')),
  created_at timestamptz not null default now()
);

create table public.app_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(btrim(name)) between 2 and 80),
  category text not null check (category in (
    'Arabic', 'Asian', 'Bakery', 'Burgers', 'Grills', 'Italian',
    'Pizza', 'Sweets', 'Other'
  )),
  neighborhood text not null check (char_length(btrim(neighborhood)) between 2 and 80),
  contact_phone text not null check (char_length(btrim(contact_phone)) between 5 and 32),
  delivery_fee numeric(12, 2) not null default 0 check (delivery_fee >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  price numeric(12, 2) not null check (price > 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users (id) on delete set null,
  restaurant_id uuid references public.restaurants (id) on delete set null,
  restaurant_name text not null,
  customer_name text not null check (char_length(btrim(customer_name)) between 1 and 100),
  customer_phone text not null check (char_length(btrim(customer_phone)) between 5 and 32),
  delivery_neighborhood text not null check (char_length(btrim(delivery_neighborhood)) between 2 and 80),
  delivery_address text not null check (char_length(btrim(delivery_address)) between 5 and 300),
  notes text not null default '' check (char_length(notes) <= 500),
  status text not null default 'placed'
    check (status in ('placed', 'accepted', 'preparing', 'ready', 'delivered', 'declined', 'cancelled')),
  subtotal numeric(14, 2) not null default 0 check (subtotal >= 0),
  delivery_fee numeric(12, 2) not null default 0 check (delivery_fee >= 0),
  total numeric(14, 2) not null default 0 check (total >= 0),
  currency text not null default 'SYP' check (currency = 'SYP'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid references public.menu_items (id) on delete set null,
  item_name text not null,
  unit_price numeric(12, 2) not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 20)
);

create index restaurants_owner_id_idx on public.restaurants (owner_id);
create index restaurants_status_idx on public.restaurants (status);
create index menu_items_restaurant_id_idx on public.menu_items (restaurant_id);
create index orders_customer_created_idx on public.orders (customer_id, created_at desc);
create index orders_restaurant_created_idx on public.orders (restaurant_id, created_at desc);
create index order_items_order_id_idx on public.order_items (order_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger restaurants_touch_updated_at
before update on public.restaurants
for each row execute function public.touch_updated_at();

create trigger menu_items_touch_updated_at
before update on public.menu_items
for each row execute function public.touch_updated_at();

create trigger orders_touch_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_type text := new.raw_user_meta_data ->> 'account_type';
begin
  insert into public.profiles (id, display_name, phone, account_type)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 100),
    left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 32),
    case when requested_type = 'restaurant' then 'restaurant' else 'customer' end
  );
  return new;
end;
$$;

create trigger auth_user_created_profile
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

create or replace function public.anonymize_user_data_before_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orders
  set customer_id = null,
    customer_name = 'Deleted customer',
    customer_phone = '[deleted]',
    delivery_address = '[deleted]',
    notes = ''
  where customer_id = old.id;

  update public.restaurants
  set owner_id = null, status = 'closed'
  where owner_id = old.id;

  return old;
end;
$$;

create trigger auth_user_anonymize_data
before delete on auth.users
for each row execute function public.anonymize_user_data_before_delete();

create or replace function public.is_go_waw_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.app_admins where user_id = (select auth.uid())
  );
$$;

alter table public.profiles enable row level security;
alter table public.app_admins enable row level security;
alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Profiles are visible to their owner"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_go_waw_admin());

create policy "Customers and restaurant owners can see available listings"
on public.restaurants for select to anon, authenticated
using (
  status = 'approved'
  or owner_id = (select auth.uid())
  or public.is_go_waw_admin()
);

create policy "Only listed menu items are public; owners manage their menus"
on public.menu_items for select to anon, authenticated
using (
  (
    is_available
    and exists (
      select 1 from public.restaurants r
      where r.id = restaurant_id and r.status = 'approved'
    )
  )
  or exists (
    select 1 from public.restaurants r
    where r.id = restaurant_id
      and (r.owner_id = (select auth.uid()) or public.is_go_waw_admin())
  )
);

create policy "Customers and restaurant owners can see their orders"
on public.orders for select to authenticated
using (
  customer_id = (select auth.uid())
  or exists (
    select 1 from public.restaurants r
    where r.id = restaurant_id and r.owner_id = (select auth.uid())
  )
  or public.is_go_waw_admin()
);

create policy "Order items follow access to their parent order"
on public.order_items for select to authenticated
using (
  exists (
    select 1 from public.orders o where o.id = order_id
  )
);

revoke all on public.profiles, public.app_admins, public.restaurants,
  public.menu_items, public.orders, public.order_items from anon, authenticated;

grant select on public.restaurants, public.menu_items to anon, authenticated;
grant select on public.profiles, public.orders, public.order_items to authenticated;

create or replace function public.apply_restaurant(
  p_name text,
  p_category text,
  p_neighborhood text,
  p_contact_phone text,
  p_delivery_fee numeric,
  p_menu_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_restaurant_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in before registering a restaurant.';
  end if;
  if p_menu_items is null or jsonb_typeof(p_menu_items) <> 'array'
    or jsonb_array_length(p_menu_items) not between 1 and 50 then
    raise exception 'Add between 1 and 50 menu items.';
  end if;
  if exists (
    select 1
    from jsonb_to_recordset(p_menu_items) as item(name text, price numeric)
    where nullif(btrim(item.name), '') is null
      or char_length(item.name) > 100
      or item.price is null
      or item.price <= 0
      or item.price > 1000000000
  ) then
    raise exception 'Every menu item needs a name and a valid price.';
  end if;

  if p_delivery_fee is null or p_delivery_fee < 0 or p_delivery_fee > 1000000000 then
    raise exception 'Enter a valid delivery fee in SYP.';
  end if;

  insert into public.restaurants (owner_id, name, category, neighborhood, contact_phone, delivery_fee)
  values (auth.uid(), btrim(p_name), p_category, btrim(p_neighborhood), btrim(p_contact_phone), p_delivery_fee)
  returning id into v_restaurant_id;

  insert into public.menu_items (restaurant_id, name, price)
  select v_restaurant_id, btrim(item.name), item.price
  from jsonb_to_recordset(p_menu_items) as item(name text, price numeric);

  return v_restaurant_id;
end;
$$;

create or replace function public.replace_restaurant_menu(
  p_restaurant_id uuid,
  p_delivery_fee numeric,
  p_menu_items jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_delivery_fee is null or p_delivery_fee < 0 or p_delivery_fee > 1000000000 then
    raise exception 'Enter a valid delivery fee in SYP.';
  end if;
  if not exists (
    select 1 from public.restaurants
    where id = p_restaurant_id and owner_id = auth.uid()
  ) then
    raise exception 'You cannot edit this restaurant menu.';
  end if;
  if p_menu_items is null or jsonb_typeof(p_menu_items) <> 'array'
    or jsonb_array_length(p_menu_items) not between 1 and 50 then
    raise exception 'A menu must contain between 1 and 50 items.';
  end if;
  if exists (
    select 1
    from jsonb_to_recordset(p_menu_items) as item(name text, price numeric)
    where nullif(btrim(item.name), '') is null
      or char_length(item.name) > 100
      or item.price is null
      or item.price <= 0
      or item.price > 1000000000
  ) then
    raise exception 'Every menu item needs a name and a valid price.';
  end if;

  delete from public.menu_items where restaurant_id = p_restaurant_id;
  update public.restaurants
  set delivery_fee = p_delivery_fee
  where id = p_restaurant_id and owner_id = auth.uid();
  insert into public.menu_items (restaurant_id, name, price)
  select p_restaurant_id, btrim(item.name), item.price
  from jsonb_to_recordset(p_menu_items) as item(name text, price numeric);
end;
$$;

create or replace function public.place_cash_order(
  p_restaurant_id uuid,
  p_delivery_neighborhood text,
  p_delivery_address text,
  p_customer_phone text,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_restaurant public.restaurants%rowtype;
  v_order_id uuid;
  v_line record;
  v_menu_item public.menu_items%rowtype;
  v_subtotal numeric(14, 2) := 0;
  v_line_count integer;
begin
  if v_user_id is null then
    raise exception 'Sign in before placing an order.';
  end if;
  select * into v_profile from public.profiles where id = v_user_id;
  select * into v_restaurant
  from public.restaurants
  where id = p_restaurant_id and status = 'approved';
  if not found then
    raise exception 'This restaurant is not currently accepting orders.';
  end if;

  if nullif(btrim(p_delivery_neighborhood), '') is null
    or char_length(p_delivery_neighborhood) > 80
    or nullif(btrim(p_delivery_address), '') is null
    or char_length(p_delivery_address) > 300
    or nullif(btrim(p_customer_phone), '') is null
    or char_length(p_customer_phone) > 32
    or char_length(coalesce(p_notes, '')) > 500 then
    raise exception 'Check your delivery details and try again.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Your basket is empty.';
  end if;
  v_line_count := jsonb_array_length(p_items);
  if v_line_count < 1 or v_line_count > 20 then
    raise exception 'An order can contain between 1 and 20 different items.';
  end if;

  insert into public.orders (
    customer_id, restaurant_id, restaurant_name, customer_name, customer_phone,
    delivery_neighborhood, delivery_address, notes, delivery_fee, total
  )
  values (
    v_user_id, v_restaurant.id, v_restaurant.name,
    coalesce(nullif(btrim(v_profile.display_name), ''), 'GO WaW customer'),
    btrim(p_customer_phone), btrim(p_delivery_neighborhood),
    btrim(p_delivery_address), coalesce(btrim(p_notes), ''),
    v_restaurant.delivery_fee, v_restaurant.delivery_fee
  )
  returning id into v_order_id;

  for v_line in
    select (item_row.line ->> 'menu_item_id')::uuid as menu_item_id,
      (item_row.line ->> 'quantity')::integer as quantity
    from jsonb_array_elements(p_items) as item_row(line)
  loop
    if v_line.quantity is null or v_line.quantity not between 1 and 20 then
      raise exception 'Item quantities must be between 1 and 20.';
    end if;

    select * into v_menu_item
    from public.menu_items
    where id = v_line.menu_item_id
      and restaurant_id = v_restaurant.id
      and is_available;
    if not found then
      raise exception 'A basket item is no longer available.';
    end if;

    insert into public.order_items (order_id, menu_item_id, item_name, unit_price, quantity)
    values (v_order_id, v_menu_item.id, v_menu_item.name, v_menu_item.price, v_line.quantity);
    v_subtotal := v_subtotal + (v_menu_item.price * v_line.quantity);
  end loop;

  update public.orders
  set subtotal = v_subtotal, total = v_subtotal + delivery_fee
  where id = v_order_id;
  return v_order_id;
end;
$$;

create or replace function public.update_order_status(
  p_order_id uuid,
  p_next_status text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_is_owner boolean;
begin
  if auth.uid() is null then
    raise exception 'Sign in to update an order.';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found.';
  end if;

  select exists (
    select 1 from public.restaurants
    where id = v_order.restaurant_id and owner_id = auth.uid()
  ) into v_is_owner;

  if v_order.customer_id = auth.uid() then
    if v_order.status <> 'placed' or p_next_status <> 'cancelled' then
      raise exception 'Customers can cancel only a newly placed order.';
    end if;
  elsif v_is_owner then
    if not (
      (v_order.status = 'placed' and p_next_status in ('accepted', 'declined'))
      or (v_order.status = 'accepted' and p_next_status = 'preparing')
      or (v_order.status = 'preparing' and p_next_status = 'ready')
      or (v_order.status = 'ready' and p_next_status = 'delivered')
    ) then
      raise exception 'That order status change is not allowed.';
    end if;
  else
    raise exception 'You cannot update this order.';
  end if;

  update public.orders set status = p_next_status where id = p_order_id;
end;
$$;

create or replace function public.review_restaurant_application(
  p_restaurant_id uuid,
  p_approved boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_go_waw_admin() then
    raise exception 'Only GO WaW administrators can review restaurant applications.';
  end if;

  update public.restaurants
  set status = case when p_approved then 'approved' else 'rejected' end
  where id = p_restaurant_id and status = 'pending';

  if not found then
    raise exception 'No pending restaurant application was found.';
  end if;
end;
$$;

grant execute on function public.is_go_waw_admin() to anon, authenticated;
revoke all on function public.apply_restaurant(text, text, text, text, numeric, jsonb) from public, anon;
revoke all on function public.replace_restaurant_menu(uuid, numeric, jsonb) from public, anon;
revoke all on function public.place_cash_order(uuid, text, text, text, text, jsonb) from public, anon;
revoke all on function public.update_order_status(uuid, text) from public, anon;
revoke all on function public.review_restaurant_application(uuid, boolean) from public, anon;
grant execute on function public.apply_restaurant(text, text, text, text, numeric, jsonb) to authenticated;
grant execute on function public.replace_restaurant_menu(uuid, numeric, jsonb) to authenticated;
grant execute on function public.place_cash_order(uuid, text, text, text, text, jsonb) to authenticated;
grant execute on function public.update_order_status(uuid, text) to authenticated;
grant execute on function public.review_restaurant_application(uuid, boolean) to authenticated;
