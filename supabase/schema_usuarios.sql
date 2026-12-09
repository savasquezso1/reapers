-- Heat Reapers · Usuarios y roles (login)
-- Ejecutar en: Proyecto Supabase > SQL Editor > New query > pegar TODO > Run.
-- Demo: contraseñas en texto plano. Para producción: migrar a Supabase Auth.

create table if not exists public.usuarios (
  id_miembro text primary key,
  nombre text not null default '',
  rol text not null default 'miembro',
  password text not null default '',
  rango text default ''
);

alter table public.usuarios disable row level security;

insert into public.usuarios (id_miembro, nombre, rol, password, rango) values
  ('HRP001', 'Sergio Vásquez', 'admin', '1234', 'Leader'),
  ('HRP014', 'Mara', 'miembro', '1234', 'Capitana'),
  ('HRP007', 'Dante', 'miembro', '1234', 'Soldado'),
  ('HRP022', 'Luna', 'miembro', '1234', 'Soldado')
on conflict (id_miembro) do nothing;
