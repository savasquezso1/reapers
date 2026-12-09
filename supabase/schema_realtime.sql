-- Heat Reapers · Tiempo real (Realtime): los cambios de un miembro se ven en vivo en los demás
-- Correr en Supabase → SQL Editor (una sola vez).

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
