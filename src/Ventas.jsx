import { useEffect, useState } from 'react'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import {
  ShoppingCart, TrendingUp, Calendar, Percent, ShoppingBag, Eye, EyeOff,
  ArrowRight, Settings, MinusCircle, Target, BarChart3, Users, Trophy, MoreVertical, User,
  Check, CheckCircle2, Banknote, Calculator, Package, ArrowLeft, X, Tag, Search, History,
  ChevronLeft, ChevronRight,
} from 'lucide-react'

const dias = [['Lun', 0.47, 0.62], ['Mar', 0.78, 0.92], ['Mié', 0.55, 0.7], ['Jue', 0.95, 1.05], ['Vie', 1.47, 1.35], ['Sáb', 0.86, 1.06], ['Dom', 1.23, 1.43]]
const ultimas = [['Luces LED (600W) x2', 'Hoy, 11:03', '$300.000'], ['Macetas (20 L) x10', 'Hoy, 09:48', '$35.000'], ['Fertilizante (10 L)', 'Ayer, 20:18', '$45.000'], ['Bolsas Ziploc (1 kg) x50', 'Ayer, 17:40', '$7.500'], ['Sustrato (50 kg)', 'Ayer, 12:05', '$30.000']]
const top = [['Luces LED (600W)', '5 und', 30, '#8a9a1b'], ['Fertilizante (10 L)', '18 und', 25, '#6a3d8f'], ['Macetas (20 L)', '42 und', 20, '#3f7a3a'], ['Bolsas Ziploc (1 kg)', '480 und', 15, '#6f9a2a'], ['Sustrato (50 kg)', '8 und', 10, '#5f9a30']]
const dist = [['Empaque', 30, '#22a63a'], ['Material', 25, '#8b2be2'], ['Insumo', 25, '#2d9cff'], ['Equipamiento', 20, '#ff8a00']]
const clientes = [['Cliente #001', 12, '$ 6.240.000'], ['Cliente #002', 8, '$ 4.780.000'], ['Cliente #003', 5, '$ 3.120.000']]
const historialInicial = [
  { id: 'h1', producto: 'Bolsas Ziploc (1 kg)', emoji: '🛍️', categoria: 'Empaque', cliente: 'Cliente #005', cantidad: 20, unidad: 'und', precio: 150, total: 3000, pago: 'Dinero sucio', fecha: '08/12/2026', hora: '14:27' },
  { id: 'h2', producto: 'Macetas (20 L)', emoji: '🪴', categoria: 'Material', cliente: 'Cliente #001', cantidad: 3, unidad: 'und', precio: 3500, total: 10500, pago: 'Dinero sucio', fecha: '08/12/2026', hora: '11:03' },
  { id: 'h3', producto: 'Fertilizante (10 L)', emoji: '🧴', categoria: 'Insumo', cliente: 'Cliente #002', cantidad: 2, unidad: 'und', precio: 45000, total: 90000, pago: 'Dinero sucio', fecha: '07/12/2026', hora: '20:18' },
  { id: 'h4', producto: 'Luces LED (600W)', emoji: '💡', categoria: 'Equipamiento', cliente: 'Cliente #003', cantidad: 1, unidad: 'und', precio: 150000, total: 150000, pago: 'Dinero sucio', fecha: '07/12/2026', hora: '17:40' },
  { id: 'h5', producto: 'Papel de Filtro', emoji: '📄', categoria: 'Empaque', cliente: 'Cliente #004', cantidad: 10, unidad: 'und', precio: 80, total: 800, pago: 'Dinero sucio', fecha: '06/12/2026', hora: '12:05' },
]
const productos = [
  { nombre: 'Bolsas Ziploc (1 kg)', emoji: '🛍️', categoria: 'Empaque', stock: 480, base: 'un', precio: 150, unidades: ['un'] },
  { nombre: 'Papel de Filtro', emoji: '📄', categoria: 'Empaque', stock: 250, base: 'un', precio: 80, unidades: ['un'] },
  { nombre: 'Macetas (20 L)', emoji: '🪴', categoria: 'Material', stock: 50, base: 'un', precio: 3500, unidades: ['un'] },
  { nombre: 'Fertilizante (10 L)', emoji: '🧴', categoria: 'Insumo', stock: 12, base: 'un', precio: 45000, unidades: ['un'] },
  { nombre: 'Sustrato (50 kg)', emoji: '🌱', categoria: 'Insumo', stock: 8, base: 'un', precio: 30000, unidades: ['un'] },
  { nombre: 'Luces LED (600W)', emoji: '💡', categoria: 'Equipamiento', stock: 6, base: 'un', precio: 150000, unidades: ['un'] },
  { nombre: 'Balanza Digital', emoji: '⚖️', categoria: 'Equipamiento', stock: 3, base: 'un', precio: 85000, unidades: ['un'] },
]
const categoriasVenta = ['Todas', ...new Set(productos.map((p) => p.categoria))]
const ELEMENTOS_ROBO_DEF = [
  { nombre: 'Ropa', precio: 40, emoji: '👕' }, { nombre: 'Zapatos', precio: 40, emoji: '👟' },
  { nombre: 'Tijeras de peluquero', precio: 40, emoji: '✂️' }, { nombre: 'Máquina de tatuar', precio: 40, emoji: '🖊️' },
  { nombre: 'Accesorios', precio: 40, emoji: '🧷' }, { nombre: 'Teléfono negro', precio: 40, emoji: '📱' },
  { nombre: 'Teléfono blanco', precio: 40, emoji: '📱' }, { nombre: 'Fitbit', precio: 40, emoji: '⌚' },
  { nombre: 'Caja registradora', precio: 40, emoji: '🧾' }, { nombre: 'Chaleco salvavidas', precio: 40, emoji: '🦺' },
]
const unidadesVenta = [['un', 'und'], ['kg', 'kg'], ['g', 'Gramos']]
const etiquetaUnidad = (u) => (u === 'g' ? 'Gramos' : u === 'un' ? 'und' : u)
const textoPrecio = (u) => (u === 'g' ? 'gramo' : u === 'un' ? 'unidad' : u)
const precioDe = (p, u) => (u === 'kg' && p.base === 'g' ? p.precio * 1000 : p.precio)
const money = (n) => `$ ${Math.round(n).toLocaleString('es-AR')}`

