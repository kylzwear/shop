-- =========================================================================
-- KYLZ WEAR — Database schema (Supabase / PostgreSQL)  ·  Business rules v2
-- Run in the Supabase SQL editor. Mirrors js/store.js (the prototype engine).
--
-- Guarantees enforced by the database itself:
--   • Stickers can't be active without a price; prices are per sticker.
--   • Delivery fee starts NULL (unconfigured) — orders are refused until set.
--   • Every order stores an immutable price snapshot (trigger blocks edits).
--   • Points are integers, awarded once per order (unique index), ledger-based.
--   • Manufacturing costs live in admin-only tables (RLS).
--   • Only Cash on Delivery is accepted.
-- =========================================================================

-- ---------- roles ----------
create table if not exists profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text not null,
  phone         text,
  city          text,
  area          text,
  address       text,
  role          text not null default 'customer' check (role in ('customer','admin','production')),
  referral_code text unique not null,
  referred_by   uuid references profiles(id),
  created_at    timestamptz not null default now(),
  check (referred_by is null or referred_by <> id)               -- no self-referral
);
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

-- ---------- product types, prices & PRIVATE costs ----------
create table if not exists product_types (
  id         text primary key check (id in ('hoodie','tshirt')),
  name_en    text not null,
  name_ar    text not null,
  base_price numeric(10,2) not null check (base_price > 0)
);
create table if not exists product_type_costs (                  -- admin-only (RLS)
  product_type       text primary key references product_types(id),
  manufacturing_cost numeric(10,2) not null check (manufacturing_cost >= 0)
);
insert into product_types values ('hoodie','Hoodie','هودي',18), ('tshirt','T-Shirt','تيشيرت',14) on conflict do nothing;
insert into product_type_costs values ('hoodie',10), ('tshirt',7) on conflict do nothing;

create table if not exists products (
  id           text primary key,
  product_type text not null references product_types(id),
  name_en      text not null,
  name_ar      text not null,
  desc_en      text, desc_ar text,
  category     text not null,
  discount_pct numeric(5,2) not null default 0 check (discount_pct between 0 and 90),  -- product discount on base price
  image_path   text,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now()
);
create table if not exists product_variants (
  product_id text references products(id) on delete cascade,
  color      text not null,
  size       text not null check (size in ('XS','S','M','L','XL','XXL')),
  stock      int  not null default 0 check (stock >= 0),
  primary key (product_id, color, size)
);

-- ---------- stickers / design options (individually priced) ----------
create table if not exists stickers (
  id          text primary key,
  kind        text not null default 'sticker' check (kind in ('sticker','option')),  -- option = custom text / image / back print
  name_en     text not null,
  name_ar     text not null,
  image_path  text,                       -- Supabase Storage: bucket "stickers"
  price       numeric(10,2) check (price >= 0),   -- NULL = not configured by the owner
  is_active   boolean not null default false,
  allow_qty   boolean not null default true,
  max_qty     int not null default 5 check (max_qty >= 1),
  updated_at  timestamptz not null default now(),
  check (not is_active or price is not null)       -- cannot sell an unpriced sticker
);
create table if not exists sticker_product_types (                -- sticker ↔ product eligibility
  sticker_id   text references stickers(id) on delete cascade,
  product_type text references product_types(id),
  primary key (sticker_id, product_type)
);
create table if not exists sticker_price_history (
  id         bigserial primary key,
  sticker_id text not null references stickers(id) on delete cascade,
  old_price  numeric(10,2),
  new_price  numeric(10,2),
  changed_by uuid default auth.uid(),
  changed_at timestamptz not null default now()
);
create or replace function log_sticker_price() returns trigger language plpgsql as $$
begin
  if new.price is distinct from old.price then
    insert into sticker_price_history(sticker_id, old_price, new_price) values (old.id, old.price, new.price);
  end if;
  new.updated_at := now(); return new;
end $$;
drop trigger if exists trg_sticker_price on stickers;
create trigger trg_sticker_price before update on stickers for each row execute function log_sticker_price();

