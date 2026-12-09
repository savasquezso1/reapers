import { useEffect, useState } from 'react'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import {
  Coins, ArrowDown, Percent, ClipboardList, Calendar, Eye, EyeOff, Plus, ArrowRight,
  MoreVertical, Leaf, Package, Wrench, Truck, Lightbulb, Settings, Ellipsis, Store, BarChart3, FileText, Boxes,
  Search, ChevronLeft, ChevronRight,
} from 'lucide-react'

const flujo = [['Lun', 390], ['Mar', 610], ['Mié', 520], ['Jue', 620], ['Vie', 960], ['Sáb', 610], ['Dom', 680]]
const recientes = [
  [Leaf, 'Fertilizante (10 L)', 'Hoy, 09:30', 'Insumos', '$420.000'], [Package, 'Sustrato (50 kg)', 'Ayer, 16:20', 'Insumos', '$580.000'],
  [Wrench, 'Herramientas de poda', 'Ayer, 14:22', 'Equipamiento', '$230.000'], [Truck, 'Transporte de insumos', '21 Nov, 10:15', 'Transporte', '$840.000'],
  [Lightbulb, 'Iluminación LED (600W)', '20 Nov, 11:05', 'Equipamiento', '$1.250.000'],
]
const badge = { Insumos: 'border-green-600 bg-green-100 text-green-700', Equipamiento: 'border-purple-700 bg-purple-100 text-purple-800', Transporte: 'border-blue-600 bg-blue-100 text-blue-700' }
const dist = [['Insumos de Cultivo', 52, '#22a63a'], ['Operaciones', 18, '#ff8a00'], ['Equipamiento', 12, '#8b2be2'], ['Transporte', 10, '#2d9cff'], ['Otros', 8, '#b5b5b5']]
const cat = [[Leaf, 'Insumos de Cultivo', '$ 2.280.000', 52], [Settings, 'Operaciones', '$ 790.000', 18], [Package, 'Equipamiento', '$ 530.000', 12], [Truck, 'Transporte', '$ 440.000', 10], [Ellipsis, 'Otros', '$ 350.000', 8]]

const gastosBase = [
  { id: 'b1', desc: 'Fertilizante (10 L)', categoria: 'Insumos de Cultivo', caja: 'Cultivos', monto: 420000, proveedor: 'Grow Supplies', fecha: 'Hoy, 09:30' },
  { id: 'b2', desc: 'Sustrato (50 kg)', categoria: 'Insumos de Cultivo', caja: 'Cultivos', monto: 580000, proveedor: 'AgroTotal', fecha: 'Ayer, 16:20' },
  { id: 'b3', desc: 'Herramientas de poda', categoria: 'Equipamiento', caja: 'Operaciones', monto: 230000, proveedor: 'EcoPack', fecha: 'Ayer, 14:22' },
  { id: 'b4', desc: 'Transporte de insumos', categoria: 'Transporte', caja: 'Operaciones', monto: 840000, proveedor: 'TransLog', fecha: 'Ayer, 10:15' },
  { id: 'b5', desc: 'Iluminación LED (600W)', categoria: 'Equipamiento', caja: 'Operaciones', monto: 1250000, proveedor: 'Grow Supplies', fecha: '05 Dic, 11:05' },
  { id: 'b6', desc: 'Macetas (20 L) x20', categoria: 'Insumos de Cultivo', caja: 'Cultivos', monto: 350000, proveedor: 'EcoPack', fecha: '05 Dic, 09:40' },
  { id: 'b7', desc: 'Bolsas Ziploc x100', categoria: 'Operaciones', caja: 'Caja General', monto: 150000, proveedor: 'EcoPack', fecha: '04 Dic, 16:05' },
  { id: 'b8', desc: 'Pago de energía eléctrica', categoria: 'Operaciones', caja: 'Caja General', monto: 620000, proveedor: '', fecha: '04 Dic, 08:00' },
  { id: 'b9', desc: 'Fertilizante foliar', categoria: 'Insumos de Cultivo', caja: 'Cultivos', monto: 310000, proveedor: 'AgroTotal', fecha: '03 Dic, 15:30' },
  { id: 'b10', desc: 'Transporte de cosecha', categoria: 'Transporte', caja: 'Operaciones', monto: 450000, proveedor: 'TransLog', fecha: '03 Dic, 12:10' },
  { id: 'b11', desc: 'Ventiladores', categoria: 'Equipamiento', caja: 'Operaciones', monto: 780000, proveedor: 'Grow Supplies', fecha: '02 Dic, 17:45' },
  { id: 'b12', desc: 'Sustrato premium', categoria: 'Insumos de Cultivo', caja: 'Cultivos', monto: 520000, proveedor: 'AgroTotal', fecha: '02 Dic, 10:20' },
]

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

