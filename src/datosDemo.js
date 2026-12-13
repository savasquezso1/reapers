// Datos de ejemplo SOLO para el modo sin Supabase configurado (no se usan con conexión real).
export const movimientosData = [
  { id: 1, tipo: 'in', desc: 'Venta: OG Kush (5.0 kg)', caja: 'Caja General', fecha: 'Hoy, 14:17', monto: 3250000 },
  { id: 2, tipo: 'out', desc: 'Compra: Fertilizante (10 L)', caja: 'Cultivos', fecha: 'Hoy, 09:30', monto: -420000 },
  { id: 3, tipo: 'in', desc: 'Venta: Purple Haze (3.5 kg)', caja: 'Caja General', fecha: 'Ayer, 20:10', monto: 2450000 },
  { id: 4, tipo: 'out', desc: 'Compra: Sustrato (50 kg)', caja: 'Cultivos', fecha: 'Ayer, 16:20', monto: -580000 },
  { id: 5, tipo: 'tr', desc: 'Transferencia a Caja Cultivos', caja: 'Caja General', fecha: 'Ayer, 11:40', monto: -5000000 },
  { id: 6, tipo: 'in', desc: 'Venta: Blue Dream (3.0 kg)', caja: 'Caja General', fecha: 'Ayer, 10:05', monto: 1800000 },
  { id: 7, tipo: 'out', desc: 'Pago: Luces LED (600W)', caja: 'Operaciones', fecha: '05 Dic, 18:44', monto: -1500000 },
  { id: 8, tipo: 'in', desc: 'Aporte: Sergio #001', caja: 'Caja General', fecha: '05 Dic, 12:20', monto: 500000 },
  { id: 9, tipo: 'out', desc: 'Compra: Macetas (20 L) x20', caja: 'Cultivos', fecha: '04 Dic, 16:15', monto: -350000 },
  { id: 10, tipo: 'tr', desc: 'Transferencia a Caja Operaciones', caja: 'Caja General', fecha: '04 Dic, 09:00', monto: -2000000 },
  { id: 11, tipo: 'in', desc: 'Venta: White Widow (2.0 kg)', caja: 'Caja General', fecha: '03 Dic, 19:30', monto: 1300000 },
  { id: 12, tipo: 'out', desc: 'Pago: Transporte', caja: 'Operaciones', fecha: '03 Dic, 15:10', monto: -250000 },
  { id: 13, tipo: 'out', desc: 'Compra: Bolsas Ziploc x100', caja: 'Operaciones', fecha: '02 Dic, 11:25', monto: -150000 },
  { id: 14, tipo: 'in', desc: 'Venta: Gelato 41 (1.5 kg)', caja: 'Caja General', fecha: '02 Dic, 10:02', monto: 1050000 },
]

export const cajasData = [
  { nombre: 'Caja General', saldo: 140000000, color: 'bg-green-500', desc: 'Caja principal de la banda.' },
  { nombre: 'Cultivos', saldo: 35420000, color: 'bg-orange-400', desc: 'Insumos y operación de cultivos.' },
  { nombre: 'Operaciones', saldo: 28500000, color: 'bg-green-500', desc: 'Equipamiento, transporte y gastos operativos.' },
]