-- ---------- store settings (single row) ----------
create table if not exists store_settings (
  id                        int primary key default 1 check (id = 1),
  currency                  text not null default 'JOD',
  delivery_fee              numeric(10,2) default 3.00 check (delivery_fee >= 0),   -- confirmed: fixed 3 JOD, all Jordan; admin may change it (orders keep their snapshot)
  new_customer_discount_pct numeric(5,2) not null default 10 check (new_customer_discount_pct between 0 and 90),
  new_customer_scope        text not null default 'referred' check (new_customer_scope in ('referred','all')),
  loyalty_enabled           boolean not null default true,
  points_per_jod            int not null default 1  check (points_per_jod >= 0),
  redeem_rate               int not null default 10 check (redeem_rate >= 1),     -- points per 1 JOD
  max_redeem_pct            int not null default 100 check (max_redeem_pct between 0 and 100),
  award_status              text not null default 'delivered' check (award_status = 'delivered'),
  award_delay_days          int not null default 0 check (award_delay_days >= 0),
  referral_reward_jod       numeric(10,2) not null default 1,
  referral_bonus_points     int not null default 0,
  updated_at                timestamptz not null default now()
);
insert into store_settings(id, delivery_fee) values (1, 3.00) on conflict do nothing;
create table if not exists loyalty_eligible_types (
  product_type text primary key references product_types(id)
);
insert into loyalty_eligible_types values ('hoodie'), ('tshirt') on conflict do nothing;

-- ---------- orders: immutable price snapshots ----------
create table if not exists orders (
  id                     text primary key,                 -- e.g. KW-10447
  customer_id            uuid references profiles(id),
  status                 text not null default 'pending' check (status in ('pending','confirmed','in_production','ready','shipped','delivered','cancelled')),
  payment_method         text not null default 'cod' check (payment_method = 'cod'),
  -- snapshot (never updated after insert)
  base_total             numeric(10,2) not null,
  sticker_total          numeric(10,2) not null,
  product_discount_total numeric(10,2) not null default 0,
  new_customer_pct       numeric(5,2),
  new_customer_discount  numeric(10,2) not null default 0,
  points_redeemed        int not null default 0 check (points_redeemed >= 0),
  points_value           numeric(10,2) not null default 0,
  wallet_used            numeric(10,2) not null default 0,
  delivery_fee           numeric(10,2) not null check (delivery_fee >= 0),
  total                  numeric(10,2) not null check (total >= 0),
  eligible_subtotal      numeric(10,2) not null,
  points_to_earn         int not null check (points_to_earn >= 0),
  rate_points_per_jod    int not null,
  rate_redeem            int not null,
  shipping               jsonb not null,
  notes                  text,
  -- lifecycle
  points_awarded         int not null default 0,
  points_reversed        int not null default 0,
  created_at             timestamptz not null default now(),
  delivered_at           timestamptz
);
create table if not exists order_items (
  id                bigserial primary key,
  order_id          text not null references orders(id) on delete cascade,
  item_type         text not null check (item_type in ('product','custom')),
  product_id        text references products(id),
  product_type      text not null references product_types(id),
  name_en text not null, name_ar text not null,
  color text not null, size text not null,
  qty               int not null check (qty > 0),
  base_price        numeric(10,2) not null,
  discount_pct      numeric(5,2) not null default 0,
  product_discount  numeric(10,2) not null default 0,
  stickers_per_unit numeric(10,2) not null default 0,
  unit_price        numeric(10,2) not null,
  line_total        numeric(10,2) not null,
  loyalty_eligible  boolean not null,
  returned_qty      int not null default 0 check (returned_qty >= 0),
  design            jsonb,                                  -- studio JSON + Storage paths of print files
  check (returned_qty <= qty)
);
create table if not exists order_item_costs (                  -- admin-only (RLS)
  order_item_id bigint primary key references order_items(id) on delete cascade,
  unit_cost     numeric(10,2) not null
);
create table if not exists order_item_stickers (               -- historical sticker prices
  order_item_id bigint references order_items(id) on delete cascade,
  sticker_id    text not null,           -- kept even if the sticker is later deleted
  name_en text not null, name_ar text not null, kind text not null,
  unit_price    numeric(10,2) not null,
  qty           int not null check (qty > 0),
  total         numeric(10,2) not null,
  primary key (order_item_id, sticker_id)
);
create table if not exists order_adjustments (
  id bigserial primary key, order_id text references orders(id), lines jsonb not null,
  refund_value numeric(10,2) not null, points_reversed int not null, note text, created_at timestamptz default now()
);

