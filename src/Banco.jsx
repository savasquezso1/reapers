import { useState } from 'react'
import {
  Landmark, ArrowUp, ArrowDown, ArrowLeftRight, BarChart3, Eye, EyeOff, ArrowRight, MoreVertical,
  Banknote, Package, Users, Leaf, Settings, Truck, Ellipsis, MinusCircle, Target, TrendingUp, Wallet, Siren,
  Search, ChevronLeft, ChevronRight, Plus, X,
} from 'lucide-react'

const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const inc = [11.5, 16, 11.5, 17, 24, 20.5, 17.5]
const exp = [3, 4, 3.7, 4.5, 5.5, 6.5, 6.5]
const util = [5.5, 8.5, 11.5, 8, 18, 17, 11.5]
const moves = [
  ['in', 'Venta: OG Kush (5.0 kg)', 'Hoy, 14:17', '+ $3.250.000'], ['out', 'Compra: Fertilizante (10 L)', 'Hoy, 09:30', '- $420.000'],
  ['in', 'Venta: Purple Haze (3.5 kg)', 'Ayer, 20:10', '+ $2.450.000'], ['out', 'Compra: Sustrato (50 kg)', 'Ayer, 16:20', '- $580.000'],
  ['tr', 'Transferencia: Caja Cultivos', 'Ayer, 11:40', '- $5.000.000'],
]
const dist = [['Insumos de Cultivo', 52, '#ff6a00'], ['Operaciones', 18, '#8b2be2'], ['Equipamiento', 12, '#2d9cff'], ['Transporte', 10, '#2e9a3d'], ['Otros', 8, '#bdbdbd']]
const origen = [[Leaf, 'Venta de Cultivos', 89], [Package, 'Otras Ventas', 6], [Siren, 'Robos', 0], [Users, 'Aportes de Miembros', 3], [ArrowLeftRight, 'Transferencias', 2]]
const gastos = [[Leaf, 'Insumos de Cultivo', '$4.390.000'], [Settings, 'Operaciones', '$1.520.000'], [Package, 'Equipamiento', '$1.010.000'], [Truck, 'Transporte', '$840.000'], [Ellipsis, 'Otros', '$670.000']]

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

const Stat = ({ icon: I, l, v, c }) => (
  <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
    <I className={c} size={38} strokeWidth={3} />
    <div className="leading-none"><div className="text-[15px] font-semibold">{l}</div><div className="text-[27px] font-extrabold">{v}</div></div>
  </div>
)
const Head = ({ icon: I, children, sub, right }) => (
  <h2 className="title mb-2 flex items-center gap-2 text-2xl"><I className="text-hr-orange" size={22} />{children}
    {sub && <span className="text-sm normal-case not-italic font-semibold">{sub}</span>}{right}</h2>
)
const Ver = ({ t }) => <span className="title ml-auto flex items-center gap-1 text-sm normal-case">{t} <ArrowRight size={14} /></span>
const Row = ({ children, className = '' }) => <div className={`flex items-center gap-3 border-b border-black/10 py-1.5 ${className}`}>{children}</div>

