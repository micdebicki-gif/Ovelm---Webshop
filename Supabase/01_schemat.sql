-- Schemat sklepu Online-Shop-Ovelm (symulacja). Wklej calosc w Supabase > SQL Editor i kliknij Run.

-- 1. Produkty (dane ze strony: src/data/products.ts). Cena w groszach.
create table public.products (
  id                text primary key,
  slug              text not null unique,
  name              text not null,
  category          text not null check (category in ('Notion', 'Second Brain', 'Agenci AI')),
  price_cents       integer not null check (price_cents > 0),
  currency          text not null default 'PLN' check (currency = 'PLN'),
  short_description text not null,
  description       text not null,
  artwork_variant   text not null check (artwork_variant in
                      ('notion-kit', 'second-brain', 'agent-research', 'notion-studio', 'zettelkasten', 'agent-suite')),
  format            text not null,
  compatibility     text not null,
  updates           text not null,
  in_stock          boolean not null default true,
  stock_count       integer not null default 0 check (stock_count >= 0),
  sku               text not null unique,
  quest_tag         text not null,
  layers            jsonb not null default '[]'::jsonb,
  created_at        timestamptz not null default now()
);

-- 2. Warianty dostawy cyfrowej (instant / onboarding)
create table public.delivery_options (
  id          text primary key check (id in ('instant', 'onboarding')),
  label       text not null,
  eta         text not null,
  price_cents integer not null check (price_cents >= 0)
);

-- 3. Zamowienia (naglowek)
create sequence public.order_number_seq;

create table public.orders (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users (id) on delete restrict,
  order_number        text not null unique,
  license_key         text not null,
  delivery_option_id  text not null references public.delivery_options (id),
  delivery_cost_cents integer not null check (delivery_cost_cents >= 0),
  subtotal_cents      integer not null check (subtotal_cents >= 0),
  total_cents         integer not null check (total_cents >= 0),
  customer_name       text check (char_length(customer_name) <= 120),
  customer_email      text check (char_length(customer_email) <= 254),
  note                text check (char_length(note) <= 500),
  status              text not null default 'simulated' check (status = 'simulated'),
  created_at          timestamptz not null default now()
);

-- 4. Pozycje zamowienia (cena i nazwa z chwili zamowienia)
create table public.order_items (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references public.orders (id) on delete cascade,
  product_id       text not null references public.products (id),
  product_name     text not null,
  quantity         integer not null check (quantity between 1 and 10),
  unit_price_cents integer not null check (unit_price_cents > 0),
  unique (order_id, product_id)
);

create index orders_user_created_idx on public.orders (user_id, created_at desc);
create index order_items_order_idx on public.order_items (order_id);

-- 5. Row Level Security (wlaczone na wszystkich tabelach)
alter table public.products         enable row level security;
alter table public.delivery_options enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;

-- Katalog i warianty dostawy: odczyt dla wszystkich. Brak polityk zapisu = edycja tylko z panelu/SQL (administracja).
create policy "katalog: odczyt dla wszystkich" on public.products
  for select to anon, authenticated using (true);

create policy "dostawa: odczyt dla wszystkich" on public.delivery_options
  for select to anon, authenticated using (true);

-- Zamowienia i pozycje: odczyt tylko przez wlasciciela. Brak polityk zapisu = zapis tylko przez funkcje place_order.
create policy "zamowienia: odczyt wlasciciela" on public.orders
  for select to authenticated using (user_id = (select auth.uid()));

create policy "pozycje: odczyt wlasciciela" on public.order_items
  for select to authenticated using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = (select auth.uid())
    )
  );

-- 6. Uprawnienia (GRANT): tylko odczyt, zadnego zapisu z przegladarki
grant usage on schema public to anon, authenticated;
grant select on public.products, public.delivery_options to anon, authenticated;
grant select on public.orders, public.order_items to authenticated;

-- 7. Funkcja zapisu zamowienia (jedna transakcja, ceny z katalogu, wlasciciel z sesji)
create or replace function public.place_order(
  p_items              jsonb,
  p_delivery_option_id text,
  p_customer_name      text default null,
  p_customer_email     text default null,
  p_note               text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user     uuid := auth.uid();
  v_order_id uuid;
  v_number   text;
  v_license  text;
  v_delivery integer;
  v_subtotal integer := 0;
  v_total    integer;
  v_created  timestamptz := now();
  r          record;
begin
  if v_user is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_cart' using errcode = '22023';
  end if;

  select d.price_cents into v_delivery
  from public.delivery_options d
  where d.id = p_delivery_option_id;
  if not found then
    raise exception 'invalid_delivery_option' using errcode = '22023';
  end if;

  -- walidacja pozycji i suma (ceny zawsze z katalogu, nigdy od klienta)
  for r in
    select i.product_id, sum(i.quantity)::integer as quantity, p.price_cents, p.in_stock
    from (
      select e ->> 'product_id' as product_id, (e ->> 'quantity')::integer as quantity
      from jsonb_array_elements(p_items) as e
    ) i
    left join public.products p on p.id = i.product_id
    group by i.product_id, p.price_cents, p.in_stock
  loop
    if r.price_cents is null then
      raise exception 'unknown_product: %', r.product_id using errcode = '22023';
    end if;
    if not r.in_stock then
      raise exception 'out_of_stock: %', r.product_id using errcode = '22023';
    end if;
    if r.quantity < 1 or r.quantity > 10 then
      raise exception 'invalid_quantity: %', r.product_id using errcode = '22023';
    end if;
    v_subtotal := v_subtotal + r.price_cents * r.quantity;
  end loop;

  v_total   := v_subtotal + v_delivery;
  v_number  := 'ORD-' || to_char(v_created, 'YYYY') || '-' || lpad(nextval('public.order_number_seq')::text, 6, '0');
  v_license := regexp_replace(upper(substr(md5(gen_random_uuid()::text), 1, 16)), '(.{4})(?=.)', '\1-', 'g');

  insert into public.orders (
    user_id, order_number, license_key, delivery_option_id,
    delivery_cost_cents, subtotal_cents, total_cents,
    customer_name, customer_email, note, created_at
  ) values (
    v_user, v_number, v_license, p_delivery_option_id,
    v_delivery, v_subtotal, v_total,
    p_customer_name, p_customer_email, p_note, v_created
  ) returning id into v_order_id;

  insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_cents)
  select v_order_id, i.product_id, p.name, sum(i.quantity)::integer, p.price_cents
  from (
    select e ->> 'product_id' as product_id, (e ->> 'quantity')::integer as quantity
    from jsonb_array_elements(p_items) as e
  ) i
  join public.products p on p.id = i.product_id
  group by i.product_id, p.name, p.price_cents;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_number,
    'license_key', v_license,
    'subtotal_cents', v_subtotal,
    'delivery_cost_cents', v_delivery,
    'total_cents', v_total,
    'created_at', v_created
  );
end;
$$;

revoke all on function public.place_order(jsonb, text, text, text, text) from public, anon;
grant execute on function public.place_order(jsonb, text, text, text, text) to authenticated;