const Stat = ({ icon: I, l, v, c = 'text-hr-orange' }) => (
  <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
    <I className={c} size={38} strokeWidth={3} />
    <div className="leading-none"><div className="text-[15px] font-semibold">{l}</div><div className="text-[26px] font-extrabold">{v}</div></div>
  </div>
)
const Head = ({ icon: I, children, sub, right }) => (
  <h2 className="title mb-2 flex items-center gap-2 text-2xl"><I className="text-hr-orange" size={22} />{children}
    {sub && <span className="text-sm normal-case font-semibold">{sub}</span>}{right}</h2>
)
const Ver = ({ t }) => <span className="title ml-auto flex items-center gap-1 text-sm normal-case">{t} <ArrowRight size={14} /></span>
const Blob = ({ c }) => <span className="inline-block h-11 w-11 shrink-0 rounded-full border-2 border-black/70" style={{ background: `radial-gradient(circle at 35% 30%, ${c}, #1b2a10)` }} />

export default function Ventas({ onVenta, user = '', userNombre = '' }) {
  const [tab, setTab] = useState('Resumen')
  const [show, setShow] = useState(true)
  const [registradas, setRegistradas] = useState([])
  const [historialDb, setHistorialDb] = useState(null)
  const cargarVentasDb = async () => {
    if (!supabase) return
    try {
      const { data, error } = await supabase.from('ventas').select('*').order('created_at', { ascending: false })
      if (!error && data) {
        setHistorialDb(data.map((r) => ({ id: `db-${r.id}`, producto: r.producto, emoji: r.emoji || '🛍️', categoria: r.categoria, cliente: r.cliente, cantidad: Number(r.cantidad), unidad: r.unidad, precio: Number(r.precio), total: Number(r.total), pago: r.pago, fecha: r.fecha, hora: r.hora, registrado_por: r.registrado_por || '', registrado_nombre: r.registrado_nombre || '' })))
      }
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) }
  }
  useEffect(() => { cargarVentasDb() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['ventas'], () => { clearTimeout(timer); timer = setTimeout(cargarVentasDb, 500) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])
  const totalSesion = registradas.reduce((s, v) => s + v.total, 0)
  const todasVentas = [...registradas, ...(historialDb ?? (supabase ? [] : historialInicial))]
  const parseFechaV = (f) => {
    if (!f) return null
    if (f.includes('/')) { const [d, m, a] = f.split('/'); const dt = new Date(Number(a), Number(m) - 1, Number(d)); return isNaN(dt) ? null : dt }
    const dt = new Date(f.length === 10 ? f + 'T12:00:00' : f)
    return isNaN(dt) ? null : dt
  }
  const sumaVentas = (fn) => todasVentas.filter(fn).reduce((s, v) => s + Number(v.total || 0), 0)
  const totalVentasHist = todasVentas.reduce((s, v) => s + Number(v.total || 0), 0)
  const esMesV = (f, off) => { const d = parseFechaV(f); if (!d) return false; const n = new Date(); return d.getMonth() === n.getMonth() + off && d.getFullYear() === n.getFullYear() }
  const ventasMes = sumaVentas((v) => esMesV(v.fecha, 0))
  const ventasMesAnt = sumaVentas((v) => esMesV(v.fecha, -1))
  const variacionV = ventasMesAnt > 0 ? `${(((ventasMes - ventasMesAnt) / ventasMesAnt) * 100).toFixed(1)}%` : '—'
  const costoMes = Math.round(ventasMes * 0.65)
  const utilidadMesV = ventasMes - costoMes
  const margenV = ventasMes > 0 ? ((utilidadMesV / ventasMes) * 100).toFixed(1) : '0.0'
  const prodMap = {}
  todasVentas.forEach((v) => {
    const g = prodMap[v.producto] || (prodMap[v.producto] = { nombre: v.producto, total: 0, cant: 0, unidad: v.unidad || '' })
    g.total += Number(v.total || 0); g.cant += Number(v.cantidad || 0)
  })
  const prodsOrden = Object.values(prodMap).sort((a, b) => b.total - a.total)
  const topCalc = prodsOrden.slice(0, 5).map((g, i) => ({ nombre: g.nombre, texto: `${g.cant} ${g.unidad}`.trim(), pct: totalVentasHist > 0 ? Math.round((g.total / totalVentasHist) * 100) : 0, color: ['#8a9a1b', '#6a3d8f', '#3f7a3a', '#6f9a2a', '#5f9a30'][i % 5] }))
  const distCalc = (() => {
    const grupos = prodsOrden.slice(0, 5).map((g, i) => ({ nombre: g.nombre, pct: totalVentasHist > 0 ? Math.round((g.total / totalVentasHist) * 1000) / 10 : 0, color: ['#22a63a', '#8b2be2', '#2d9cff', '#ff8a00', '#ffd21a'][i % 5] }))
    const resto = prodsOrden.slice(5).reduce((s, g) => s + g.total, 0)
    if (resto > 0) grupos.push({ nombre: 'Otros', pct: totalVentasHist > 0 ? Math.round((resto / totalVentasHist) * 1000) / 10 : 0, color: '#b5b5b5' })
    return grupos
  })()
  const donutV = (() => { let acc = 0; return distCalc.length ? distCalc.map((x) => { const s = acc; acc += x.pct; return `${x.color} ${s}% ${acc}%` }).join(',') : '#e5e5e5 0% 100%' })()
  const diasDatos = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    const delDia = todasVentas.filter((v) => { const fv = parseFechaV(v.fecha); return fv && fv.toDateString() === d.toDateString() })
    const etiqueta = d.toLocaleDateString('es-CO', { weekday: 'short' }).replace('.', '').replace(/^./, (c) => c.toUpperCase())
    return [etiqueta, delDia.reduce((s, v) => s + Number(v.total || 0), 0) / 1000000, delDia.reduce((s, v) => s + (v.unidad === 'kg' ? Number(v.cantidad || 0) : v.unidad === 'Gramos' ? Number(v.cantidad || 0) / 1000 : 0), 0)]
  })
  const ultimasCalc = [...todasVentas].sort((a, b) => (parseFechaV(b.fecha) || 0) - (parseFechaV(a.fecha) || 0)).slice(0, 5).map((v) => {
    const fv = parseFechaV(v.fecha); const hoy = new Date(); const ayer = new Date(); ayer.setDate(ayer.getDate() - 1)
    const diaTxt = fv && fv.toDateString() === hoy.toDateString() ? 'Hoy' : fv && fv.toDateString() === ayer.toDateString() ? 'Ayer' : fv ? fv.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' }) : (v.fecha || '')
    return [`${v.producto} (${v.cantidad}${v.unidad ? ' ' + v.unidad : ''})`, `${diaTxt}${v.hora ? ', ' + v.hora : ''}`, money(v.total)]
  })
  const clientesMap = {}
  todasVentas.forEach((v) => { const c = v.cliente || 'Sin cliente'; const g = clientesMap[c] || (clientesMap[c] = { n: c, cant: 0, total: 0 }); g.cant += 1; g.total += Number(v.total || 0) })
  const clientesCalc = Object.values(clientesMap).sort((a, b) => b.total - a.total).slice(0, 5).map((g) => [g.n, g.cant, money(g.total)])
  let a = 0
  const donut = dist.map(([, v, c]) => { const s = a; a += v; return `${c} ${s}% ${a}%` }).join(',')
  const X = (i) => 85 + i * 69, Y = (v) => 175 - (v / 2) * 165
  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><ShoppingCart className="text-hr-ink" size={44} /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Control de ventas</h1>
            <p className="mt-1 text-lg">Registro, seguimiento y análisis de ventas de productos de la banda.</p>
          </div>
          <Stat icon={ShoppingCart} l="Ventas Totales" v={money(totalVentasHist)} />
          <Stat icon={TrendingUp} l="Este Mes" v={money(ventasMes)} c="text-hr-green" />
          <Stat icon={Calendar} l="Mes Anterior" v={money(ventasMesAnt)} />
          <Stat icon={Percent} l="Variación" v={variacionV} />
          <Stat icon={ShoppingBag} l="Ventas Registradas" v={String(todasVentas.length)} />
        </div>
        <div className="mt-3 flex gap-3">
          {['Resumen', 'Registrar Venta', 'Historial de Ventas'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`title rounded-lg border-2 border-black px-4 py-1 text-lg normal-case shadow-[0_2px_0_#000] ${tab === t ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{t}</button>
          ))}
        </div>
      </section>

      {tab === 'Registrar Venta' ? (
        <RegistrarVenta ventas={registradas} onRegistrar={(v) => { const conAutor = { ...v, registrado_por: user, registrado_nombre: userNombre || user }; setRegistradas([conAutor, ...registradas]); onVenta?.(conAutor) }} onVolver={() => setTab('Resumen')} />
      ) : tab === 'Historial de Ventas' ? (
        <HistorialVentas ventas={registradas} historial={historialDb ?? (supabase ? [] : historialInicial)} onVolver={() => setTab('Resumen')} />
      ) : (
      <>
      <div className="grid grid-cols-[1020fr_440fr] gap-3">
        <div className="space-y-3">
          <section className="panel p-3">
            <Head icon={Calendar}>Ventas del mes</Head>
            <div className="flex items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-1.5 text-white shadow-[0_3px_0_#000]">
              <span className="title text-5xl">{show ? money(ventasMes) : '$ ••••••••'}</span>
              <button onClick={() => setShow(!show)}>{show ? <Eye size={32} /> : <EyeOff size={32} />}</button>
            </div>
          </section>
          <div className="grid grid-cols-[590fr_430fr] gap-3">
            <section className="panel p-3">
              <Head icon={TrendingUp} sub="(Últimos 7 días)" right={
                <span className="ml-auto flex gap-3 text-sm normal-case font-semibold">
                  {[['Ventas', '#ff8a00'], ['Cantidad (kg)', '#2e9a3d']].map(([n, c]) => <span key={n} className="flex items-center gap-1"><i className="h-3 w-3 rounded-full" style={{ background: c }} />{n}</span>)}
                </span>}>Evolución de ventas</Head>
              <svg viewBox="0 0 560 205" className="w-full">
                {[0, 0.4, 0.8, 1.2, 1.6, 2.0].map((t) => (
                  <text key={t} x="0" y={Y(t) + 4} fontSize="13" fontWeight="600">{t === 0 ? '$0' : t < 1 ? `$${t * 1000}K` : `$${t.toFixed(1)}M`}</text>
                ))}
                <line x1="62" x2="62" y1={Y(2)} y2={Y(0)} stroke="#000" strokeOpacity=".4" />
                {diasDatos.map(([d, b], i) => (
                  <g key={d}><rect x={X(i) - 28} y={Y(b)} width="56" height={Y(0) - Y(b)} fill={d === 'Vie' ? '#ff6a00' : '#ffa21a'} />
                    <text x={X(i)} y="198" fontSize="14" fontWeight="700" textAnchor="middle">{d}</text></g>
                ))}
                <polyline fill="none" stroke="#2e9a3d" strokeWidth="2.5" points={diasDatos.map(([, , l], i) => `${X(i)},${Y(l)}`).join(' ')} />
                {diasDatos.map(([, , l], i) => <circle key={i} cx={X(i)} cy={Y(l)} r="4.5" fill="#fff" stroke="#2e9a3d" strokeWidth="2" />)}
              </svg>
            </section>
            <section className="panel p-3">
              <Head icon={ShoppingCart} right={<Ver t="Ver todas" />}>Últimas ventas</Head>
              {ultimasCalc.map(([n, d, v]) => (
                <div key={n + d} className="flex items-center gap-3 border-b border-black/10 py-1">
                  <ShoppingCart className="text-hr-orange" size={28} />
                  <div className="flex-1 leading-tight"><div className="text-base font-bold">{n}</div><div className="text-xs text-black/70">{d}</div></div>
                  <span className="text-lg font-extrabold text-hr-green">+ {v}</span>
                </div>
              ))}
              {ultimasCalc.length === 0 && <p className="py-4 text-center text-black/50">Sin ventas registradas aún.</p>}
            </section>
          </div>
        </div>

        <section className="panel p-3">
          <Head icon={Trophy} sub="(Mes)">Top productos vendidos</Head>
          {topCalc.map((x) => (
            <div key={x.nombre} className="flex items-center gap-3 py-1.5">
              <Blob c={x.color} />
              <div className="w-28 leading-tight"><div className="title text-lg normal-case">{x.nombre}</div><div className="text-sm font-semibold">{x.texto}</div></div>
              <div className="h-3 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full bg-hr-orange" style={{ width: `${x.pct * 2.2}%` }} /></div>
              <b className="w-12 text-right text-lg">{x.pct}%</b>
            </div>
          ))}
          {topCalc.length === 0 && <p className="py-4 text-center text-black/50">Sin ventas registradas aún.</p>}
        </section>
      </div>

      <div className="grid grid-cols-[500fr_510fr_515fr] gap-3">
        <section className="panel p-3">
          <Head icon={BarChart3}>Resultado del mes</Head>
          {[[ShoppingCart, 'Ingresos por Ventas', money(ventasMes), 'text-hr-orange', ''], [MinusCircle, 'Costo de Producción', money(costoMes), 'text-red-600', 'text-red-600'], [Settings, 'Otros Costos (Gastos)', money(0), 'text-hr-orange', 'text-red-600']].map(([I, n, v, ic, vc]) => (
            <div key={n} className="flex items-center gap-3 border-b border-black/10 py-1.5 text-lg font-semibold"><I className={ic} size={26} /><span className="flex-1">{n}</span><b className={vc}>{v}</b></div>
          ))}
          <div className="flex items-center gap-3 rounded-md bg-green-200 px-1 py-1.5 text-xl font-bold"><BarChart3 className="text-hr-green" size={28} /><span className="flex-1">Utilidad Neta</span><b className="text-hr-green">{money(utilidadMesV)}</b></div>
          <div className="flex items-center gap-3 py-1.5 text-lg font-semibold"><Target className="text-red-600" size={28} /><span className="flex-1">Margen de Ganancia</span><b>{margenV}%</b></div>
        </section>
        <section className="panel p-3">
          <Head icon={ShoppingBag} sub="(Mes)">Ventas por producto</Head>
          <div className="flex items-center gap-4">
            <div className="grid h-44 w-44 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(from 0deg,${donutV})` }}>
              <div className="grid h-[112px] w-[112px] place-items-center rounded-full bg-[#f7f7f7] text-center leading-tight"><div><div className="text-xl font-extrabold">{money(totalVentasHist)}</div><div className="text-sm font-semibold">Total Ventas</div></div></div>
            </div>
            <ul className="flex-1 space-y-1.5 text-base font-semibold">
              {distCalc.length ? distCalc.map((x) => <li key={x.nombre} className="flex items-center gap-2"><span className="h-4 w-4 rounded-full" style={{ background: x.color }} /><span className="flex-1">{x.nombre}</span><b>{x.pct}%</b></li>) : <li className="text-black/50">Sin ventas registradas.</li>}
            </ul>
          </div>
        </section>
        <section className="panel p-3">
          <Head icon={Users} right={<Ver t="Ver todos" />}>Clientes / Contactos</Head>
          {clientesCalc.map(([n, c, t]) => (
            <div key={n} className="flex items-center gap-3 py-1.5">
              <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-black bg-hr-ink"><User className="text-hr-orange" size={26} fill="currentColor" /></span>
              <div className="flex-1 leading-tight"><div className="text-lg font-bold">{n}</div><div className="text-sm font-semibold">Compras: {c} &nbsp;|&nbsp; Total: {t}</div></div>
              <span className="rounded-md bg-green-200 px-4 py-0.5 text-base font-bold text-hr-green">Activo</span>
              <MoreVertical size={16} />
            </div>
          ))}
          {clientesCalc.length === 0 && <p className="py-4 text-center text-black/50">Sin clientes registrados aún.</p>}
        </section>
      </div>
      </>
      )}
    </main>
  )
}

