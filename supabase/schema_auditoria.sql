-- Heat Reapers · Auditoría (quién registró/vendió) + perfil por usuario
-- Ejecutar en: Proyecto Supabase > SQL Editor > New query > pegar TODO > Run.

alter table public.ventas add column if not exists registrado_por text default '';
alter table public.ventas add column if not exists registrado_nombre text default '';

alter table public.gastos add column if not exists registrado_por text default '';
alter table public.gastos add column if not exists registrado_nombre text default '';

alter table public.movimientos add column if not exists usuario text default '';
alter table public.movimientos add column if not exists nombre_usuario text default '';

alter table public.movimientos_inventario add column if not exists usuario text default '';
alter table public.movimientos_inventario add column if not exists nombre_usuario text default '';

alter table public.productos_inventario add column if not exists registrado_por text default '';
alter table public.productos_inventario add column if not exists registrado_nombre text default '';

-- Perfil por miembro (una fila por id_miembro)
alter table public.perfil add column if not exists id_miembro text;
update public.perfil set id_miembro = 'HRP001' where id_miembro is null;
create unique index if not exists perfil_id_miembro_key on public.perfil(id_miembro);
