-- =====================================================================
-- PlayDrop: tablas, reglas de seguridad (RLS) y funciones.
-- Pegalo entero en Supabase → SQL Editor → New query → Run.
-- Después corré seed.sql para cargar el catálogo y los códigos.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tablas ----------

create table public.games (
  id          text primary key,
  title       text not null,
  kind        text not null default 'game' check (kind in ('game', 'giftcard')),
  platform    text not null,
  genre       text not null,
  price       numeric(10, 2) not null check (price > 0),
  old_price   numeric(10, 2) check (old_price is null or old_price > price),
  rating      numeric,
  description text not null default '',
  image       text,
  custom      boolean not null default false,  -- agregado desde el panel
  sort        int not null default 0,          -- orden del catálogo (popularidad)
  created_at  timestamptz not null default now()
);

create table public.profiles (
  id         uuid primary key references auth.users on delete cascade,
  name       text not null default '',
  username   text unique,                      -- solo el admin entra con usuario
  role       text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table public.orders (
  id         text primary key,
  created_at timestamptz not null default now(),
  email      text not null,
  user_id    uuid references auth.users on delete set null,  -- null = invitado
  total      numeric(10, 2) not null default 0,
  simulated  boolean not null default false
);

create table public.order_items (
  id       bigserial primary key,
  order_id text not null references public.orders on delete cascade,
  game_id  text not null references public.games,
  title    text not null,
  platform text not null,
  kind     text not null,
  qty      int not null check (qty > 0),
  price    numeric(10, 2) not null,
  codes    text[] not null default '{}'
);

-- Cada código es una unidad de stock. sold_at = null → disponible.
create table public.codes (
  id         bigserial primary key,
  game_id    text not null references public.games on delete cascade,
  code       text not null unique,
  order_id   text references public.orders on delete set null,
  sold_at    timestamptz,
  created_at timestamptz not null default now()
);

create index codes_available_idx on public.codes (game_id) where sold_at is null;
create index order_items_order_idx on public.order_items (order_id);
create index orders_user_idx on public.orders (user_id);

-- ---------- Seguridad ----------

alter table public.games       enable row level security;
alter table public.profiles    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.codes       enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Juegos: todos los ven, solo el admin los edita
create policy "games: lectura pública" on public.games for select to anon, authenticated using (true);
create policy "games: admin escribe" on public.games for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Perfiles: cada uno ve el suyo; el admin ve todos
create policy "profiles: el propio o admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- Pedidos: cada cliente ve los suyos; el admin ve todos. Se crean solo con place_order().
create policy "orders: los propios o admin" on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "order_items: de pedidos visibles" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

-- Códigos: solo el admin (nadie más puede leerlos sin comprar)
create policy "codes: solo admin" on public.codes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.games to anon, authenticated;
grant insert, update, delete on public.games to authenticated;
grant select on public.profiles to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant select, insert, update, delete on public.codes to authenticated;
grant usage, select on sequence public.codes_id_seq to authenticated;

-- ---------- Perfil automático al registrarse ----------

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Códigos ----------

-- Código aleatorio con el formato de cada consola, sin O, I, 0 ni 1
create or replace function public.make_code(p_platform text) returns text
language plpgsql volatile set search_path = public as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  groups int[] := case p_platform
    when 'xbox' then array[5, 5, 5, 5, 5]
    when 'nintendo' then array[4, 4, 4, 4]
    when 'ps5' then array[4, 4, 4]
    when 'ps4' then array[4, 4, 4]
    else array[4, 4, 4, 4] end;
  b bytea := extensions.gen_random_bytes(25);
  result text := '';
  g int;
  k int := 0;
begin
  foreach g in array groups loop
    if result <> '' then result := result || '-'; end if;
    for i in 1..g loop
      result := result || substr(alphabet, (get_byte(b, k) & 31) + 1, 1);
      k := k + 1;
    end loop;
  end loop;
  return result;
end $$;

-- Stock disponible por juego (público: no muestra los códigos)
create or replace function public.game_stock() returns table (game_id text, available int)
language sql stable security definer set search_path = public as $$
  select g.id, count(c.id)::int
  from public.games g
  left join public.codes c on c.game_id = g.id and c.sold_at is null
  where g.kind = 'game'
  group by g.id;
$$;

-- Unidades vendidas por juego (público: para "Más vendidos")
create or replace function public.units_sold() returns table (game_id text, units int)
language sql stable security definer set search_path = public as $$
  select game_id, sum(qty)::int from public.order_items group by game_id;
$$;

-- ---------- Compra ----------

-- Crea el pedido y entrega un código por unidad, todo junto o nada.
-- "for update skip locked" evita que dos compras simultáneas se lleven el mismo código.
-- Los precios salen de la base, no de lo que mande el navegador.
-- p_items: [{"id": "fc-26-ps5", "qty": 1}, ...]
create or replace function public.place_order(p_items jsonb, p_email text, p_order_id text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_id text := coalesce(nullif(p_order_id, ''), 'PD-' || upper(to_hex((extract(epoch from clock_timestamp()) * 1000)::bigint)));
  v_user uuid := case when public.is_admin() then null else auth.uid() end;
  v_total numeric := 0;
  v_codes text[];
  it jsonb;
  g public.games%rowtype;
  q int;
begin
  if p_email is null or p_email !~ '^\S+@\S+\.\S+$' then
    raise exception 'Ingresá un email válido para recibir tus códigos.';
  end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'El carrito está vacío.';
  end if;
  if exists (select 1 from public.orders where id = v_id) then
    v_id := v_id || '-' || upper(substr(md5(random()::text), 1, 4));
  end if;

  insert into public.orders (id, email, user_id) values (v_id, lower(p_email), v_user);

  for it in select * from jsonb_array_elements(p_items) loop
    select * into g from public.games where id = it ->> 'id';
    if not found then raise exception 'Hay un producto que ya no está en la tienda.'; end if;
    q := (it ->> 'qty')::int;
    if q is null or q < 1 or q > 20 then raise exception 'Cantidad inválida para %.', g.title; end if;

    v_codes := '{}';
    if g.kind = 'game' then
      with picked as (
        select id from public.codes
        where game_id = g.id and sold_at is null
        order by id
        limit q
        for update skip locked
      ), upd as (
        update public.codes c set sold_at = now(), order_id = v_id
        from picked where c.id = picked.id
        returning c.code
      )
      select coalesce(array_agg(code), '{}') into v_codes from upd;

      if coalesce(array_length(v_codes, 1), 0) < q then
        raise exception 'No quedan suficientes códigos de %.', g.title;
      end if;
    end if;

    insert into public.order_items (order_id, game_id, title, platform, kind, qty, price, codes)
    values (v_id, g.id, g.title, g.platform, g.kind, q, g.price, v_codes);
    v_total := v_total + q * g.price;
  end loop;

  update public.orders set total = v_total where id = v_id;

  return (
    select jsonb_build_object(
      'id', o.id, 'date', o.created_at, 'email', o.email, 'account', o.user_id is not null, 'total', o.total,
      'items', (select jsonb_agg(jsonb_build_object(
        'id', i.game_id, 'title', i.title, 'platform', i.platform, 'kind', i.kind,
        'qty', i.qty, 'price', i.price, 'codes', i.codes) order by i.id)
        from public.order_items i where i.order_id = o.id))
    from public.orders o where o.id = v_id
  );
end $$;

-- ---------- Funciones del panel admin ----------

-- Reemplaza los códigos disponibles de un juego (los vendidos no se tocan)
create or replace function public.set_game_codes(p_game text, p_codes text[]) returns int
language plpgsql security definer set search_path = public as $$
declare clash text;
begin
  if not public.is_admin() then raise exception 'Solo el administrador puede cambiar códigos.'; end if;
  select string_agg(code, ', ') into clash from (
    select code from public.codes
    where code = any(p_codes) and (game_id <> p_game or sold_at is not null)
    limit 3
  ) x;
  if clash is not null then
    raise exception 'Estos códigos ya existen en otro juego o ya se vendieron: %', clash;
  end if;
  delete from public.codes where game_id = p_game and sold_at is null and not (code = any(p_codes));
  insert into public.codes (game_id, code)
  select distinct p_game, c from unnest(p_codes) as c
  on conflict (code) do nothing;
  return (select count(*) from public.codes where game_id = p_game and sold_at is null);
end $$;

-- Agrega p_n códigos nuevos a cada juego
create or replace function public.restock_all(p_n int) returns int
language plpgsql security definer set search_path = public as $$
declare total int := 0; added int; g record;
begin
  if not public.is_admin() then raise exception 'Solo el administrador puede reponer stock.'; end if;
  if p_n < 1 or p_n > 200 then raise exception 'Elegí entre 1 y 200 códigos.'; end if;
  for g in select id, platform from public.games where kind = 'game' loop
    insert into public.codes (game_id, code)
    select g.id, public.make_code(g.platform) from generate_series(1, p_n)
    on conflict (code) do nothing;
    get diagnostics added = row_count;
    total := total + added;
  end loop;
  return total;
end $$;

-- Ventas de prueba de los últimos 30 días. Usan códigos reales y quedan guardadas.
-- Ya no tiene botón en el panel; la función queda por si se necesitan más ventas de prueba.
-- Los juegos más arriba en el catálogo salen más seguido (peso 1 / (sort + 3)).
create or replace function public.simulate_sales(p_n int) returns int
language plpgsql security definer set search_path = public as $$
declare
  made int := 0;
  g record;
  q int;
  d timestamptz;
  v_id text;
  v_codes text[];
begin
  if not public.is_admin() then raise exception 'Solo el administrador puede simular ventas.'; end if;
  for n in 1..least(greatest(p_n, 0), 500) loop
    select ga.id, ga.title, ga.platform, ga.kind, ga.price into g
    from public.games ga
    where ga.kind = 'game'
      and exists (select 1 from public.codes c where c.game_id = ga.id and c.sold_at is null)
    order by -ln(1 - random()) * (ga.sort + 3)
    limit 1;
    exit when not found;

    q := case when random() < 0.85 then 1 else 2 end;
    d := now() - random() * interval '30 days';
    v_id := 'PD-SIM-' || upper(to_hex((extract(epoch from d) * 1000)::bigint)) || n;

    insert into public.orders (id, created_at, email, simulated)
    values (v_id, d, 'cliente' || (100 + floor(random() * 900))::int || '@ejemplo.com', true);

    with picked as (
      select id from public.codes where game_id = g.id and sold_at is null order by id limit q for update skip locked
    ), upd as (
      update public.codes c set sold_at = d, order_id = v_id from picked where c.id = picked.id returning c.code
    )
    select coalesce(array_agg(code), '{}') into v_codes from upd;
    q := coalesce(array_length(v_codes, 1), 0);

    insert into public.order_items (order_id, game_id, title, platform, kind, qty, price, codes)
    values (v_id, g.id, g.title, g.platform, g.kind, q, g.price, v_codes);
    update public.orders set total = q * g.price where id = v_id;
    made := made + 1;
  end loop;
  return made;
end $$;

-- El admin entra con su usuario ("pardo"): esto devuelve el email de esa cuenta.
-- Solo responde para cuentas con rol admin.
create or replace function public.login_email(p_username text) returns text
language sql stable security definer set search_path = public as $$
  select u.email from public.profiles p join auth.users u on u.id = p.id
  where p.username = lower(trim(p_username)) and p.role = 'admin';
$$;

-- Funciones internas: nadie las llama desde la API
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.make_code(text) from public, anon, authenticated;