export default function Gastos({ onGasto, cajas = [], user = '', userNombre = '' }) {
  const [tab, setTab] = useState('Resumen')
  const [show, setShow] = useState(true)
  const [registrados, setRegistrados] = useState([])
  const [categorias, setCategorias] = useState(['Insumos de Cultivo', 'Operaciones', 'Equipamiento', 'Transporte', 'Otros'])
  const [proveedores, setProveedores] = useState(supabase ? ['Otros'] : ['Grow Supplies', 'AgroTotal', 'EcoPack', 'TransLog', 'Otros'])
  const [gastosDb, setGastosDb] = useState(null)
  const [cargando, setCargando] = useState(!!supabase)
  const cargarGastosDb = async () => {
    if (!supabase) return
    try {
      const [gastosR, provsR] = await Promise.all([
        supabase.from('gastos').select('*').order('created_at', { ascending: false }),
        supabase.from('proveedores_inventario').select('nombre,activo').order('id'),
      ])
      const { data, error } = gastosR
      if (!error && data) {
        setGastosDb(data.map((r) => ({ id: `db-${r.id}`, desc: r.descripcion, categoria: r.categoria, caja: r.caja, monto: Number(r.monto), proveedor: r.proveedor || '', fecha: r.fecha, registrado_por: r.registrado_por || '', registrado_nombre: r.registrado_nombre || '' })))
        const catsDb = [...new Set(data.map((r) => r.categoria).filter(Boolean))]
        if (catsDb.length) setCategorias((cur) => [...cur, ...catsDb.filter((c) => !cur.includes(c))])
      }
      if (!provsR.error && provsR.data) {
        const nombres = provsR.data.filter((p) => p.activo !== false).map((p) => p.nombre).filter(Boolean)
        setProveedores([...new Set([...nombres, 'Otros'])])
      }
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) } finally { setCargando(false) }
  }
  useEffect(() => { cargarGastosDb() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['gastos', 'proveedores_inventario'], () => { clearTimeout(timer); timer = setTimeout(cargarGastosDb, 500) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])
  const todasGastos = [...registrados, ...(gastosDb ?? (supabase ? [] : gastosBase))]
  const MESES_ES = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11 }
  const fechaDeGasto = (f) => {
    if (!f) return null
    if (/^\d{4}-\d{2}-\d{2}/.test(f)) { const d = new Date(f.length === 10 ? f + 'T12:00:00' : f); return isNaN(d) ? null : d }
    const hoy = new Date()
    if (f.startsWith('Hoy')) return hoy
    if (f.startsWith('Ayer')) { const d = new Date(hoy); d.setDate(d.getDate() - 1); return d }
    const m = f.match(/^(\d{1,2})\s+(\w{3})/i)
    if (m && MESES_ES[m[2].toLowerCase()] !== undefined) return new Date(hoy.getFullYear(), MESES_ES[m[2].toLowerCase()], Number(m[1]))
    return null
  }
  const totalGastos = todasGastos.reduce((s, g) => s + Number(g.monto || 0), 0)
  const sumaGastos = (fn) => todasGastos.filter(fn).reduce((s, g) => s + Number(g.monto || 0), 0)
  const gastosMes = sumaGastos((g) => { const d = fechaDeGasto(g.fecha); const n = new Date(); return d && d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear() })
  const gastosMesAnt = sumaGastos((g) => { const d = fechaDeGasto(g.fecha); const n = new Date(); return d && d.getMonth() === n.getMonth() - 1 && d.getFullYear() === n.getFullYear() })
  const variacionG = gastosMesAnt > 0 ? `${(((gastosMes - gastosMesAnt) / gastosMesAnt) * 100).toFixed(1)}%` : '—'
  const moneyG = (n) => '$ ' + Math.round(n).toLocaleString('es-CO')
  const ICONO_CAT = { 'Insumos de Cultivo': Leaf, Operaciones: Settings, Equipamiento: Package, Transporte: Truck, Otros: Ellipsis }
  const distCalcG = categorias.map((nombre, i) => {
    const tot = todasGastos.filter((g) => g.categoria === nombre).reduce((s, g) => s + Number(g.monto || 0), 0)
    return { nombre, total: tot, pct: totalGastos > 0 ? Math.round((tot / totalGastos) * 1000) / 10 : 0, color: ['#22a63a', '#ff8a00', '#8b2be2', '#2d9cff', '#b5b5b5'][i % 5], icono: ICONO_CAT[nombre] || Package }
  })
  const donutG = (() => { let acc = 0; const conDatos = distCalcG.filter((x) => x.total > 0); return conDatos.length ? conDatos.map((x) => { const s = acc; acc += x.pct; return `${x.color} ${s}% ${acc}%` }).join(',') : '#e5e5e5 0% 100%' })()
  const recientesCalc = [...todasGastos].sort((a, b) => (fechaDeGasto(b.fecha) || 0) - (fechaDeGasto(a.fecha) || 0)).slice(0, 5).map((g) => {
    const icono = ICONO_CAT[g.categoria] || Package
    const badgeCat = `${g.categoria || ''}`.includes('Insumo') ? 'Insumos' : g.categoria
    const fechaTxt = (g.fecha || '').includes(',') ? g.fecha : (() => { const d = fechaDeGasto(g.fecha); return d ? d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }).replace('.', '') : (g.fecha || '') })()
    const badgeClase = badge[badgeCat] || 'border-black/40 bg-[#eee] text-black/70'
    return [icono, g.desc, fechaTxt, badgeCat, moneyG(g.monto), badgeClase]
  })
  const flujoDatos = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    const etiqueta = d.toLocaleDateString('es-CO', { weekday: 'short' }).replace('.', '').replace(/^./, (c) => c.toUpperCase())
    const tot = todasGastos.filter((g) => { const fg = fechaDeGasto(g.fecha); return fg && fg.toDateString() === d.toDateString() }).reduce((s, g) => s + Number(g.monto || 0), 0)
    return [etiqueta, tot / 1000]
  })
  const provMap = {}
  todasGastos.forEach((g) => { if (!g.proveedor) return; const p = provMap[g.proveedor] || (provMap[g.proveedor] = { nombre: g.proveedor, total: 0 }); p.total += Number(g.monto || 0) })
  const provCalc = Object.values(provMap).sort((a, b) => b.total - a.total).slice(0, 5).map((p, i) => ({ ...p, pct: totalGastos > 0 ? Math.round((p.total / totalGastos) * 1000) / 10 : 0, icono: [Store, Leaf, Package, Truck, Package][i % 5] }))
  let a = 0
  const donut = donutG
  const X = (i) => 70 + i * 62, Y = (v) => 175 - (v / 1200) * 165
  if (cargando) return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <h1 className="title text-5xl leading-none">Control de gastos</h1>
        <p className="mt-2 text-lg font-bold text-black/60">Cargando gastos…</p>
      </section>
    </main>
  )
  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Coins className="text-hr-ink" size={44} fill="#ff9a3c" /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Control de gastos</h1>
            <p className="mt-1 text-lg">Registro, seguimiento y análisis de todos los gastos de la banda.</p>
          </div>
          <Stat icon={Coins} l="Gastos Totales" v={moneyG(totalGastos)} />
          <Stat icon={ArrowDown} l="Este Mes" v={moneyG(gastosMes)} c="text-red-600" />
          <Stat icon={ArrowDown} l="Mes Anterior" v={moneyG(gastosMesAnt)} c="text-hr-green" />
          <Stat icon={Percent} l="Variación" v={variacionG} />
          <Stat icon={ClipboardList} l="Gastos Registrados" v={String(todasGastos.length)} />
        </div>
        <div className="mt-3 flex gap-3">
          {['Resumen', 'Registrar Gasto', 'Listado de Gastos'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`title rounded-lg border-2 border-black px-4 py-1 text-lg normal-case shadow-[0_2px_0_#000] ${tab === t ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{t}</button>
          ))}
        </div>
      </section>

      {tab === 'Registrar Gasto' ? (
        <RegistrarGasto cajas={cajas} onGasto={onGasto} registrados={registrados} onRegistrar={(g) => { const conAutor = { ...g, registrado_por: user, registrado_nombre: userNombre || user }; setRegistrados([conAutor, ...registrados]); if (supabase) { const payloadGasto = { descripcion: conAutor.desc, categoria: conAutor.categoria, caja: conAutor.caja, monto: conAutor.monto, proveedor: conAutor.proveedor || '', fecha: conAutor.fecha, registrado_por: conAutor.registrado_por, registrado_nombre: conAutor.registrado_nombre }; (async () => { const { error } = await supabase.from('gastos').insert(payloadGasto); if (error) { console.warn('Gasto sin ID de base; respaldo con ID local:', error.message); guardarEnSupabase(supabase.from('gastos').insert({ ...payloadGasto, id: conAutor.id })) } })() } }} categorias={categorias} proveedores={proveedores} />
      ) : tab === 'Listado de Gastos' ? (
        <ListadoGastos registrados={registrados} base={gastosDb ?? (supabase ? [] : gastosBase)} />
      ) : (<>
      <div className="grid grid-cols-[500fr_1040fr] items-start gap-3">
        <div className="space-y-3">
        <section className="panel p-3">
          <Head icon={Calendar}>Gasto del mes</Head>
          <div className="flex items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-3 text-white shadow-[0_3px_0_#000]">
            <span className="title text-5xl">{show ? moneyG(gastosMes) : '$ ••••••••'}</span>
            <button onClick={() => setShow(!show)}>{show ? <Eye size={32} /> : <EyeOff size={32} />}</button>
          </div>
        </section>
        <section className="panel p-3">
          <Head icon={BarChart3} sub="(Mes)">Distribución de gastos</Head>
          <div className="flex flex-col items-center gap-4 pt-1">
            <div className="grid h-60 w-60 place-items-center rounded-full" style={{ background: `conic-gradient(from 0deg,${donut})` }}>
              <div className="grid h-[156px] w-[156px] place-items-center rounded-full bg-[#f7f7f7] text-center leading-tight"><div><div className="text-2xl font-extrabold">{moneyG(gastosMes)}</div><div className="text-lg font-semibold">Total Mes</div></div></div>
            </div>
            <ul className="w-full space-y-2 text-base font-semibold">
              {distCalcG.filter((x) => x.total > 0).map((x) => <li key={x.nombre} className="flex items-center gap-2"><span className="h-4 w-4 rounded-full" style={{ background: x.color }} /><span className="flex-1">{x.nombre}</span><b>{x.pct}%</b></li>)}
              {distCalcG.every((x) => x.total === 0) && <li className="text-black/50">Sin gastos registrados.</li>}
            </ul>
          </div>
        </section>
        </div>
        <div className="grid grid-cols-[610fr_430fr] items-start gap-3">
        <section className="panel p-3">
          <Head icon={FileText} right={<Ver t="Ver todos" />}>Gastos recientes</Head>
          {recientesCalc.map(([I, n, d, b, v, bc]) => (
            <div key={n} className="flex items-center gap-3 border-b border-black/10 py-1">
              <I className="text-hr-orange" size={30} />
              <div className="w-44 leading-tight"><div className="text-base font-bold">{n}</div><div className="text-xs text-black/70">{d}</div></div>
              <span className={`rounded-full border px-3 text-sm font-bold ${bc}`}>{b}</span>
              <span className="ml-auto text-lg font-extrabold text-red-600">- {v}</span>
              <MoreVertical size={16} />
            </div>
          ))}
          {recientesCalc.length === 0 && <p className="py-4 text-center text-black/50">Sin gastos recientes.</p>}
        </section>

        <section className="panel p-3">
          <Head icon={Boxes} sub="(Mes)">Resumen por categoría</Head>
          {distCalcG.map((x) => (
            <div key={x.nombre} className="border-b border-black/10 py-1">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <x.icono className="shrink-0 text-hr-orange" size={22} />
                <span className="flex-1 leading-tight font-bold">{x.nombre}</span>
                <b className="shrink-0 text-red-600">{moneyG(x.total)}</b>
              </div>
              <div className="mt-1 flex items-center gap-2 pl-8">
                <div className="h-2 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full bg-hr-orange" style={{ width: `${x.pct * 1.8}%` }} /></div>
                <b className="w-10 shrink-0 text-right text-sm">{x.pct}%</b>
              </div>
            </div>
          ))}
        </section>

        <section className="panel col-span-2 p-3">
          <Head icon={Calendar} sub="(Últimos 7 días)">Flujo de gastos</Head>
          <svg viewBox="0 0 500 205" className="mx-auto block w-full max-w-[540px]">
            {[0, 200, 400, 600, 800, 1000, 1200].map((t) => (
              <g key={t}><text x="0" y={Y(t) + 4} fontSize="13" fontWeight="600">{t === 0 ? '0' : t >= 1000 ? `${t / 1000}${t === 1000 ? '.0' : '.2'}M` : `${t}K`}</text>
                <line x1="45" x2="490" y1={Y(t)} y2={Y(t)} stroke="#000" strokeOpacity=".08" /></g>
            ))}
            {flujoDatos.map(([d, v], i) => (
              <g key={d}><rect x={X(i) - 25} y={Y(v)} width="50" height={Y(0) - Y(v)} fill="#ff9a1a" opacity={d === 'Vie' ? 1 : 0.85} />
                <text x={X(i) - 12} y="198" fontSize="14" fontWeight="700">{d}</text></g>
            ))}
            <polyline fill="none" stroke="#ff7a00" strokeWidth="2.5" points={flujoDatos.map(([, v], i) => `${X(i)},${Y(v)}`).join(' ')} />
            {flujoDatos.map(([, v], i) => <circle key={i} cx={X(i)} cy={Y(v)} r="4.5" fill="#fff" stroke="#ff7a00" strokeWidth="2" />)}
          </svg>
        </section>
        </div>
      </div>
      </>)}
    </main>
  )
}

function RegistrarGasto({ cajas, onGasto, registrados, onRegistrar, categorias, proveedores }) {
  const moneyAbs = (n) => '$ ' + Math.abs(n).toLocaleString('es-CO')
  const [desc, setDesc] = useState('')
  const [categoria, setCategoria] = useState('Insumos de Cultivo')
  const [caja, setCaja] = useState(cajas[0]?.nombre || 'Caja General')
  const [monto, setMonto] = useState('')
  const [proveedor, setProveedor] = useState('')
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)
  const m = Number(monto) || 0
  const saldoCaja = (cajas.find((c) => c.nombre === caja) || {}).saldo ?? 0
  const restante = saldoCaja - m
  const totalSesion = registrados.reduce((s, g) => s + g.monto, 0)

  const submit = (e) => {
    e.preventDefault()
    setOk(false)
    if (!desc.trim()) return setErr('Describe el gasto.')
    if (m <= 0) return setErr('Ingresa un monto mayor a 0.')
    if (m > saldoCaja) return setErr(`Fondos insuficientes en ${caja}: quedan ${moneyAbs(saldoCaja)}.`)
    setErr('')
    onRegistrar({ id: Date.now(), desc: desc.trim(), categoria, caja, monto: m, proveedor: proveedor.trim(), fecha })
    onGasto({ caja, desc: desc.trim(), monto: m })
    setOk(true); setDesc(''); setMonto(''); setProveedor('')
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_360px] items-start gap-3">
        <section className="panel p-4">
          <Head icon={Coins}>Registrar gasto</Head>
          <form onSubmit={submit}>
            <label className="title mb-1 block text-lg normal-case" htmlFor="rg-desc">Descripción</label>
            <input id="rg-desc" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Ej: Compra de fertilizante" className="chip mb-3 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <div className="mb-3 grid grid-cols-2 gap-3">
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="rg-categoria">Categoría</label>
                <select id="rg-categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                  {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="rg-caja">Caja (de dónde sale)</label>
                <select id="rg-caja" value={caja} onChange={(e) => setCaja(e.target.value)} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                  {cajas.map((c) => <option key={c.nombre} value={c.nombre}>{c.nombre}</option>)}
                </select>
              </div>
            </div>
            <div className="mb-3 grid grid-cols-2 gap-3">
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="rg-monto">Monto</label>
                <input id="rg-monto" type="number" min="0" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="0" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
              </div>
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="rg-fecha">Fecha</label>
                <input id="rg-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
              </div>
            </div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="rg-proveedor">Proveedor (opcional)</label>
            <select id="rg-proveedor" value={proveedor} onChange={(e) => setProveedor(e.target.value)} className="chip mb-3 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
              <option value="">Sin proveedor</option>
              {proveedores.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            {err && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
            {ok && <div role="status" className="mb-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-1.5 text-base font-bold text-hr-green">Gasto registrado y descontado de la caja.</div>}
            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Plus size={24} />Registrar gasto</button>
          </form>
        </section>

        <section className="panel sticky top-3 p-4 text-white" style={{ background: '#141414' }}>
          <Head icon={ClipboardList}>Resumen del gasto</Head>
          <div className="mb-2 truncate text-lg font-bold">{desc || 'Sin descripción'}</div>
          <dl className="space-y-2 text-lg font-semibold">
            <div className="flex justify-between gap-2"><dt>Categoría</dt><dd>{categoria}</dd></div>
            <div className="flex justify-between gap-2"><dt>Caja</dt><dd>{caja}</dd></div>
            <div className="flex justify-between gap-2"><dt>Monto</dt><dd className="font-extrabold text-red-400">- {moneyAbs(m)}</dd></div>
            <div className="flex justify-between gap-2"><dt>Saldo en {caja}</dt><dd className={restante < 0 ? 'text-red-400' : 'text-hr-green'}>{moneyAbs(saldoCaja)} → {moneyAbs(Math.max(restante, 0))}</dd></div>
          </dl>
          {caja !== 'Caja General' && <p className="mt-2 rounded-lg border border-white/20 p-2 text-sm text-white/70">También se descuenta de la <b>Caja General</b>.</p>}
        </section>
      </div>

      <section className="panel p-3">
        <Head icon={ClipboardList} sub={`${registrados.length} · - ${moneyAbs(totalSesion)}`}>Gastos registrados en esta sesión</Head>
        {registrados.length === 0 ? (
          <p className="py-4 text-center text-black/50">Todavía no registraste gastos.</p>
        ) : (
          registrados.map((g) => (
            <div key={g.id} className="flex items-center gap-3 border-b border-black/10 py-1.5 text-base font-semibold">
              <ArrowDown className="text-red-600" size={22} />
              <span className="flex-1 font-bold">{g.desc}</span>
              <span className="rounded-full border border-black/30 px-2 text-sm">{g.categoria}</span>
              <span className="text-black/60">{g.caja}</span>
              <span className="font-extrabold text-red-600">- {moneyAbs(g.monto)}</span>
            </div>
          ))
        )}
      </section>
    </div>
  )
}

function ListadoGastos({ registrados, base = gastosBase }) {
  const moneyAbs = (n) => '$ ' + Math.abs(n).toLocaleString('es-CO')
  const [busqueda, setBusqueda] = useState('')
  const [cat, setCat] = useState('Todas')
  const [pagina, setPagina] = useState(1)
  const POR_PAGINA = 10
  const categorias = ['Todas', 'Insumos de Cultivo', 'Operaciones', 'Equipamiento', 'Transporte', 'Otros']
  const todas = [...registrados.map((g) => ({ ...g, sesion: true })), ...base]
  const filtrados = todas.filter((g) => {
    const q = busqueda.trim().toLowerCase()
    const okQ = !q || g.desc.toLowerCase().includes(q) || (g.proveedor || '').toLowerCase().includes(q) || g.caja.toLowerCase().includes(q)
    const okC = cat === 'Todas' || g.categoria === cat
    return okQ && okC
  })
  const total = filtrados.reduce((s, g) => s + g.monto, 0)
  const promedio = filtrados.length ? total / filtrados.length : 0
  const totalPag = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA))
  const pagActual = Math.min(pagina, totalPag)
  const desde = (pagActual - 1) * POR_PAGINA
  const paginados = filtrados.slice(desde, desde + POR_PAGINA)

  return (
    <section className="panel p-3">
      <div className="mb-3 flex items-center gap-2">
        <FileText className="text-hr-orange" size={26} />
        <h2 className="title flex-1 text-2xl">Listado de gastos</h2>
        <div className="chip flex w-64 items-center gap-2 px-3 py-1 text-black/50">
          <Search size={18} className="text-black" />
          <input id="lg-buscar" value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagina(1) }}
            placeholder="Buscar gasto, proveedor o caja..." className="w-full bg-transparent text-base font-semibold text-black outline-none placeholder:text-black/40" />
        </div>
        <select id="lg-cat" value={cat} onChange={(e) => { setCat(e.target.value); setPagina(1) }} className="chip rounded-xl bg-white px-3 py-1 text-base font-semibold outline-none">
          {categorias.map((c) => <option key={c} value={c}>{c === 'Todas' ? 'Todas las categorías' : c}</option>)}
        </select>
      </div>

      <div className="mb-3 grid grid-cols-3 gap-2">
        <Stat icon={ClipboardList} l="Gastos" v={String(filtrados.length)} />
        <Stat icon={ArrowDown} l="Total" v={'- ' + moneyAbs(total)} c="text-red-600" />
        <Stat icon={Percent} l="Promedio" v={moneyAbs(promedio)} />
      </div>

      {filtrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1 py-10 text-black/50">
          <Search size={40} />
          <p className="text-lg font-semibold">No hay gastos que coincidan.</p>
        </div>
      ) : (
        <>
          <div className="grid gcols-gast gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
            <span>Descripción</span><span>Categoría</span><span>Caja</span><span>Proveedor</span><span>Registrado por</span><span>Fecha</span><span className="text-right">Monto</span>
          </div>
          {paginados.map((g) => (
            <div key={g.id} className="grid gcols-gast items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
              <span className="flex min-w-0 items-center gap-2 font-bold">
                <span className="truncate">{g.desc}</span>
                {g.sesion && <span className="shrink-0 rounded-full border border-black bg-hr-orange px-1.5 text-[10px] font-bold uppercase text-white">Sesión</span>}
              </span>
              <span className="text-black/70">{g.categoria}</span>
              <span className="text-black/70">{g.caja}</span>
              <span className="truncate text-black/70">{g.proveedor || '—'}</span>
              <span className="truncate text-black/70">{g.registrado_nombre || g.registrado_por || '—'}</span>
              <span className="text-black/60">{g.fecha}</span>
              <span className="text-right font-extrabold text-red-600">- {moneyAbs(g.monto)}</span>
            </div>
          ))}
          <div className="mt-2 flex items-center justify-between gap-3 border-t-2 border-black pt-2">
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setPagina(pagActual - 1)} disabled={pagActual === 1} aria-label="Página anterior" className="chip flex items-center justify-center rounded-lg px-2 py-1 disabled:opacity-40 disabled:shadow-none"><ChevronLeft size={18} strokeWidth={3} /></button>
              {Array.from({ length: totalPag }, (_, i) => i + 1).map((np) => (
                <button key={np} type="button" onClick={() => setPagina(np)} className={`chip flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-base font-bold ${np === pagActual ? 'bg-hr-orange text-white' : ''}`}>{np}</button>
              ))}
              <button type="button" onClick={() => setPagina(pagActual + 1)} disabled={pagActual === totalPag} aria-label="Página siguiente" className="chip flex items-center justify-center rounded-lg px-2 py-1 disabled:opacity-40 disabled:shadow-none"><ChevronRight size={18} strokeWidth={3} /></button>
            </div>
            <span className="text-sm font-bold text-black/60">Mostrando {desde + 1}–{Math.min(desde + POR_PAGINA, filtrados.length)} de {filtrados.length}</span>
          </div>
        </>
      )}
    </section>
  )
}

function CategoriasGastos({ categorias, setCategorias, registrados }) {
  const moneyAbs = (n) => '$ ' + Math.abs(n).toLocaleString('es-CO')
  const [nombre, setNombre] = useState('')
  const [err, setErr] = useState('')
  const todas = [...registrados, ...gastosBase]
  const granTotal = todas.reduce((s, g) => s + g.monto, 0)
  const datos = categorias.map((c) => {
    const gs = todas.filter((g) => g.categoria === c)
    const total = gs.reduce((s, g) => s + g.monto, 0)
    return { nombre: c, total, count: gs.length, pct: granTotal ? (total / granTotal) * 100 : 0 }
  })
  const agregar = (e) => {
    e.preventDefault()
    if (!nombre.trim()) return setErr('Escribe el nombre de la categoría.')
    if (categorias.some((c) => c.toLowerCase() === nombre.trim().toLowerCase())) return setErr('Esa categoría ya existe.')
    setCategorias([...categorias, nombre.trim()]); setNombre(''); setErr('')
  }
  return (
    <div className="space-y-3">
      <section className="panel p-3">
        <Head icon={Boxes}>Categorías de gastos</Head>
        <div className="grid grid-cols-3 gap-3">
          {datos.map((d) => (
            <div key={d.nombre} className="chip rounded-xl p-3">
              <div className="title text-xl normal-case">{d.nombre}</div>
              <div className="text-2xl font-extrabold text-red-600">- {moneyAbs(d.total)}</div>
              <div className="text-sm text-black/60">{d.count} gastos · {d.pct.toFixed(1)}%</div>
              <div className="mt-1 h-2.5 rounded-full bg-black/10"><div className="h-full rounded-full bg-hr-orange" style={{ width: `${d.pct}%` }} /></div>
            </div>
          ))}
        </div>
      </section>
      <section className="panel p-3">
        <Head icon={Plus}>Nueva categoría</Head>
        <form onSubmit={agregar} className="flex items-center gap-2">
          <input id="cat-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: Salarios" className="chip flex-1 rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
          <button type="submit" className="title flex items-center gap-2 rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-lg normal-case text-white shadow-[0_3px_0_#000]"><Plus size={20} />Agregar</button>
        </form>
        {err && <div role="alert" className="mt-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
        <p className="mt-1 text-sm text-black/50">La nueva categoría aparece en el selector de Registrar Gasto.</p>
      </section>
    </div>
  )
}

function ProveedoresGastos({ proveedores, setProveedores, registrados }) {
  const moneyAbs = (n) => '$ ' + Math.abs(n).toLocaleString('es-CO')
  const [nombre, setNombre] = useState('')
  const [err, setErr] = useState('')
  const todas = [...registrados, ...gastosBase]
  const granTotal = todas.reduce((s, g) => s + g.monto, 0)
  const datos = proveedores.map((p) => {
    const gs = todas.filter((g) => (g.proveedor || '') === p)
    const total = gs.reduce((s, g) => s + g.monto, 0)
    return { nombre: p, total, count: gs.length, pct: granTotal ? (total / granTotal) * 100 : 0 }
  })
  const agregar = (e) => {
    e.preventDefault()
    if (!nombre.trim()) return setErr('Escribe el nombre del proveedor.')
    if (proveedores.some((p) => p.toLowerCase() === nombre.trim().toLowerCase())) return setErr('Ese proveedor ya existe.')
    setProveedores([...proveedores, nombre.trim()]); setNombre(''); setErr('')
  }
  return (
    <div className="space-y-3">
      <section className="panel p-3">
        <Head icon={Store}>Proveedores</Head>
        <div className="grid grid-cols-3 gap-3">
          {datos.map((d) => (
            <div key={d.nombre} className="chip rounded-xl p-3">
              <div className="flex items-center gap-2"><Store className="text-hr-orange" size={22} /><span className="title text-xl normal-case">{d.nombre}</span></div>
              <div className="text-2xl font-extrabold text-red-600">- {moneyAbs(d.total)}</div>
              <div className="text-sm text-black/60">{d.count} gastos · {d.pct.toFixed(1)}%</div>
              <div className="mt-1 h-2.5 rounded-full bg-black/10"><div className="h-full rounded-full bg-hr-orange" style={{ width: `${d.pct}%` }} /></div>
            </div>
          ))}
        </div>
      </section>
      <section className="panel p-3">
        <Head icon={Plus}>Nuevo proveedor</Head>
        <form onSubmit={agregar} className="flex items-center gap-2">
          <input id="prov-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: HydroShop" className="chip flex-1 rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
          <button type="submit" className="title flex items-center gap-2 rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-lg normal-case text-white shadow-[0_3px_0_#000]"><Plus size={20} />Agregar</button>
        </form>
        {err && <div role="alert" className="mt-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
        <p className="mt-1 text-sm text-black/50">El nuevo proveedor aparece en el selector de Registrar Gasto.</p>
      </section>
    </div>
  )
}
