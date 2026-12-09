-- Heat Reapers · Rangos creados por el admin
-- Correr en Supabase → SQL Editor. Crea la tabla de rangos (los que se crean
-- desde Usuarios quedan guardados aquí y salen en el desplegable de rango).

create table if not exists public.rangos (
  nombre text primary key,
  creado timestamptz not null default now()
);

alter table public.rangos disable row level security;

insert into public.rangos (nombre) values ('Leader'), ('Capitana'), ('Soldado'), ('Miembro') on conflict (nombre) do nothing;