export default function Banco({ cajas, movimientos, setCajas, setMovimientos, isAdmin = false }) {
  const [tab, setTab] = useState('Resumen')
  const [show, setShow] = useState(true)
  const saldoGeneral = (cajas.find((c) => c.nombre === 'Caja General') || {}).saldo ?? 0
  const moneyAbs = (n) => '$ ' + Math.abs(n).toLocaleString('es-CO')
  const [accion, setAccion] = useState(null)
  const [monto, setMonto] = useState('')
  const [desc, setDesc] = useState('')
  const [trOrigen, setTrOrigen] = useState('Caja General')
  const [destino, setDestino] = useState('Cultivos')
  const [err, setErr] = useState('')

  const abrir = (a) => {
    setAccion(a); setMonto(''); setDesc(''); setErr('')
    if (a === 'Transferir') { setTrOrigen('Caja General'); setDestino((cajas.find((c) => c.nombre !== 'Caja General') || {}).nombre || 'Caja General') }
  }
  const confirmar = (e) => {
    e.preventDefault()
    const v = Number(monto) || 0
    if (v <= 0) return setErr('Ingresa un monto mayor a 0.')
    const d = new Date()
    const fecha = `Hoy, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    const id = Math.max(0, ...movimientos.map((m) => m.id)) + 1
    if (accion === 'Transferir') {
      if (trOrigen === destino) return setErr('Elige dos cajas distintas.')
      const cajaO = cajas.find((c) => c.nombre === trOrigen)
      if (v > cajaO.saldo) return setErr(`Fondos insuficientes en ${trOrigen}.`)
      setCajas(cajas.map((c) => (c.nombre === trOrigen ? { ...c, saldo: c.saldo - v } : c.nombre === destino ? { ...c, saldo: c.saldo + v } : c)))
      setMovimientos([{ id, tipo: 'tr', desc: `Transferencia: ${trOrigen} → ${destino}`, caja: trOrigen, fecha, createdAt: new Date().toISOString(), monto: -v }, ...movimientos])
    } else {
      const esDep = accion === 'Depositar'
      setCajas(cajas.map((c) => (c.nombre === 'Caja General' ? { ...c, saldo: c.saldo + (esDep ? v : -v) } : c)))
      setMovimientos([{ id, tipo: esDep ? 'in' : 'out', desc: desc.trim() || (esDep ? 'Depósito' : 'Retiro'), caja: 'Caja General', fecha, createdAt: new Date().toISOString(), monto: esDep ? v : -v }, ...movimientos])
    }
    setAccion(null)
  }
  const totalIn = movimientos.filter((m) => m.tipo === 'in').reduce((s, m) => s + Number(m.monto || 0), 0)
  const totalOut = Math.abs(movimientos.filter((m) => m.tipo === 'out').reduce((s, m) => s + Number(m.monto || 0), 0))
  const utilidadB = totalIn - totalOut
  const margenB = totalIn > 0 ? ((utilidadB / totalIn) * 100).toFixed(1) : '0.0'
  const fmtB = (n) => (n < 0 ? '- ' : '') + moneyAbs(n)
  const dias7 = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d.toISOString().slice(0, 10) })
  const sumaDiaB = (tipo, dia) => Math.abs(movimientos.filter((m) => m.tipo === tipo && (m.createdAt || '').startsWith(dia)).reduce((s, m) => s + Number(m.monto || 0), 0)) / 1000000
  const incB = dias7.map((d) => sumaDiaB('in', d))
  const expB = dias7.map((d) => sumaDiaB('out', d))
  const utilB = incB.map((v, i) => v - expB[i])
  const PALETA = ['#ff6a00', '#8b2be2', '#2d9cff', '#2e9a3d', '#b5b5b5']
  const outPorCaja = cajas.map((c) => ({ nombre: c.nombre, total: Math.abs(movimientos.filter((m) => m.tipo === 'out' && m.caja === c.nombre).reduce((s, m) => s + Number(m.monto || 0), 0)) }))
  const distCaja = outPorCaja.filter((x) => x.total > 0).map((x, i) => ({ nombre: x.nombre, total: x.total, pct: totalOut > 0 ? Math.round((x.total / totalOut) * 1000) / 10 : 0, color: PALETA[i % PALETA.length] })).sort((a, b) => b.total - a.total)
  const donut = (() => { let acc = 0; return distCaja.length ? distCaja.map((x) => { const s = acc; acc += x.pct; return `${x.color} ${s}% ${acc}%` }).join(',') : '#e5e5e5 0% 100%' })()
  const origenDatos = [
    { nombre: 'Venta de Cultivos', total: movimientos.filter((m) => m.tipo === 'in' && m.caja === 'Cultivos').reduce((s, m) => s + Number(m.monto || 0), 0) },
    { nombre: 'Otras Ventas', total: movimientos.filter((m) => m.tipo === 'in' && m.caja !== 'Cultivos' && (m.desc || '').startsWith('Venta:')).reduce((s, m) => s + Number(m.monto || 0), 0) },
    { nombre: 'Robos', total: movimientos.filter((m) => m.tipo === 'in' && (m.desc || '').startsWith('Robo:')).reduce((s, m) => s + Number(m.monto || 0), 0) },
    { nombre: 'Aportes de Miembros', total: movimientos.filter((m) => m.tipo === 'in' && (m.desc || '').startsWith('Aporte')).reduce((s, m) => s + Number(m.monto || 0), 0) },
    { nombre: 'Transferencias', total: movimientos.filter((m) => m.tipo === 'tr' && Number(m.monto || 0) > 0).reduce((s, m) => s + Number(m.monto || 0), 0) },
  ].map((x) => ({ ...x, pct: totalIn > 0 ? Math.round((x.total / totalIn) * 1000) / 10 : 0 }))
  const X = (i) => 80 + i * 66, Y = (v) => 175 - (v / 30) * 165
  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Landmark className="text-hr-ink" size={44} /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Banco de la banda</h1>
            <p className="mt-1 text-lg">Control financiero, ingresos, gastos, transferencias y balance de la organización.</p>
          </div>
          <Stat icon={ArrowUp} l="Ingresos (Mes)" v={moneyAbs(totalIn)} c="text-hr-green" />
          <Stat icon={ArrowDown} l="Gastos (Mes)" v={moneyAbs(totalOut)} c="text-red-600" />
          <Stat icon={BarChart3} l="Utilidad (Mes)" v={fmtB(utilidadB)} c="text-hr-green" />
          <Stat icon={Wallet} l="Saldo Actual" v={moneyAbs(saldoGeneral)} c="text-hr-orange" />
        </div>
        <div className="mt-3 flex gap-3">
          {['Resumen', 'Movimientos', 'Cajas', 'Reportes'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`title rounded-lg border-2 border-black px-4 py-1 text-base normal-case shadow-[0_2px_0_#000] ${tab === t ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{t}</button>
          ))}
        </div>
      </section>

      {tab === 'Movimientos' ? <Movimientos movimientos={movimientos} /> : tab === 'Cajas' ? <Cajas cajas={cajas} movimientos={movimientos} setCajas={setCajas} setMovimientos={setMovimientos} isAdmin={isAdmin} /> : (<>
      <div className="grid grid-cols-[1.05fr_1fr] gap-3">
        <section className="panel p-3">
          <Head icon={Banknote}>Saldo disponible</Head>
          <div className="flex items-center gap-3">
            <div className="flex flex-1 items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-white shadow-[0_3px_0_#000]">
              <span className="title text-5xl">{show ? moneyAbs(saldoGeneral) : '$ •••••••••'}</span>
              <button onClick={() => setShow(!show)}>{show ? <Eye size={34} /> : <EyeOff size={34} />}</button>
            </div>
            {isAdmin && [[ArrowDown, 'Depositar', true], [ArrowUp, 'Retirar'], [ArrowLeftRight, 'Transferir']].map(([I, t, p]) => (
              <button key={t} onClick={() => abrir(t)} className={`title flex flex-col items-center rounded-xl border-2 border-black px-5 py-2 text-xl normal-case shadow-[0_3px_0_#000] ${p ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}><I size={22} strokeWidth={3} />{t}</button>
            ))}
          </div>
        </section>
        <section className="panel p-3">
          <Head icon={Package} right={<Ver t="Ver todas" />}>Cajas de la banda ({cajas.length})</Head>
          <div className="grid grid-cols-3 gap-3">
            {cajas.map((c) => (
              <div key={c.nombre} className="chip relative flex items-center gap-2 rounded-xl p-2">
                <Package className="text-hr-orange" size={34} fill="#ff9a3c" />
                <span className={`absolute right-2 top-2 h-3 w-3 rounded-full ${c.color}`} />
                <div className="leading-tight"><div className="text-sm font-bold">{c.nombre}</div><div className="text-xl font-extrabold">{moneyAbs(c.saldo)}</div></div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-[1.05fr_1fr_0.85fr] gap-3">
        <section className="panel p-3">
          <Head icon={TrendingUp} sub="(Últimos 7 días)" right={
            <span className="ml-auto flex gap-3 text-sm normal-case not-italic font-semibold">
              {[['Ingresos', '#2e9a3d'], ['Gastos', '#ee2b2b'], ['Utilidad', '#ff8a00']].map(([n, c]) => <span key={n} className="flex items-center gap-1"><i className="h-3 w-3 rounded-full" style={{ background: c }} />{n}</span>)}
            </span>}>Flujo financiero</Head>
          <svg viewBox="0 0 560 215" className="w-full">
            {[0, 5, 10, 15, 20, 25, 30].map((t) => <text key={t} x="0" y={Y(t) + 4} fontSize="13" fontWeight="600">{t}{t ? 'M' : ''}</text>)}
            <line x1="45" x2="550" y1={Y(0)} y2={Y(0)} stroke="#999" />
            {days.map((d, i) => (
              <g key={d}>
                <rect x={X(i) - 24} y={Y(incB[i])} width="26" height={Y(0) - Y(incB[i])} fill="#2e9a3d" opacity=".9" />
                <rect x={X(i) + 2} y={Y(expB[i])} width="26" height={Y(0) - Y(expB[i])} fill="#ee2b2b" opacity=".9" />
                <text x={X(i) - 12} y="203" fontSize="14" fontWeight="700">{d}</text>
              </g>
            ))}
            <polygon fill="#ff8a00" fillOpacity=".25" points={`${X(0)},${Y(0)} ${utilB.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} ${X(6)},${Y(0)}`} />
            <polyline fill="none" stroke="#ff8a00" strokeWidth="2.5" points={utilB.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} />
            {utilB.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="4.5" fill="#fff" stroke="#ff8a00" strokeWidth="2" />)}
          </svg>
        </section>

        <section className="panel p-3">
          <Head icon={ArrowLeftRight} right={<Ver t="Ver todo" />}>Movimientos recientes</Head>
          {movimientos.slice(0, 5).map((m) => (
            <Row key={m.id}>
              <span className={`grid h-8 w-8 place-items-center rounded-full border-2 ${m.tipo === 'in' ? 'border-hr-green text-hr-green' : m.tipo === 'out' ? 'border-red-600 text-red-600' : 'border-transparent text-hr-orange'}`}>
                {m.tipo === 'in' ? <ArrowDown size={20} strokeWidth={3} /> : m.tipo === 'out' ? <ArrowUp size={20} strokeWidth={3} /> : <ArrowLeftRight size={26} strokeWidth={3} />}
              </span>
              <div className="flex-1 leading-tight"><div className="text-sm font-bold">{m.desc}</div><div className="text-xs text-black/70">{m.fecha}</div></div>
              <span className={`text-lg font-extrabold ${Number(m.monto) >= 0 ? 'text-hr-green' : 'text-red-600'}`}>{Number(m.monto) >= 0 ? '+ ' : '- '}{moneyAbs(m.monto)}</span>
              <MoreVertical size={16} />
            </Row>
          ))}
          {movimientos.length === 0 && <p className="py-4 text-center text-black/50">Sin movimientos recientes.</p>}
        </section>

        <section className="panel p-3">
          <Head icon={BarChart3} sub="(Mes)">Distribución de gastos</Head>
          <div className="flex items-center gap-3">
            <div className="grid h-40 w-40 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(from 0deg,${donut})` }}>
              <div className="grid h-[104px] w-[104px] place-items-center rounded-full bg-[#f7f7f7] text-center leading-tight"><div><div className="text-xl font-extrabold">{moneyAbs(totalOut)}</div><div className="text-sm font-semibold">Total Gastos</div></div></div>
            </div>
            <ul className="flex-1 space-y-1 text-sm font-semibold">
              {distCaja.length ? distCaja.map((x) => <li key={x.nombre} className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full" style={{ background: x.color }} /><span className="flex-1">{x.nombre}</span><b>{x.pct}%</b></li>) : <li className="text-black/50">Sin gastos registrados.</li>}
            </ul>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <section className="panel p-3">
          <Head icon={BarChart3}>Resultado del mes</Head>
          <Row className="text-lg font-semibold"><Banknote className="text-hr-green" size={28} /><span className="flex-1">Ingresos Totales</span><b>{moneyAbs(totalIn)}</b></Row>
          <Row className="text-lg font-semibold"><MinusCircle className="text-red-600" size={28} /><span className="flex-1">Gastos Totales</span><b className="text-red-600">{moneyAbs(totalOut)}</b></Row>
          <Row className="rounded-md bg-green-200 px-1 text-xl font-bold"><BarChart3 className="text-hr-green" size={28} /><span className="flex-1">Utilidad Neta</span><b className="text-hr-green">{fmtB(utilidadB)}</b></Row>
          <Row className="border-0 text-lg font-semibold"><Target className="text-red-600" size={28} /><span className="flex-1">Margen de Ganancia</span><b>{margenB}%</b></Row>
        </section>
        <section className="panel p-3">
          <Head icon={TrendingUp}>Ingresos por origen</Head>
          {origenDatos.map((x, idx) => { const I = origen[idx][0]; return (
            <div key={x.nombre} className="flex items-center gap-3 py-1">
              <I className="text-hr-orange" size={30} />
              <div className="flex-1"><div className="flex justify-between text-base font-semibold"><span>{x.nombre}</span><span>{x.pct}%</span></div>
                <div className="h-2.5 rounded-full bg-black/10"><div className="h-full rounded-full bg-hr-orange" style={{ width: `${x.pct}%` }} /></div></div>
            </div>
          ) })}
        </section>
        <section className="panel p-3">
          <Head icon={Settings} right={<Ver t="Ver detalle" />}>Gastos por categoría</Head>
          {outPorCaja.map((x, idx) => { const I = (gastos[idx] || [])[0] || Package; return (
            <Row key={x.nombre} className="text-lg font-semibold"><I className="text-hr-orange" size={26} /><span className="flex-1">{x.nombre}</span><b className="text-red-600">{x.total > 0 ? '- ' + moneyAbs(x.total) : moneyAbs(0)}</b></Row>
          ) })}
        </section>
      </div>
      </>)}

      {accion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setAccion(null)}>
          <form onSubmit={confirmar} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
              <Wallet className="text-hr-orange" size={24} />
              <h3 className="title flex-1 text-2xl normal-case">{accion}{accion === 'Transferir' ? '' : ' en Caja General'}</h3>
              <button type="button" onClick={() => setAccion(null)} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
            </div>

            {accion === 'Transferir' ? (
              <>
                <label className="title mb-1 block text-lg normal-case" htmlFor="tr-origen">Desde</label>
                <select id="tr-origen" value={trOrigen} onChange={(e) => setTrOrigen(e.target.value)} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                  {cajas.map((c) => <option key={c.nombre} value={c.nombre}>{c.nombre}</option>)}
                </select>
                <label className="title mb-1 block text-lg normal-case" htmlFor="tr-destino">Hacia</label>
                <select id="tr-destino" value={destino} onChange={(e) => setDestino(e.target.value)} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                  {cajas.map((c) => <option key={c.nombre} value={c.nombre}>{c.nombre}</option>)}
                </select>
                <div className="mb-2 text-base font-semibold">Disponible en {trOrigen}: <b className="text-hr-green">{moneyAbs((cajas.find((c) => c.nombre === trOrigen) || {}).saldo ?? 0)}</b></div>
              </>
            ) : (
              <>
                <div className="mb-2 text-base font-semibold">Saldo actual: <b className="text-hr-green">{moneyAbs(saldoGeneral)}</b></div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="acc-desc">Descripción (opcional)</label>
                <input id="acc-desc" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={accion === 'Depositar' ? 'Ej: Depósito de efectivo' : 'Ej: Retiro de efectivo'} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
              </>
            )}

            <label className="title mb-1 block text-lg normal-case" htmlFor="acc-monto">Monto</label>
            <input id="acc-monto" type="number" min="0" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="0" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            {err && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]">{accion}</button>
          </form>
        </div>
      )}
    </main>
  )
}

