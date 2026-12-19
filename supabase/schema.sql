-- Heat Reapers · Esquema básico de Supabase
-- Ejecutar en: Proyecto Supabase > SQL Editor > pegar todo > Run.
-- Modo básico/demo: RLS desactivado (la anon key tiene acceso total).
-- Para producción real: activar RLS y usar Supabase Auth.

create table if not exists public.cajas (
  id bigint generated always as identity primary key,
  nombre text not null unique,
  saldo numeric not null default 0,
  color text not null default 'bg-green-500',
  descripcion text not null default ''
);

create table if not exists public.movimientos (
  id bigint primary key,
  tipo text not null,
  descripcion text not null,
  caja text not null,
  fecha text not null default '',
  monto numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.ventas (
  id bigint primary key,
  producto text not null,
  emoji text default '',
  categoria text default '',
  cliente text default '',
  cantidad numeric default 0,
  unidad text default '',
  precio numeric default 0,
  total numeric default 0,
  pago text default 'Dinero sucio',
  fecha text default '',
  hora text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.gastos (
  id bigint primary key,
  descripcion text not null,
  categoria text default '',
  caja text default '',
  monto numeric default 0,
  proveedor text default '',
  fecha text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.robos (
  id bigint primary key,
  tipo text not null,
  n int not null default 2,
  armas text[] default '{}',
  policia boolean default false,
  botin numeric default 0,
  registrado_por text default '',
  participantes text[] default '{}',
  objetos jsonb default '[]',
  fecha text default '',
  foto text
);

create table if not exists public.cultivos_boveda (
  id bigint primary key,
  producto text not null,
  calidad text not null,
  elaborado numeric default 0,
  retirado numeric default 0,
  vendido numeric default 0,
  emoji text default '🌿',
  imagen text
);

alter table public.cajas disable row level security;
alter table public.movimientos disable row level security;
alter table public.ventas disable row level security;
alter table public.gastos disable row level security;
alter table public.robos disable row level security;
alter table public.cultivos_boveda disable row level security;

-- ===== Datos iniciales (los mismos de ejemplo de la app) =====

insert into public.cajas (nombre, saldo, color, descripcion) values
  ('Caja General', 140000000, 'bg-green-500', 'Caja principal de la banda.'),
  ('Cultivos', 35420000, 'bg-orange-400', 'Insumos y operación de cultivos.'),
  ('Operaciones', 28500000, 'bg-green-500', 'Equipamiento, transporte y gastos operativos.')
on conflict (nombre) do nothing;

insert into public.movimientos (id, tipo, descripcion, caja, fecha, monto, created_at) values
  (1, 'in', 'Venta: OG Kush (5.0 kg)', 'Caja General', 'Hoy, 14:17', 3250000, now()),
  (2, 'out', 'Compra: Fertilizante (10 L)', 'Cultivos', 'Hoy, 09:30', -420000, now() - interval '5 hours'),
  (3, 'in', 'Venta: Purple Haze (3.5 kg)', 'Caja General', 'Ayer, 20:10', 2450000, now() - interval '10 hours'),
  (4, 'out', 'Compra: Sustrato (50 kg)', 'Cultivos', 'Ayer, 16:20', -580000, now() - interval '15 hours'),
  (5, 'tr', 'Transferencia a Caja Cultivos', 'Caja General', 'Ayer, 11:40', -5000000, now() - interval '20 hours'),
  (6, 'in', 'Venta: Blue Dream (3.0 kg)', 'Caja General', 'Ayer, 10:05', 1800000, now() - interval '25 hours'),
  (7, 'out', 'Pago: Luces LED (600W)', 'Operaciones', '05 Dic, 18:44', -1500000, now() - interval '30 hours'),
  (8, 'in', 'Aporte: Sergio #001', 'Caja General', '05 Dic, 12:20', 500000, now() - interval '35 hours'),
  (9, 'out', 'Compra: Macetas (20 L) x20', 'Cultivos', '04 Dic, 16:15', -350000, now() - interval '40 hours'),
  (10, 'tr', 'Transferencia a Caja Operaciones', 'Caja General', '04 Dic, 09:00', -2000000, now() - interval '45 hours'),
  (11, 'in', 'Venta: White Widow (2.0 kg)', 'Caja General', '03 Dic, 19:30', 1300000, now() - interval '50 hours'),
  (12, 'out', 'Pago: Transporte', 'Operaciones', '03 Dic, 15:10', -250000, now() - interval '55 hours'),
  (13, 'out', 'Compra: Bolsas Ziploc x100', 'Operaciones', '02 Dic, 11:25', -150000, now() - interval '60 hours'),
  (14, 'in', 'Venta: Gelato 41 (1.5 kg)', 'Caja General', '02 Dic, 10:02', 1050000, now() - interval '65 hours')
on conflict (id) do nothing;

insert into public.ventas (id, producto, emoji, categoria, cliente, cantidad, unidad, precio, total, pago, fecha, hora, created_at) values
  (1001, 'Bolsas Ziploc (1 kg)', '🛍️', 'Empaque', 'Cliente #005', 20, 'und', 150, 3000, 'Dinero sucio', '08/12/2026', '14:27', now()),
  (1002, 'Macetas (20 L)', '🪴', 'Material', 'Cliente #001', 3, 'und', 3500, 10500, 'Dinero sucio', '08/12/2026', '11:03', now() - interval '5 hours'),
  (1003, 'Fertilizante (10 L)', '🧴', 'Insumo', 'Cliente #002', 2, 'und', 45000, 90000, 'Dinero sucio', '07/12/2026', '20:18', now() - interval '10 hours'),
  (1004, 'Luces LED (600W)', '💡', 'Equipamiento', 'Cliente #003', 1, 'und', 150000, 150000, 'Dinero sucio', '07/12/2026', '17:40', now() - interval '15 hours'),
  (1005, 'Papel de Filtro', '📄', 'Empaque', 'Cliente #004', 10, 'und', 80, 800, 'Dinero sucio', '06/12/2026', '12:05', now() - interval '20 hours')
on conflict (id) do nothing;

insert into public.gastos (id, descripcion, categoria, caja, monto, proveedor, fecha, created_at) values
  (2001, 'Fertilizante (10 L)', 'Insumos de Cultivo', 'Cultivos', 420000, 'Grow Supplies', 'Hoy, 09:30', now()),
  (2002, 'Sustrato (50 kg)', 'Insumos de Cultivo', 'Cultivos', 580000, 'AgroTotal', 'Ayer, 16:20', now() - interval '5 hours'),
  (2003, 'Herramientas de poda', 'Equipamiento', 'Operaciones', 230000, 'EcoPack', 'Ayer, 14:22', now() - interval '10 hours'),
  (2004, 'Transporte de insumos', 'Transporte', 'Operaciones', 840000, 'TransLog', 'Ayer, 10:15', now() - interval '15 hours'),
  (2005, 'Iluminación LED (600W)', 'Equipamiento', 'Operaciones', 1250000, 'Grow Supplies', '05 Dic, 11:05', now() - interval '20 hours'),
  (2006, 'Macetas (20 L) x20', 'Insumos de Cultivo', 'Cultivos', 350000, 'EcoPack', '05 Dic, 09:40', now() - interval '25 hours'),
  (2007, 'Bolsas Ziploc x100', 'Operaciones', 'Caja General', 150000, 'EcoPack', '04 Dic, 16:05', now() - interval '30 hours'),
  (2008, 'Pago de energía eléctrica', 'Operaciones', 'Caja General', 620000, '', '04 Dic, 08:00', now() - interval '35 hours'),
  (2009, 'Fertilizante foliar', 'Insumos de Cultivo', 'Cultivos', 310000, 'AgroTotal', '03 Dic, 15:30', now() - interval '40 hours'),
  (2010, 'Transporte de cosecha', 'Transporte', 'Operaciones', 450000, 'TransLog', '03 Dic, 12:10', now() - interval '45 hours'),
  (2011, 'Ventiladores', 'Equipamiento', 'Operaciones', 780000, 'Grow Supplies', '02 Dic, 17:45', now() - interval '50 hours'),
  (2012, 'Sustrato premium', 'Insumos de Cultivo', 'Cultivos', 520000, 'AgroTotal', '02 Dic, 10:20', now() - interval '55 hours')
on conflict (id) do nothing;

insert into public.robos (id, tipo, n, armas, policia, botin, registrado_por, participantes, objetos, fecha) values
  (8, 'Joyería', 4, ARRAY['Subfusil','Pistola'], false, 5200000, 'HRP001', ARRAY['HRP001','HRP004','HRP007','HRP012'], '[{"nombre":"Caja registradora","cantidad":1},{"nombre":"Relojes de lujo","cantidad":4},{"nombre":"Dúctape","cantidad":2}]'::jsonb, 'Hoy, 02:14'),
  (7, 'Tienda 24/7', 2, ARRAY['Pistola'], false, 640000, 'HRP004', ARRAY['HRP004','HRP009'], '[{"nombre":"Caja registradora","cantidad":1},{"nombre":"Botellas de alcohol","cantidad":8}]'::jsonb, 'Ayer, 23:40'),
  (6, 'Banco', 5, ARRAY['Fusil','Escopeta'], true, 0, 'HRP002', ARRAY['HRP002','HRP003','HRP005','HRP008','HRP011'], '[]'::jsonb, 'Ayer, 21:05'),
  (5, 'Camión blindado', 4, ARRAY['Fusil','Subfusil'], false, 7800000, 'HRP001', ARRAY['HRP001','HRP006','HRP010','HRP013'], '[{"nombre":"Dúctape","cantidad":3},{"nombre":"Cargador de efectivo","cantidad":1}]'::jsonb, '29 Nov, 01:30'),
  (4, 'Licorería', 2, ARRAY['Pistola'], false, 380000, 'HRP007', ARRAY['HRP007','HRP014'], '[{"nombre":"Botellas de alcohol","cantidad":12}]'::jsonb, '28 Nov, 22:10'),
  (3, 'Cajero', 1, ARRAY['Sin armas'], true, 90000, 'HRP009', ARRAY['HRP009'], '[]'::jsonb, '27 Nov, 20:45'),
  (2, 'Vivienda', 3, ARRAY['Cuerpo a cuerpo','Pistola'], false, 1150000, 'HRP004', ARRAY['HRP004','HRP001','HRP015'], '[{"nombre":"Caja registradora","cantidad":1},{"nombre":"Dúctape","cantidad":1}]'::jsonb, '26 Nov, 03:20'),
  (1, 'Tienda 24/7', 2, ARRAY['Escopeta'], false, 520000, 'HRP006', ARRAY['HRP006','HRP002'], '[{"nombre":"Botellas de alcohol","cantidad":6}]'::jsonb, '25 Nov, 23:55')
on conflict (id) do nothing;

insert into public.cultivos_boveda (id, producto, calidad, elaborado, retirado, vendido, emoji, imagen) values
  (1, 'OG Kush', 'Legendario', 2450, 1200, 1005, '🌿', null),
  (2, 'Purple Haze', 'Raro', 1500, 900, 504, '🍇', null),
  (3, 'Blue Dream', 'Épico', 2000, 1100, 580, '🌿', null),
  (4, 'White Widow', 'Raro', 1600, 1000, 420, '🥦', null),
  (5, 'Northern Lights', 'Normal', 1200, 760, 300, '🌿', null),
  (6, 'Gelato 41', 'Épico', 900, 520, 300, '🍨', null)
on conflict (id) do nothing;

-- ===== v2: Inventario, Precios y Perfil =====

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

-- ===== v3: Usuarios y roles (login) =====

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

-- ===== v5: Auditoría (quién registró/vendió) + perfil por usuario =====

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

alter table public.perfil add column if not exists id_miembro text;
update public.perfil set id_miembro = 'HRP001' where id_miembro is null;
create unique index if not exists perfil_id_miembro_key on public.perfil(id_miembro);

-- ===== v4: Fichajes (entrar/salir de servicio) =====

create table if not exists public.fichajes (
  id bigint generated always as identity primary key,
  id_miembro text not null,
  nombre text default '',
  tipo text not null,
  created_at timestamptz not null default now()
);

alter table public.fichajes disable row level security;

-- ===== v6: Robos — foto del registro =====

alter table public.robos add column if not exists foto text;

-- ===== v7: Rangos creados por el admin (desplegable en Usuarios) =====

create table if not exists public.rangos (
  nombre text primary key,
  creado timestamptz not null default now()
);

alter table public.rangos disable row level security;

insert into public.rangos (nombre) values ('Leader'), ('Capitana'), ('Soldado'), ('Miembro') on conflict (nombre) do nothing;

-- ===== v8: DB-first — IDs generados por la base + ajuste atómico de saldos =====

do $$ begin
  if not exists (select 1 from pg_attribute where attrelid = 'public.movimientos'::regclass and attname = 'id' and attidentity = '') then
    execute 'alter table public.movimientos alter column id add generated by default as identity';
  end if;
end $$;
select setval(pg_get_serial_sequence('public.movimientos', 'id'), coalesce((select max(id) from public.movimientos), 0) + 1, false);

do $$ begin
  if not exists (select 1 from pg_attribute where attrelid = 'public.ventas'::regclass and attname = 'id' and attidentity = '') then
    execute 'alter table public.ventas alter column id add generated by default as identity';
  end if;
end $$;
select setval(pg_get_serial_sequence('public.ventas', 'id'), coalesce((select max(id) from public.ventas), 0) + 1, false);

do $$ begin
  if not exists (select 1 from pg_attribute where attrelid = 'public.gastos'::regclass and attname = 'id' and attidentity = '') then
    execute 'alter table public.gastos alter column id add generated by default as identity';
  end if;
end $$;
select setval(pg_get_serial_sequence('public.gastos', 'id'), coalesce((select max(id) from public.gastos), 0) + 1, false);

do $$ begin
  if not exists (select 1 from pg_attribute where attrelid = 'public.movimientos_inventario'::regclass and attname = 'id' and attidentity = '') then
    execute 'alter table public.movimientos_inventario alter column id add generated by default as identity';
  end if;
end $$;
select setval(pg_get_serial_sequence('public.movimientos_inventario', 'id'), coalesce((select max(id) from public.movimientos_inventario), 0) + 1, false);

do $$ begin
  if not exists (select 1 from pg_attribute where attrelid = 'public.productos_inventario'::regclass and attname = 'id' and attidentity = '') then
    execute 'alter table public.productos_inventario alter column id add generated by default as identity';
  end if;
end $$;
select setval(pg_get_serial_sequence('public.productos_inventario', 'id'), coalesce((select max(id) from public.productos_inventario), 0) + 1, false);

create or replace function public.ajustar_saldo_caja(p_nombre text, p_monto numeric)
returns numeric
language sql
security definer
set search_path = public
as $$
  update public.cajas set saldo = coalesce(saldo, 0) + p_monto where nombre = p_nombre returning saldo;
$$;

grant execute on function public.ajustar_saldo_caja(text, numeric) to anon, authenticated;

-- ===== v11: Robo atómico (robo + movimiento + saldo en una transacción) =====

do $$ begin
  if not exists (select 1 from pg_attribute where attrelid = 'public.robos'::regclass and attname = 'id' and attidentity = '') then
    execute 'alter table public.robos alter column id add generated by default as identity';
  end if;
end $$;
select setval(pg_get_serial_sequence('public.robos', 'id'), coalesce((select max(id) from public.robos), 0) + 1, false);

create or replace function public.registrar_robo(
  p_tipo text,
  p_n int,
  p_armas text[],
  p_policia boolean,
  p_botin numeric,
  p_registrado_por text,
  p_registrado_nombre text,
  p_participantes text[],
  p_objetos jsonb,
  p_fecha text,
  p_foto text
)
returns public.robos
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.robos;
begin
  insert into public.robos (tipo, n, armas, policia, botin, registrado_por, participantes, objetos, fecha, foto)
  values (p_tipo, coalesce(p_n, 1), coalesce(p_armas, '{}'), coalesce(p_policia, false), coalesce(p_botin, 0),
          coalesce(p_registrado_por, ''), coalesce(p_participantes, '{}'), coalesce(p_objetos, '[]'::jsonb), coalesce(p_fecha, ''), p_foto)
  returning * into r;

  if not coalesce(p_policia, false) and coalesce(p_botin, 0) > 0 then
    insert into public.movimientos (tipo, descripcion, caja, fecha, monto, usuario, nombre_usuario)
    values ('in',
            'Robo: ' || p_tipo || ' (R-' || lpad(r.id::text, 3, '0') || ')',
            'Caja General',
            coalesce(p_fecha, ''),
            p_botin,
            coalesce(p_registrado_por, ''),
            coalesce(nullif(p_registrado_nombre, ''), p_registrado_por, ''));

    update public.cajas
       set saldo = coalesce(saldo, 0) + p_botin
     where nombre = 'Caja General';
  end if;

  return r;
end;
$$;

grant execute on function public.registrar_robo(text, int, text[], boolean, numeric, text, text, text[], jsonb, text, text) to anon, authenticated;

-- Solo la función puede mover saldos: el UPDATE directo queda bloqueado para la app
revoke update on public.cajas from anon, authenticated;
revoke update on public.cajas from public;
grant select, insert on public.cajas to anon, authenticated;

-- ===== v10: Elementos de robo vendibles a NPC (precios $40) =====

insert into public.precios (codigo, nombre, categoria, precio_compra, precio_venta, margen, variacion, color) values
  ('ELRO-01', 'Ropa', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-02', 'Zapatos', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-03', 'Tijeras de peluquero', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-04', 'Máquina de tatuar', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-05', 'Accesorios', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-06', 'Teléfono negro', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-07', 'Teléfono blanco', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-08', 'Fitbit', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-09', 'Caja registradora', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00'),
  ('ELRO-10', 'Chaleco salvavidas', 'Elementos de robo', 0, 40, 0, 0, '#ff6a00')
on conflict (codigo) do nothing;

-- ===== v9: Tiempo real (publicación para que los cambios de un miembro se vean en vivo en los demás) =====

do $$
declare
  t text;
begin
  foreach t in array array[
    'cajas', 'movimientos', 'ventas', 'gastos', 'robos', 'cultivos_boveda',
    'productos_inventario', 'movimientos_inventario', 'categorias_inventario',
    'proveedores_inventario', 'precios', 'usuarios', 'rangos', 'fichajes', 'perfil'
  ] loop
    begin
      execute format('alter table public.%I replica identity full', t);
    exception when others then null;
    end;
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
