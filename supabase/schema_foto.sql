-- Heat Reapers · Bucket de fotos (perfil)
-- Ejecutar en: Proyecto Supabase > SQL Editor > New query > pegar TODO > Run.
-- Modo básico: lectura pública del bucket; subida/borrado abiertos para la anon key.

insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', true)
on conflict (id) do nothing;

drop policy if exists "fotos_lectura_publica" on storage.objects;
drop policy if exists "fotos_subida_anon" on storage.objects;
drop policy if exists "fotos_actualizar_anon" on storage.objects;
drop policy if exists "fotos_borrar_anon" on storage.objects;

create policy "fotos_lectura_publica" on storage.objects
  for select using (bucket_id = 'fotos');

create policy "fotos_subida_anon" on storage.objects
  for insert with check (bucket_id = 'fotos');

create policy "fotos_actualizar_anon" on storage.objects
  for update using (bucket_id = 'fotos');

create policy "fotos_borrar_anon" on storage.objects
  for delete using (bucket_id = 'fotos');