function Movimientos({ movimientos }) {
  const [busqueda, setBusqueda] = useState('')
  const [tipo, setTipo] = useState('Todos')
  const [origen, setOrigen] = useState('todos')
  const [pagina, setPagina] = useState(1)
  const POR_PAGINA = 10
  const moneyAbs = (n) => '$ ' + Math.abs(n).toLocaleString('es-CO')

  const filtrados = movimientos.filter((m) => {
    const q = busqueda.trim().toLowerCase()
    const okQ = !q || m.desc.toLowerCase().includes(q) || m.caja.toLowerCase().includes(q)
    const okT = tipo === 'Todos' || (tipo === 'Ingresos' ? m.tipo === 'in' : tipo === 'Gastos' ? m.tipo === 'out' : m.tipo === 'tr')
    const desc = m.desc || ''
    const okO = origen === 'todos'
      || (origen === 'robos' ? desc.startsWith('Robo:') : origen === 'cultivos' ? desc.startsWith('Venta:') && m.caja === 'Cultivos' : origen === 'ventas' ? desc.startsWith('Venta:') && m.caja !== 'Cultivos' : origen === 'depositos' ? desc.startsWith('Depósito') || desc.startsWith('Aporte') : origen === 'gastos' ? m.tipo === 'out' : m.tipo === 'tr')
    return okQ && okT && okO
  })
  const ingresos = filtrados.filter((m) => m.tipo === 'in').reduce((s, m) => s + m.monto, 0)
  const salidas = filtrados.filter((m) => m.tipo === 'out').reduce((s, m) => s + Math.abs(m.monto), 0)
  const neto = ingresos - salidas
  const totalPag = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA))
  const pagActual = Math.min(pagina, totalPag)
  const desde = (pagActual - 1) * POR_PAGINA
  const paginados = filtrados.slice(desde, desde + POR_PAGINA)

  const etiqueta = { in: 'Ingreso', out: 'Gasto', tr: 'Transferencia' }

  return (
    <section className="panel p-3">
      <div className="mb-3 flex items-center gap-2">
        <ArrowLeftRight className="text-hr-orange" size={26} strokeWidth={3} />
        <h2 className="title flex-1 text-2xl">Movimientos</h2>
        <div className="chip flex w-64 items-center gap-2 px-3 py-1 text-black/50">
          <Search size={18} className="text-black" />
          <input id="mov-buscar" value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagina(1) }}
            placeholder="Buscar movimiento o caja..." className="w-full bg-transparent text-base font-semibold text-black outline-none placeholder:text-black/40" />
        </div>
        <div className="flex gap-1">
          {['Todos', 'Ingresos', 'Gastos', 'Transferencias'].map((t) => (
            <button key={t} onClick={() => { setTipo(t); setPagina(1) }}
              className={`title rounded-lg border-2 border-black px-3 py-1 text-base normal-case ${tipo === t ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-1">
        <span className="mr-1 text-base font-bold text-black/60">Origen:</span>
        {[['todos', 'Todos'], ['robos', 'Robos'], ['ventas', 'Ventas'], ['cultivos', 'Cultivos'], ['depositos', 'Depósitos / Aportes'], ['gastos', 'Gastos'], ['transferencias', 'Transferencias']].map(([v, t]) => (
          <button key={v} onClick={() => { setOrigen(v); setPagina(1) }}
            className={`title rounded-lg border-2 border-black px-3 py-1 text-base normal-case ${origen === v ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{t}</button>
        ))}
      </div>

      <div className="mb-3 grid grid-cols-4 gap-2">
        <Stat icon={ArrowLeftRight} l="Movimientos" v={String(filtrados.length)} c="text-hr-orange" />
        <Stat icon={ArrowDown} l={origen === 'robos' ? 'Ingresos por Robos' : origen === 'cultivos' ? 'Ingresos por Cultivos' : origen === 'ventas' ? 'Ingresos por Ventas' : 'Ingresos'} v={'+ ' + moneyAbs(ingresos)} c="text-hr-green" />
        <Stat icon={ArrowUp} l="Gastos" v={'- ' + moneyAbs(salidas)} c="text-red-600" />
        <Stat icon={Wallet} l="Neto" v={(neto < 0 ? '- ' : '+ ') + moneyAbs(neto)} c={neto < 0 ? 'text-red-600' : 'text-hr-green'} />
      </div>

      {filtrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1 py-10 text-black/50">
          <Search size={40} />
          <p className="text-lg font-semibold">No hay movimientos que coincidan.</p>
        </div>
      ) : (
        <>
          <div className="grid gcols-movs gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
            <span>Tipo</span><span>Descripción</span><span>Caja</span><span>Usuario</span><span>Fecha</span><span className="text-right">Monto</span>
          </div>
          {paginados.map((m) => (
            <div key={m.id} className="grid gcols-movs items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
              <span className={`flex items-center gap-2 font-bold ${m.tipo === 'in' ? 'text-hr-green' : m.tipo === 'out' ? 'text-red-600' : 'text-hr-orange'}`}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${m.tipo === 'in' ? 'border-hr-green' : m.tipo === 'out' ? 'border-red-600' : 'border-hr-orange'}`}>
                  {m.tipo === 'in' ? <ArrowDown size={18} strokeWidth={3} /> : m.tipo === 'out' ? <ArrowUp size={18} strokeWidth={3} /> : <ArrowLeftRight size={18} strokeWidth={3} />}
                </span>{etiqueta[m.tipo]}
              </span>
              <span className="truncate font-bold">{m.desc}</span>
              <span className="text-black/70">{m.caja}</span>
              <span className="truncate text-black/70">{m.nombre_usuario || m.usuario || '—'}</span>
              <span className="text-black/60">{m.fecha}</span>
              <span className={`text-right text-lg font-extrabold ${m.monto >= 0 ? 'text-hr-green' : 'text-red-600'}`}>{m.monto >= 0 ? '+ ' : '- '}{moneyAbs(m.monto)}</span>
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

function Cajas({ cajas, movimientos, setCajas, setMovimientos, isAdmin = false }) {
  const moneyAbs = (n) => '$ ' + Math.abs(n).toLocaleString('es-CO')
  const saldoTotal = cajas.reduce((s, c) => s + c.saldo, 0)
  const movsDe = (nombre) => movimientos.filter((m) => m.caja === nombre)
  const [showNueva, setShowNueva] = useState(false)
  const [nueva, setNueva] = useState({ nombre: '', saldo: '', desc: '' })
  const [gastoCaja, setGastoCaja] = useState(null)
  const [gasto, setGasto] = useState({ desc: '', monto: '' })
  const [err, setErr] = useState('')

  const crearCaja = (e) => {
    e.preventDefault()
    if (!nueva.nombre.trim()) return setErr('Ponle un nombre a la caja.')
    const saldo = Number(nueva.saldo) || 0
    if (saldo < 0) return setErr('El saldo no puede ser negativo.')
    if (cajas.some((c) => c.nombre.toLowerCase() === nueva.nombre.trim().toLowerCase())) return setErr('Ya existe una caja con ese nombre.')
    setCajas([...cajas, { nombre: nueva.nombre.trim(), saldo, color: 'bg-green-500', desc: nueva.desc.trim() || 'Caja de la banda.' }])
    setNueva({ nombre: '', saldo: '', desc: '' }); setErr(''); setShowNueva(false)
  }

  const registrarGasto = (e) => {
    e.preventDefault()
    const monto = Number(gasto.monto) || 0
    if (!gasto.desc.trim()) return setErr('Describe el gasto.')
    if (monto <= 0) return setErr('Ingresa un monto mayor a 0.')
    const d = new Date()
    const fecha = `Hoy, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    setMovimientos([{ id: Math.max(0, ...movimientos.map((m) => m.id)) + 1, tipo: 'out', desc: gasto.desc.trim(), caja: gastoCaja.nombre, fecha, createdAt: new Date().toISOString(), monto: -monto }, ...movimientos])
    setCajas(cajas.map((c) => {
      if (c.nombre === gastoCaja.nombre) return { ...c, saldo: c.saldo - monto }
      if (gastoCaja.nombre !== 'Caja General' && c.nombre === 'Caja General') return { ...c, saldo: c.saldo - monto }
      return c
    }))
    setGasto({ desc: '', monto: '' }); setErr(''); setGastoCaja(null)
  }
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <Stat icon={Package} l="Cajas" v={String(cajas.length)} c="text-hr-orange" />
        <Stat icon={Wallet} l="Saldo total" v={moneyAbs(saldoTotal)} c="text-hr-orange" />
        <Stat icon={ArrowLeftRight} l="Movimientos" v={String(movimientos.length)} c="text-hr-orange" />
      </div>
      {isAdmin && (
        <div className="flex justify-end">
          <button onClick={() => { setErr(''); setShowNueva(true) }} className="title flex items-center gap-2 rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-lg normal-case text-white shadow-[0_3px_0_#000]"><Plus size={20} />Nueva Caja</button>
        </div>
      )}
      <div className="grid grid-cols-3 gap-3">
        {cajas.map((c) => {
          const movs = movsDe(c.nombre)
          const ing = movs.filter((m) => m.tipo === 'in').reduce((s, m) => s + m.monto, 0)
          const out = movs.filter((m) => m.tipo === 'out').reduce((s, m) => s + Math.abs(m.monto), 0)
          return (
            <section key={c.nombre} onClick={() => { if (!isAdmin) return; setErr(''); setGastoCaja(c) }} title={isAdmin ? 'Registrar gasto en esta caja' : undefined} className={`panel p-3 ${isAdmin ? 'cursor-pointer transition hover:-translate-y-0.5 hover:shadow-[0_5px_0_#000]' : ''}`}>
              <div className="mb-2 flex items-center gap-2">
                <Package className="text-hr-orange" size={28} fill="#ff9a3c" />
                <h3 className="title flex-1 text-2xl normal-case">{c.nombre}</h3>
                <span className={`h-3 w-3 rounded-full ${c.color}`} />
              </div>
              <div className="title text-4xl text-hr-green">{moneyAbs(c.saldo)}</div>
              <p className="mb-2 text-sm text-black/60">{c.desc}</p>
              <div className="mb-2 grid grid-cols-3 gap-1 text-center">
                <div className="rounded-lg border border-black/20 py-1"><div className="text-xs font-bold text-black/50">Ingresos</div><div className="text-base font-extrabold text-hr-green">{'+ ' + moneyAbs(ing)}</div></div>
                <div className="rounded-lg border border-black/20 py-1"><div className="text-xs font-bold text-black/50">Gastos</div><div className="text-base font-extrabold text-red-600">{'- ' + moneyAbs(out)}</div></div>
                <div className="rounded-lg border border-black/20 py-1"><div className="text-xs font-bold text-black/50">Movs.</div><div className="text-base font-extrabold">{movs.length}</div></div>
              </div>
              <div className="title mb-1 text-lg normal-case">Últimos movimientos</div>
              {movs.slice(0, 3).map((m) => (
                <div key={m.id} className="flex items-center gap-2 border-b border-black/10 py-1 text-sm font-semibold">
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${m.tipo === 'in' ? 'border-hr-green text-hr-green' : m.tipo === 'out' ? 'border-red-600 text-red-600' : 'border-hr-orange text-hr-orange'}`}>
                    {m.tipo === 'in' ? <ArrowDown size={14} strokeWidth={3} /> : m.tipo === 'out' ? <ArrowUp size={14} strokeWidth={3} /> : <ArrowLeftRight size={14} strokeWidth={3} />}
                  </span>
                  <span className="flex-1 truncate">{m.desc}</span>
                  <span className={`font-extrabold ${m.monto >= 0 ? 'text-hr-green' : 'text-red-600'}`}>{(m.monto >= 0 ? '+ ' : '- ') + moneyAbs(m.monto)}</span>
                </div>
              ))}
              {movs.length === 0 && <p className="text-sm text-black/50">Sin movimientos.</p>}
              {isAdmin && <div className="title mt-2 flex items-center justify-center gap-1 rounded-lg border-2 border-black bg-hr-orange py-1 text-base normal-case text-white"><Plus size={16} />Registrar gasto</div>}
            </section>
          )
        })}
      </div>

      {showNueva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowNueva(false)}>
          <form onSubmit={crearCaja} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
              <Package className="text-hr-orange" size={24} />
              <h3 className="title flex-1 text-2xl normal-case">Nueva caja</h3>
              <button type="button" onClick={() => setShowNueva(false)} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
            </div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="caja-nombre">Nombre</label>
            <input id="caja-nombre" value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} placeholder="Ej: Caja Robos" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <label className="title mb-1 block text-lg normal-case" htmlFor="caja-saldo">Saldo inicial</label>
            <input id="caja-saldo" type="number" min="0" value={nueva.saldo} onChange={(e) => setNueva({ ...nueva, saldo: e.target.value })} placeholder="0" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <label className="title mb-1 block text-lg normal-case" htmlFor="caja-desc">Descripción (opcional)</label>
            <input id="caja-desc" value={nueva.desc} onChange={(e) => setNueva({ ...nueva, desc: e.target.value })} placeholder="Para qué se usa" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            {err && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Plus size={22} />Crear caja</button>
          </form>
        </div>
      )}

      {gastoCaja && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setGastoCaja(null)}>
          <form onSubmit={registrarGasto} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
              <MinusCircle className="text-red-600" size={24} />
              <h3 className="title flex-1 text-2xl normal-case">Gasto en {gastoCaja.nombre}</h3>
              <button type="button" onClick={() => setGastoCaja(null)} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
            </div>
            <div className="mb-2 text-base font-semibold">Saldo actual: <b className="text-hr-green">{moneyAbs(gastoCaja.saldo)}</b></div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="gasto-desc">Descripción</label>
            <input id="gasto-desc" value={gasto.desc} onChange={(e) => setGasto({ ...gasto, desc: e.target.value })} placeholder="Ej: Compra de fertilizante" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <label className="title mb-1 block text-lg normal-case" htmlFor="gasto-monto">Monto</label>
            <input id="gasto-monto" type="number" min="0" value={gasto.monto} onChange={(e) => setGasto({ ...gasto, monto: e.target.value })} placeholder="0" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            {err && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Plus size={22} />Registrar gasto</button>
          </form>
        </div>
      )}
    </div>
  )
}
