import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { cajasData, movimientosData } from './datosDemo.js'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import Login from './Login.jsx'
import { LogOut, Crosshair } from 'lucide-react'

const Inventario = lazy(() => import('./Inventario.jsx'))
const Banco = lazy(() => import('./Banco.jsx'))
const Perfil = lazy(() => import('./Perfil.jsx'))
const Gastos = lazy(() => import('./Gastos.jsx'))
const Ventas = lazy(() => import('./Ventas.jsx'))
const Robos = lazy(() => import('./Robos.jsx'))
const Dashboard = lazy(() => import('./Dashboard.jsx'))
const Precios = lazy(() => import('./Precios.jsx'))
const Cultivos = lazy(() => import('./Cultivos.jsx'))
const Usuarios = lazy(() => import('./Usuarios.jsx'))
import {
  LayoutDashboard, Landmark, Package, CircleDollarSign, ShoppingCart, Tag, Bell, ChevronDown, Sprout, Users, RefreshCw,
} from 'lucide-react'

// Solo módulos con vista e información real. Los vacíos se ocultan del menú.
const nav = [
  ['Dashboard', LayoutDashboard], ['Banco', Landmark], ['Inventario', Package],
  ['Cultivos', Sprout], ['Gastos', CircleDollarSign], ['Ventas', ShoppingCart], ['Precios', Tag], ['Robos', Crosshair], ['Usuarios', Users],
]
// (el menú muestra Usuarios solo al admin; ver el aside más abajo)
const SESION_MS = 3600000
const leerSesion = () => { try { const s = JSON.parse(localStorage.getItem('hr_sesion') || 'null'); if (s && s.user && Date.now() - s.ts < SESION_MS) return s } catch {} return null }

