-- Heat Reapers · Robos: foto del registro
-- Correr en Supabase → SQL Editor (agrega la columna para guardar la foto del robo).

alter table public.robos add column if not exists foto text;
