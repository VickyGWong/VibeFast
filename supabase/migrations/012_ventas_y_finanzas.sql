-- ============================================================
-- 012 · Ventas y finanzas del negocio (The Good Co.)
-- ------------------------------------------------------------
-- Una sola base para:
--   * pedidos de la página (tarjeta y SPEI con OpenPay),
--   * ventas registradas a mano (Instagram, WhatsApp, presencial, efectivo,
--     terminal, transferencia…), y
--   * finanzas: costos de producción, gastos, ingresos y utilidades.
--
-- Reglas del diseño
--   * Todos los montos son enteros en centavos de MXN.
--   * Las fechas de reporte usan la zona America/Chihuahua.
--   * Un pedido cuenta como ingreso cuando payment_status = 'paid'.
--   * El costo de producción de cada artículo se guarda al momento de la venta
--     (order_items.unit_cost_cents), así los reportes históricos no cambian si
--     después cambia el costo de un ingrediente.
--   * Seguridad: RLS activo sin políticas y permisos revocados a anon y
--     authenticated. Solo el servidor (service_role) lee y escribe estas tablas.
--     Las vistas usan security_invoker para no saltarse esa protección.
--
-- Esta migración reemplaza a 010_orders_and_availability.sql (nunca se aplicó).
-- ============================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ------------------------------------------------------------
-- Clientes
-- ------------------------------------------------------------
create table if not exists public.customers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  phone       text unique,
  email       text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Pedidos y ventas (de la página o registradas a mano)
-- ------------------------------------------------------------
create table if not exists public.orders (
  id                    text primary key,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),

  source                text not null default 'web'
                          check (source in ('web', 'manual')),
  channel               text not null default 'web'
                          check (channel in ('web', 'instagram', 'whatsapp', 'presencial', 'otro')),
  status                text not null default 'pending'
                          check (status in ('pending', 'confirmed', 'delivered', 'cancelled')),
  payment_status        text not null default 'pending'
                          check (payment_status in ('pending', 'paid', 'failed', 'refunded', 'expired', 'cancelled')),
  payment_method        text
                          check (payment_method in ('card', 'spei', 'cash', 'terminal', 'transfer', 'other')),

  customer_id           uuid references public.customers (id) on delete set null,
  customer_name         text not null,
  customer_phone        text,
  customer_email        text,

  fulfillment           text not null default 'delivery'
                          check (fulfillment in ('delivery', 'pickup', 'none')),
  delivery_street       text,
  delivery_ext_number   text,
  delivery_int_number   text,
  delivery_colonia      text,
  delivery_postal_code  text,
  delivery_address      text,
  delivery_instructions text,
  delivery_distance_km  numeric,
  pickup_point_id       text,
  pickup_point_name     text,

  slot_id               text,
  slot_start            timestamptz,

  subtotal_cents        integer not null default 0 check (subtotal_cents >= 0),
  delivery_fee_cents    integer not null default 0 check (delivery_fee_cents >= 0),
  discount_cents        integer not null default 0 check (discount_cents >= 0),
  total_cents           integer not null check (total_cents >= 0),
  currency              text not null default 'MXN',
  paid_at               timestamptz,
  notes                 text,

  constraint orders_total_matches
    check (total_cents = subtotal_cents + delivery_fee_cents - discount_cents)
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_paid_idx on public.orders (payment_status, paid_at);
create index if not exists orders_customer_idx on public.orders (customer_id);

