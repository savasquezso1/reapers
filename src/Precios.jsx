import { useEffect, useRef, useState } from 'react'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import {
  Tag, BarChart3, TrendingUp, Percent, Leaf, Clock, Boxes, FlaskConical, ShoppingBag, Package,
  Search, Plus, Pencil, MoreVertical, ChevronDown, X, Check,
} from 'lucide-react'

const products = [
  ['#001', 'OG Kush', 'Flor', 1450000, 2200000, 51.7, 6.5, '#8a9a1b'],
  ['#002', 'White Widow', 'Flor', 1300000, 2000000, 53.8, 4.2, '#6f9a2a'],
  ['#003', 'Blue Dream', 'Flor', 1350000, 2100000, 55.6, 5.0, '#3f7a3a'],
  ['#004', 'Purple Haze', 'Flor', 1600000, 2400000, 50.0, 7.1, '#6a3d8f'],
  ['#005', 'Northern Lights', 'Flor', 1250000, 1900000, 52.0, 3.8, '#5f9a30'],
  ['#006', 'Charas', 'Concentrado', 2200000, 3500000, 59.1, 8.4, '#6b4a2b'],
  ['#007', 'Hachís Afgano', 'Concentrado', 2400000, 3800000, 58.3, 6.9, '#6b4a2b'],
  ['#008', 'Hachís Marroquí', 'Concentrado', 2300000, 3600000, 56.5, 5.7, '#6b4a2b'],
]
const money = (n) => '$ ' + n.toLocaleString('es-CO')

const Stat = ({ icon: I, value, label, color = 'text-hr-green' }) => (
  <div className="chip flex items-center gap-3 px-4 py-2 rounded-xl">
    <I className={color} size={40} strokeWidth={2.5} />
    <div className="leading-none">
      <div className="text-[30px] font-extrabold">{value}</div>
      <div className="text-[15px] font-semibold">{label}</div>
    </div>
  </div>
)

const Thumb = ({ c, box }) => (
  <span className={`inline-block h-9 w-9 ${box ? 'rounded-md' : 'rounded-full'} border-2 border-black/70`}
    style={{ background: `radial-gradient(circle at 35% 30%, ${c}, #1b2a10)` }} />
)

const Tag_ = ({ cat }) =>
  cat === 'Flor'
    ? <span className="rounded-md bg-[#d9d2ff] px-2.5 py-0.5 text-sm font-bold text-[#4b2fb0] border border-[#4b2fb0]/40">❀ Flor</span>
    : <span className="rounded-md bg-hr-orange px-2.5 py-0.5 text-sm font-bold text-white border border-black/30">Concentrado</span>

