-- =====================================================================
-- PlayDrop: calificaciones de la tienda (página /calificar).
-- Pegalo en Supabase → SQL Editor → New query → Run. Se corre una sola vez.
-- Cualquiera puede leer y dejar una calificación; nadie puede editar ni borrar
-- las de otros (solo desde el panel de Supabase).
-- =====================================================================

create table public.reviews (
  id         bigserial primary key,
  name       text not null check (char_length(trim(name)) between 1 and 60),
  rating     int not null check (rating between 1 and 5),
  comment    text check (comment is null or char_length(comment) <= 500),
  user_id    uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create index reviews_created_idx on public.reviews (created_at desc);

alter table public.reviews enable row level security;

create policy "reviews: lectura pública" on public.reviews
  for select to anon, authenticated using (true);

-- Se puede dejar una calificación como invitado o con cuenta,
-- pero no a nombre de la cuenta de otra persona
create policy "reviews: cualquiera califica" on public.reviews
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

grant select, insert on public.reviews to anon, authenticated;
grant usage, select on sequence public.reviews_id_seq to anon, authenticated;
