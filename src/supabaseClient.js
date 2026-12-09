import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Sin credenciales en .env.local la app corre en modo demo con los datos de ejemplo locales.
export const supabase = url && anonKey ? createClient(url, anonKey) : null
export const supabaseConfigurado = !!supabase

// Guarda en Supabase sin romper la UI si no hay conexión.
export const guardarEnSupabase = async (peticion) => {
  if (!supabase) return
  try {
    const { error } = await peticion
    if (error) console.warn('Supabase:', error.message)
  } catch (e) {
    console.warn('Supabase sin conexión:', e?.message || e)
  }
}

// Suscripción en tiempo real: avisa cuando cambia cualquier fila de las tablas indicadas.
// Devuelve la función de limpieza. Si Realtime no está habilitado en el proyecto, simplemente no dispara.
export const suscribirRealtime = (tablas, alCambiar, filtro) => {
  if (!supabase) return () => {}
  const canal = supabase.channel('hr-' + tablas.join('-') + '-' + Math.random().toString(36).slice(2, 8))
  tablas.forEach((tabla) => {
    const cfg = { event: '*', schema: 'public', table: tabla }
    canal.on('postgres_changes', filtro ? { ...cfg, filter: filtro } : cfg, (payload) => alCambiar(payload))
  })
  canal.subscribe()
  return () => { supabase.removeChannel(canal) }
}