export default function Precios({ isAdmin = false }) {
  const [sel, setSel] = useState(0)
  const [lista, setLista] = useState(supabase ? [] : products)
  const tocadoRef = useRef(false)
  const [creando, setCreando] = useState(false)
  const [nuevo, setNuevo] = useState({ nombre: '', categoria: 'Flor', compra: '', venta: '', color: '#8a9a1b' })
  const [errC, setErrC] = useState('')
  const [editando, setEditando] = useState(null)
  const [compra, setCompra] = useState('')
  const [ventaP, setVentaP] = useState('')
  const [errP, setErrP] = useState('')
  const cargarPrecios = async (forzar = false) => {
    if (!supabase) return
    try {
      const { data, error } = await supabase.from('precios').select('*').order('codigo')
      if (!error && data && (!tocadoRef.current || forzar)) {
        setLista(data.map((r) => [r.codigo, r.nombre, r.categoria, Number(r.precio_compra), Number(r.precio_venta), Number(r.margen), Number(r.variacion), r.color || '#8a9a1b']))
      }
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) }
  }
  useEffect(() => { cargarPrecios() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['precios'], () => { clearTimeout(timer); timer = setTimeout(() => cargarPrecios(true), 500) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])
  const p = lista[sel] || lista[0]
  const promVenta = lista.length ? lista.reduce((s, r) => s + r[4], 0) / lista.length : 0
  const promMargen = lista.length ? lista.reduce((s, r) => s + r[5], 0) / lista.length : 0
  const rangoPorCat = [['Flor', '#d9d2ff', Leaf], ['Concentrado', '#ff6a00', Boxes], ['Derivado', '#4aa3ff', FlaskConical], ['Otros', '#ccc', ShoppingBag]].map(([n, bg, I]) => {
    const itemsCat = lista.filter((r) => r[2] === n)
    const texto = itemsCat.length ? `${money(Math.min(...itemsCat.map((r) => r[4])))} - ${money(Math.max(...itemsCat.map((r) => r[4])))} / kg` : 'Sin productos'
    return [I, n, bg, texto]
  })
  const margenPorCat = [['Flor', '#8b2be2'], ['Concentrado', '#ff6a00'], ['Derivado', '#2d9cff'], ['Otros', '#aaa']].map(([n, c]) => {
    const itemsCat = lista.filter((r) => r[2] === n)
    const prom = itemsCat.length ? itemsCat.reduce((s, r) => s + Number(r[5] || 0), 0) / itemsCat.length : 0
    return [n, Math.round(prom * 10) / 10, c]
  })
  const abrirEditar = (r) => { setEditando(r[0]); setCompra(String(r[3])); setVentaP(String(r[4])); setErrP('') }
  const guardarPrecio = (e) => {
    e.preventDefault()
    const c = Number(compra) || 0
    const v = Number(ventaP) || 0
    if (c < 0 || v <= 0) return setErrP('Ingresá precios válidos: compra mayor o igual a 0 y venta mayor a 0.')
    const margen = c > 0 ? Math.round(((v - c) / c) * 1000) / 10 : 0
    tocadoRef.current = true
    setLista((cur) => cur.map((r) => (r[0] === editando ? [r[0], r[1], r[2], c, v, margen, r[6], r[7]] : r)))
    if (supabase) guardarEnSupabase(supabase.from('precios').update({ precio_compra: c, precio_venta: v, margen }).eq('codigo', editando))
    setEditando(null)
  }
  const crearProducto = (e) => {
    e.preventDefault()
    const c = Number(nuevo.compra) || 0
    const v = Number(nuevo.venta) || 0
    if (!nuevo.nombre.trim()) return setErrC('Escribe el nombre del producto.')
    if (c < 0 || v <= 0) return setErrC('Ingresá precios válidos: compra mayor o igual a 0 y venta mayor a 0.')
    const maxCod = lista.reduce((mx, r) => Math.max(mx, parseInt(String(r[0]).replace('#', ''), 10) || 0), 0)
    const codigo = '#' + String(maxCod + 1).padStart(3, '0')
    const margen = c > 0 ? Math.round(((v - c) / c) * 1000) / 10 : 0
    const fila = [codigo, nuevo.nombre.trim(), nuevo.categoria, c, v, margen, 0, nuevo.color]
    tocadoRef.current = true
    setLista((cur) => [...cur, fila])
    setSel(lista.length)
    if (supabase) guardarEnSupabase(supabase.from('precios').insert({ codigo, nombre: fila[1], categoria: fila[2], precio_compra: c, precio_venta: v, margen, variacion: 0, color: nuevo.color }))
    setCreando(false)
    setNuevo({ nombre: '', categoria: 'Flor', compra: '', venta: '', color: '#8a9a1b' })
  }
  return (
        <main className="flex-1 space-y-3 p-3">
          {/* Header */}
          <section className="panel p-3">
            <div className="flex items-center gap-4">
              <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Tag className="text-white" size={44} fill="white" /></div>
              <div className="flex-1">
                <h1 className="title text-5xl leading-none">Lista de precios</h1>
                <p className="mt-1 text-lg text-black/80">Gestiona, actualiza y consulta los precios de venta de los productos de la banda.</p>
                {!isAdmin && <span className="mt-1 inline-block rounded-md border-2 border-black bg-[#eee] px-2 py-0.5 text-sm font-bold">Solo lectura · solo el administrador puede modificar</span>}
              </div>
              <Stat icon={Leaf} value={String(lista.length)} label="Productos Activos" />
              <Stat icon={BarChart3} value={money(Math.round(promVenta))} label="Precio Promedio (kg)" />
              <Stat icon={TrendingUp} value="—" label="Variación (30 días)" />
              <Stat icon={Percent} value={`${promMargen.toFixed(1)}%`} label="Margen Promedio" color="text-hr-orange" />
            </div>
          </section>

          <div className="grid grid-cols-[1fr_410px] gap-3">
            {/* Table */}
            <section className="panel p-3">
              <div className="mb-2 flex items-center gap-3">
                <Package className="text-hr-orange" size={26} />
                <h2 className="title flex-1 text-2xl">Precios de productos ({lista.length})</h2>
                <button className="chip flex items-center gap-8 px-3 py-1 text-base font-semibold">Todas las categorías <ChevronDown size={16} /></button>
                <div className="chip flex w-64 items-center gap-2 px-3 py-1 text-black/50"><Search size={18} className="text-black" />Buscar producto...</div>
                {isAdmin && <button onClick={() => { setCreando(true); setErrC('') }} className="title flex items-center gap-1 rounded-lg border-2 border-black bg-hr-orange px-4 py-1.5 text-base normal-case text-white"><Plus size={18} />Nuevo Producto</button>}
              </div>
              <table className="w-full border-separate border-spacing-y-1 text-lg">
                <thead>
                  <tr className="bg-hr-ink text-base text-white [&>th]:px-2 [&>th]:py-1.5 [&>th]:text-center [&>th:first-child]:rounded-l-lg [&>th:last-child]:rounded-r-lg">
                    {['#', '#', 'Producto', 'Categoría', 'Precio Compra', 'Precio Venta', 'Margen', 'Variación', 'Estado', 'Acciones'].map((h, i) => <th key={i}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {lista.map((r, i) => (
                    <tr key={r[0]} onClick={() => setSel(i)} className={`cursor-pointer text-center font-semibold [&>td]:border-b [&>td]:border-black/10 [&>td]:py-1 ${sel === i ? 'bg-orange-50' : ''}`}>
                      <td>{i + 1}</td><td>{r[0]}</td>
                      <td className="text-left"><div className="flex items-center gap-2"><Thumb c={r[7]} box={r[2] !== 'Flor'} /><span className="title text-xl normal-case">{r[1]}</span></div></td>
                      <td><Tag_ cat={r[2]} /></td>
                      <td>{money(r[3])} / kg</td>
                      <td><span className="inline-block rounded-md border-2 border-black bg-hr-orange px-2 py-0.5 font-bold text-white">{money(r[4])} / kg</span></td>
                      <td className="font-bold text-hr-green">{r[5].toFixed(1)}%</td>
                      <td className="font-bold text-hr-green"><TrendingUp className="mr-1 inline" size={16} />+{r[6].toFixed(1)}%</td>
                      <td><span className="rounded-full border border-hr-green bg-green-100 px-3 py-0.5 font-bold text-hr-green">Activo</span></td>
                      <td><div className="flex justify-center gap-1.5">
                        {(isAdmin ? [Pencil, BarChart3, MoreVertical] : [BarChart3]).map((I, k) => <button key={k} type="button" title={I === Pencil ? 'Editar precio' : undefined} onClick={(e) => { e.stopPropagation(); if (I === Pencil) abrirEditar(r) }} className="grid h-8 w-8 place-items-center rounded-md border border-black/60 bg-white"><I size={16} /></button>)}
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Right column */}
            <div className="space-y-3">
              <section className="panel p-3">
                <h2 className="title mb-2 flex items-center gap-2 text-2xl"><Package className="text-hr-orange" size={24} />Detalle del producto</h2>
                {p ? (<>
                <div className="flex items-center gap-3 rounded-xl bg-hr-ink p-3 text-white">
                  <Thumb c={p[7]} box={p[2] !== 'Flor'} />
                  <div><div className="title text-3xl normal-case leading-none">{p[1]}</div><div className="mt-1"><Tag_ cat={p[2]} /> <span className="ml-1 text-sm text-white/70">● Activo</span></div></div>
                  <div className="title ml-auto text-5xl text-hr-orange">HRP</div>
                </div>
                <dl className="mt-2 space-y-1.5 text-lg font-semibold">
                  <Row l="Precio de Compra:" v={`${money(p[3])} / kg`} />
                  <Row l="Precio de Venta:" v={`${money(p[4])} / kg`} c="text-red-600" />
                  <Row l="Margen de Ganancia:" v={`${p[5].toFixed(1)}%`} c="text-hr-green" />
                  <Row l="Variación (30 días):" v={`+ ${p[6].toFixed(1)}%`} c="text-hr-green" />
                </dl>
                <div className={`mt-3 grid gap-3 ${isAdmin ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {isAdmin && <button onClick={() => abrirEditar(p)} className="title flex items-center justify-center gap-2 rounded-lg border-2 border-black bg-hr-orange py-2 text-xl normal-case text-white"><Pencil size={18} />Editar Precio</button>}
                  <button className="title chip flex items-center justify-center gap-2 py-2 text-xl normal-case"><Clock size={18} />Historial</button>
                </div>
                </>) : (<p className="py-6 text-center text-black/50">Sin productos en la lista de precios.</p>)}
              </section>

              {/* Evolución retirada: sin historial de precios por ahora */}
            </div>
          </div>

          {/* Bottom */}
          <div className="grid grid-cols-[1.1fr_1fr] gap-3">
            <section className="panel p-3">
              <h2 className="title mb-2 flex items-center gap-2 text-2xl"><Tag className="text-hr-orange" size={22} fill="currentColor" />Rango de precios por categoría</h2>
              <div className="grid grid-cols-4 gap-3">
                {rangoPorCat.map(([I, n, bg, r]) => (
                  <div key={n} className="chip px-3 py-2 text-center">
                    <div className="flex items-center justify-center gap-2"><I size={34} className="text-hr-green" /><span className="rounded-full px-3 text-lg font-bold" style={{ background: bg }}>{n}</span></div>
                    <div className="mt-1 text-sm font-bold">{r}</div>
                  </div>
                ))}
              </div>
            </section>
            <section className="panel p-3">
              <h2 className="title mb-2 flex items-center gap-2 text-2xl"><BarChart3 className="text-hr-orange" size={22} />Margen por categoría</h2>
              {margenPorCat.map(([n, v, c]) => (
                <div key={n} className="flex items-center gap-3 text-lg font-semibold">
                  <span className="w-28">{n}</span>
                  <div className="h-3 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full" style={{ width: `${v}%`, background: c }} /></div>
                  <span className="w-14 text-right font-bold">{v.toFixed(1)}%</span>
                </div>
              ))}
            </section>
          </div>

          {editando && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditando(null)}>
              <form onSubmit={guardarPrecio} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
                <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
                  <Pencil className="text-hr-orange" size={24} />
                  <h3 className="title flex-1 text-2xl normal-case">Editar precio {editando}</h3>
                  <button type="button" onClick={() => setEditando(null)} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
                </div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="precio-compra">Precio de compra</label>
                <input id="precio-compra" type="number" min="0" step="1000" value={compra} onChange={(e) => setCompra(e.target.value)} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
                <label className="title mb-1 block text-lg normal-case" htmlFor="precio-venta">Precio de venta</label>
                <input id="precio-venta" type="number" min="0" step="1000" value={ventaP} onChange={(e) => setVentaP(e.target.value)} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
                {errP && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{errP}</div>}
                <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Check size={22} />Guardar precio</button>
              </form>
            </div>
          )}

          {creando && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setCreando(false)}>
              <form onSubmit={crearProducto} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
                <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
                  <Plus className="text-hr-orange" size={24} strokeWidth={3} />
                  <h3 className="title flex-1 text-2xl normal-case">Nuevo producto</h3>
                  <button type="button" onClick={() => setCreando(false)} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
                </div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="np-nombre">Nombre</label>
                <input id="np-nombre" value={nuevo.nombre} onChange={(e) => { setNuevo({ ...nuevo, nombre: e.target.value }); setErrC('') }} placeholder="Ej. Lemon Haze" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
                <div className="mb-2 grid grid-cols-2 gap-2">
                  <div>
                    <label className="title mb-1 block text-lg normal-case" htmlFor="np-categoria">Categoría</label>
                    <select id="np-categoria" value={nuevo.categoria} onChange={(e) => setNuevo({ ...nuevo, categoria: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                      {['Flor', 'Concentrado', 'Derivado', 'Otros'].map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="title mb-1 block text-lg normal-case">Color</label>
                    <div className="flex gap-1.5 pt-1">
                      {['#8a9a1b', '#6f9a2a', '#3f7a3a', '#6a3d8f', '#5f9a30', '#6b4a2b'].map((col) => (
                        <button key={col} type="button" aria-label={`Color ${col}`} onClick={() => setNuevo({ ...nuevo, color: col })} className={`h-8 w-8 rounded-full border-2 border-black ${nuevo.color === col ? 'ring-2 ring-hr-orange ring-offset-1' : ''}`} style={{ background: col }} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mb-2 grid grid-cols-2 gap-2">
                  <div>
                    <label className="title mb-1 block text-lg normal-case" htmlFor="np-compra">Precio de compra</label>
                    <input id="np-compra" type="number" min="0" step="1000" value={nuevo.compra} onChange={(e) => setNuevo({ ...nuevo, compra: e.target.value })} placeholder="0" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
                  </div>
                  <div>
                    <label className="title mb-1 block text-lg normal-case" htmlFor="np-venta">Precio de venta</label>
                    <input id="np-venta" type="number" min="0" step="1000" value={nuevo.venta} onChange={(e) => setNuevo({ ...nuevo, venta: e.target.value })} placeholder="0" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
                  </div>
                </div>
                {errC && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{errC}</div>}
                <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Check size={22} />Crear producto</button>
              </form>
            </div>
          )}
        </main>
  )
}

const Row = ({ l, v, c = '' }) => (
  <div className="flex justify-between"><dt>{l}</dt><dd className={`font-bold ${c}`}>{v}</dd></div>
)
