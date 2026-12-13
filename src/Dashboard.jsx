import { useEffect, useState } from 'react'
import { supabase, suscribirRealtime } from './supabaseClient.js'
import {
  LayoutDashboard, Landmark, ShoppingCart, CircleDollarSign, Package, Crosshair, AlertTriangle,
  TrendingUp, TrendingDown, Plus, Crown, Calendar, ArrowRight, Trophy, Users, Siren,
} from 'lucide-react'

const kpis = [
  [Landmark, 'Saldo del banco', '$ 140.000.000', '+$ 20.3M mes', 'up', 'Banco'],
  [ShoppingCart, 'Ventas del mes', '$ 9.520.000', '+13.7%', 'up', 'Ventas'],
  [CircleDollarSign, 'Gastos del mes', '$ 4.390.000', '+8.7%', 'down', 'Gastos'],
  [TrendingUp, 'Utilidad neta', '$ 3.120.000', '32.8% margen', 'up', 'Ventas'],
  [Package, 'Valor inventario', '$ 12.680.000', '4 bajo stock', 'down', 'Inventario'],
  [Crosshair, 'Robos del mes', '8', '75% escape', 'up', 'Robos'],
]
const dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const inc = [11.5, 16, 11.5, 17, 24, 20.5, 17.5]
const exp = [3, 4, 3.7, 4.5, 5.5, 6.5, 6.5]
const alertas = [
  [Package, 'Bajo stock: Purple Haze, Sustrato, Fertilizante, Bolsas', 'Inventario', 'text-red-600'],
  [TrendingUp, 'Los gastos suben 8.7% frente al mes anterior', 'Gastos', 'text-hr-orange'],
  [Siren, '2 capturas por la policía en los últimos 7 días', 'Robos', 'text-red-600'],
  [Users, '3 miembros con aporte pendiente este mes', 'Miembros', 'text-hr-orange'],
]
const ranking = [['Sergio #001', 'Leader', 32.8], ['Mara #014', 'Capitana', 27.4], ['Dante #007', 'Soldado', 21.9], ['Luna #022', 'Soldado', 17.5]]

const Head = ({ icon: I, children, link, go }) => (
  <h2 className="title mb-2 flex items-center gap-2 text-2xl"><I className="text-hr-orange" size={22} />{children}
    {link && <button onClick={() => go(link)} className="title ml-auto flex items-center gap-1 text-sm normal-case">Ver {link} <ArrowRight size={14} /></button>}</h2>
)

