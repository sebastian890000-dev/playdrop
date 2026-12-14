-- =====================================================================
-- PlayDrop: actualización (después de schema.sql, seed.sql y reviews.sql).
-- Pegalo entero en Supabase → SQL Editor → New query → Run. Una sola vez.
--
--   1. Calificaciones con nombre y apellido por separado.
--   2. Una sola calificación por apellido.
--   3. El admin puede ver, editar y borrar calificaciones.
--   4. El público solo ve el nombre y la inicial del apellido.
--   5. El admin puede eliminar juegos (las ventas quedan en el historial).
-- =====================================================================

-- ---------- 1. Nombre y apellido ----------

alter table public.reviews add column first_name text, add column last_name text;

-- Las calificaciones que ya existen: la última palabra pasa a ser el apellido
-- ("Franz Dylan Maldonado" → "Franz Dylan" + "Maldonado"). Si el nombre era de
-- una sola palabra, el apellido queda vacío; el admin lo puede completar.
update public.reviews set
  first_name = case when trim(name) ~ '\s' then regexp_replace(trim(name), '\s+\S+$', '') else trim(name) end,
  last_name  = case when trim(name) ~ '\s' then regexp_replace(trim(name), '^.*\s', '') else '' end;

alter table public.reviews
  alter column first_name set not null,
  alter column last_name set not null,
  drop column name;

-- Las reglas valen para las calificaciones nuevas y las que se editen
alter table public.reviews
  add constraint reviews_first_name_len check (char_length(trim(first_name)) between 1 and 40) not valid,
  add constraint reviews_last_name_len check (char_length(trim(last_name)) between 1 and 40) not valid;

-- Inicial del apellido, que es lo único del apellido que ve el público
alter table public.reviews add column last_initial text generated always as (upper(left(trim(last_name), 1))) stored;

-- ---------- 2. Una calificación por apellido ----------

-- "Maldonado", " maldonado " y "MALDONADO" cuentan como el mismo apellido, con o sin tildes
create or replace function public.surname_key(p text) returns text
language sql immutable set search_path = public as $$
  select translate(lower(regexp_replace(trim(p), '\s+', ' ', 'g')), 'áàäâéèëêíìïîóòöôúùüûñç', 'aaaaeeeeiiiioooouuuunc');
$$;

create or replace function public.reviews_one_per_surname() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and public.surname_key(new.last_name) = public.surname_key(old.last_name) then
    return new;
  end if;
  -- Evita que dos personas con el mismo apellido entren a la vez
  perform pg_advisory_xact_lock(hashtext('reviews:' || public.surname_key(new.last_name)));
  if exists (
    select 1 from public.reviews
    where public.surname_key(last_name) = public.surname_key(new.last_name) and id <> new.id
  ) then
    raise exception 'Ya hay una calificación de alguien con el apellido %. Solo se permite una por apellido.', initcap(trim(new.last_name))
      using errcode = '23505';
  end if;
  return new;
end $$;

create trigger reviews_one_per_surname
  before insert or update of last_name on public.reviews
  for each row execute function public.reviews_one_per_surname();

-- ---------- 3 y 4. Permisos ----------

-- El público ve el nombre, la inicial del apellido, las estrellas y el comentario
revoke select, insert on public.reviews from anon, authenticated;
grant select (id, first_name, last_initial, rating, comment, created_at) on public.reviews to anon, authenticated;
grant insert (first_name, last_name, rating, comment) on public.reviews to anon, authenticated;

-- El admin edita y borra
grant update (first_name, last_name, rating, comment), delete on public.reviews to authenticated;
create policy "reviews: admin edita" on public.reviews for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "reviews: admin borra" on public.reviews for delete to authenticated
  using (public.is_admin());

-- El admin ve el apellido completo (para el panel y el CSV)
create or replace function public.admin_reviews()
returns table (id bigint, first_name text, last_name text, rating int, comment text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo el administrador puede ver esto.'; end if;
  return query
    select r.id, r.first_name, r.last_name, r.rating, r.comment, r.created_at
    from public.reviews r
    order by r.created_at desc;
end $$;

-- ---------- 5. Eliminar juegos ----------

-- Las ventas guardan una copia del nombre, la consola, el precio y los códigos.
-- Si se elimina el juego, la venta queda en el historial sin el enlace al juego.
-- Sus códigos sin vender se borran con el juego.
alter table public.order_items alter column game_id drop not null;
alter table public.order_items drop constraint order_items_game_id_fkey;
alter table public.order_items
  add constraint order_items_game_id_fkey foreign key (game_id) references public.games on delete set null;