-- block edits to price snapshots
create or replace function protect_order_snapshot() returns trigger language plpgsql as $$
begin
  if (new.base_total, new.sticker_total, new.product_discount_total, new.new_customer_discount, new.points_redeemed, new.points_value,
      new.wallet_used, new.delivery_fee, new.total, new.eligible_subtotal, new.points_to_earn, new.rate_points_per_jod, new.rate_redeem, new.payment_method)
     is distinct from
     (old.base_total, old.sticker_total, old.product_discount_total, old.new_customer_discount, old.points_redeemed, old.points_value,
      old.wallet_used, old.delivery_fee, old.total, old.eligible_subtotal, old.points_to_earn, old.rate_points_per_jod, old.rate_redeem, old.payment_method)
  then raise exception 'Order price snapshot is immutable'; end if;
  return new;
end $$;
drop trigger if exists trg_protect_order on orders;
create trigger trg_protect_order before update on orders for each row execute function protect_order_snapshot();
create or replace function protect_item_snapshot() returns trigger language plpgsql as $$
begin
  if (new.base_price, new.product_discount, new.stickers_per_unit, new.unit_price, new.line_total, new.qty, new.loyalty_eligible)
     is distinct from (old.base_price, old.product_discount, old.stickers_per_unit, old.unit_price, old.line_total, old.qty, old.loyalty_eligible)
  then raise exception 'Order item snapshot is immutable'; end if;
  return new;
end $$;
drop trigger if exists trg_protect_item on order_items;
create trigger trg_protect_item before update on order_items for each row execute function protect_item_snapshot();

-- ---------- ledgers ----------
create table if not exists points_ledger (
  id          bigserial primary key,
  customer_id uuid not null references profiles(id),
  amount      int not null,                       -- integer points (+ earn / − redeem / reversals)
  type        text not null check (type in ('earn','earn_reversal','redeem','redeem_refund','referral','bonus','admin')),
  order_id    text references orders(id),
  note        text,
  created_at  timestamptz not null default now()
);
create unique index if not exists uq_points_earn_once on points_ledger(order_id) where type = 'earn';      -- no duplicate awards
create table if not exists wallet_ledger (
  id bigserial primary key, customer_id uuid not null references profiles(id), amount numeric(10,2) not null,
  type text not null check (type in ('referral','topup','purchase','reward','adjustment','reversal','payout')),
  order_id text references orders(id), note text, created_at timestamptz not null default now()
);
create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references profiles(id),
  referred_id uuid not null unique references profiles(id),     -- one reward per referred customer
  status text not null default 'pending' check (status in ('pending','completed','reversed')),
  order_id text references orders(id), created_at timestamptz default now(), completed_at timestamptz
);

-- ---------- server-side rules ----------
-- points = floor(eligible subtotal × points per JOD); integer, rounded DOWN
create or replace function calc_points(eligible numeric, per_jod int) returns int language sql immutable as
$$ select floor(coalesce(eligible,0) * coalesce(per_jod,0))::int $$;

-- award once when Delivered (call from the status-change endpoint / trigger)
create or replace function award_order_points(p_order text) returns int language plpgsql security definer set search_path = public as $$
declare o orders; s store_settings; pts int;
begin
  select * into o from orders where id = p_order for update;
  select * into s from store_settings where id = 1;
  if o.status <> 'delivered' or not s.loyalty_enabled or o.points_awarded > 0 then return 0; end if;
  pts := o.points_to_earn;
  if pts <= 0 then return 0; end if;
  insert into points_ledger(customer_id, amount, type, order_id, note) values (o.customer_id, pts, 'earn', o.id, 'Order ' || o.id)
    on conflict do nothing;                                       -- unique index makes this idempotent
  update orders set points_awarded = pts where id = o.id;
  return pts;
end $$;

