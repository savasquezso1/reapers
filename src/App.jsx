import { useEffect, useRef, useState } from 'react'
import Inventario from './Inventario.jsx'
import Banco, { cajasData, movimientosData } from './Banco.jsx'
import { supabase, guardarEnSupabase } from './supabaseClient.js'
import Perfil from './Perfil.jsx'
import Gastos from './Gastos.jsx'
import Ventas from './Ventas.jsx'
import Login from './Login.jsx'
import { LogOut, Crosshair } from 'lucide-react'
import Robos from './Robos.jsx'
import Dashboard from './Dashboard.jsx'
import Precios from './Precios.jsx'
import Cultivos from './Cultivos.jsx'
import Usuarios from './Usuarios.jsx'
import {
  LayoutDashboard, Landmark, Package, CircleDollarSign, ShoppingCart, Tag, Bell, ChevronDown, Sprout, Users,
} from 'lucide-react'

// Solo módulos con vista e información real. Los vacíos se ocultan del menú.
const nav = [
  ['Dashboard', LayoutDashboard], ['Banco', Landmark], ['Inventario', Package],
  ['Cultivos', Sprout], ['Gastos', CircleDollarSign], ['Ventas', ShoppingCart], ['Precios', Tag], ['Robos', Crosshair], ['Usuarios', Users],
]
// (el menú muestra Usuarios solo al admin; ver el aside más abajo)