export default function App() {
  const [view, setView] = useState('Dashboard')
  const [visitadas, setVisitadas] = useState(() => new Set(['Dashboard']))
  const scrollRef = useRef(null)
  const [auth, setAuth] = useState(() => !!leerSesion())
  const [user, setUser] = useState(() => leerSesion()?.user || '')
  const [rol, setRol] = useState(() => leerSesion()?.rol || 'miembro')
  const [nombreUsuario, setNombreUsuario] = useState(() => leerSesion()?.nombre || '')
  const [rangoUsuario, setRangoUsuario] = useState(() => leerSesion()?.rango || '')
  const [fotoPerfil, setFotoPerfil] = useState(null)
  const [nuevaVersion, setNuevaVersion] = useState(false)
  const [cajas, setCajas] = useState(supabase ? [] : cajasData)
  const [movimientos, setMovimientos] = useState(supabase ? [] : movimientosData)
  const dbSyncRef = useRef(false)
  const movConocidosRef = useRef(new Set())

  // Carga inicial desde Supabase. Sin credenciales queda el modo demo con datos locales.
  useEffect(() => {
    if (!supabase) return
    let activo = true
    ;(async () => {
      try {
        let cajasDb = null, movsDb = null, errCajas = null, errMovs = null
        for (let intento = 0; intento < 2; intento++) {
          const [cajasR, movsR] = await Promise.all([
            supabase.from('cajas').select('*'),
            supabase.from('movimientos').select('*').order('created_at', { ascending: false }),
          ])
          cajasDb = cajasR.data; errCajas = cajasR.error; movsDb = movsR.data; errMovs = movsR.error
          if (!errCajas && !errMovs) break
          if (intento === 0) await new Promise((r) => setTimeout(r, 900))
        }
        if (!activo || errCajas || errMovs) return
        if (cajasDb && cajasDb.length) setCajas(cajasDb.map((c) => ({ nombre: c.nombre, saldo: Number(c.saldo), color: c.color, desc: c.descripcion })))
        else setCajas([])
        if (movsDb && movsDb.length) {
          setMovimientos(movsDb.map((m) => ({ id: Number(m.id), tipo: m.tipo, desc: m.descripcion, caja: m.caja, fecha: m.fecha, monto: Number(m.monto), createdAt: m.created_at, usuario: m.usuario || '', nombre_usuario: m.nombre_usuario || '' })))
          movConocidosRef.current = new Set(movsDb.map((m) => Number(m.id)))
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
    ;(async () => {
      const payload = nuevos.map((m) => ({ tipo: m.tipo, descripcion: m.desc, caja: m.caja, fecha: m.fecha, monto: m.monto, usuario: m.usuario || user, nombre_usuario: m.nombre_usuario || nombreUsuario || user }))
      const { error } = await supabase.from('movimientos').insert(payload)
      if (error) {
        console.warn('Movimientos sin ID de base; respaldo con ID local:', error.message)
        guardarEnSupabase(supabase.from('movimientos').insert(payload.map((p, i) => ({ ...p, id: nuevos[i].id }))))
      }
    })()
  }, [movimientos])

  // Tiempo real: lo que registra otro miembro aparece sin recargar (cajas y movimientos desde la base)
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const recargar = async () => {
      try {
        const [cajasR, movsR] = await Promise.all([
          supabase.from('cajas').select('*'),
          supabase.from('movimientos').select('*').order('created_at', { ascending: false }),
        ])
        if (!cajasR.error && cajasR.data) setCajas(cajasR.data.map((c) => ({ nombre: c.nombre, saldo: Number(c.saldo), color: c.color, desc: c.descripcion })))
        if (!movsR.error && movsR.data) {
          movsR.data.forEach((m) => movConocidosRef.current.add(Number(m.id)))
          setMovimientos((cur) => {
            const pendientes = cur.filter((m) => m.id > 1e12 && !movsR.data.some((d) => d.descripcion === m.desc && Number(d.monto) === Number(m.monto)))
            return [...pendientes, ...movsR.data.map((m) => ({ id: Number(m.id), tipo: m.tipo, desc: m.descripcion, caja: m.caja, fecha: m.fecha, monto: Number(m.monto), createdAt: m.created_at, usuario: m.usuario || '', nombre_usuario: m.nombre_usuario || '' }))]
          })
        }
      } catch {}
    }
    const limpiar = suscribirRealtime(['cajas', 'movimientos'], () => { clearTimeout(timer); timer = setTimeout(recargar, 600) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])

  useEffect(() => {
    if (!user || !auth) return
    if (!supabase) { try { const f = localStorage.getItem(`hr_foto_perfil_${user}`); if (f) setFotoPerfil(f) } catch {} return }
    ;(async () => {
      try {
        const { data, error } = await supabase.from('perfil').select('foto').eq('id_miembro', user).maybeSingle()
        if (!error && data) setFotoPerfil(data.foto || null)
      } catch {}
    })()
  }, [auth, user])

  useEffect(() => {
    if (!auth) return
    const revisar = () => {
      try {
        const s = JSON.parse(localStorage.getItem('hr_sesion') || 'null')
        if (!s || Date.now() - s.ts >= SESION_MS) {
          localStorage.removeItem('hr_sesion')
          setAuth(false); setRol('miembro'); setNombreUsuario(''); setRangoUsuario('')
        }
      } catch {}
    }
    const t = setInterval(revisar, 30000)
    return () => clearInterval(t)
  }, [auth])

  // Si sale una versión nueva en Vercel, avisar en la propia app (sin que nadie tenga que cachear F5)
  useEffect(() => {
    const actual = document.querySelector('script[src*="/assets/index-"]')?.src.match(/index-([A-Za-z0-9_-]+)\.js/)?.[1]
    if (!actual) return
    const revisar = async () => {
      try {
        const res = await fetch('/index.html', { cache: 'no-store' })
        const html = await res.text()
        const nueva = html.match(/index-([A-Za-z0-9_-]+)\.js/)?.[1]
        if (nueva && nueva !== actual) setNuevaVersion(true)
      } catch {}
    }
    const t = setInterval(revisar, 60000)
    return () => clearInterval(t)
  }, [])

  // Mantener montadas las vistas ya abiertas: cambiar de módulo es instantáneo y los datos siguen en vivo
  useEffect(() => {
    setVisitadas((prev) => (prev.has(view) ? prev : new Set([...prev, view])))
    scrollRef.current?.scrollTo(0, 0)
  }, [view])

  if (!auth) return <Login onLogin={(u) => { setUser(u.user); setRol(u.rol === 'admin' ? 'admin' : 'miembro'); setNombreUsuario(u.nombre || u.user); setRangoUsuario(u.rango || ''); try { localStorage.setItem('hr_sesion', JSON.stringify({ user: u.user, rol: u.rol, nombre: u.nombre || u.user, rango: u.rango || '', ts: Date.now() })) } catch {} setAuth(true) }} />
  const isAdmin = rol === 'admin'
  // ID temporal solo para la UI de esta sesión; el definitivo lo asigna la base al insertar sin ID.
  const idTemp = () => Date.now() * 1000 + Math.floor(Math.random() * 1000)
  const ajustarCaja = (nombre, delta) => {
    const actual = cajas.find((c) => c.nombre === nombre)
    setCajas((cur) => cur.map((c) => (c.nombre === nombre ? { ...c, saldo: c.saldo + delta } : c)))
    if (!supabase || !dbSyncRef.current) return Promise.resolve()
    return (async () => {
      try {
        const { error } = await supabase.rpc('ajustar_saldo_caja', { p_nombre: nombre, p_monto: delta })
        if (error) throw error
      } catch (e) {
        console.warn('RPC de caja no disponible; respaldo con el saldo local:', e?.message || e)
        if (actual) await guardarEnSupabase(supabase.from('cajas').upsert({ nombre, saldo: actual.saldo + delta, color: actual.color, descripcion: actual.desc }, { onConflict: 'nombre' }))
      }
    })()
  }
  const registrarCajaNueva = (caja) => {
    setCajas((cur) => [...cur, caja])
    if (supabase) guardarEnSupabase(supabase.from('cajas').insert({ nombre: caja.nombre, saldo: caja.saldo, color: caja.color, descripcion: caja.desc }))
  }
  const registrarVentaEnBanco = (venta) => {
    const cajaNombre = venta.categoria === 'Cultivos' ? 'Cultivos' : 'Caja General'
    const d = new Date()
    const fecha = `Hoy, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    const descMov = venta.categoria === 'Elementos de robo' ? `Robo: venta de ${venta.producto} (${venta.cantidad}${venta.unidad ? ' ' + venta.unidad : ''})` : `Venta: ${venta.producto} (${venta.cantidad}${venta.unidad ? ' ' + venta.unidad : ''})`
    setMovimientos((cur) => [{ id: idTemp(), tipo: 'in', desc: descMov, caja: cajaNombre, fecha, createdAt: new Date().toISOString(), usuario: user, nombre_usuario: nombreUsuario || user, monto: venta.total }, ...cur])
    ajustarCaja(cajaNombre, venta.total)
    if (cajaNombre !== 'Caja General') ajustarCaja('Caja General', venta.total)
    if (supabase) {
      const payloadVenta = { producto: venta.producto, emoji: venta.emoji || '', categoria: venta.categoria || '', cliente: venta.cliente || '', cantidad: venta.cantidad, unidad: venta.unidad || '', precio: venta.precio, total: venta.total, pago: venta.pago || 'Dinero sucio', fecha: venta.fecha || new Date().toISOString().slice(0, 10), hora: venta.hora || '', registrado_por: venta.registrado_por || user, registrado_nombre: venta.registrado_nombre || nombreUsuario || user }
      ;(async () => {
        const { error } = await supabase.from('ventas').insert(payloadVenta)
        if (error) { console.warn('Venta sin ID de base; respaldo con ID local:', error.message); guardarEnSupabase(supabase.from('ventas').insert({ ...payloadVenta, id: venta.id || Date.now() })) }
      })()
    }
  }
  const registrarGastoEnBanco = ({ caja: cajaNombre, desc, monto }) => {
    const d = new Date()
    const fecha = `Hoy, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    setMovimientos((cur) => [{ id: idTemp(), tipo: 'out', desc, caja: cajaNombre, fecha, createdAt: new Date().toISOString(), usuario: user, nombre_usuario: nombreUsuario || user, monto: -monto }, ...cur])
    ajustarCaja(cajaNombre, -monto)
    if (cajaNombre !== 'Caja General') ajustarCaja('Caja General', -monto)
  }
  const registrarRoboEnBanco = async (robo) => {
    if (!robo?.botin || robo.botin <= 0 || robo.policia) return true
    const d = new Date()
    const fecha = `Hoy, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    const tempId = idTemp()
    setMovimientos((cur) => [{ id: tempId, tipo: 'in', desc: `Robo: ${robo.tipo} (R-${String(robo.id).padStart(3, '0')})`, caja: 'Caja General', fecha, createdAt: new Date().toISOString(), usuario: user, nombre_usuario: nombreUsuario || user, monto: robo.botin }, ...cur])
    movConocidosRef.current.add(tempId)
    await ajustarCaja('Caja General', robo.botin)
    if (supabase && dbSyncRef.current) {
      const payloadMov = { tipo: 'in', descripcion: `Robo: ${robo.tipo} (R-${String(robo.id).padStart(3, '0')})`, caja: 'Caja General', fecha, monto: robo.botin, usuario: user, nombre_usuario: nombreUsuario || user }
      const { error } = await supabase.from('movimientos').insert(payloadMov)
      if (error) {
        console.warn('Movimiento del robo sin ID de base; respaldo:', error.message)
        const { error: error2 } = await supabase.from('movimientos').insert({ ...payloadMov, id: tempId })
        if (error2) return false
      }
    }
    return true
  }
  return (
    <div className="flex h-[100dvh] min-w-0 flex-col overflow-hidden bg-[#e4e4e4] text-hr-ink xl:min-w-[1400px]">
      {/* Top bar */}
      <header className="flex shrink-0 items-center gap-2 bg-hr-ink px-3 py-2">
        <div className="mr-2 w-auto shrink-0 text-hr-orange lg:w-60">
          <div className="title text-2xl leading-none sm:text-3xl">Heat Reapers</div>
          <div className="title text-sm leading-none text-white">Gestión de la banda</div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button className="title hidden items-center gap-1 rounded-lg bg-black px-3 py-1.5 text-xs text-white border border-white/40 sm:flex">Temporada: T6 <ChevronDown size={14} /></button>
          <button onClick={() => window.location.reload()} title="Actualizar" aria-label="Actualizar" className="cursor-pointer text-white"><RefreshCw size={22} /></button>
          <Bell className="cursor-pointer text-white" size={22} />
          <button onClick={() => { try { localStorage.removeItem('hr_sesion') } catch {} setAuth(false); setRol('miembro'); setNombreUsuario(''); setRangoUsuario('') }} title="Cerrar sesión" aria-label="Cerrar sesión" className="cursor-pointer text-white"><LogOut size={22} /></button>
          <button onClick={() => setView('Perfil')} aria-label="Mi perfil" className="h-10 w-10 cursor-pointer overflow-hidden rounded-full border-2 border-hr-orange bg-[#c58a4a]">
            {fotoPerfil && <img src={fotoPerfil} alt="" className="h-full w-full object-cover" />}
          </button>
        </div>
      </header>

      {nuevaVersion && (
        <button onClick={() => window.location.reload()} className="title flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 bg-hr-orange px-3 py-2 text-base normal-case text-white">
          <RefreshCw size={18} /> Nueva versión disponible — toca para actualizar
        </button>
      )}

      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Sidebar */}
        <aside className="relative flex shrink-0 flex-row gap-1 overflow-x-auto bg-[#f2f2f2] p-2 lg:w-[160px] lg:flex-col lg:justify-between lg:gap-2 lg:overflow-y-auto lg:py-4">
          <nav className="flex gap-1 lg:flex-col lg:gap-2">
            {(isAdmin ? nav : nav.filter(([n]) => n !== 'Usuarios')).map(([n, I]) => (
              <button key={n} onClick={() => setView(n)} className={`title flex cursor-pointer items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-base normal-case lg:py-2.5 lg:text-lg ${n === view ? 'bg-hr-orange text-white' : ''}`}>
                <I size={22} fill={n === view ? 'currentColor' : 'none'} />{n}
              </button>
            ))}
          </nav>
          <button onClick={() => setView('Perfil')} title="Mi perfil" className="mt-2 hidden w-full shrink-0 cursor-pointer items-center gap-2 rounded-xl border-2 border-black bg-white p-2 text-left shadow-[0_2px_0_#000] lg:flex">
            <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-hr-orange bg-[#c58a4a] text-lg font-extrabold text-white">
              {fotoPerfil ? <img src={fotoPerfil} alt="" className="h-full w-full object-cover" /> : (nombreUsuario || user || '?').slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-base font-extrabold">{nombreUsuario || user}</span>
              <span className="block text-sm font-bold text-black/50">{rol === 'admin' ? 'Administrador' : 'Miembro'} · {user}</span>
            </span>
          </button>
        </aside>

        <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden">
          <Suspense fallback={<main className="flex-1 space-y-3 p-3"><section className="panel p-3"><p className="py-8 text-center text-lg font-bold text-black/60">Cargando módulo…</p></section></main>}>
          {visitadas.has('Dashboard') && <div className={view === 'Dashboard' ? '' : 'hidden'}><Dashboard go={setView} nombreUsuario={nombreUsuario} user={user} rango={rangoUsuario} rol={rol} /></div>}
          {visitadas.has('Banco') && <div className={view === 'Banco' ? '' : 'hidden'}><Banco cajas={cajas} movimientos={movimientos} ajustarCaja={ajustarCaja} onCrearCaja={registrarCajaNueva} setMovimientos={setMovimientos} isAdmin={isAdmin} /></div>}
          {visitadas.has('Inventario') && <div className={view === 'Inventario' ? '' : 'hidden'}><Inventario user={user} userNombre={nombreUsuario} /></div>}
          {visitadas.has('Cultivos') && <div className={view === 'Cultivos' ? '' : 'hidden'}><Cultivos onVenta={registrarVentaEnBanco} user={user} userNombre={nombreUsuario} isAdmin={isAdmin} /></div>}
          {visitadas.has('Gastos') && <div className={view === 'Gastos' ? '' : 'hidden'}><Gastos onGasto={registrarGastoEnBanco} cajas={cajas} user={user} userNombre={nombreUsuario} /></div>}
          {visitadas.has('Ventas') && <div className={view === 'Ventas' ? '' : 'hidden'}><Ventas onVenta={registrarVentaEnBanco} user={user} userNombre={nombreUsuario} /></div>}
          {visitadas.has('Precios') && <div className={view === 'Precios' ? '' : 'hidden'}><Precios isAdmin={isAdmin} /></div>}
          {visitadas.has('Robos') && <div className={view === 'Robos' ? '' : 'hidden'}><Robos user={user} onRobo={registrarRoboEnBanco} /></div>}
          {visitadas.has('Perfil') && <div className={view === 'Perfil' ? '' : 'hidden'}><Perfil user={user} onFotoChange={(f) => setFotoPerfil(f)} /></div>}
          {isAdmin && visitadas.has('Usuarios') && <div className={view === 'Usuarios' ? '' : 'hidden'}><Usuarios userActual={user} alCambiarMiId={(id) => setUser(id)} /></div>}
          </Suspense>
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