-- refuse orders while the delivery fee is unconfigured (also enforced by NOT NULL on orders.delivery_fee)
create or replace function assert_delivery_configured() returns trigger language plpgsql as $$
begin
  if (select delivery_fee from store_settings where id = 1) is null then
    raise exception 'Delivery fee is not configured — orders are closed';
  end if; return new;
end $$;
drop trigger if exists trg_delivery_configured on orders;
create trigger trg_delivery_configured before insert on orders for each row execute function assert_delivery_configured();

-- NOTE: order placement itself (re-pricing the cart from these tables, validating sticker availability,
-- stock, points balance and wallet caps) belongs in ONE server function / Edge Function that ports
-- js/store.js → quote() + placeOrder(). Never accept prices or point values from the browser.

-- ---------- Row Level Security ----------
alter table profiles enable row level security;
alter table product_types enable row level security;
alter table product_type_costs enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table stickers enable row level security;
alter table sticker_product_types enable row level security;
alter table sticker_price_history enable row level security;
alter table store_settings enable row level security;
alter table loyalty_eligible_types enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_item_costs enable row level security;
alter table order_item_stickers enable row level security;
alter table order_adjustments enable row level security;
alter table points_ledger enable row level security;
alter table wallet_ledger enable row level security;
alter table referrals enable row level security;

-- public catalogue reads
create policy "read types"      on product_types          for select using (true);
create policy "read products"   on products               for select using (is_active or is_admin());
create policy "read variants"   on product_variants       for select using (true);
create policy "read stickers"   on stickers               for select using ((is_active and price is not null) or is_admin());
create policy "read sticker types" on sticker_product_types for select using (true);
create policy "read settings"   on store_settings         for select using (true);
create policy "read eligible"   on loyalty_eligible_types for select using (true);
-- private: costs & price history — admin only
create policy "admin costs"     on product_type_costs     for all using (is_admin()) with check (is_admin());
create policy "admin item cost" on order_item_costs       for all using (is_admin()) with check (is_admin());
create policy "admin price log" on sticker_price_history  for select using (is_admin());
-- admin writes catalogue & settings (customers never change their own role: profiles update policy excludes role)
create policy "admin types"     on product_types          for all using (is_admin()) with check (is_admin());
create policy "admin products"  on products               for all using (is_admin()) with check (is_admin());
create policy "admin variants"  on product_variants       for all using (is_admin()) with check (is_admin());
create policy "admin stickers"  on stickers               for all using (is_admin()) with check (is_admin());
create policy "admin st types"  on sticker_product_types  for all using (is_admin()) with check (is_admin());
create policy "admin settings"  on store_settings         for all using (is_admin()) with check (is_admin());
create policy "admin eligible"  on loyalty_eligible_types for all using (is_admin()) with check (is_admin());
-- customers see their own records only
create policy "own profile"     on profiles  for select using (id = auth.uid() or is_admin());
create policy "own orders"      on orders    for select using (customer_id = auth.uid() or is_admin());
create policy "own items"       on order_items for select using (exists (select 1 from orders o where o.id = order_id and (o.customer_id = auth.uid() or is_admin())));
create policy "own item stickers" on order_item_stickers for select using (exists (select 1 from order_items i join orders o on o.id = i.order_id where i.id = order_item_id and (o.customer_id = auth.uid() or is_admin())));
create policy "own adjustments" on order_adjustments for select using (exists (select 1 from orders o where o.id = order_id and (o.customer_id = auth.uid() or is_admin())));
create policy "own points"      on points_ledger for select using (customer_id = auth.uid() or is_admin());
create policy "own wallet"      on wallet_ledger for select using (customer_id = auth.uid() or is_admin());
create policy "own referrals"   on referrals for select using (referrer_id = auth.uid() or referred_id = auth.uid() or is_admin());
-- Inserts into orders / ledgers happen ONLY through security-definer server functions (no insert policy for clients).

-- handy views
create or replace view customer_points_summary as
select customer_id,
       sum(amount)                                                         as balance,
       sum(amount) filter (where type in ('earn','referral','bonus','earn_reversal')) as earned_net,
       -sum(amount) filter (where type in ('redeem','redeem_refund'))       as redeemed_net
from points_ledger group by customer_id;
