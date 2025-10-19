-- Safe upgrade + full schema for POS

create table if not exists categories ( id bigint generated always as identity primary key, name text not null );
create table if not exists products ( id bigint generated always as identity primary key, name text not null, price numeric(10,2) not null default 0, category_id bigint references categories(id) on delete set null, photo_url text, stock int not null default 0 );
create table if not exists tables ( id bigint generated always as identity primary key, name text not null );

alter table products add column if not exists photo_url text;
alter table products add column if not exists stock int not null default 0;

do $$ begin
  perform 1 from pg_type where typname = 'order_status';
  if not found then create type order_status as enum ('pending','preparing','served','paid'); end if;
end $$;

create table if not exists orders (
  id bigint generated always as identity primary key,
  table_id bigint references tables(id) on delete set null,
  status order_status not null default 'pending',
  note text,
  vat_rate numeric(5,2) not null default 0,
  discount numeric(10,2) not null default 0,
  sub_total numeric(10,2) not null default 0,
  vat_amount numeric(10,2) not null default 0,
  grand_total numeric(10,2) not null default 0,
  payment_method text,
  paid_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

alter table orders add column if not exists vat_rate numeric(5,2) not null default 0;
alter table orders add column if not exists discount numeric(10,2) not null default 0;
alter table orders add column if not exists sub_total numeric(10,2) not null default 0;
alter table orders add column if not exists vat_amount numeric(10,2) not null default 0;
alter table orders add column if not exists grand_total numeric(10,2) not null default 0;

create table if not exists order_items ( id bigint generated always as identity primary key, order_id bigint references orders(id) on delete cascade, product_id bigint references products(id) on delete set null, qty int not null check (qty>0), price numeric(10,2) not null default 0 );

drop view if exists products_with_category;
create view products_with_category as
select p.id,p.name,p.price,p.category_id,p.photo_url,p.stock,c.name as category_name
from products p left join categories c on c.id=c.category_id;

-- correct join (typo above fixed):
drop view if exists products_with_category;
create view products_with_category as
select p.id,p.name,p.price,p.category_id,p.photo_url,p.stock,c.name as category_name
from products p left join categories c on c.id = p.category_id;

drop view if exists orders_view;
create view orders_view as
select o.id as order_id,o.status,t.name as table_name,oi.qty,p.name as product_name,o.created_at
from orders o
left join tables t on t.id = o.table_id
left join order_items oi on oi.order_id = o.id
left join products p on p.id = oi.product_id;

create or replace function create_order_with_items(table_id bigint, note text, items jsonb, vat_rate numeric, discount numeric)
returns bigint language plpgsql security definer as $$
declare new_order_id bigint; it jsonb; sub numeric:=0; v numeric:=0; grand numeric:=0;
begin
  for it in select * from jsonb_array_elements(items) loop
    sub := sub + ((it->>'price')::numeric * (it->>'qty')::int);
  end loop;
  v := greatest(0, (sub - discount) * (vat_rate/100.0));
  grand := greatest(0, sub - discount + v);
  insert into orders(table_id, note, vat_rate, discount, sub_total, vat_amount, grand_total)
  values (table_id, note, vat_rate, discount, sub, v, grand) returning id into new_order_id;
  for it in select * from jsonb_array_elements(items) loop
    insert into order_items(order_id, product_id, qty, price)
    values (new_order_id, (it->>'product_id')::bigint, (it->>'qty')::int, (it->>'price')::numeric);
    update products set stock = greatest(0, stock - (it->>'qty')::int) where id = (it->>'product_id')::bigint;
  end loop;
  return new_order_id;
end; $$;

create or replace function report_daily(from_date date, to_date date)
returns table (day date, count int, total numeric) language sql as $$
  select date(o.created_at) as day, count(*)::int, coalesce(sum(o.grand_total),0) as total
  from orders o where date(o.created_at) between from_date and to_date and o.status='paid'
  group by 1 order by 1;
$$;

create or replace function report_monthly(y int)
returns table (month text, count int, total numeric) language sql as $$
  select to_char(date_trunc('month', o.created_at), 'YYYY-MM') as month, count(*)::int, coalesce(sum(o.grand_total),0) as total
  from orders o where extract(year from o.created_at)=y and o.status='paid'
  group by 1 order by 1;
$$;

alter table products enable row level security;
alter table categories enable row level security;
alter table tables enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

drop policy if exists "Read products anon" on products;
create policy "Read products anon" on products for select to anon using (true);

drop policy if exists "Read categories anon" on categories;
create policy "Read categories anon" on categories for select to anon using (true);

drop policy if exists "Read tables public" on tables;
create policy "Read tables public" on tables for select to public using (true);

drop policy if exists "Manage tables auth" on tables;
create policy "Manage tables auth" on tables for all to authenticated using (true) with check (true);

drop policy if exists "Read orders anon (demo)" on orders;
create policy "Read orders anon (demo)" on orders for select to anon using (true);

drop policy if exists "Read order_items anon (demo)" on order_items;
create policy "Read order_items anon (demo)" on order_items for select to anon using (true);

drop policy if exists "Insert orders anon" on orders;
create policy "Insert orders anon" on orders for insert to anon with check (true);

drop policy if exists "Insert order_items anon" on order_items;
create policy "Insert order_items anon" on order_items for insert to anon with check (true);

drop policy if exists "Update orders status anon" on orders;
create policy "Update orders status anon" on orders for update to anon using (true) with check (true);

drop policy if exists "Manage products auth" on products;
create policy "Manage products auth" on products for all to authenticated using (true) with check (true);

drop policy if exists "Manage categories auth" on categories;
create policy "Manage categories auth" on categories for all to authenticated using (true) with check (true);

insert into categories(name) values ('อาหารจานหลัก'),('เครื่องดื่ม'),('ของหวาน') on conflict do nothing;
insert into tables(name) values ('A1'),('A2'),('B1'),('B2') on conflict do nothing;