export default function App() {
  const [view, setView] = useState('Dashboard')
  const [auth, setAuth] = useState(false)
  const [user, setUser] = useState('')
  const [rol, setRol] = useState('miembro')
  const [fotoPerfil, setFotoPerfil] = useState(() => { try { return localStorage.getItem('hr_foto_perfil') } catch { return null } })
  const [cajas, setCajas] = useState(cajasData)
  const [movimientos, setMovimientos] = useState(movimientosData)
  const dbSyncRef = useRef(false)
  const movConocidosRef = useRef(new Set())

  // Carga inicial desde Supabase. Sin credenciales queda el modo demo con datos locales.
  useEffect(() => {
    if (!supabase) return
    let activo = true
    ;(async () => {
      try {
        const { data: cajasDb, error: errCajas } = await supabase.from('cajas').select('*')
        const { data: movsDb, error: errMovs } = await supabase.from('movimientos').select('*').order('created_at', { ascending: false })
        if (!activo || errCajas || errMovs) return
        if (cajasDb && cajasDb.length) setCajas(cajasDb.map((c) => ({ nombre: c.nombre, saldo: Number(c.saldo), color: c.color, desc: c.descripcion })))
        if (movsDb && movsDb.length) {
          setMovimientos(movsDb.map((m) => ({ id: Number(m.id), tipo: m.tipo, desc: m.descripcion, caja: m.caja, fecha: m.fecha, monto: Number(m.monto), createdAt: m.created_at })))
          movConocidosRef.current = new Set(movsDb.map((m) => Number(m.id)))
        } else if (!cajasDb || !cajasDb.length) {
          guardarEnSupabase(supabase.from('cajas').upsert(cajasData.map((c) => ({ nombre: c.nombre, saldo: c.saldo, color: c.color, descripcion: c.desc })), { onConflict: 'nombre' }))
          guardarEnSupabase(supabase.from('movimientos').insert(movimientosData.map((m) => ({ id: m.id, tipo: m.tipo, descripcion: m.desc, caja: m.caja, fecha: m.fecha, monto: m.monto }))))
          movConocidosRef.current = new Set(movimientosData.map((m) => m.id))
        } else {
          setMovimientos([])
        }
        dbSyncRef.current = true
      } catch (e) {
        console.warn('Supabase sin conexión, modo demo:', e?.message || e)
      }
    })()
    return () => { activo = false }
  }, [])

  // Persiste movimientos nuevos (ventas, gastos, depósitos, retiros, transferencias...)
  useEffect(() => {
    if (!supabase || !dbSyncRef.current) return
    const nuevos = movimientos.filter((m) => !movConocidosRef.current.has(m.id))
    if (!nuevos.length) return
    nuevos.forEach((m) => movConocidosRef.current.add(m.id))
    guardarEnSupabase(supabase.from('movimientos').insert(nuevos.map((m) => ({ id: m.id, tipo: m.tipo, descripcion: m.desc, caja: m.caja, fecha: m.fecha, monto: m.monto }))))
  }, [movimientos])

  // Persiste saldos y cajas nuevas
  useEffect(() => {
    if (!supabase || !dbSyncRef.current) return
    guardarEnSupabase(supabase.from('cajas').upsert(cajas.map((c) => ({ nombre: c.nombre, saldo: c.saldo, color: c.color, descripcion: c.desc })), { onConflict: 'nombre' }))
  }, [cajas])

  useEffect(() => {
    if (!auth || !supabase) return
    ;(async () => {
      try {
        const { data, error } = await supabase.from('perfil').select('foto').eq('id', 1).maybeSingle()
        if (!error && data && data.foto) {
          setFotoPerfil(data.foto)
          try { localStorage.setItem('hr_foto_perfil', data.foto) } catch {}
        }
      } catch {}
    })()
  }, [auth, user])

  if (!auth) return <Login onLogin={(u) => { setUser(u.user); setRol(u.rol === 'admin' ? 'admin' : 'miembro'); setAuth(true) }} />
  const isAdmin = rol === 'admin'
  const registrarVentaEnBanco = (venta) => {
    const cajaNombre = venta.categoria === 'Cultivos' ? 'Cultivos' : 'Caja General'
    const d = new Date()
    const fecha = `Hoy, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    setMovimientos((cur) => [{ id: Math.max(0, ...cur.map((m) => m.id)) + 1, tipo: 'in', desc: `Venta: ${venta.producto} (${venta.cantidad}${venta.unidad ? ' ' + venta.unidad : ''})`, caja: cajaNombre, fecha, createdAt: new Date().toISOString(), monto: venta.total }, ...cur])
    setCajas((cur) => cur.map((c) => {
      if (c.nombre === cajaNombre) return { ...c, saldo: c.saldo + venta.total }
      if (cajaNombre !== 'Caja General' && c.nombre === 'Caja General') return { ...c, saldo: c.saldo + venta.total }
      return c
    }))
  }
  const registrarGastoEnBanco = ({ caja: cajaNombre, desc, monto }) => {
    const d = new Date()
    const fecha = `Hoy, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    setMovimientos((cur) => [{ id: Math.max(0, ...cur.map((m) => m.id)) + 1, tipo: 'out', desc, caja: cajaNombre, fecha, createdAt: new Date().toISOString(), monto: -monto }, ...cur])
    setCajas((cur) => cur.map((c) => {
      if (c.nombre === cajaNombre) return { ...c, saldo: c.saldo - monto }
      if (cajaNombre !== 'Caja General' && c.nombre === 'Caja General') return { ...c, saldo: c.saldo - monto }
      return c
    }))
  }
  return (
    <div className="flex h-screen min-w-[1400px] flex-col overflow-hidden bg-[#e4e4e4] text-hr-ink">
      {/* Top bar */}
      <header className="flex shrink-0 items-center gap-2 bg-hr-ink px-3 py-2">
        <div className="mr-2 w-60 shrink-0 text-hr-orange">
          <div className="title text-3xl leading-none">Heat Reapers</div>
          <div className="title text-sm leading-none text-white">Gestión de la banda</div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button className="title flex items-center gap-1 rounded-lg bg-black px-3 py-1.5 text-xs text-white border border-white/40">Temporada: T6 <ChevronDown size={14} /></button>
          <Bell className="cursor-pointer text-white" size={22} />
          <button onClick={() => { setAuth(false); setRol('miembro') }} title="Cerrar sesión" aria-label="Cerrar sesión" className="cursor-pointer text-white"><LogOut size={22} /></button>
          <button onClick={() => setView('Perfil')} aria-label="Mi perfil" className="h-10 w-10 cursor-pointer overflow-hidden rounded-full border-2 border-hr-orange bg-[#c58a4a]">
            {fotoPerfil && <img src={fotoPerfil} alt="" className="h-full w-full object-cover" />}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="relative flex w-[160px] shrink-0 flex-col gap-1 overflow-y-auto bg-[#f2f2f2] p-2 pt-4">
          {(isAdmin ? nav : nav.filter(([n]) => n !== 'Usuarios')).map(([n, I]) => (
            <button key={n} onClick={() => setView(n)} className={`title flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-lg normal-case ${n === view ? 'bg-hr-orange text-white' : ''}`}>
              <I size={22} fill={n === view ? 'currentColor' : 'none'} />{n}
            </button>
          ))}
          <div className="title mt-20 text-center text-7xl text-black/80">HRP</div>
        </aside>

        <div className="flex-1 overflow-y-auto">
          {view === 'Inventario' ? <Inventario />
            : view === 'Banco' ? <Banco cajas={cajas} movimientos={movimientos} setCajas={setCajas} setMovimientos={setMovimientos} isAdmin={isAdmin} />
            : view === 'Perfil' ? <Perfil user={user} onFotoChange={(f) => setFotoPerfil(f)} />
            : view === 'Gastos' ? <Gastos onGasto={registrarGastoEnBanco} cajas={cajas} />
            : view === 'Ventas' ? <Ventas onVenta={registrarVentaEnBanco} />
            : view === 'Robos' ? <Robos user={user} />
            : view === 'Cultivos' ? <Cultivos onVenta={registrarVentaEnBanco} />
            : view === 'Dashboard' ? <Dashboard go={setView} />
            : view === 'Precios' ? <Precios isAdmin={isAdmin} />
            : view === 'Usuarios' ? <Usuarios userActual={user} alCambiarMiId={(id) => setUser(id)} />
            : <Pendiente name={view} />}
        </div>
      </div>
    </div>
  )
}

const Pendiente = ({ name }) => (
  <main className="grid flex-1 place-items-center p-3">
    <section className="panel p-10 text-center">
      <h1 className="title text-5xl">{name}</h1>
      <p className="mt-2 text-lg">Esta vista aún no está construida.</p>
    </section>
  </main>
)
