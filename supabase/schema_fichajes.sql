-- Heat Reapers · Fichajes (entrar/salir de servicio)
-- Ejecutar en: Proyecto Supabase > SQL Editor > New query > pegar TODO > Run.

create table if not exists public.fichajes (
  id bigint generated always as identity primary key,
  id_miembro text not null,
  nombre text default '',
  tipo text not null,
  created_at timestamptz not null default now()
);

alter table public.fichajes disable row level security;
