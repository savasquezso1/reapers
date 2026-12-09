-- Heat Reapers · v2: tablas nuevas (Inventario, Precios y Perfil)
-- Ejecutar en: Proyecto Supabase > SQL Editor > New query > pegar TODO > Run.
-- Debe terminar exactamente en la última línea (perfil disable row level security;).

create table if not exists public.productos_inventario (
  id bigint primary key,
  nombre text not null,
  categoria text default 'Producto',
  cantidad numeric default 0,
  unidad text default 'un',
  nivel int default 0,
  estado text default 'g',
  emoji text default '🌿',
  imagen text,
  costo numeric default 0,
  proveedor text default '',
  minimo numeric default 0,
  bajo boolean default false,
  origen text default 'base',
  hora text default ''
);

create table if not exists public.categorias_inventario (
  id bigint generated always as identity primary key,
  nombre text not null unique,
  color text default '#ff8a00',
  descripcion text default '',
  base int default 0
);

create table if not exists public.proveedores_inventario (
  id bigint generated always as identity primary key,
  nombre text not null unique,
  emoji text default '🧑‍🌾',
  descripcion text default '',
  telefono text default '',
  activo boolean default true
);

create table if not exists public.movimientos_inventario (
  id bigint primary key,
  tipo text not null,
  producto text not null,
  emoji text default '',
  unidad text default '',
  cantidad numeric default 0,
  costo numeric default 0,
  total numeric default 0,
  proveedor text default '',
  destino text default '',
  motivo text default '',
  fecha text default '',
  notas text default '',
  hora text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.precios (
  codigo text primary key,
  nombre text not null,
  categoria text default '',
  precio_compra numeric default 0,
  precio_venta numeric default 0,
  margen numeric default 0,
  variacion numeric default 0,
  color text default '#8a9a1b'
);

create table if not exists public.perfil (
  id int primary key,
  nombre_corto text default '',
  id_miembro text default '',
  rango text default 'Leader',
  ultima_conexion text default '',
  estado text default 'Activo',
  nombre_completo text default '',
  alias text default '',
  correo text default '',
  discord text default '',
  fecha_ingreso text default '',
  permisos text default 'Administrador',
  foto text
);

alter table public.productos_inventario disable row level security;
alter table public.categorias_inventario disable row level security;
alter table public.proveedores_inventario disable row level security;
alter table public.movimientos_inventario disable row level security;
alter table public.precios disable row level security;
alter table public.perfil disable row level security;
