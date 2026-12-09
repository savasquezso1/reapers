-- Heat Reapers · Elementos de robo vendibles a NPC (precios $40)
-- Correr en Supabase → SQL Editor (una sola vez). Ya están sembrados en la base actual.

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