export default function Dashboard({ go, nombreUsuario = '', user = '', rango = '', rol = 'miembro' }) {
  const fecha = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })
  const X = (i) => 70 + i * 68, Y = (v) => 170 - (v / 30) * 160
  const [datos, setDatos] = useState(null)
  const [serie, setSerie] = useState(null)
  const [cargando, setCargando] = useState(!!supabase)
  const [rangoReal, setRangoReal] = useState(rango || '')
  useEffect(() => { setRangoReal(rango || '') }, [rango])
  useEffect(() => {
    if (!supabase || !user) return
    const cargarRango = async () => {
      try {
        const { data, error } = await supabase.from('usuarios').select('rango').eq('id_miembro', user).maybeSingle()
        if (!error && data?.rango) setRangoReal(data.rango)
      } catch {}
    }
    cargarRango()
    const limpiar = suscribirRealtime(['usuarios'], (payload) => {
      if (payload?.new?.id_miembro === user || payload?.old?.id_miembro === user) cargarRango()
    })
    return limpiar
  }, [user])
  const saludoNombre = (nombreUsuario || user || '').trim()
  const rangoTxt = (rangoReal || '').trim() || (rol === 'admin' ? 'Administrador' : 'Miembro')
  const cargarDatos = async (reintento = false) => {
    try {
      const [cajasR, ventasR, gastosR, robosR, invR, movsR] = await Promise.all([
        supabase.from('cajas').select('nombre,saldo'),
        supabase.from('ventas').select('total'),
        supabase.from('gastos').select('monto'),
        supabase.from('robos').select('id,policia'),
        supabase.from('productos_inventario').select('nombre,cantidad,costo'),
        supabase.from('movimientos').select('tipo,monto,created_at').order('created_at', { ascending: false }).limit(500),
      ])
      if ((cajasR.error || ventasR.error || gastosR.error || robosR.error || invR.error || movsR.error) && !reintento) {
        await new Promise((r) => setTimeout(r, 900))
        return cargarDatos(true)
      }
      const suma = (r, campo) => (!r.error && r.data) ? r.data.reduce((s, x) => s + Number(x[campo] || 0), 0) : null
      setDatos({
        saldo: (!cajasR.error && cajasR.data && cajasR.data.find((c) => c.nombre === 'Caja General')) ? Number(cajasR.data.find((c) => c.nombre === 'Caja General').saldo || 0) : null,
        ventas: suma(ventasR, 'total'),
        gastos: suma(gastosR, 'monto'),
        robos: (!robosR.error && robosR.data) ? robosR.data.length : null,
        capturas: (!robosR.error && robosR.data) ? robosR.data.filter((r) => r.policia).length : null,
        escapePct: (!robosR.error && robosR.data && robosR.data.length) ? Math.round((robosR.data.filter((r) => !r.policia).length / robosR.data.length) * 100) : null,
        bajosInv: (!invR.error && invR.data) ? invR.data.filter((x) => Number(x.cantidad || 0) <= 0).map((x) => x.nombre) : null,
        valorInv: (!invR.error && invR.data) ? invR.data.reduce((s, x) => s + Number(x.cantidad || 0) * Number(x.costo || 0), 0) : null,
      })
      if (!movsR.error && movsR.data) {
        const diasArr = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d.toISOString().slice(0, 10) })
        const redondear = (arr) => arr.map((v) => Math.round(v * 10) / 10)
        const incS = redondear(diasArr.map((dia) => movsR.data.filter((m) => m.tipo === 'in' && (m.created_at || '').startsWith(dia)).reduce((s, m) => s + Number(m.monto || 0), 0) / 1000000))
        const expS = redondear(diasArr.map((dia) => Math.abs(movsR.data.filter((m) => m.tipo === 'out' && (m.created_at || '').startsWith(dia)).reduce((s, m) => s + Number(m.monto || 0), 0)) / 1000000))
        setSerie({ inc: incS, exp: expS })
      }
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) } finally { setCargando(false) }
  }
  useEffect(() => {
    if (!supabase) { setCargando(false); return }
    cargarDatos()
  }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['movimientos', 'cajas', 'ventas', 'gastos', 'robos'], () => { clearTimeout(timer); timer = setTimeout(cargarDatos, 800) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])
  const incE = serie?.inc ?? (supabase ? [0, 0, 0, 0, 0, 0, 0] : inc)
  const expE = serie?.exp ?? (supabase ? [0, 0, 0, 0, 0, 0, 0] : exp)
  const util = incE.map((v, i) => v - expE[i])
  const totInc = incE.reduce((a, b) => a + b, 0)
  const totExp = expE.reduce((a, b) => a + b, 0)
  const totUtil = totInc - totExp
  const mejorDia = dias[util.indexOf(Math.max(...util))]
  const fmtM = (v) => `$ ${v.toLocaleString('es-CO', { maximumFractionDigits: 1 })} M`
  const moneyD = (n) => '$ ' + Math.round(n).toLocaleString('es-CO')
  const ventasMes = datos?.ventas ?? (supabase ? 0 : 9520000)
  const gastosMes = datos?.gastos ?? (supabase ? 0 : 4390000)
  const utilidadMes = ventasMes - gastosMes
  const margenMes = ventasMes > 0 ? ((utilidadMes / ventasMes) * 100).toFixed(1) : '0.0'
  const kpisDatos = [
    [Landmark, 'Saldo del banco', moneyD(datos?.saldo ?? (supabase ? 0 : 140000000)), datos ? '—' : '+$ 20.3M mes', 'up', 'Banco'],
    [ShoppingCart, 'Ventas del mes', moneyD(ventasMes), datos ? '—' : '+13.7%', 'up', 'Ventas'],
    [CircleDollarSign, 'Gastos del mes', moneyD(gastosMes), datos ? '—' : '+8.7%', 'down', 'Gastos'],
    [TrendingUp, 'Utilidad neta', moneyD(utilidadMes), `${margenMes}% margen`, 'up', 'Ventas'],
    [Package, 'Valor inventario', moneyD(datos?.valorInv ?? (supabase ? 0 : 12680000)), datos ? '—' : '4 bajo stock', 'down', 'Inventario'],
    [Crosshair, 'Robos del mes', String(datos?.robos ?? (supabase ? 0 : 8)), datos?.robos > 0 ? `${datos.escapePct ?? 0}% escape` : datos ? '—' : '75% escape', 'up', 'Robos'],
  ]
  const alertasDatos = datos ? [
    ...(datos.bajosInv?.length ? [[Package, `Sin stock: ${datos.bajosInv.slice(0, 3).join(', ')}${datos.bajosInv.length > 3 ? '…' : ''}`, 'Inventario', 'text-red-600']] : []),
    ...(datos.capturas > 0 ? [[Siren, `${datos.capturas} capturas registradas`, 'Robos', 'text-red-600']] : []),
  ] : (supabase ? [] : alertas)
  if (cargando) return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><LayoutDashboard className="text-hr-ink" size={44} /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Dashboard</h1>
            <p className="mt-1 text-lg font-bold text-black/60">Cargando datos…</p>
          </div>
        </div>
      </section>
    </main>
  )
  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><LayoutDashboard className="text-hr-ink" size={44} /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Dashboard</h1>
            <p className="mt-1 flex items-center gap-2 text-lg"><Calendar size={18} /><span className="capitalize">{fecha}</span> · Bienvenido de vuelta{saludoNombre ? <>, <b className="capitalize">{saludoNombre}</b></> : ''}
              <span className="title ml-1 inline-flex items-center gap-1 rounded-md border-2 border-black bg-hr-orange px-2 text-base normal-case text-white"><Crown size={14} />{rangoTxt}</span></p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[['Ventas', 'Registrar venta'], ['Gastos', 'Registrar gasto'], ['Robos', 'Registrar robo'], ['Cultivos', 'Registrar cosecha']].map(([v, t]) => (
              <button key={t} onClick={() => go(v)} className="title chip flex items-center gap-1.5 px-3 py-2 text-lg normal-case"><Plus size={18} className="text-hr-orange" strokeWidth={3} />{t}</button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-6 gap-3">
        {kpisDatos.map(([I, l, v, d, dir, to]) => (
          <button key={l} onClick={() => go(to)} className="panel p-3 text-left transition hover:-translate-y-0.5">
            <div className="flex items-center gap-2 text-base font-bold"><I size={24} className="text-hr-orange" />{l}</div>
            <div className="mt-1 text-[28px] font-extrabold leading-tight">{v}</div>
            <span className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 text-sm font-bold ${dir === 'up' ? 'border-hr-green bg-green-100 text-hr-green' : 'border-red-600 bg-red-100 text-red-700'}`}>
              {dir === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}{d}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[1.15fr_1fr] items-start gap-3">
        <div className="space-y-3">
        <section className="panel p-3">
          <Head icon={TrendingUp} link="Banco" go={go}>Flujo financiero <span className="text-sm normal-case font-semibold">(7 días, millones)</span></Head>
          <svg viewBox="0 0 560 205" className="mx-auto block w-full max-w-[720px]">
            {[0, 10, 20, 30].map((t) => <g key={t}><text x="0" y={Y(t) + 4} fontSize="13" fontWeight="600">{t}M</text><line x1="40" x2="550" y1={Y(t)} y2={Y(t)} stroke="#000" strokeOpacity=".08" /></g>)}
            {dias.map((d, i) => (
              <g key={d}><rect x={X(i) - 24} y={Y(incE[i])} width="25" height={Y(0) - Y(incE[i])} fill="#2e9a3d" />
                <rect x={X(i) + 2} y={Y(expE[i])} width="25" height={Y(0) - Y(expE[i])} fill="#ee2b2b" />
                <text x={X(i)} y="195" fontSize="14" fontWeight="700" textAnchor="middle">{d}</text></g>
            ))}
            <polyline fill="none" stroke="#ff8a00" strokeWidth="2.5" points={util.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} />
            {util.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="4.5" fill="#fff" stroke="#ff8a00" strokeWidth="2" />)}
          </svg>
          <div className="mt-1 flex justify-center gap-4 text-sm font-semibold">{[['Ingresos', '#2e9a3d'], ['Gastos', '#ee2b2b'], ['Utilidad', '#ff8a00']].map(([n, c]) => <span key={n} className="flex items-center gap-1"><i className="h-3 w-3 rounded-full" style={{ background: c }} />{n}</span>)}</div>
        </section>
        <section className="panel p-3">
          <Head icon={CircleDollarSign}>Resumen de la semana</Head>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[['Ingresos', fmtM(totInc), 'text-hr-green'], ['Gastos', fmtM(totExp), 'text-red-600'], ['Utilidad neta', fmtM(totUtil), 'text-hr-orange']].map(([l, v, c]) => (
              <div key={l} className="chip rounded-xl px-2 py-2">
                <div className="text-sm font-bold text-black/60">{l}</div>
                <div className={`text-2xl font-extrabold ${c}`}>{v}</div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between rounded-lg border-2 border-black bg-[#eee] px-3 py-1.5 text-base font-bold">
            <span>Mejor día de la semana</span><span className="text-hr-orange">{mejorDia}</span>
          </div>
        </section>
        </div>
        <div className="space-y-3">
        <section className="panel p-3">
          <Head icon={AlertTriangle}>Alertas</Head>
          {alertasDatos.map(([I, t, to, c]) => (
            <button key={t} onClick={() => go(to)} className="flex w-full items-center gap-3 border-b border-black/10 py-1.5 text-left">
              <I size={26} className={c} /><span className="flex-1 text-base font-semibold leading-tight">{t}</span><ArrowRight size={16} />
            </button>
          ))}
          {alertasDatos.length === 0 && <p className="py-4 text-center text-black/50">Sin alertas por ahora.</p>}
        </section>
        <section className="panel p-3">
          <Head icon={Trophy} link="Miembros" go={go}>Top aportes del mes</Head>
          {datos || supabase ? (
            <p className="py-4 text-center text-black/50">Sin aportes registrados este mes.</p>
          ) : ranking.map(([n, r, p], i) => (
            <div key={n} className="flex items-center gap-3 py-1.5 text-base font-semibold">
              <span className={`grid h-7 w-7 place-items-center rounded-full border-2 border-black text-sm font-extrabold ${i === 0 ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{i + 1}</span>
              <span className="w-32"><b>{n}</b><span className="block text-xs text-black/60">{r}</span></span>
              <div className="h-3 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full bg-hr-orange" style={{ width: `${p * 2.8}%` }} /></div>
              <b className="w-14 text-right">{p}%</b>
            </div>
          ))}
        </section>
        </div>
      </div>
    </main>
  )
}