function RegistrarVenta({ ventas, onRegistrar, onVolver }) {
  const [catalogo, setCatalogo] = useState(supabase ? [] : productos)
  const [prod, setProd] = useState(supabase ? null : productos[0])
  const [cliente, setCliente] = useState('')
  const [cantidad, setCantidad] = useState('1')
  const [unidad, setUnidad] = useState('un')
  const [precio, setPrecio] = useState('0')
  const [busqueda, setBusqueda] = useState('')
  const [catFiltro, setCatFiltro] = useState('Todas')
  const pago = 'Dinero sucio'
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [notas, setNotas] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)
  const [elementos, setElementos] = useState(supabase ? [] : ELEMENTOS_ROBO_DEF)
  const [elemSel, setElemSel] = useState(null)
  const [elemCant, setElemCant] = useState('1')
  const [elemPrecio, setElemPrecio] = useState('40')
  const [elemCliente, setElemCliente] = useState('NPC')
  const [elemError, setElemError] = useState('')
  const [elemOk, setElemOk] = useState(false)
  const cargarCatalogo = async () => {
    if (!supabase) return
    try {
      const [prodsR, preciosR, movsR] = await Promise.all([
        supabase.from('productos_inventario').select('*').order('id'),
        supabase.from('precios').select('nombre,precio_venta'),
        supabase.from('movimientos_inventario').select('producto,cantidad,tipo'),
      ])
      if (prodsR.error || !prodsR.data) return
      const extra = {}
      if (!movsR.error && movsR.data) movsR.data.forEach((m) => { extra[m.producto] = (extra[m.producto] || 0) + (m.tipo === 'entrada' ? Number(m.cantidad) : -Number(m.cantidad)) })
      const precioPorNombre = {}
      if (!preciosR.error && preciosR.data) preciosR.data.forEach((r) => { precioPorNombre[r.nombre] = Number(r.precio_venta) || 0 })
      const cat = prodsR.data.map((r) => ({ nombre: r.nombre, emoji: r.emoji || '📦', categoria: r.categoria || 'Producto', stock: Number(r.cantidad) + (extra[r.nombre] || 0), base: r.unidad || 'un', precio: precioPorNombre[r.nombre] || Number(r.costo) || 0, unidades: [r.unidad || 'un'] }))
      setCatalogo(cat)
      setProd((cur) => (cur && cat.some((c) => c.nombre === cur.nombre) ? cat.find((c) => c.nombre === cur.nombre) : (cat[0] || null)))
    } catch {}
  }
  useEffect(() => { cargarCatalogo() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['productos_inventario', 'precios', 'movimientos_inventario'], () => { clearTimeout(timer); timer = setTimeout(cargarCatalogo, 600) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])
  useEffect(() => {
    if (!prod) return
    const u = prod.base === 'g' ? 'g' : 'un'
    setUnidad(u); setPrecio(String(precioDe(prod, u)))
  }, [prod?.nombre])
  const cargarElementos = async () => {
    if (!supabase) return
    try {
      const { data, error } = await supabase.from('precios').select('nombre,precio_venta').eq('categoria', 'Elementos de robo').order('codigo')
      if (!error && data && data.length) {
        const emojis = Object.fromEntries(ELEMENTOS_ROBO_DEF.map((x) => [x.nombre, x.emoji]))
        setElementos(data.map((r) => ({ nombre: r.nombre, precio: Number(r.precio_venta) || 40, emoji: emojis[r.nombre] || '🧷' })))
      }
    } catch {}
  }
  useEffect(() => { cargarElementos() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['precios'], () => { clearTimeout(timer); timer = setTimeout(cargarElementos, 500) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])
  const elemActual = elementos.find((x) => x.nombre === elemSel) || elementos[0]
  const elegirElemento = (el) => { setElemSel(el.nombre); setElemPrecio(String(el.precio)); setElemError(''); setElemOk(false) }
  const venderElemento = (e) => {
    e.preventDefault()
    setElemOk(false)
    const el = elemActual
    if (!el) return setElemError('No hay elementos de robo cargados.')
    const cantE = Number(elemCant) || 0
    const puE = Number(elemPrecio) || 0
    if (cantE <= 0) return setElemError('Ingresá una cantidad mayor a 0.')
    if (puE <= 0) return setElemError('Ingresá un precio válido.')
    onRegistrar({
      id: Date.now(), producto: el.nombre, emoji: el.emoji, categoria: 'Elementos de robo',
      cantidad: cantE, unidad: 'und', precio: puE, total: cantE * puE, cliente: elemCliente.trim() || 'NPC', pago: 'Dinero sucio',
      fecha: new Date().toISOString().slice(0, 10), notas: '', cantidadBase: cantE, base: 'un',
      hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    })
    setElemOk(true); setElemCant('1')
  }

  const cant = Number(cantidad) || 0
  const pu = Number(precio) || 0
  const total = cant * pu
  const factor = prod && unidad === 'kg' && prod.base === 'g' ? 1000 : 1
  const cantBase = cant * factor
  const vendidoBase = prod ? ventas.filter((v) => v.producto === prod.nombre).reduce((s, v) => s + (v.cantidadBase || 0), 0) : 0
  const stock = prod ? Math.max(prod.stock - vendidoBase, 0) : 0
  const restante = stock - cantBase
  const costo = total * 0.65
  const ganancia = total - costo
  const totalSesion = ventas.reduce((s, v) => s + v.total, 0)
  const categoriasVentaLocal = ['Todas', ...new Set(catalogo.map((p) => p.categoria))]
  const productosFiltrados = catalogo.filter((p) => {
    const coincideNombre = p.nombre.toLowerCase().includes(busqueda.trim().toLowerCase())
    const coincideCategoria = catFiltro === 'Todas' || p.categoria === catFiltro
    return coincideNombre && coincideCategoria
  })

  const elegir = (p) => {
    const u = p.base === 'g' ? 'g' : 'un'
    setProd(p); setUnidad(u); setPrecio(String(precioDe(p, u))); setCantidad('1')
    setError(''); setOk(false)
  }

  const cambiarUnidad = (u) => {
    setUnidad(u); setPrecio(String(precioDe(prod, u))); setError(''); setOk(false)
  }

  const registrar = (e) => {
    e.preventDefault()
    setOk(false)
    if (!cliente.trim()) return setError('Ingresá el nombre del cliente.')
    if (!cant || cant <= 0) return setError(`Ingresá una cantidad mayor a 0 ${etiquetaUnidad(unidad)}.`)
    if (cantBase > stock) return setError(`Stock insuficiente: quedan ${stock} ${prod.base} de ${prod.nombre}.`)
    if (!pu || pu <= 0) return setError(`Ingresá un precio por ${textoPrecio(unidad)} válido.`)
    setError('')
    onRegistrar({
      id: Date.now(), producto: prod.nombre, emoji: prod.emoji, categoria: prod.categoria,
      cantidad: cant, unidad: etiquetaUnidad(unidad), precio: pu, total, cliente: cliente.trim(), pago, fecha, notas,
      cantidadBase: cantBase, base: prod.base,
      hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    })
    setOk(true); setCantidad('1'); setNotas(''); setCliente('')
  }

  if (!prod) return (
    <div className="space-y-3">
      <section className="panel p-4 text-center">
        <p className="py-8 text-lg font-semibold text-black/60">No hay productos en el inventario para vender. Registra productos desde Inventario.</p>
        <button onClick={onVolver} className="title mt-2 inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#eee] px-4 py-2 text-lg normal-case shadow-[0_2px_0_#000]"><ArrowLeft size={18} />Volver al resumen</button>
      </section>
    </div>
  )

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_420px] gap-3">
        <section className="panel p-4">
          <h2 className="title mb-3 flex items-center gap-2 text-2xl"><ShoppingCart className="text-hr-orange" size={22} />Datos de la venta</h2>

          <label className="title mb-1 block text-lg normal-case">Producto</label>
          <div className="mb-2 flex items-center gap-2">
            <div className="chip flex flex-1 items-center gap-2 px-3 py-1.5 text-black/50">
              <Search size={18} className="text-black" />
              <input id="venta-buscar" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar producto..." className="w-full bg-transparent text-lg font-semibold text-black outline-none placeholder:text-black/40" />
            </div>
            <div className="chip relative flex items-center">
              <select id="venta-categoria" value={catFiltro} onChange={(e) => setCatFiltro(e.target.value)}
                className="appearance-none bg-transparent py-1 pl-3 pr-8 text-base font-semibold outline-none">
                {categoriasVentaLocal.map((c) => <option key={c} value={c}>{c === 'Todas' ? 'Todas las categorías' : c}</option>)}
              </select>
              <span className="pointer-events-none absolute right-2 text-sm">▾</span>
            </div>
          </div>
          <div className="mb-4 grid grid-cols-3 gap-2">
            {productosFiltrados.map((p) => {
              const activo = prod.nombre === p.nombre
              const vendido = ventas.filter((v) => v.producto === p.nombre).reduce((s, v) => s + (v.cantidadBase || 0), 0)
              const disponible = Math.max(p.stock - vendido, 0)
              return (
                <button key={p.nombre} type="button" onClick={() => elegir(p)}
                  className={`chip flex items-center gap-2 rounded-xl px-3 py-2 text-left ${activo ? 'bg-hr-orange text-white' : ''}`}>
                  <span className="text-3xl leading-none">{p.emoji}</span>
                  <div className="min-w-0 leading-tight">
                    <div className="title truncate text-base normal-case">{p.nombre}</div>
                    <div className={`text-xs font-bold ${activo ? 'text-white/90' : 'text-black/60'}`}>{disponible} {p.base} · {money(p.precio)}/{p.base}{disponible === 0 ? ' · Agotado' : ''}</div>
                  </div>
                </button>
              )
            })}
            {productosFiltrados.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center gap-1 py-6 text-black/50">
                <Search size={34} />
                <p className="text-lg font-semibold">No se encontraron productos.</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="venta-cliente">Cliente</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <User size={20} className="text-hr-orange" />
                <input id="venta-cliente" value={cliente} onChange={(e) => { setCliente(e.target.value); setError(''); setOk(false) }}
                  placeholder="¿Para quién es?" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="venta-fecha">Fecha</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Calendar size={20} className="text-hr-orange" />
                <input id="venta-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full bg-transparent text-lg font-semibold outline-none" />
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="venta-cantidad">Cantidad</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Package size={20} className="text-hr-orange" />
                <input id="venta-cantidad" type="number" min="0" step="any" value={cantidad} onChange={(e) => { setCantidad(e.target.value); setError(''); setOk(false) }}
                  className="w-full bg-transparent text-lg font-semibold outline-none" />
                <select id="venta-unidad" value={unidad} onChange={(e) => cambiarUnidad(e.target.value)}
                  className="rounded-md border-2 border-black bg-white px-2 py-0.5 text-base font-bold outline-none">
                  {unidadesVenta.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="venta-precio">Precio por {textoPrecio(unidad)}</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Tag size={20} className="text-hr-orange" />
                <input id="venta-precio" type="number" min="0" step="100" value={precio} onChange={(e) => { setPrecio(e.target.value); setError(''); setOk(false) }}
                  className="w-full bg-transparent text-lg font-semibold outline-none" />
              </div>
            </div>
          </div>

          <label className="title mb-1 mt-3 block text-lg normal-case">Método de pago</label>
          <div className="chip flex items-center gap-2 rounded-xl bg-[#eee] px-4 py-2 text-lg font-bold">
            <Banknote size={22} className="text-hr-orange" />
            Dinero sucio
            <span className="ml-auto text-sm font-semibold text-black/60">único método aceptado</span>
          </div>

          <label className="title mb-1 mt-3 block text-lg normal-case" htmlFor="venta-notas">Notas</label>
          <textarea id="venta-notas" rows="2" value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Observaciones de la venta..."
            className="chip w-full resize-none rounded-xl px-3 py-2 text-base font-semibold outline-none placeholder:text-black/40" />
        </section>

        <section className="panel flex flex-col p-4">
          <h2 className="title mb-2 flex items-center gap-2 text-2xl"><Calculator className="text-hr-orange" size={22} />Resumen de la venta</h2>

          <div className="mb-3 flex items-center gap-3 rounded-xl border-2 border-black bg-[#eee] p-2.5">
            <span className="text-4xl leading-none">{prod.emoji}</span>
            <div className="min-w-0 leading-tight">
              <div className="title text-xl normal-case">{prod.nombre}</div>
              <div className="text-sm font-semibold">{cant || 0} {etiquetaUnidad(unidad)} × {money(pu)}</div>
            </div>
          </div>

          <div className="space-y-1 border-b-2 border-black/10 pb-2 text-lg font-semibold">
            <div className="flex justify-between"><span>Subtotal</span><b>{money(total)}</b></div>
            <div className="flex justify-between"><span>Descuento</span><b>{money(0)}</b></div>
            <div className="flex justify-between text-sm"><span>Cliente</span><span className="max-w-[60%] truncate font-bold">{cliente.trim() || 'Sin cliente'}</span></div>
            <div className="flex justify-between text-sm"><span>Pago</span><span className="font-bold">{pago}</span></div>
          </div>

          <div className="my-2 flex items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-white shadow-[0_3px_0_#000]">
            <span className="title text-2xl">Total</span>
            <span className="title text-4xl">{money(total)}</span>
          </div>

          <div className="mb-2 flex items-center justify-between rounded-lg bg-green-200 px-3 py-1.5 text-base font-bold text-hr-green">
            <span className="flex items-center gap-1"><Target size={18} />Ganancia estimada</span>
            <span>{money(ganancia)}</span>
          </div>

          <div className="mb-3">
            <div className="mb-1 flex justify-between text-sm font-bold">
              <span>Stock de {prod.nombre}</span>
              <span className={restante < 0 ? 'text-red-600' : ''}>{stock} {prod.base} → {Math.max(Math.round(restante * 100) / 100, 0)} {prod.base}</span>
            </div>
            <div className="h-3 rounded-full border border-black/30 bg-black/10">
              <div className={`h-full rounded-full ${cantBase > stock ? 'bg-red-600' : 'bg-hr-orange'}`} style={{ width: `${Math.min(100, (cantBase / stock) * 100)}%` }} />
            </div>
          </div>

          {error && <div role="alert" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-2 text-base font-bold text-red-700"><X size={18} />{error}</div>}
          {ok && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-2 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Venta registrada correctamente.</div>}

          <button onClick={registrar} className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-3xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5 active:shadow-[0_2px_0_#000]">
            <Check size={26} strokeWidth={3} />Confirmar venta
          </button>
          <button onClick={onVolver} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] py-2 text-lg normal-case">
            <ArrowLeft size={18} />Volver al resumen
          </button>
        </section>
      </div>

      <form onSubmit={venderElemento} className="panel p-4">
        <h2 className="title mb-1 flex items-center gap-2 text-2xl"><ShoppingBag className="text-hr-orange" size={24} />Elementos de robo · venta a NPC</h2>
        <p className="mb-3 text-base font-semibold text-black/60">Botín de los robos vendido a los NPC de la ciudad. Elegí el elemento y la cantidad.</p>
        {elementos.length === 0 ? (
          <p className="py-3 text-black/50">Sin elementos cargados. El administrador puede cargarlos en Precios (categoría «Elementos de robo»).</p>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {elementos.map((el) => (
                <button key={el.nombre} type="button" onClick={() => elegirElemento(el)}
                  className={`chip flex items-center gap-1.5 rounded-full px-3 py-1.5 text-base font-bold ${elemActual?.nombre === el.nombre ? 'bg-hr-orange text-white' : ''}`}>
                  <span className="text-xl leading-none">{el.emoji}</span>{el.nombre} · {money(el.precio)}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="elem-cantidad">Cantidad</label>
                <div className="chip flex items-center gap-1 rounded-xl px-2 py-2">
                  <Package size={18} className="shrink-0 text-hr-orange" />
                  <input id="elem-cantidad" type="number" min="0" step="1" value={elemCant} onChange={(e) => { setElemCant(e.target.value); setElemError(''); setElemOk(false) }} placeholder="1" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
                </div>
              </div>
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="elem-precio">Precio unitario</label>
                <div className="chip flex items-center gap-1 rounded-xl px-2 py-2">
                  <Tag size={18} className="shrink-0 text-hr-orange" />
                  <input id="elem-precio" type="number" min="0" step="1" value={elemPrecio} onChange={(e) => { setElemPrecio(e.target.value); setElemError(''); setElemOk(false) }} placeholder="40" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
                </div>
              </div>
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="elem-cliente">Cliente</label>
                <div className="chip flex items-center gap-1 rounded-xl px-2 py-2">
                  <User size={18} className="shrink-0 text-hr-orange" />
                  <input id="elem-cliente" value={elemCliente} onChange={(e) => { setElemCliente(e.target.value); setElemError(''); setElemOk(false) }} placeholder="NPC" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
                </div>
              </div>
            </div>
            <div className="mb-3 mt-3 flex items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-white shadow-[0_3px_0_#000]">
              <span className="title text-xl">Total</span>
              <span className="title text-3xl">{money((Number(elemCant) || 0) * (Number(elemPrecio) || 0))}</span>
            </div>
            {elemError && <div role="alert" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-2 text-base font-bold text-red-700"><X size={18} />{elemError}</div>}
            {elemOk && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-2 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Elementos vendidos a NPC correctamente.</div>}
            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-2xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5">
              <Check size={24} strokeWidth={3} />Vender elementos
            </button>
          </>
        )}
      </form>

      <section className="panel p-3">
        <div className="mb-2 flex items-center gap-2">
          <ShoppingBag className="text-hr-orange" size={24} />
          <h2 className="title flex-1 text-2xl">Ventas registradas en esta sesión</h2>
          <span className="chip rounded-lg px-3 py-1 text-sm font-bold">{ventas.length} ventas · {money(totalSesion)}</span>
        </div>
        {ventas.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1 py-6 text-black/50">
            <ShoppingCart size={40} />
            <p className="text-lg font-semibold">Todavía no registraste ventas. Completá el formulario y confirmá.</p>
          </div>
        ) : (
          <div>
            <div className="grid gcols-venth gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
              <span>Producto</span><span>Cliente</span><span>Vendedor</span><span>Cantidad</span><span>Precio unit.</span><span>Total</span><span>Pago</span><span>Hora</span>
            </div>
            {ventas.map((v) => (
              <div key={v.id} className="grid gcols-venth items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
                <span className="flex items-center gap-2 font-bold"><span className="text-2xl leading-none">{v.emoji}</span>{v.producto}</span>
                <span className="truncate">{v.cliente}</span>
                <span className="truncate">{v.registrado_nombre || v.registrado_por || '—'}</span>
                <span>{v.cantidad} {v.unidad}</span>
                <span>{money(v.precio)}</span>
                <span className="font-extrabold text-hr-green">+ {money(v.total)}</span>
                <span>{v.pago}</span>
                <span className="text-black/60">{v.hora}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function HistorialVentas({ ventas, historial = historialInicial, onVolver }) {
  const [busqueda, setBusqueda] = useState('')
  const [periodo, setPeriodo] = useState('Todas')
  const [pagina, setPagina] = useState(1)
  const POR_PAGINA = 10

  const formatearFecha = (f) => {
    if (!f) return '—'
    if (f.includes('/')) return f
    const [y, m, d] = f.split('-')
    return `${d}/${m}/${y}`
  }
  const hoy = formatearFecha(new Date().toISOString().slice(0, 10))

  const todas = [
    ...ventas.map((v) => ({ ...v, key: `s-${v.id}`, fecha: formatearFecha(v.fecha), sesion: true })),
    ...historial.map((v) => ({ ...v, key: v.id, sesion: false })),
  ]

  const filtradas = todas.filter((v) => {
    const q = busqueda.trim().toLowerCase()
    const coincide = !q || v.producto.toLowerCase().includes(q) || v.cliente.toLowerCase().includes(q)
    if (!coincide) return false
    if (periodo === 'Hoy') return v.fecha === hoy
    return true
  })

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas)
  const desde = (paginaActual - 1) * POR_PAGINA
  const paginadas = filtradas.slice(desde, desde + POR_PAGINA)

  const total = filtradas.reduce((s, v) => s + v.total, 0)
  const ticket = filtradas.length ? total / filtradas.length : 0
  const clientesUnicos = new Set(filtradas.map((v) => v.cliente)).size

  const cambiarBusqueda = (valor) => { setBusqueda(valor); setPagina(1) }
  const cambiarPeriodo = (valor) => { setPeriodo(valor); setPagina(1) }

  return (
    <div className="space-y-3">
      <section className="panel p-3">
        <div className="mb-3 flex items-center gap-2">
          <History className="text-hr-orange" size={26} strokeWidth={3} />
          <h2 className="title flex-1 text-2xl">Historial de ventas</h2>
          <div className="chip flex w-64 items-center gap-2 px-3 py-1 text-black/50">
            <Search size={18} className="text-black" />
            <input id="hist-buscar" value={busqueda} onChange={(e) => cambiarBusqueda(e.target.value)}
              placeholder="Buscar producto o cliente..." className="w-full bg-transparent text-base font-semibold text-black outline-none placeholder:text-black/40" />
          </div>
          <div className="chip relative flex items-center">
            <select id="hist-periodo" value={periodo} onChange={(e) => cambiarPeriodo(e.target.value)}
              className="appearance-none bg-transparent py-1 pl-3 pr-8 text-base font-semibold outline-none">
              <option value="Todas">Todas las ventas</option>
              <option value="Hoy">Hoy</option>
            </select>
            <span className="pointer-events-none absolute right-2 text-sm">▾</span>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-2">
          <Stat icon={ShoppingCart} l="Ventas" v={String(filtradas.length)} />
          <Stat icon={Banknote} l="Total facturado" v={money(total)} c="text-hr-green" />
          <Stat icon={Calculator} l="Ticket promedio" v={money(ticket)} />
          <Stat icon={Users} l="Clientes" v={String(clientesUnicos)} />
        </div>

        {filtradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1 py-10 text-black/50">
            <History size={40} />
            <p className="text-lg font-semibold">No hay ventas que coincidan con la búsqueda.</p>
          </div>
        ) : (
          <div>
            <div className="grid gcols-vents gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
              <span>Producto</span><span>Cliente</span><span>Registrado por</span><span>Cantidad</span><span>Precio unit.</span><span>Total</span><span>Pago</span><span>Fecha</span><span>Hora</span>
            </div>
            {paginadas.map((v) => (
              <div key={v.key} className="grid gcols-vents items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
                <span className="flex min-w-0 items-center gap-2 font-bold">
                  <span className="text-2xl leading-none">{v.emoji}</span>
                  <span className="truncate">{v.producto}</span>
                  {v.sesion && <span className="shrink-0 rounded-full border border-black bg-hr-orange px-1.5 text-[10px] font-bold uppercase text-white">Sesión</span>}
                </span>
                <span className="truncate">{v.cliente}</span>
                <span className="truncate">{v.registrado_nombre || v.registrado_por || '—'}</span>
                <span>{v.cantidad} {v.unidad}</span>
                <span>{money(v.precio)}</span>
                <span className="font-extrabold text-hr-green">+ {money(v.total)}</span>
                <span>{v.pago}</span>
                <span className="text-black/70">{v.fecha}</span>
                <span className="text-black/60">{v.hora}</span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 border-t-2 border-black px-2 pt-1.5">
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => setPagina(paginaActual - 1)} disabled={paginaActual === 1}
                  aria-label="Página anterior" className="chip flex items-center justify-center rounded-lg px-2 py-1 disabled:opacity-40 disabled:shadow-none">
                  <ChevronLeft size={18} strokeWidth={3} />
                </button>
                {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" onClick={() => setPagina(n)}
                    className={`chip flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-base font-bold ${n === paginaActual ? 'bg-hr-orange text-white' : ''}`}>
                    {n}
                  </button>
                ))}
                <button type="button" onClick={() => setPagina(paginaActual + 1)} disabled={paginaActual === totalPaginas}
                  aria-label="Página siguiente" className="chip flex items-center justify-center rounded-lg px-2 py-1 disabled:opacity-40 disabled:shadow-none">
                  <ChevronRight size={18} strokeWidth={3} />
                </button>
              </div>
              <span className="text-sm font-bold text-black/60">
                Mostrando {filtradas.length === 0 ? 0 : desde + 1}–{Math.min(desde + POR_PAGINA, filtradas.length)} de {filtradas.length}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between border-t-2 border-black px-2 pt-1.5 text-lg font-bold">
              <span className="title normal-case">Total filtrado</span>
              <span className="text-hr-green">{money(total)}</span>
            </div>
          </div>
        )}
      </section>

      <button onClick={onVolver} className="title flex items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] px-6 py-2 text-lg normal-case shadow-[0_2px_0_#000]">
        <ArrowLeft size={18} />Volver al resumen
      </button>
    </div>
  )
}