-- Un horario no se puede reservar dos veces mientras el pedido siga vivo.
create unique index if not exists orders_slot_active_idx
  on public.orders (slot_id)
  where slot_id is not null
    and status <> 'cancelled'
    and payment_status in ('pending', 'paid');

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Costos de producción por producto (receta por unidad vendida)
-- ------------------------------------------------------------
-- variant_id vacío = el concepto aplica a todas las presentaciones del producto.
create table if not exists public.product_cost_items (
  id          uuid primary key default gen_random_uuid(),
  product_id  text not null,
  variant_id  text,
  concept     text not null,
  kind        text not null default 'ingrediente'
                check (kind in ('ingrediente', 'envase', 'etiqueta', 'mano_de_obra', 'otro')),
  amount_cents integer not null check (amount_cents >= 0),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists product_cost_items_product_idx
  on public.product_cost_items (product_id, variant_id);

drop trigger if exists product_cost_items_set_updated_at on public.product_cost_items;
create trigger product_cost_items_set_updated_at
  before update on public.product_cost_items
  for each row execute function public.set_updated_at();

-- Costo de producción vigente de una presentación.
create or replace function public.unit_cost_cents(p_product text, p_variant text default null)
returns integer
language sql
stable
as $$
  select coalesce(sum(amount_cents), 0)::integer
  from public.product_cost_items
  where product_id = p_product
    and (variant_id is null or variant_id = p_variant)
$$;

-- ------------------------------------------------------------
-- Artículos de cada pedido
-- ------------------------------------------------------------
-- product_id vacío = concepto libre (por ejemplo, una venta especial).
create table if not exists public.order_items (
  id               bigint generated always as identity primary key,
  order_id         text not null references public.orders (id) on delete cascade,
  product_id       text,
  variant_id       text,
  name             text not null,
  size             text,
  quantity         integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  unit_cost_cents  integer not null default 0 check (unit_cost_cents >= 0),
  created_at       timestamptz not null default now()
);

create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_product_idx on public.order_items (product_id, variant_id);

-- Si el costo no viene en el insert, se toma el costo vigente del producto.
create or replace function public.order_items_fill_cost()
returns trigger
language plpgsql
as $$
begin
  if new.unit_cost_cents = 0 and new.product_id is not null then
    new.unit_cost_cents = public.unit_cost_cents(new.product_id, new.variant_id);
  end if;
  return new;
end;
$$;

drop trigger if exists order_items_fill_cost_trg on public.order_items;
create trigger order_items_fill_cost_trg
  before insert on public.order_items
  for each row execute function public.order_items_fill_cost();

-- ------------------------------------------------------------
-- Pagos (OpenPay: tarjeta y SPEI) y avisos de la pasarela
-- ------------------------------------------------------------
create table if not exists public.payments (
  id                  uuid primary key default gen_random_uuid(),
  order_id            text not null references public.orders (id) on delete cascade,
  provider            text not null default 'openpay'
                        check (provider in ('openpay', 'manual')),
  method              text not null
                        check (method in ('card', 'spei', 'cash', 'terminal', 'transfer', 'other')),
  provider_charge_id  text unique,
  amount_cents        integer not null check (amount_cents >= 0),
  fee_cents           integer not null default 0 check (fee_cents >= 0),
  net_cents           integer generated always as (amount_cents - fee_cents) stored,
  status              text not null default 'pending'
                        check (status in ('pending', 'paid', 'failed', 'refunded', 'expired', 'cancelled')),
  three_d_secure      boolean not null default false,
  spei_clabe          text,
  spei_reference      text,
  due_at              timestamptz,
  failure_code        text,
  raw                 jsonb not null default '{}'::jsonb,
  created_at          timestamptz not null default now(),
  paid_at             timestamptz,
  updated_at          timestamptz not null default now()
);

create index if not exists payments_order_idx on public.payments (order_id);
create index if not exists payments_status_idx on public.payments (status, paid_at);

drop trigger if exists payments_set_updated_at on public.payments;
create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- OpenPay puede mandar el mismo aviso más de una vez: dedupe_key evita procesarlo doble.
create table if not exists public.webhook_events (
  id            bigint generated always as identity primary key,
  provider      text not null default 'openpay',
  dedupe_key    text not null,
  type          text not null,
  payload       jsonb not null,
  received_at   timestamptz not null default now(),
  processed_at  timestamptz,
  error         text,
  unique (provider, dedupe_key)
);

-- ------------------------------------------------------------
-- Horarios bloqueados desde el panel de disponibilidad
-- ------------------------------------------------------------
create table if not exists public.availability_blocks (
  slot_id     text primary key,
  created_at  timestamptz not null default now(),
  note        text
);

-- ------------------------------------------------------------
-- Gastos
-- ------------------------------------------------------------
-- kind:
--   produccion = compras de insumos y empaque. Se registran para saber cuánto sale
--                de la caja, pero en el estado de resultados el costo se toma de la
--                receta de cada producto para no contarlo dos veces.
--   operativo  = gastos del negocio que restan a la utilidad (renta, gasolina…).
--   otro       = movimientos que no entran al estado de resultados.
create table if not exists public.expense_categories (
  slug        text primary key,
  name        text not null,
  kind        text not null check (kind in ('produccion', 'operativo', 'otro')),
  sort_order  integer not null default 0
);

insert into public.expense_categories (slug, name, kind, sort_order) values
  ('insumos',            'Insumos (leche, té, fruta, azúcar…)',   'produccion', 10),
  ('envases_empaque',    'Envases, etiquetas y empaque',          'produccion', 20),
  ('mano_de_obra',       'Mano de obra',                          'operativo',  30),
  ('transporte',         'Gasolina y transporte de entregas',     'operativo',  40),
  ('renta',              'Renta y espacio de producción',         'operativo',  50),
  ('servicios',          'Luz, agua, gas e internet',             'operativo',  60),
  ('marketing',          'Publicidad y contenido',                'operativo',  70),
  ('equipo',             'Equipo, herramientas y mantenimiento',  'operativo',  80),
  ('permisos',           'Permisos, licencias y contabilidad',    'operativo',  90),
  ('impuestos',          'Impuestos',                             'operativo', 100),
  ('otros',              'Otros gastos',                          'operativo', 110),
  ('retiros',            'Retiros del dueño',                     'otro',      120)
on conflict (slug) do nothing;

create table if not exists public.expenses (
  id              uuid primary key default gen_random_uuid(),
  spent_on        date not null default current_date,
  category        text not null references public.expense_categories (slug),
  concept         text not null,
  supplier        text,
  amount_cents    integer not null check (amount_cents >= 0),
  tax_cents       integer not null default 0 check (tax_cents >= 0),
  payment_method  text
                    check (payment_method in ('card', 'spei', 'cash', 'terminal', 'transfer', 'other')),
  receipt_url     text,
  invoice_uuid    text,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint expenses_tax_within_amount check (tax_cents <= amount_cents)
);

create index if not exists expenses_spent_on_idx on public.expenses (spent_on desc);
create index if not exists expenses_category_idx on public.expenses (category);

drop trigger if exists expenses_set_updated_at on public.expenses;
create trigger expenses_set_updated_at
  before update on public.expenses
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Pedidos pendientes de pago que ya vencieron
-- ------------------------------------------------------------
-- Libera el horario de pedidos con tarjeta sin pagar tras p_card_minutes y de
-- pedidos con SPEI sin pagar tras p_spei_hours. Devuelve cuántos expiró.
create or replace function public.expire_stale_orders(
  p_card_minutes integer default 30,
  p_spei_hours   integer default 24
)
returns integer
language plpgsql
as $$
declare
  expired_count integer;
begin
  with stale as (
    update public.orders
       set payment_status = 'expired',
           status = 'cancelled'
     where payment_status = 'pending'
       and status <> 'cancelled'
       and (
         (payment_method = 'card' and created_at < now() - make_interval(mins => p_card_minutes))
         or (payment_method = 'spei' and created_at < now() - make_interval(hours => p_spei_hours))
       )
    returning id
  )
  select count(*) into expired_count from stale;

  update public.payments
     set status = 'expired'
   where status = 'pending'
     and order_id in (select id from public.orders where payment_status = 'expired');

  return expired_count;
end;
$$;

-- ------------------------------------------------------------
-- Reportes
-- ------------------------------------------------------------
-- Estado de resultados mensual.
--   ventas_productos   = subtotal - descuento
--   utilidad_bruta     = ventas_productos - costo_produccion
--   utilidad_neta      = utilidad_bruta + cobro_envios - comisiones - gastos_operativos
create or replace view public.v_monthly_pnl
with (security_invoker = true) as
with paid as (
  select o.id,
         date_trunc('month', coalesce(o.paid_at, o.created_at) at time zone 'America/Chihuahua')::date as month,
         o.subtotal_cents, o.discount_cents, o.delivery_fee_cents, o.total_cents
  from public.orders o
  where o.payment_status = 'paid'
),
sales as (
  select month,
         count(*)::integer                              as orders_count,
         sum(total_cents)::bigint                       as revenue_cents,
         sum(subtotal_cents - discount_cents)::bigint   as product_sales_cents,
         sum(delivery_fee_cents)::bigint                as delivery_income_cents
  from paid
  group by month
),
cogs as (
  select p.month,
         sum(i.quantity::bigint * i.unit_cost_cents)::bigint as production_cost_cents
  from paid p
  join public.order_items i on i.order_id = p.id
  group by p.month
),
fees as (
  select date_trunc('month', coalesce(pay.paid_at, pay.created_at) at time zone 'America/Chihuahua')::date as month,
         sum(pay.fee_cents)::bigint as gateway_fees_cents
  from public.payments pay
  where pay.status = 'paid'
  group by 1
),
opex as (
  select date_trunc('month', e.spent_on::timestamp)::date as month,
         sum(e.amount_cents)::bigint as operating_expenses_cents
  from public.expenses e
  join public.expense_categories c on c.slug = e.category
  where c.kind = 'operativo'
  group by 1
),
months as (
  select month from sales
  union select month from fees
  union select month from opex
)
select m.month,
       coalesce(s.orders_count, 0)                    as orders_count,
       coalesce(s.revenue_cents, 0)                   as revenue_cents,
       coalesce(s.product_sales_cents, 0)             as product_sales_cents,
       coalesce(s.delivery_income_cents, 0)           as delivery_income_cents,
       coalesce(c.production_cost_cents, 0)           as production_cost_cents,
       coalesce(s.product_sales_cents, 0) - coalesce(c.production_cost_cents, 0)
                                                      as gross_profit_cents,
       coalesce(f.gateway_fees_cents, 0)              as gateway_fees_cents,
       coalesce(x.operating_expenses_cents, 0)        as operating_expenses_cents,
       coalesce(s.product_sales_cents, 0) - coalesce(c.production_cost_cents, 0)
         + coalesce(s.delivery_income_cents, 0)
         - coalesce(f.gateway_fees_cents, 0)
         - coalesce(x.operating_expenses_cents, 0)    as net_profit_cents
from months m
left join sales s using (month)
left join cogs c using (month)
left join fees f using (month)
left join opex x using (month)
order by m.month desc;

-- Flujo de efectivo mensual: lo que entró contra todo lo que salió (incluye compras de insumos).
create or replace view public.v_monthly_cashflow
with (security_invoker = true) as
with cash_in as (
  select date_trunc('month', coalesce(o.paid_at, o.created_at) at time zone 'America/Chihuahua')::date as month,
         sum(o.total_cents)::bigint as cash_in_cents
  from public.orders o
  where o.payment_status = 'paid'
  group by 1
),
fees as (
  select date_trunc('month', coalesce(pay.paid_at, pay.created_at) at time zone 'America/Chihuahua')::date as month,
         sum(pay.fee_cents)::bigint as gateway_fees_cents
  from public.payments pay
  where pay.status = 'paid'
  group by 1
),
cash_out as (
  select date_trunc('month', e.spent_on::timestamp)::date as month,
         sum(e.amount_cents)::bigint as expenses_cents
  from public.expenses e
  join public.expense_categories c on c.slug = e.category
  where c.kind <> 'otro'
  group by 1
),
months as (
  select month from cash_in
  union select month from fees
  union select month from cash_out
)
select m.month,
       coalesce(i.cash_in_cents, 0)        as cash_in_cents,
       coalesce(f.gateway_fees_cents, 0)   as gateway_fees_cents,
       coalesce(o.expenses_cents, 0)       as expenses_cents,
       coalesce(i.cash_in_cents, 0) - coalesce(f.gateway_fees_cents, 0) - coalesce(o.expenses_cents, 0)
                                           as net_cash_cents
from months m
left join cash_in i using (month)
left join fees f using (month)
left join cash_out o using (month)
order by m.month desc;

-- Ventas por canal y mes.
create or replace view public.v_monthly_sales_by_channel
with (security_invoker = true) as
select date_trunc('month', coalesce(o.paid_at, o.created_at) at time zone 'America/Chihuahua')::date as month,
       o.channel,
       count(*)::integer           as orders_count,
       sum(o.total_cents)::bigint  as revenue_cents
from public.orders o
where o.payment_status = 'paid'
group by 1, 2
order by 1 desc, 4 desc;

-- Utilidad por producto y presentación (sin repartir descuentos del pedido).
create or replace view public.v_product_margin
with (security_invoker = true) as
select i.product_id,
       i.variant_id,
       max(i.name)                                            as name,
       sum(i.quantity)::integer                               as units_sold,
       sum(i.quantity::bigint * i.unit_price_cents)::bigint   as revenue_cents,
       sum(i.quantity::bigint * i.unit_cost_cents)::bigint    as production_cost_cents,
       sum(i.quantity::bigint * (i.unit_price_cents - i.unit_cost_cents))::bigint as profit_cents,
       case when sum(i.quantity::bigint * i.unit_price_cents) = 0 then null
            else round(100.0 * sum(i.quantity::bigint * (i.unit_price_cents - i.unit_cost_cents))
                       / sum(i.quantity::bigint * i.unit_price_cents), 1)
       end                                                    as margin_pct
from public.order_items i
join public.orders o on o.id = i.order_id and o.payment_status = 'paid'
group by i.product_id, i.variant_id;

-- ------------------------------------------------------------
-- Seguridad: solo el servidor (service_role) toca estas tablas
-- ------------------------------------------------------------
alter table public.customers           enable row level security;
alter table public.orders              enable row level security;
alter table public.order_items         enable row level security;
alter table public.payments            enable row level security;
alter table public.webhook_events      enable row level security;
alter table public.availability_blocks enable row level security;
alter table public.product_cost_items  enable row level security;
alter table public.expense_categories  enable row level security;
alter table public.expenses            enable row level security;

do $$
declare
  rel text;
  role_name text;
begin
  foreach rel in array array[
    'customers', 'orders', 'order_items', 'payments', 'webhook_events',
    'availability_blocks', 'product_cost_items', 'expense_categories', 'expenses',
    'v_monthly_pnl', 'v_monthly_cashflow', 'v_monthly_sales_by_channel', 'v_product_margin'
  ]
  loop
    foreach role_name in array array['anon', 'authenticated']
    loop
      if exists (select 1 from pg_roles where rolname = role_name) then
        execute format('revoke all on public.%I from %I', rel, role_name);
      end if;
    end loop;
  end loop;

  -- Las funciones se pueden ejecutar por defecto desde el rol público: se retira de ahí
  -- y solo se deja a service_role.
  revoke execute on function public.expire_stale_orders(integer, integer) from public;
  revoke execute on function public.unit_cost_cents(text, text) from public;
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.expire_stale_orders(integer, integer) to service_role;
    grant execute on function public.unit_cost_cents(text, text) to service_role;
  end if;
end
$$;
