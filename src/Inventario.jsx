import { useEffect, useRef, useState } from 'react'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import {
  Box, Boxes, AlertTriangle, ShoppingCart, BarChart3, Search, Plus, LayoutGrid, List, Eye, EyeOff,
  ArrowRight, ArrowDown, ArrowUp, Settings, Truck, Check, Zap, Package, Diamond,
  Tag, DollarSign, Calculator, ArrowLeft, X, CheckCircle2, ImagePlus, Calendar, User,
  FolderPlus, Palette, Layers, Phone, Trash2, ChevronLeft, ChevronRight,
} from 'lucide-react'

const items = [
  ['OG Kush', 'Producto', '245 g', 81, 'g', '🌿'], ['White Widow', 'Producto', '180 g', 60, 'g', '🥦'],
  ['Blue Dream', 'Producto', '320 g', 100, 'g', '🌿'], ['Purple Haze', 'Producto', '96 g', 24, 'r', '🍇'],
  ['Fertilizante (10 L)', 'Insumo', '12 un', 40, 'o', '🧴'], ['Sustrato (50 kg)', 'Insumo', '8 un', 32, 'o', '🌱'],
  ['Macetas (20 L)', 'Material', '50 un', 83, 'g', '🪴'], ['Luces LED (600W)', 'Equipamiento', '6 un', 100, 'g', '💡'],
  ['Bolsas Ziploc (1 kg)', 'Empaque', '480 un', 96, 'g', '🛍️'], ['Papel de Filtro', 'Empaque', '250 un', 62, 'g', '📄'],
  ['Selladora al Vacío', 'Equipamiento', '2 un', 100, 'g', '📦'], ['Balanza Digital (0.1 g – 5 kg)', 'Equipamiento', '3 un', 75, 'g', '⚖️'],
]
const dot = { g: 'bg-green-500', o: 'bg-orange-400', r: 'bg-red-500' }
const cats = [['Productos (Cultivo)', 38, '#22a63a'], ['Insumos', 24, '#ff8a00'], ['Equipamiento', 15, '#8b2be2'], ['Materiales', 13, '#2d9cff'], ['Empaque', 10, '#b5b5b5']]
const moves = [
  ['in', 'Entrada: Fertilizante (10 L)', 'Hoy, 10:24', '+ 5 un'], ['out', 'Salida: OG Kush', 'Hoy, 09:40', '− 20 g'],
  ['in', 'Entrada: Sustrato (50 kg)', 'Ayer, 18:20', '+ 2 un'], ['out', 'Salida: Purple Haze', 'Ayer, 16:05', '− 15 g'],
  ['adj', 'Ajuste: Inventario (Conteo)', 'Ayer, 12:10', '+ 0 un'],
]
const low = [['🍇', 'Purple Haze', 24, '96 g'], ['🌱', 'Sustrato (50 kg)', 32, '8 un'], ['🧴', 'Fertilizante (10 L)', 40, '12 un'], ['🛍️', 'Bolsas Ziploc (1 kg)', 48, '240 un']]
const proveedoresIniciales = [
  { emoji: '🧑‍🌾', nombre: 'Grow Supplies', descripcion: 'Insumos y Equipamiento', telefono: '+54 11 5555-1234', activo: true },
  { emoji: '🚜', nombre: 'AgroTotal', descripcion: 'Sustratos y Fertilizantes', telefono: '+54 11 5555-5678', activo: true },
  { emoji: '📦', nombre: 'EcoPack', descripcion: 'Empaques y Materiales', telefono: '+54 11 5555-9012', activo: true },
  { emoji: '🧪', nombre: 'HydroLab', descripcion: 'Nutrientes y aditivos', telefono: '+54 11 5555-3456', activo: true },
  { emoji: '💡', nombre: 'GreenPower', descripcion: 'Luces y equipamiento', telefono: '+54 11 5555-7890', activo: true },
  { emoji: '🚚', nombre: 'DistriVerde', descripcion: 'Distribución y logística', telefono: '+54 11 5555-2468', activo: true },
]
const emojisProveedor = ['🧑‍🌾', '🚜', '📦', '🧪', '💡', '🛍️', '🚚', '🌱']
const categoriasIniciales = [
  { nombre: 'Producto', color: '#22a63a', descripcion: 'Flores y producto terminado', base: 52 },
  { nombre: 'Cultivos', color: '#2e9a3d', descripcion: 'Plantas y material de cultivo', base: 18 },
  { nombre: 'Insumo', color: '#ff8a00', descripcion: 'Fertilizantes y sustratos', base: 34 },
  { nombre: 'Material', color: '#2d9cff', descripcion: 'Macetas, herramientas y materiales', base: 21 },
  { nombre: 'Equipamiento', color: '#8b2be2', descripcion: 'Luces, balanzas y selladoras', base: 19 },
  { nombre: 'Empaque', color: '#b5b5b5', descripcion: 'Bolsas, papel y embalaje', base: 12 },
]
const colores = ['#22a63a', '#2e9a3d', '#ff8a00', '#8b2be2', '#2d9cff', '#ef2b2b', '#ffd21a', '#0f9b8e', '#b5b5b5']
const unidades = ['g', 'kg', 'un', 'L']
const emojis = ['🌿', '🥦', '🍇', '🍨', '🌱', '🧴', '🪴', '💡', '🛍️', '📄', '📦', '⚖️']
const money = (n) => `$ ${Math.round(n).toLocaleString('es-AR')}`

const Stat = ({ icon: I, v, l, c = 'text-hr-orange' }) => (
  <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
    <I className={c} size={36} fill="currentColor" fillOpacity=".25" />
    <div className="leading-none"><div className="text-[28px] font-extrabold">{v}</div><div className="text-[14px] font-semibold">{l}</div></div>
  </div>
)
const Head = ({ icon: I, children, right }) => (
  <h2 className="title mb-2 flex items-center gap-2 text-2xl"><I className="text-hr-orange" size={22} />{children}{right}</h2>
)
const Link_ = () => <span className="title ml-auto flex items-center gap-1 text-sm normal-case">Ver todos <ArrowRight size={14} /></span>

export default function Inventario({ user = '', userNombre = '' }) {
  const [tab, setTab] = useState('Inventario')
  const [show, setShow] = useState(true)
  const [grid, setGrid] = useState(true)
  const [registrados, setRegistrados] = useState([])
  const [entradas, setEntradas] = useState([])
  const [salidas, setSalidas] = useState([])
  const [stockExtra, setStockExtra] = useState({})
  const [categorias, setCategorias] = useState(supabase ? [] : categoriasIniciales)
  const [proveedores, setProveedores] = useState(supabase ? [] : proveedoresIniciales)
  const [filtro, setFiltro] = useState('Todas las categorías')
  const [paginaProd, setPaginaProd] = useState(1)
  const [busquedaProd, setBusquedaProd] = useState('')
  const [baseItems, setBaseItems] = useState(supabase ? [] : null)
  const [cargando, setCargando] = useState(!!supabase)
  const [selKey, setSelKey] = useState(null)
  const [confirmandoEliminar, setConfirmandoEliminar] = useState(false)
  const [eliminadosBase, setEliminadosBase] = useState(new Set())
  const tocadoRef = useRef(false)
  const insertarConRespaldo = async (tabla, payload) => {
    if (!supabase) return
    const { id, ...sinId } = payload
    const { error } = await supabase.from(tabla).insert(sinId)
    if (error) { console.warn('Sin ID de base; respaldo con ID local:', error.message); guardarEnSupabase(supabase.from(tabla).insert(payload)) }
  }
  const cargarInventario = async (forzar = false, reintento = false) => {
    if (!supabase) return
    try {
      const [prods, catsDb, provsDb, movsDb] = await Promise.all([
        supabase.from('productos_inventario').select('*').order('id', { ascending: true }),
        supabase.from('categorias_inventario').select('*').order('id'),
        supabase.from('proveedores_inventario').select('*').order('id'),
        supabase.from('movimientos_inventario').select('*').order('created_at', { ascending: false }),
      ])
      if ((prods.error || catsDb.error || provsDb.error || movsDb.error) && !reintento) {
        await new Promise((r) => setTimeout(r, 900))
        return cargarInventario(forzar, true)
      }
      if (tocadoRef.current && !forzar) return
      if (!prods.error && prods.data) {
        const base = prods.data.filter((r) => r.origen !== 'registrado').map((r) => [r.nombre, r.categoria, `${Number(r.cantidad)} ${r.unidad}`, r.nivel, r.estado, r.emoji, r.imagen || undefined, r.id])
        if (base.length) {
          const vistos = new Set()
          setBaseItems(base.filter((b) => (vistos.has(b[0]) ? false : (vistos.add(b[0]), true))))
        } else if (!forzar && prods.data.length === 0 && !localStorage.getItem('hr_base_sembrada_v1')) {
          // Primera vez sin catálogo base en la DB: sembrarlo para que exista de verdad (borrados persistentes + tiempo real)
          try { localStorage.setItem('hr_base_sembrada_v1', '1') } catch {}
          setBaseItems(items)
          guardarEnSupabase(supabase.from('productos_inventario').insert(items.map(([nombre, categoria, q, nivel, estado, emoji]) => {
            const [cant, unidad] = q.split(' ')
            return { nombre, categoria, cantidad: Number(cant) || 0, unidad: unidad || 'un', nivel, estado, emoji, origen: 'base', costo: 0, minimo: 0, bajo: false, proveedor: '', registrado_por: '', registrado_nombre: '' }
          })))
        } else {
          setBaseItems([])
        }
        const regs = prods.data.filter((r) => r.origen === 'registrado').map((r) => ({ id: Number(r.id), nombre: r.nombre, categoria: r.categoria, emoji: r.emoji, imagen: r.imagen || null, cantidad: Number(r.cantidad), unidad: r.unidad, minimo: Number(r.minimo || 0), costo: Number(r.costo || 0), proveedor: r.proveedor || '', nivel: r.nivel, bajo: r.bajo, hora: r.hora || '', registrado_por: r.registrado_por || '', registrado_nombre: r.registrado_nombre || '' }))
        setRegistrados([...regs].reverse())
      }
      if (!catsDb.error && catsDb.data) {
        if (catsDb.data.length) setCategorias(catsDb.data.map((c) => ({ nombre: c.nombre, color: c.color, descripcion: c.descripcion, base: c.base })))
        else { setCategorias(categoriasIniciales); guardarEnSupabase(supabase.from('categorias_inventario').insert(categoriasIniciales.map((c) => ({ nombre: c.nombre, color: c.color, descripcion: c.descripcion, base: c.base })))) }
      }
      if (!provsDb.error && provsDb.data) {
        setProveedores(provsDb.data.map((p) => ({ emoji: p.emoji, nombre: p.nombre, descripcion: p.descripcion, telefono: p.telefono, activo: p.activo !== false })))
      }
      if (!movsDb.error && movsDb.data) {
        const mapMov = (m) => m.tipo === 'entrada'
          ? { id: Number(m.id), producto: m.producto, emoji: m.emoji, unidad: m.unidad, cantidad: Number(m.cantidad), costo: Number(m.costo), total: Number(m.total), proveedor: m.proveedor, motivo: m.motivo, fecha: m.fecha, notas: m.notas, hora: m.hora, usuario: m.usuario || '', nombre_usuario: m.nombre_usuario || '' }
          : { id: Number(m.id), producto: m.producto, emoji: m.emoji, unidad: m.unidad, cantidad: Number(m.cantidad), costo: Number(m.costo), total: Number(m.total), destino: m.destino, motivo: m.motivo, fecha: m.fecha, notas: m.notas, hora: m.hora, usuario: m.usuario || '', nombre_usuario: m.nombre_usuario || '' }
        setEntradas(movsDb.data.filter((m) => m.tipo === 'entrada').map(mapMov))
        setSalidas(movsDb.data.filter((m) => m.tipo === 'salida').map(mapMov))
        const extra = {}
        movsDb.data.forEach((m) => { extra[m.producto] = (extra[m.producto] || 0) + (m.tipo === 'entrada' ? Number(m.cantidad) : -Number(m.cantidad)) })
        setStockExtra(extra)
      }
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) } finally { setCargando(false) }
  }
  useEffect(() => { cargarInventario() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['productos_inventario', 'movimientos_inventario', 'categorias_inventario', 'proveedores_inventario'], () => { clearTimeout(timer); timer = setTimeout(() => cargarInventario(true), 700) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])
  const totalUnidades = registrados.reduce((s, p) => s + p.cantidad, 0)
  const totalEntradas = entradas.reduce((s, e) => s + e.cantidad, 0)
  const totalSalidas = salidas.reduce((s, e) => s + e.cantidad, 0)
  const bajos = registrados.filter((p) => p.bajo).length
  const valorSesion = registrados.reduce((s, p) => s + p.cantidad * p.costo, 0)
  const todos = [
    ...registrados.map((p) => ({
      key: `reg-${p.id}`, nombre: p.nombre, tipo: p.categoria, cantidad: p.cantidad + (stockExtra[p.nombre] || 0), unidad: p.unidad,
      nivel: p.nivel, estado: p.bajo ? 'r' : 'g', emoji: p.emoji, imagen: p.imagen,
    })),
    ...(baseItems ?? (supabase ? [] : items)).filter((b) => !eliminadosBase.has(b[0])).map(([n, t, q, p, s, e, img, dbId]) => {
      const [base, uni] = q.split(' ')
      return { key: `base-${n}`, nombre: n, tipo: t, cantidad: Number(base) + (stockExtra[n] || 0), unidad: uni, nivel: p, estado: s, emoji: e, imagen: img || null, dbId }
    }),
  ]
  const filtrados = todos.filter((p) => (filtro === 'Todas las categorías' || p.tipo === filtro) && (!busquedaProd.trim() || p.nombre.toLowerCase().includes(busquedaProd.trim().toLowerCase())))
  const POR_PAGINA_PROD = 20
  const totalPagProd = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA_PROD))
  const pagActualProd = Math.min(paginaProd, totalPagProd)
  const desdeProd = (pagActualProd - 1) * POR_PAGINA_PROD
  const productosPagina = filtrados.slice(desdeProd, desdeProd + POR_PAGINA_PROD)
  const lowCalc = todos.filter((p) => p.cantidad > 0 && p.nivel < 50).slice(0, 4).map((p) => [p.emoji, p.nombre, p.nivel, `${p.cantidad} ${p.unidad}`])
  const catsCalc = (() => {
    const grupos = {}
    todos.forEach((p) => { grupos[p.tipo] = (grupos[p.tipo] || 0) + 1 })
    const coloresCats = { Producto: '#22a63a', Cultivos: '#2e9a3d', Insumo: '#ff8a00', Material: '#2d9cff', Equipamiento: '#8b2be2', Empaque: '#b5b5b5' }
    return Object.entries(grupos).map(([n, v]) => [n, todos.length ? Math.round((v / todos.length) * 1000) / 10 : 0, coloresCats[n] || '#ff8a00'])
  })()
  let acc = 0
  const donut = catsCalc.length ? catsCalc.map(([, v, c]) => { const s = acc; acc += v; return `${c} ${s}% ${acc}%` }).join(',') : '#e5e5e5 0% 100%'
  const sel = todos.find((t) => t.key === selKey) || null
  const registradoSel = sel && sel.key.startsWith('reg-') ? registrados.find((p) => p.id === Number(sel.key.slice(4))) : null
  const movsSel = sel ? [...entradas.filter((e) => e.producto === sel.nombre).map((e) => ({ ...e, k: 'in' })), ...salidas.filter((s) => s.producto === sel.nombre).map((s) => ({ ...s, k: 'out' }))].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 8) : []
  const registrarEntrada = (e) => {
    tocadoRef.current = true
    const conAutor = { ...e, usuario: user, nombre_usuario: userNombre || user }
    setEntradas((cur) => [conAutor, ...cur])
    setStockExtra((cur) => ({ ...cur, [e.producto]: (cur[e.producto] || 0) + e.cantidad }))
    if (supabase) insertarConRespaldo('movimientos_inventario', { id: conAutor.id, tipo: 'entrada', producto: conAutor.producto, emoji: conAutor.emoji, unidad: conAutor.unidad, cantidad: conAutor.cantidad, costo: conAutor.costo, total: conAutor.total, proveedor: conAutor.proveedor, motivo: conAutor.motivo, fecha: conAutor.fecha, notas: conAutor.notas, hora: conAutor.hora, usuario: conAutor.usuario, nombre_usuario: conAutor.nombre_usuario })
  }
  const registrarSalida = (s) => {
    tocadoRef.current = true
    const conAutor = { ...s, usuario: user, nombre_usuario: userNombre || user }
    setSalidas((cur) => [conAutor, ...cur])
    setStockExtra((cur) => ({ ...cur, [s.producto]: (cur[s.producto] || 0) - s.cantidad }))
    if (supabase) insertarConRespaldo('movimientos_inventario', { id: conAutor.id, tipo: 'salida', producto: conAutor.producto, emoji: conAutor.emoji, unidad: conAutor.unidad, cantidad: conAutor.cantidad, costo: conAutor.costo, total: conAutor.total, destino: conAutor.destino, motivo: conAutor.motivo, fecha: conAutor.fecha, notas: conAutor.notas, hora: conAutor.hora, usuario: conAutor.usuario, nombre_usuario: conAutor.nombre_usuario })
  }
  const eliminarProducto = async () => {
    if (!sel) return
    tocadoRef.current = true
    if (sel.key.startsWith('reg-')) {
      const idProd = Number(sel.key.slice(4))
      setRegistrados((cur) => cur.filter((p) => p.id !== idProd))
      if (supabase) {
        const { error } = await supabase.from('productos_inventario').delete().eq('id', idProd)
        if (error) console.warn('Supabase eliminar producto:', error.message)
      }
    } else {
      setBaseItems((cur) => (cur ? cur.filter((b) => b[0] !== sel.nombre) : cur))
      setEliminadosBase((cur) => new Set([...cur, sel.nombre]))
      if (supabase) {
        try {
          const consulta = sel.dbId ? supabase.from('productos_inventario').delete().eq('id', sel.dbId) : supabase.from('productos_inventario').delete().eq('nombre', sel.nombre).or('origen.is.null,origen.neq.registrado')
          const { error } = await consulta
          if (error) console.warn('Supabase eliminar producto base:', error.message)
        } catch (e) { console.warn('Supabase eliminar producto base:', e?.message || e) }
      }
    }
    setConfirmandoEliminar(false)
    setSelKey(null)
  }

  if (cargando) return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <h1 className="title text-5xl leading-none">Inventario de la banda</h1>
        <p className="mt-2 text-lg font-bold text-black/60">Cargando inventario…</p>
      </section>
    </main>
  )
  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Box className="text-hr-ink" size={44} fill="#ff9a3c" /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Inventario de la banda</h1>
            <p className="mt-1 text-lg">Control de productos, insumos, materiales y equipamiento.</p>
          </div>
          <Stat icon={Box} v={String(todos.length)} l="Productos" />
          <Stat icon={Boxes} v={todos.reduce((s, p) => s + (p.cantidad || 0), 0).toLocaleString('es-AR')} l="Unidades Totales" c="text-hr-green" />
          <Stat icon={AlertTriangle} v={String(todos.filter((p) => p.cantidad <= 0).length)} l="Bajo Stock" />
          <Stat icon={ShoppingCart} v={String(entradas.length + salidas.length)} l="Movimientos (7 días)" />
          <Stat icon={BarChart3} v={money(valorSesion)} l="Valor del Inventario" c="text-hr-green" />
        </div>
        <div className="mt-3 flex gap-3">
          {['Inventario', 'Categorías', 'Proveedores'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`title rounded-lg border-2 border-black px-4 py-1 text-lg normal-case shadow-[0_2px_0_#000] ${tab === t ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{t}</button>
          ))}
        </div>
      </section>

      {tab === 'Registrar Producto' ? (
        <RegistrarProducto registrados={registrados} categorias={categorias.map((c) => c.nombre)} proveedores={proveedores.filter((p) => p.activo !== false).map((p) => p.nombre)} onRegistrar={(p) => { tocadoRef.current = true; const conAutor = { ...p, registrado_por: user, registrado_nombre: userNombre || user }; setRegistrados([conAutor, ...registrados]); if (supabase) insertarConRespaldo('productos_inventario', { id: conAutor.id, nombre: conAutor.nombre, categoria: conAutor.categoria, cantidad: conAutor.cantidad, unidad: conAutor.unidad, nivel: conAutor.nivel, estado: conAutor.bajo ? 'r' : 'g', emoji: conAutor.emoji, imagen: conAutor.imagen, costo: conAutor.costo, proveedor: conAutor.proveedor, minimo: conAutor.minimo, bajo: conAutor.bajo, origen: 'registrado', hora: conAutor.hora, registrado_por: conAutor.registrado_por, registrado_nombre: conAutor.registrado_nombre }) }} onVolver={() => setTab('Inventario')} />
      ) : tab === 'Entradas' ? (
        <Entradas
          entradas={entradas}
          stockExtra={stockExtra}
          baseItems={baseItems}
          registrados={registrados}
          proveedores={proveedores.filter((p) => p.activo !== false).map((p) => p.nombre)}
          onEntrada={(e) => {
            tocadoRef.current = true
            const conAutor = { ...e, usuario: user, nombre_usuario: userNombre || user }
            setEntradas([conAutor, ...entradas])
            setStockExtra({ ...stockExtra, [e.producto]: (stockExtra[e.producto] || 0) + e.cantidad })
            if (supabase) insertarConRespaldo('movimientos_inventario', { id: conAutor.id, tipo: 'entrada', producto: conAutor.producto, emoji: conAutor.emoji, unidad: conAutor.unidad, cantidad: conAutor.cantidad, costo: conAutor.costo, total: conAutor.total, proveedor: conAutor.proveedor, motivo: conAutor.motivo, fecha: conAutor.fecha, notas: conAutor.notas, hora: conAutor.hora, usuario: conAutor.usuario, nombre_usuario: conAutor.nombre_usuario })
          }}
          onVolver={() => setTab('Inventario')}
        />
      ) : tab === 'Salidas' ? (
        <Salidas
          salidas={salidas}
          stockExtra={stockExtra}
          baseItems={baseItems}
          registrados={registrados}
          onSalida={(s) => {
            tocadoRef.current = true
            const conAutor = { ...s, usuario: user, nombre_usuario: userNombre || user }
            setSalidas([conAutor, ...salidas])
            setStockExtra({ ...stockExtra, [s.producto]: (stockExtra[s.producto] || 0) - s.cantidad })
            if (supabase) insertarConRespaldo('movimientos_inventario', { id: conAutor.id, tipo: 'salida', producto: conAutor.producto, emoji: conAutor.emoji, unidad: conAutor.unidad, cantidad: conAutor.cantidad, costo: conAutor.costo, total: conAutor.total, destino: conAutor.destino, motivo: conAutor.motivo, fecha: conAutor.fecha, notas: conAutor.notas, hora: conAutor.hora, usuario: conAutor.usuario, nombre_usuario: conAutor.nombre_usuario })
          }}
          onVolver={() => setTab('Inventario')}
        />
      ) : tab === 'Categorías' ? (
        <Categorias
          categorias={categorias}
          registrados={registrados}
          onCategoria={(c) => { tocadoRef.current = true; setCategorias([...categorias, c]); if (supabase) guardarEnSupabase(supabase.from('categorias_inventario').insert({ nombre: c.nombre, color: c.color, descripcion: c.descripcion, base: c.base || 0 })) }}
          onVolver={() => setTab('Inventario')}
        />
      ) : tab === 'Proveedores' ? (
        <Proveedores
          proveedores={proveedores}
          registrados={registrados}
          onProveedor={(p) => { tocadoRef.current = true; setProveedores([...proveedores, p]); if (supabase) guardarEnSupabase(supabase.from('proveedores_inventario').insert({ nombre: p.nombre, emoji: p.emoji, descripcion: p.descripcion, telefono: p.telefono, activo: p.activo !== false })) }}
          onToggleProveedor={(p) => { tocadoRef.current = true; setProveedores((cur) => cur.map((x) => (x.nombre === p.nombre ? { ...x, activo: !x.activo } : x))); if (supabase) guardarEnSupabase(supabase.from('proveedores_inventario').update({ activo: !p.activo }).eq('nombre', p.nombre)) }}
          onVolver={() => setTab('Inventario')}
        />
      ) : (
      <>
      <div className="grid grid-cols-[1fr_390px] gap-3">
        <section className="panel p-3">
          <div className="mb-2 flex items-center gap-3">
            <Box className="text-hr-orange" size={26} />
            <h2 className="title flex-1 text-2xl">Productos en inventario ({filtrados.length} de {todos.length})</h2>
            <div className="chip relative flex items-center">
              <select value={filtro} onChange={(e) => { setFiltro(e.target.value); setPaginaProd(1) }}
                className="appearance-none bg-transparent py-1 pl-3 pr-8 text-base font-semibold outline-none">
                <option value="Todas las categorías">Todas las categorías</option>
                {categorias.map((c) => <option key={c.nombre} value={c.nombre}>{c.nombre}</option>)}
              </select>
              <span className="pointer-events-none absolute right-2 text-sm">▾</span>
            </div>
            <div className="chip flex w-56 items-center gap-2 px-3 py-1 text-black/50"><Search size={18} className="text-black" /><input id="inv-buscar" value={busquedaProd} onChange={(e) => { setBusquedaProd(e.target.value); setPaginaProd(1) }} placeholder="Buscar producto..." className="w-full bg-transparent text-base font-semibold text-black outline-none placeholder:text-black/40" /></div>
            <div className="chip flex overflow-hidden">
              <button onClick={() => setGrid(true)} className={`p-1.5 ${grid ? 'bg-hr-orange text-white' : ''}`}><LayoutGrid size={20} /></button>
              <button onClick={() => setGrid(false)} className={`p-1.5 ${!grid ? 'bg-hr-orange text-white' : ''}`}><List size={20} /></button>
            </div>
            <button onClick={() => setTab('Registrar Producto')} className="title flex items-center gap-1 rounded-lg border-2 border-black bg-hr-orange px-3 py-1.5 text-base normal-case text-white"><Plus size={18} />Registrar Producto</button>
          </div>
          <div className={`grid gap-3 ${grid ? 'grid-cols-4' : 'grid-cols-1'}`}>
            {productosPagina.map((p) => (
              <div key={p.key} onClick={() => setSelKey(p.key)} title="Ver detalle / movimientos" className="chip relative flex cursor-pointer items-center gap-2 rounded-xl p-2.5 pb-7 transition hover:-translate-y-0.5 hover:shadow-[0_4px_0_#000]">
                {p.imagen
                  ? <img src={p.imagen} alt={p.nombre} className="h-[60px] w-[60px] shrink-0 rounded-xl border-2 border-black object-cover" />
                  : <span className="text-6xl leading-none">{p.emoji}</span>}
                <span className={`absolute right-2.5 top-2.5 h-3 w-3 rounded-full ${dot[p.estado] || 'bg-green-500'}`} />
                <div className="min-w-0 flex-1">
                  <div className="title text-lg normal-case leading-tight">{p.nombre}</div>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-black/60 px-2 text-xs font-bold">{p.tipo === 'Equipamiento' && <Zap size={11} />}{p.tipo}</span>
                  <div className="mt-1 flex items-center gap-1.5 text-lg font-bold"><Package size={16} />{p.cantidad} {p.unidad}</div>
                </div>
                <div className="absolute inset-x-3 bottom-1.5 flex items-center gap-2">
                  <div className="h-2.5 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full" style={{ width: `${p.nivel}%`, background: p.estado === 'r' ? '#ef2b2b' : '#ff6a00' }} /></div>
                  <span className="w-9 text-right text-sm font-bold">{p.nivel}%</span>
                </div>
              </div>
            ))}
            {filtrados.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center gap-1 py-10 text-black/50">
                <Box size={40} />
                <p className="text-lg font-semibold">No hay productos en la categoría “{filtro}”.</p>
              </div>
            )}
          </div>
          {filtrados.length > 0 && (
            <div className="mt-2 flex items-center justify-between gap-3 border-t-2 border-black pt-2">
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => setPaginaProd(pagActualProd - 1)} disabled={pagActualProd === 1} aria-label="Página anterior" className="chip flex items-center justify-center rounded-lg px-2 py-1 disabled:opacity-40 disabled:shadow-none"><ChevronLeft size={18} strokeWidth={3} /></button>
                {Array.from({ length: totalPagProd }, (_, i) => i + 1).map((np) => (
                  <button key={np} type="button" onClick={() => setPaginaProd(np)} className={`chip flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-base font-bold ${np === pagActualProd ? 'bg-hr-orange text-white' : ''}`}>{np}</button>
                ))}
                <button type="button" onClick={() => setPaginaProd(pagActualProd + 1)} disabled={pagActualProd === totalPagProd} aria-label="Página siguiente" className="chip flex items-center justify-center rounded-lg px-2 py-1 disabled:opacity-40 disabled:shadow-none"><ChevronRight size={18} strokeWidth={3} /></button>
              </div>
              <span className="text-sm font-bold text-black/60">Mostrando {desdeProd + 1}–{Math.min(desdeProd + POR_PAGINA_PROD, filtrados.length)} de {filtrados.length}</span>
            </div>
          )}
        </section>

        <div className="space-y-3">
          <section className="panel p-3">
            <Head icon={Box}>Resumen por categoría</Head>
            <div className="flex items-center gap-4">
              <div className="grid h-36 w-36 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${donut})` }}>
                <div className="grid h-24 w-24 place-items-center rounded-full bg-[#f7f7f7] text-center leading-none"><div><div className="text-4xl font-extrabold">{todos.length}</div><div className="text-base font-semibold">Productos</div></div></div>
              </div>
              <ul className="flex-1 space-y-1 text-base font-semibold">
                {catsCalc.map(([n, v, c]) => (
                  <li key={n} className="flex items-center gap-2 border-b border-black/10"><span className="h-3.5 w-3.5 rounded-full" style={{ background: c }} /><span className="flex-1">{n}</span><span className="font-bold">{v}%</span></li>
                ))}
                {catsCalc.length === 0 && <li className="text-black/50">Sin productos registrados.</li>}
              </ul>
            </div>
          </section>
          <section className="panel p-3">
            <Head icon={Box} right={<Link_ />}>Movimientos recientes</Head>
            {[...entradas.map((e) => ({ k: 'in', t: `Entrada: ${e.producto}`, d: e.fecha, a: `+ ${e.cantidad} ${e.unidad}` })), ...salidas.map((s) => ({ k: 'out', t: `Salida: ${s.producto}`, d: s.fecha, a: `− ${s.cantidad} ${s.unidad}` }))].slice(0, 5).map((m) => (
              <div key={m.t + m.d + m.a} className="flex items-center gap-3 border-b border-black/10 py-1">
                <span className={`grid h-9 w-9 place-items-center ${m.k === 'in' ? 'text-hr-green' : m.k === 'out' ? 'text-red-600' : 'text-black/70'}`}>
                  {m.k === 'in' ? <ArrowUp size={30} strokeWidth={3} /> : m.k === 'out' ? <ArrowDown size={30} strokeWidth={3} /> : <Settings size={26} />}
                </span>
                <div className="flex-1 leading-tight"><div className="text-base font-bold">{m.t}</div><div className="text-sm text-black/70">{m.d}</div></div>
                <span className={`text-lg font-extrabold ${m.k === 'in' ? 'text-hr-green' : m.k === 'out' ? 'text-red-600' : ''}`}>{m.a}</span>
              </div>
            ))}
            {entradas.length + salidas.length === 0 && <p className="py-4 text-center text-black/50">Sin movimientos recientes.</p>}
          </section>
        </div>
      </div>

      <div className="grid grid-cols-[0.9fr_1.3fr_1fr] gap-3">
        <section className="panel p-3">
          <Head icon={Diamond}>Valor del inventario</Head>
          <div className="flex items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-3 text-white shadow-[0_3px_0_#000]">
            <span className="title text-5xl">{show ? money(valorSesion) : '$ ••••••••'}</span>
            <button onClick={() => setShow(!show)}>{show ? <Eye size={36} /> : <EyeOff size={36} />}</button>
          </div>
        </section>
        <section className="panel p-3">
          <Head icon={AlertTriangle}>Productos con bajo stock ({lowCalc.length})</Head>
          {lowCalc.map(([e, n, p, q]) => (
            <div key={n} className="flex items-center gap-3 border-b border-black/10 py-0.5 text-base font-semibold">
              <span className="text-2xl">{e}</span><span className="w-44 font-bold">{n}</span>
              <div className="h-2.5 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full" style={{ width: `${p}%`, background: p < 30 ? '#ef2b2b' : '#ff6a00' }} /></div>
              <span className="w-10 font-bold">{p}%</span><span className="w-14">{q}</span>
              <button onClick={() => { const t = todos.find((x) => x.nombre === n); if (t) setSelKey(t.key) }} className="rounded-md border-2 border-red-600 px-2 text-sm font-bold text-red-600">Reabastecer</button>
            </div>
          ))}
          {lowCalc.length === 0 && <p className="py-4 text-center text-black/50">Sin productos con bajo stock.</p>}
        </section>
        <section className="panel p-3">
          <Head icon={Truck} right={<Link_ />}>Proveedores ({proveedores.length})</Head>
          {proveedores.slice(0, 4).map((p) => (
            <div key={p.nombre} className="flex items-center gap-3 border-b border-black/10 py-1 text-base font-semibold">
              <span className="text-3xl">{p.emoji}</span><span className="w-28 truncate font-bold">{p.nombre}</span><span className="flex-1 truncate text-sm">{p.descripcion}</span>
              <span className={`flex items-center gap-1 font-bold ${p.activo ? 'text-hr-green' : 'text-black/40'}`}><Check size={18} strokeWidth={3} />{p.activo ? 'Activo' : 'Inactivo'}</span>
            </div>
          ))}
        </section>
      </div>
      </>
      )}

      {sel && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setSelKey(null)}>
          <aside className="absolute inset-y-0 right-0 w-[420px] max-w-[94vw] overflow-y-auto border-l-2 border-black bg-[#f2f2f2] p-4 shadow-[-8px_0_0_rgba(0,0,0,0.25)]" onClick={(e) => e.stopPropagation()} aria-label="Detalle del producto">
            <div className="mb-3 flex items-start gap-3 border-b-2 border-black pb-3">
              {sel.imagen
                ? <img src={sel.imagen} alt={sel.nombre} className="h-20 w-20 shrink-0 rounded-xl border-2 border-black object-cover" />
                : <span className="text-7xl leading-none">{sel.emoji}</span>}
              <div className="min-w-0 flex-1">
                <div className="title truncate text-3xl normal-case leading-tight">{sel.nombre}</div>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-black/60 px-2.5 py-0.5 text-sm font-bold">{sel.tipo === 'Equipamiento' && <Zap size={12} />}{sel.tipo}</span>
              </div>
              <button onClick={() => setSelKey(null)} aria-label="Cerrar detalle" className="chip grid h-9 w-9 shrink-0 place-items-center rounded-lg"><X size={20} /></button>
            </div>

            <dl className="mb-3 space-y-1.5 rounded-xl border-2 border-black bg-white p-3 text-base font-semibold">
              <div className="flex items-center justify-between border-b-2 border-black pb-1.5 text-lg"><dt>Stock actual</dt><dd className={`font-extrabold ${sel.cantidad <= 0 ? 'text-red-600' : 'text-hr-green'}`}>{sel.cantidad} {sel.unidad}</dd></div>
              <div className="flex justify-between"><dt className="text-black/60">Nivel</dt><dd>{sel.nivel}%</dd></div>
              <div className="flex justify-between"><dt className="text-black/60">Costo unitario</dt><dd>{registradoSel ? money(registradoSel.costo) : '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-black/60">Proveedor</dt><dd>{registradoSel?.proveedor || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-black/60">Registrado por</dt><dd>{registradoSel ? (registradoSel.registrado_nombre || registradoSel.registrado_por || '—') : 'Producto base'}</dd></div>
            </dl>

            <MovimientosProducto key={sel.key} producto={sel} proveedores={proveedores.filter((p) => p.activo !== false).map((p) => p.nombre)} onEntrada={registrarEntrada} onSalida={registrarSalida} />

            <div className="mt-4 rounded-xl border-2 border-black bg-white p-3">
              <div className="title mb-1 text-lg normal-case">Movimientos de este producto</div>
              {movsSel.map((m) => (
                <div key={m.k + '-' + m.id} className="flex items-center gap-2 border-b border-black/10 py-1 text-base font-semibold">
                  <span className={m.k === 'in' ? 'text-hr-green' : 'text-red-600'}>{m.k === 'in' ? <ArrowDown size={18} strokeWidth={3} /> : <ArrowUp size={18} strokeWidth={3} />}</span>
                  <span className="flex-1 leading-tight">{m.k === 'in' ? `Entrada · ${m.motivo || ''}` : `Salida · ${m.motivo || ''}`}<span className="block text-sm text-black/50">{m.fecha} {m.hora || ''} · {m.nombre_usuario || m.usuario || ''}</span></span>
                  <span className={`font-extrabold ${m.k === 'in' ? 'text-hr-green' : 'text-red-600'}`}>{m.k === 'in' ? '+' : '−'} {m.cantidad} {m.unidad}</span>
                </div>
              ))}
              {movsSel.length === 0 && <p className="py-2 text-black/50">Sin movimientos registrados.</p>}
            </div>

            <button type="button" onClick={() => setConfirmandoEliminar(true)} className="chip mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-lg font-bold text-red-600">
              <Trash2 size={20} />Eliminar producto
            </button>
          </aside>
        </div>
      )}

      {confirmandoEliminar && sel && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={() => setConfirmandoEliminar(false)}>
          <div className="panel w-full max-w-sm bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center gap-2 border-b-2 border-black pb-2">
              <Trash2 className="text-red-600" size={24} />
              <h3 className="title flex-1 text-2xl normal-case">Eliminar producto</h3>
              <button type="button" onClick={() => setConfirmandoEliminar(false)} aria-label="Cerrar" className="chip grid h-8 w-8 cursor-pointer place-items-center rounded-lg"><X size={18} /></button>
            </div>
            <p className="mb-3 text-lg font-semibold">¿Estás seguro de eliminar <b>{sel.nombre}</b>? Se quitará del inventario y no podrás recuperarlo.</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmandoEliminar(false)} className="chip title flex-1 cursor-pointer rounded-xl px-3 py-2 text-lg normal-case">Cancelar</button>
              <button type="button" onClick={() => eliminarProducto()} className="title flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border-2 border-black bg-red-600 px-3 py-2 text-lg normal-case text-white shadow-[0_2px_0_#000]"><Trash2 size={18} />Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

const subirImagenStorage = async (file, prefijo) => {
  if (!supabase || !file) return null
  try {
    const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png'
    const path = `${prefijo}-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('fotos').upload(path, file, { contentType: file.type, upsert: true })
    if (error) throw error
    return supabase.storage.from('fotos').getPublicUrl(path).data.publicUrl
  } catch (e) {
    console.warn('Storage imagen:', e?.message || e)
    return null
  }
}

function RegistrarProducto({ registrados, categorias, proveedores, onRegistrar, onVolver }) {
  const [nombre, setNombre] = useState('')
  const [categoria, setCategoria] = useState('Producto')
  const [emoji, setEmoji] = useState('🌿')
  const [imagen, setImagen] = useState(null)
  const [imagenFile, setImagenFile] = useState(null)
  const [cantidad, setCantidad] = useState('100')
  const [unidad, setUnidad] = useState('g')
  const [minimo, setMinimo] = useState('50')
  const [costo, setCosto] = useState('')
  const [proveedor, setProveedor] = useState(proveedores[0] || '')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  const cant = Number(cantidad) || 0
  const min = Number(minimo) || 0
  const costoUnit = Number(costo) || 0
  const valor = cant * costoUnit
  const bajo = min > 0 && cant <= min
  const nivel = Math.min(100, Math.round((cant / (min > 0 ? min * 2 : Math.max(cant, 1))) * 100))
  const totalSesion = registrados.reduce((s, p) => s + p.cantidad * p.costo, 0)

  const subirImagen = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('El archivo debe ser una imagen.'); e.target.value = ''; return }
    if (file.size > 5 * 1024 * 1024) { setError('La imagen no puede superar los 5 MB.'); e.target.value = ''; return }
    setImagenFile(file)
    const reader = new FileReader()
    reader.onload = () => { setImagen(reader.result); setError(''); setOk(false) }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const registrar = async (e) => {
    e.preventDefault()
    setOk(false)
    if (!nombre.trim()) return setError('Ingresá el nombre del producto.')
    if (!cant || cant <= 0) return setError('La cantidad inicial debe ser mayor a 0.')
    if (costoUnit < 0) return setError('El costo unitario no puede ser negativo.')
    setError('')
    const imagenFinal = imagenFile ? ((await subirImagenStorage(imagenFile, 'producto')) || imagen) : imagen
    onRegistrar({
      id: Date.now(), nombre: nombre.trim(), categoria, emoji, imagen: imagenFinal, cantidad: cant, unidad,
      minimo: min, costo: costoUnit, proveedor, nivel, bajo,
      hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    })
    setOk(true); setNombre(''); setCantidad('100'); setCosto(''); setImagen(null); setImagenFile(null)
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_420px] gap-3">
        <section className="panel p-4">
          <h2 className="title mb-3 flex items-center gap-2 text-2xl"><Package className="text-hr-orange" size={22} />Datos del producto</h2>

          <label className="title mb-1 block text-lg normal-case" htmlFor="prod-nombre">Nombre</label>
          <div className="chip mb-3 flex items-center gap-2 rounded-xl px-3 py-2">
            <Package size={20} className="text-hr-orange" />
            <input id="prod-nombre" value={nombre} onChange={(e) => { setNombre(e.target.value); setError(''); setOk(false) }}
              placeholder="Ej. Lemon Haze" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="prod-categoria">Categoría</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Tag size={20} className="text-hr-orange" />
                <select id="prod-categoria" value={categoria} onChange={(e) => { setCategoria(e.target.value); setOk(false) }} className="w-full bg-transparent text-lg font-semibold outline-none">
                  {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="prod-proveedor">Proveedor</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Truck size={20} className="text-hr-orange" />
                <select id="prod-proveedor" value={proveedor} onChange={(e) => { setProveedor(e.target.value); setOk(false) }} className="w-full bg-transparent text-lg font-semibold outline-none">
                  {proveedores.map((n) => <option key={n} value={n}>{n}</option>)}
                  <option value="Sin proveedor">Sin proveedor</option>
                </select>
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="prod-cantidad">Cantidad inicial</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Boxes size={20} className="text-hr-orange" />
                <input id="prod-cantidad" type="number" min="0" step="1" value={cantidad} onChange={(e) => { setCantidad(e.target.value); setError(''); setOk(false) }}
                  className="w-full bg-transparent text-lg font-semibold outline-none" />
                <select value={unidad} onChange={(e) => setUnidad(e.target.value)} className="bg-transparent text-lg font-bold outline-none">
                  {unidades.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="prod-minimo">Stock mínimo (alerta)</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <AlertTriangle size={20} className="text-hr-orange" />
                <input id="prod-minimo" type="number" min="0" step="1" value={minimo} onChange={(e) => { setMinimo(e.target.value); setOk(false) }}
                  className="w-full bg-transparent text-lg font-semibold outline-none" />
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="prod-costo">Costo unitario</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <DollarSign size={20} className="text-hr-orange" />
                <input id="prod-costo" type="number" min="0" step="100" value={costo} onChange={(e) => { setCosto(e.target.value); setError(''); setOk(false) }}
                  placeholder="0" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
              </div>
            </div>
          </div>

          <label className="title mb-1 mt-3 block text-lg normal-case">Ícono del producto</label>
          <div className="flex flex-wrap gap-2">
            {emojis.map((e) => (
              <button key={e} type="button" onClick={() => { setEmoji(e); setImagen(null) }}
                className={`grid h-11 w-11 place-items-center rounded-lg border-2 border-black text-2xl shadow-[0_2px_0_#000] ${emoji === e && !imagen ? 'bg-hr-orange' : 'bg-white'}`}>{e}</button>
            ))}
          </div>

          <label className="title mb-1 mt-3 block text-lg normal-case">Imagen del producto (opcional)</label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="chip flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-lg font-bold">
              <ImagePlus size={22} className="text-hr-orange" />
              {imagen ? 'Cambiar imagen' : 'Subir imagen desde tu dispositivo'}
              <input type="file" accept="image/*" className="sr-only" onChange={subirImagen} />
            </label>
            {imagen && (
              <>
                <img src={imagen} alt="Vista previa" className="h-11 w-11 rounded-lg border-2 border-black object-cover" />
                <button type="button" onClick={() => setImagen(null)} className="chip flex items-center gap-1 rounded-xl px-3 py-2 text-base font-bold text-red-600">
                  <X size={18} />Quitar
                </button>
              </>
            )}
            <span className="text-sm font-semibold text-black/60">JPG, PNG o WEBP · máx. 5 MB</span>
          </div>
        </section>

        <section className="panel flex flex-col p-4">
          <h2 className="title mb-2 flex items-center gap-2 text-2xl"><Calculator className="text-hr-orange" size={22} />Vista previa</h2>

          <div className="chip relative mb-3 flex items-center gap-2 rounded-xl p-3 pb-8">
            {imagen
              ? <img src={imagen} alt={nombre || 'Producto'} className="h-16 w-16 shrink-0 rounded-xl border-2 border-black object-cover" />
              : <span className="text-6xl leading-none">{emoji}</span>}
            <span className={`absolute right-2.5 top-2.5 h-3 w-3 rounded-full ${bajo ? 'bg-red-500' : 'bg-green-500'}`} />
            <div className="min-w-0 flex-1">
              <div className="title truncate text-lg normal-case leading-tight">{nombre.trim() || 'Nombre del producto'}</div>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-black/60 px-2 text-xs font-bold">{categoria === 'Equipamiento' && <Zap size={11} />}{categoria}</span>
              <div className="mt-1 flex items-center gap-1.5 text-lg font-bold"><Package size={16} />{cant} {unidad}</div>
            </div>
            <div className="absolute inset-x-3 bottom-1.5 flex items-center gap-2">
              <div className="h-2.5 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full" style={{ width: `${nivel}%`, background: bajo ? '#ef2b2b' : '#ff6a00' }} /></div>
              <span className="w-9 text-right text-sm font-bold">{nivel}%</span>
            </div>
          </div>

          <div className="space-y-1 border-b-2 border-black/10 pb-2 text-lg font-semibold">
            <div className="flex justify-between"><span>Cantidad</span><b>{cant} {unidad}</b></div>
            <div className="flex justify-between"><span>Stock mínimo</span><b>{min} {unidad}</b></div>
            <div className="flex justify-between"><span>Costo unitario</span><b>{money(costoUnit)}</b></div>
            <div className="flex justify-between"><span>Proveedor</span><span className="max-w-[55%] truncate font-bold">{proveedor}</span></div>
          </div>

          <div className="my-2 flex items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-white shadow-[0_3px_0_#000]">
            <span className="title text-2xl">Valor</span>
            <span className="title text-4xl">{money(valor)}</span>
          </div>

          <div className={`mb-3 flex items-center justify-between rounded-lg px-3 py-1.5 text-base font-bold ${bajo ? 'bg-red-100 text-red-700' : 'bg-green-200 text-hr-green'}`}>
            <span className="flex items-center gap-1">{bajo ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}Estado</span>
            <span>{bajo ? 'Bajo stock' : 'Disponible'}</span>
          </div>

          {error && <div role="alert" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-2 text-base font-bold text-red-700"><X size={18} />{error}</div>}
          {ok && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-2 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Producto registrado en el inventario.</div>}

          <button onClick={registrar} className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-3xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5 active:shadow-[0_2px_0_#000]">
            <Check size={26} strokeWidth={3} />Guardar producto
          </button>
          <button onClick={onVolver} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] py-2 text-lg normal-case">
            <ArrowLeft size={18} />Volver al inventario
          </button>
        </section>
      </div>

      <section className="panel p-3">
        <div className="mb-2 flex items-center gap-2">
          <Boxes className="text-hr-orange" size={24} />
          <h2 className="title flex-1 text-2xl">Productos registrados en esta sesión</h2>
          <span className="chip rounded-lg px-3 py-1 text-sm font-bold">{registrados.length} productos · {money(totalSesion)}</span>
        </div>
        {registrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1 py-6 text-black/50">
            <Box size={40} />
            <p className="text-lg font-semibold">Todavía no registraste productos. Completá el formulario y guardá.</p>
          </div>
        ) : (
          <div>
            <div className="grid gcols-invreg gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
              <span>Producto</span><span>Categoría</span><span>Cantidad</span><span>Costo unit.</span><span>Valor</span><span>Proveedor</span><span>Registrado por</span><span>Hora</span>
            </div>
            {registrados.map((p) => (
              <div key={p.id} className="grid gcols-invreg items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
                <span className="flex items-center gap-2 font-bold">
                  {p.imagen
                    ? <img src={p.imagen} alt={p.nombre} className="h-8 w-8 shrink-0 rounded-md border-2 border-black object-cover" />
                    : <span className="text-2xl leading-none">{p.emoji}</span>}
                  {p.nombre}
                </span>
                <span>{p.categoria}</span>
                <span>{p.cantidad} {p.unidad}</span>
                <span>{money(p.costo)}</span>
                <span className="font-extrabold text-hr-green">+ {money(p.cantidad * p.costo)}</span>
                <span>{p.proveedor}</span>
                <span className="truncate">{p.registrado_nombre || p.registrado_por || '—'}</span>
                <span className="text-black/60">{p.hora}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function MovimientosProducto({ producto, proveedores = [], onEntrada, onSalida }) {
  const [modo, setModo] = useState('entrada')
  const [cantidad, setCantidad] = useState('')
  const [costo, setCosto] = useState('')
  const [proveedor, setProveedor] = useState(proveedores[0] || 'Sin proveedor')
  const [destino, setDestino] = useState('Venta mostrador')
  const [motivoEnt, setMotivoEnt] = useState('Compra')
  const [motivoSal, setMotivoSal] = useState('Venta')
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [notas, setNotas] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)
  const cant = Number(cantidad) || 0
  const costoUnit = Number(costo) || 0
  const horaAhora = () => new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })

  const registrar = (e) => {
    e.preventDefault()
    setOk(false); setError('')
    if (!cant || cant <= 0) return setError('Ingresá una cantidad mayor a 0.')
    if (costoUnit < 0) return setError('El costo unitario no puede ser negativo.')
    if (modo === 'entrada') {
      onEntrada({ id: Date.now(), producto: producto.nombre, emoji: producto.emoji, unidad: producto.unidad, cantidad: cant, costo: costoUnit, total: cant * costoUnit, proveedor, motivo: motivoEnt, fecha, notas, hora: horaAhora() })
    } else {
      if (cant > producto.cantidad) return setError(`Stock insuficiente: solo hay ${producto.cantidad} ${producto.unidad} de ${producto.nombre}.`)
      onSalida({ id: Date.now(), producto: producto.nombre, emoji: producto.emoji, unidad: producto.unidad, cantidad: cant, costo: costoUnit, total: cant * costoUnit, destino, motivo: motivoSal, fecha, notas, hora: horaAhora() })
    }
    setOk(true); setCantidad(''); setCosto(''); setNotas('')
  }

  const motivosEnt = ['Compra', 'Cosecha', 'Devolución', 'Ajuste']
  const motivosSal = ['Venta', 'Consumo interno', 'Transferencia']

  return (
    <form onSubmit={registrar} className="rounded-xl border-2 border-black bg-white p-3">
      <div className="mb-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => { setModo('entrada'); setError(''); setOk(false) }} className={`chip flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-base font-bold ${modo === 'entrada' ? '!bg-hr-green text-white' : ''}`}><ArrowDown size={18} strokeWidth={3} />Entrada</button>
        <button type="button" onClick={() => { setModo('salida'); setError(''); setOk(false) }} className={`chip flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-base font-bold ${modo === 'salida' ? '!bg-red-600 text-white' : ''}`}><ArrowUp size={18} strokeWidth={3} />Salida</button>
      </div>

      <label className="title mb-1 block text-lg normal-case">Motivo</label>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {(modo === 'entrada' ? motivosEnt : motivosSal).map((m) => {
          const activo = modo === 'entrada' ? motivoEnt === m : motivoSal === m
          return (
            <button key={m} type="button" onClick={() => (modo === 'entrada' ? setMotivoEnt(m) : setMotivoSal(m))}
              className={`title flex items-center gap-1 rounded-xl border-2 border-black px-3 py-1 text-sm normal-case shadow-[0_2px_0_#000] ${activo ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{m}</button>
          )
        })}
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <div>
          <label className="title mb-1 block text-lg normal-case" htmlFor="det-cantidad">Cantidad</label>
          <div className="chip flex items-center gap-1 rounded-xl px-2 py-2">
            <Boxes size={18} className="shrink-0 text-hr-orange" />
            <input id="det-cantidad" type="number" min="0" step="1" value={cantidad} onChange={(e) => { setCantidad(e.target.value); setError(''); setOk(false) }} placeholder="0" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
            <span className="font-bold">{producto.unidad}</span>
          </div>
        </div>
        <div>
          <label className="title mb-1 block text-lg normal-case" htmlFor="det-costo">Costo unitario</label>
          <div className="chip flex items-center gap-1 rounded-xl px-2 py-2">
            <DollarSign size={18} className="shrink-0 text-hr-orange" />
            <input id="det-costo" type="number" min="0" step="100" value={costo} onChange={(e) => { setCosto(e.target.value); setError(''); setOk(false) }} placeholder="0" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
          </div>
        </div>
        {modo === 'entrada' ? (
          <div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="det-proveedor">Proveedor</label>
            <div className="chip flex items-center gap-1 rounded-xl px-2 py-2">
              <Truck size={18} className="shrink-0 text-hr-orange" />
              <select id="det-proveedor" value={proveedor} onChange={(e) => setProveedor(e.target.value)} className="w-full bg-transparent text-lg font-semibold outline-none">
                {proveedores.map((n) => <option key={n} value={n}>{n}</option>)}
                <option value="Sin proveedor">Sin proveedor</option>
              </select>
            </div>
          </div>
        ) : (
          <div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="det-destino">Destino / Cliente</label>
            <div className="chip flex items-center gap-1 rounded-xl px-2 py-2">
              <User size={18} className="shrink-0 text-hr-orange" />
              <input id="det-destino" value={destino} onChange={(e) => setDestino(e.target.value)} placeholder="Venta mostrador" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
            </div>
          </div>
        )}
        <div>
          <label className="title mb-1 block text-lg normal-case" htmlFor="det-fecha">Fecha</label>
          <div className="chip flex items-center gap-1 rounded-xl px-2 py-2">
            <Calendar size={18} className="shrink-0 text-hr-orange" />
            <input id="det-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full bg-transparent text-lg font-semibold outline-none" />
          </div>
        </div>
      </div>

      <label className="title mb-1 block text-lg normal-case" htmlFor="det-notas">Notas</label>
      <textarea id="det-notas" rows="2" value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Detalle del movimiento..." className="chip mb-3 w-full resize-none rounded-xl px-3 py-2 text-base font-semibold outline-none placeholder:text-black/40" />

      {error && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{error}</div>}
      {ok && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-1.5 text-base font-bold text-hr-green"><CheckCircle2 size={18} />{modo === 'entrada' ? 'Entrada registrada.' : 'Salida registrada.'}</div>}
      <button type="submit" className={`title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black py-2.5 text-xl normal-case text-white shadow-[0_3px_0_#000] ${modo === 'entrada' ? 'bg-hr-orange' : 'bg-red-600'}`}>
        {modo === 'entrada' ? <><ArrowDown size={20} strokeWidth={3} />Registrar entrada</> : <><ArrowUp size={20} strokeWidth={3} />Registrar salida</>}
      </button>
    </form>
  )
}

function Entradas({ entradas, stockExtra, proveedores, onEntrada, onVolver, baseItems = items, registrados = [] }) {
  const catalogo = [...(baseItems ?? items).map(([nombre, tipo, q, , , emoji]) => {
    const [base, unidad] = q.split(' ')
    return { nombre, tipo, emoji, unidad, stock: Number(base) + (stockExtra[nombre] || 0) }
  }), ...registrados.map((p) => ({ nombre: p.nombre, tipo: p.categoria, emoji: p.emoji, unidad: p.unidad, stock: p.cantidad + (stockExtra[p.nombre] || 0) }))]
  const [nombre, setNombre] = useState(catalogo[0]?.nombre || '')
  const [cantidad, setCantidad] = useState('')
  const [costo, setCosto] = useState('')
  const [proveedor, setProveedor] = useState(proveedores[0] || '')
  const [motivo, setMotivo] = useState('Compra')
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [notas, setNotas] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  if (!catalogo.length) return (<div className="space-y-3"><section className="panel p-4 text-center"><p className="py-8 text-lg font-semibold text-black/60">No hay productos en el inventario. Registra el primer producto desde Inventario.</p><button onClick={onVolver} className="title mt-2 inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#eee] px-4 py-2 text-lg normal-case shadow-[0_2px_0_#000]"><ArrowLeft size={18} />Volver al inventario</button></section></div>)
  const prod = catalogo.find((p) => p.nombre === nombre) || catalogo[0]
  const cant = Number(cantidad) || 0
  const costoUnit = Number(costo) || 0
  const total = cant * costoUnit
  const nuevoStock = prod.stock + cant
  const totalSesion = entradas.reduce((s, e) => s + e.total, 0)
  const motivos = ['Compra', 'Cosecha', 'Devolución', 'Ajuste']

  const registrar = (e) => {
    e.preventDefault()
    setOk(false)
    if (!cant || cant <= 0) return setError('Ingresá una cantidad mayor a 0.')
    if (costoUnit < 0) return setError('El costo unitario no puede ser negativo.')
    setError('')
    onEntrada({
      id: Date.now(), producto: prod.nombre, emoji: prod.emoji, unidad: prod.unidad,
      cantidad: cant, costo: costoUnit, total, proveedor, motivo, fecha, notas,
      hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    })
    setOk(true); setCantidad(''); setCosto(''); setNotas('')
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_420px] gap-3">
        <section className="panel p-4">
          <h2 className="title mb-3 flex items-center gap-2 text-2xl"><ArrowDown className="text-hr-orange" size={24} strokeWidth={3} />Registrar entrada de stock</h2>

          <label className="title mb-1 block text-lg normal-case" htmlFor="ent-producto">Producto</label>
          <div className="chip mb-3 flex items-center gap-2 rounded-xl px-3 py-2">
            <Package size={20} className="text-hr-orange" />
            <select id="ent-producto" value={nombre} onChange={(e) => { setNombre(e.target.value); setOk(false) }} className="w-full bg-transparent text-lg font-semibold outline-none">
              {catalogo.map((p) => <option key={p.nombre} value={p.nombre}>{p.nombre} · {p.stock} {p.unidad}</option>)}
            </select>
          </div>

          <label className="title mb-1 block text-lg normal-case">Motivo</label>
          <div className="mb-3 flex gap-2">
            {motivos.map((m) => (
              <button key={m} type="button" onClick={() => setMotivo(m)}
                className={`title flex items-center gap-2 rounded-xl border-2 border-black px-4 py-1.5 text-base normal-case shadow-[0_2px_0_#000] ${motivo === m ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>
                {m}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="ent-cantidad">Cantidad a ingresar</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Boxes size={20} className="text-hr-orange" />
                <input id="ent-cantidad" type="number" min="0" step="1" value={cantidad} onChange={(e) => { setCantidad(e.target.value); setError(''); setOk(false) }}
                  placeholder="0" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
                <span className="text-lg font-bold">{prod.unidad}</span>
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="ent-costo">Costo unitario</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <DollarSign size={20} className="text-hr-orange" />
                <input id="ent-costo" type="number" min="0" step="100" value={costo} onChange={(e) => { setCosto(e.target.value); setError(''); setOk(false) }}
                  placeholder="0" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="ent-proveedor">Proveedor</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Truck size={20} className="text-hr-orange" />
                <select id="ent-proveedor" value={proveedor} onChange={(e) => { setProveedor(e.target.value); setOk(false) }} className="w-full bg-transparent text-lg font-semibold outline-none">
                  {proveedores.map((n) => <option key={n} value={n}>{n}</option>)}
                  <option value="Sin proveedor">Sin proveedor</option>
                </select>
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="ent-fecha">Fecha</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Calendar size={20} className="text-hr-orange" />
                <input id="ent-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full bg-transparent text-lg font-semibold outline-none" />
              </div>
            </div>
          </div>

          <label className="title mb-1 mt-3 block text-lg normal-case" htmlFor="ent-notas">Notas</label>
          <textarea id="ent-notas" rows="2" value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Detalle de la entrada..."
            className="chip w-full resize-none rounded-xl px-3 py-2 text-base font-semibold outline-none placeholder:text-black/40" />
        </section>

        <section className="panel flex flex-col p-4">
          <h2 className="title mb-2 flex items-center gap-2 text-2xl"><Calculator className="text-hr-orange" size={22} />Resumen de la entrada</h2>

          <div className="chip mb-3 flex items-center gap-3 rounded-xl p-3">
            <span className="text-6xl leading-none">{prod.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="title truncate text-lg normal-case leading-tight">{prod.nombre}</div>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-black/60 px-2 text-xs font-bold">{prod.tipo}</span>
              <div className="mt-1 flex items-center gap-1.5 text-lg font-bold"><Package size={16} />{prod.stock} {prod.unidad}</div>
            </div>
          </div>

          <div className="space-y-1 border-b-2 border-black/10 pb-2 text-lg font-semibold">
            <div className="flex justify-between"><span>Stock actual</span><b>{prod.stock} {prod.unidad}</b></div>
            <div className="flex justify-between"><span>Entrada</span><b className="text-hr-green">+ {cant} {prod.unidad}</b></div>
            <div className="flex justify-between"><span>Costo unitario</span><b>{money(costoUnit)}</b></div>
            <div className="flex justify-between text-sm"><span>Proveedor</span><span className="font-bold">{proveedor}</span></div>
            <div className="flex justify-between text-sm"><span>Motivo</span><span className="font-bold">{motivo}</span></div>
          </div>

          <div className="my-2 flex items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-white shadow-[0_3px_0_#000]">
            <span className="title text-2xl">Total</span>
            <span className="title text-4xl">{money(total)}</span>
          </div>

          <div className="mb-3 flex items-center justify-between rounded-lg bg-green-200 px-3 py-1.5 text-base font-bold text-hr-green">
            <span className="flex items-center gap-1"><CheckCircle2 size={18} />Stock resultante</span>
            <span>{nuevoStock} {prod.unidad}</span>
          </div>

          {error && <div role="alert" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-2 text-base font-bold text-red-700"><X size={18} />{error}</div>}
          {ok && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-2 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Entrada registrada. Stock actualizado.</div>}

          <button onClick={registrar} className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-3xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5 active:shadow-[0_2px_0_#000]">
            <Check size={26} strokeWidth={3} />Registrar entrada
          </button>
          <button onClick={onVolver} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] py-2 text-lg normal-case">
            <ArrowLeft size={18} />Volver al inventario
          </button>
        </section>
      </div>

      <section className="panel p-3">
        <div className="mb-2 flex items-center gap-2">
          <ArrowDown className="text-hr-orange" size={24} strokeWidth={3} />
          <h2 className="title flex-1 text-2xl">Entradas registradas en esta sesión</h2>
          <span className="chip rounded-lg px-3 py-1 text-sm font-bold">{entradas.length} entradas · {money(totalSesion)}</span>
        </div>
        {entradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1 py-6 text-black/50">
            <ArrowDown size={40} />
            <p className="text-lg font-semibold">Todavía no registraste entradas. Completá el formulario y confirmá.</p>
          </div>
        ) : (
          <div>
            <div className="grid gcols-invent gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
              <span>Producto</span><span>Cantidad</span><span>Costo unit.</span><span>Total</span><span>Proveedor</span><span>Motivo</span><span>Registrado por</span><span>Hora</span>
            </div>
            {entradas.map((e) => (
              <div key={e.id} className="grid gcols-invent items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
                <span className="flex items-center gap-2 font-bold"><span className="text-2xl leading-none">{e.emoji}</span>{e.producto}</span>
                <span className="font-bold text-hr-green">+ {e.cantidad} {e.unidad}</span>
                <span>{money(e.costo)}</span>
                <span>{money(e.total)}</span>
                <span>{e.proveedor}</span>
                <span>{e.motivo}</span>
                <span className="truncate">{e.nombre_usuario || e.usuario || '—'}</span>
                <span className="text-black/60">{e.hora}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function Salidas({ salidas, stockExtra, onSalida, onVolver, baseItems = items, registrados = [] }) {
  const catalogo = [...(baseItems ?? items).map(([nombre, tipo, q, , , emoji]) => {
    const [base, unidad] = q.split(' ')
    return { nombre, tipo, emoji, unidad, stock: Number(base) + (stockExtra[nombre] || 0) }
  }), ...registrados.map((p) => ({ nombre: p.nombre, tipo: p.categoria, emoji: p.emoji, unidad: p.unidad, stock: p.cantidad + (stockExtra[p.nombre] || 0) }))]
  const [nombre, setNombre] = useState(catalogo[0]?.nombre || '')
  const [cantidad, setCantidad] = useState('')
  const [costo, setCosto] = useState('')
  const [destino, setDestino] = useState('Venta mostrador')
  const [motivo, setMotivo] = useState('Venta')
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10))
  const [notas, setNotas] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  if (!catalogo.length) return (<div className="space-y-3"><section className="panel p-4 text-center"><p className="py-8 text-lg font-semibold text-black/60">No hay productos en el inventario. Registra el primer producto desde Inventario.</p><button onClick={onVolver} className="title mt-2 inline-flex items-center gap-2 rounded-xl border-2 border-black bg-[#eee] px-4 py-2 text-lg normal-case shadow-[0_2px_0_#000]"><ArrowLeft size={18} />Volver al inventario</button></section></div>)
  const prod = catalogo.find((p) => p.nombre === nombre) || catalogo[0]
  const cant = Number(cantidad) || 0
  const costoUnit = Number(costo) || 0
  const total = cant * costoUnit
  const nuevoStock = prod.stock - cant
  const totalSesion = salidas.reduce((s, e) => s + e.total, 0)
  const motivos = ['Venta', 'Consumo interno', 'Transferencia']

  const registrar = (e) => {
    e.preventDefault()
    setOk(false)
    if (!cant || cant <= 0) return setError('Ingresá una cantidad mayor a 0.')
    if (cant > prod.stock) return setError(`Stock insuficiente: solo hay ${prod.stock} ${prod.unidad} de ${prod.nombre}.`)
    if (costoUnit < 0) return setError('El costo unitario no puede ser negativo.')
    setError('')
    onSalida({
      id: Date.now(), producto: prod.nombre, emoji: prod.emoji, unidad: prod.unidad,
      cantidad: cant, costo: costoUnit, total, destino, motivo, fecha, notas,
      hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    })
    setOk(true); setCantidad(''); setCosto(''); setNotas('')
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_420px] gap-3">
        <section className="panel p-4">
          <h2 className="title mb-3 flex items-center gap-2 text-2xl"><ArrowUp className="text-hr-orange" size={24} strokeWidth={3} />Registrar salida de stock</h2>

          <label className="title mb-1 block text-lg normal-case" htmlFor="sal-producto">Producto</label>
          <div className="chip mb-3 flex items-center gap-2 rounded-xl px-3 py-2">
            <Package size={20} className="text-hr-orange" />
            <select id="sal-producto" value={nombre} onChange={(e) => { setNombre(e.target.value); setOk(false); setError('') }} className="w-full bg-transparent text-lg font-semibold outline-none">
              {catalogo.map((p) => <option key={p.nombre} value={p.nombre}>{p.nombre} · {p.stock} {p.unidad}</option>)}
            </select>
          </div>

          <label className="title mb-1 block text-lg normal-case">Motivo</label>
          <div className="mb-3 flex flex-wrap gap-2">
            {motivos.map((m) => (
              <button key={m} type="button" onClick={() => setMotivo(m)}
                className={`title flex items-center gap-2 rounded-xl border-2 border-black px-4 py-1.5 text-base normal-case shadow-[0_2px_0_#000] ${motivo === m ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>
                {m}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="sal-cantidad">Cantidad a retirar</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Boxes size={20} className="text-hr-orange" />
                <input id="sal-cantidad" type="number" min="0" step="1" value={cantidad} onChange={(e) => { setCantidad(e.target.value); setError(''); setOk(false) }}
                  placeholder="0" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
                <span className="text-lg font-bold">{prod.unidad}</span>
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="sal-costo">Costo unitario</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <DollarSign size={20} className="text-hr-orange" />
                <input id="sal-costo" type="number" min="0" step="100" value={costo} onChange={(e) => { setCosto(e.target.value); setError(''); setOk(false) }}
                  placeholder="0" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="sal-destino">Destino / Cliente</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <User size={20} className="text-hr-orange" />
                <input id="sal-destino" value={destino} onChange={(e) => setDestino(e.target.value)}
                  placeholder="Venta mostrador" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
              </div>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="sal-fecha">Fecha</label>
              <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
                <Calendar size={20} className="text-hr-orange" />
                <input id="sal-fecha" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full bg-transparent text-lg font-semibold outline-none" />
              </div>
            </div>
          </div>

          <label className="title mb-1 mt-3 block text-lg normal-case" htmlFor="sal-notas">Notas</label>
          <textarea id="sal-notas" rows="2" value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Detalle de la salida..."
            className="chip w-full resize-none rounded-xl px-3 py-2 text-base font-semibold outline-none placeholder:text-black/40" />
        </section>

        <section className="panel flex flex-col p-4">
          <h2 className="title mb-2 flex items-center gap-2 text-2xl"><Calculator className="text-hr-orange" size={22} />Resumen de la salida</h2>

          <div className="chip mb-3 flex items-center gap-3 rounded-xl p-3">
            <span className="text-6xl leading-none">{prod.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="title truncate text-lg normal-case leading-tight">{prod.nombre}</div>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-black/60 px-2 text-xs font-bold">{prod.tipo}</span>
              <div className="mt-1 flex items-center gap-1.5 text-lg font-bold"><Package size={16} />{prod.stock} {prod.unidad}</div>
            </div>
          </div>

          <div className="space-y-1 border-b-2 border-black/10 pb-2 text-lg font-semibold">
            <div className="flex justify-between"><span>Stock actual</span><b>{prod.stock} {prod.unidad}</b></div>
            <div className="flex justify-between"><span>Salida</span><b className="text-red-600">− {cant} {prod.unidad}</b></div>
            <div className="flex justify-between"><span>Costo unitario</span><b>{money(costoUnit)}</b></div>
            <div className="flex justify-between text-sm"><span>Destino</span><span className="max-w-[55%] truncate font-bold">{destino}</span></div>
            <div className="flex justify-between text-sm"><span>Motivo</span><span className="font-bold">{motivo}</span></div>
          </div>

          <div className="my-2 flex items-center justify-between rounded-xl border-2 border-black bg-hr-orange px-4 py-2 text-white shadow-[0_3px_0_#000]">
            <span className="title text-2xl">Valor</span>
            <span className="title text-4xl">{money(total)}</span>
          </div>

          <div className={`mb-3 flex items-center justify-between rounded-lg px-3 py-1.5 text-base font-bold ${nuevoStock < 0 ? 'bg-red-100 text-red-700' : 'bg-green-200 text-hr-green'}`}>
            <span className="flex items-center gap-1">{nuevoStock < 0 ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}Stock resultante</span>
            <span>{nuevoStock} {prod.unidad}</span>
          </div>

          {error && <div role="alert" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-2 text-base font-bold text-red-700"><X size={18} />{error}</div>}
          {ok && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-2 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Salida registrada. Stock actualizado.</div>}

          <button onClick={registrar} className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-3xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5 active:shadow-[0_2px_0_#000]">
            <Check size={26} strokeWidth={3} />Registrar salida
          </button>
          <button onClick={onVolver} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] py-2 text-lg normal-case">
            <ArrowLeft size={18} />Volver al inventario
          </button>
        </section>
      </div>

      <section className="panel p-3">
        <div className="mb-2 flex items-center gap-2">
          <ArrowUp className="text-hr-orange" size={24} strokeWidth={3} />
          <h2 className="title flex-1 text-2xl">Salidas registradas en esta sesión</h2>
          <span className="chip rounded-lg px-3 py-1 text-sm font-bold">{salidas.length} salidas · {money(totalSesion)}</span>
        </div>
        {salidas.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1 py-6 text-black/50">
            <ArrowUp size={40} />
            <p className="text-lg font-semibold">Todavía no registraste salidas. Completá el formulario y confirmá.</p>
          </div>
        ) : (
          <div>
            <div className="grid gcols-invsal gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
              <span>Producto</span><span>Cantidad</span><span>Costo unit.</span><span>Total</span><span>Destino</span><span>Motivo</span><span>Registrado por</span><span>Hora</span>
            </div>
            {salidas.map((s) => (
              <div key={s.id} className="grid gcols-invsal items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
                <span className="flex items-center gap-2 font-bold"><span className="text-2xl leading-none">{s.emoji}</span>{s.producto}</span>
                <span className="font-bold text-red-600">− {s.cantidad} {s.unidad}</span>
                <span>{money(s.costo)}</span>
                <span>{money(s.total)}</span>
                <span className="truncate">{s.destino}</span>
                <span>{s.motivo}</span>
                <span className="truncate">{s.nombre_usuario || s.usuario || '—'}</span>
                <span className="text-black/60">{s.hora}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function Categorias({ categorias, registrados, onCategoria, onVolver }) {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [color, setColor] = useState(colores[2])
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  const totalProductos = categorias.reduce((s, c) => s + c.base + registrados.filter((p) => p.categoria === c.nombre).length, 0)

  const crear = (e) => {
    e.preventDefault()
    setOk(false)
    const limpio = nombre.trim()
    if (!limpio) return setError('Ingresá el nombre de la categoría.')
    if (categorias.some((c) => c.nombre.toLowerCase() === limpio.toLowerCase())) return setError('Ya existe una categoría con ese nombre.')
    setError('')
    onCategoria({ nombre: limpio, color, descripcion: descripcion.trim() || 'Sin descripción', base: 0 })
    setOk(true); setNombre(''); setDescripcion(''); setColor(colores[2])
  }

  return (
    <div className="grid grid-cols-[1fr_420px] gap-3">
      <section className="panel p-4">
        <h2 className="title mb-3 flex items-center gap-2 text-2xl"><Layers className="text-hr-orange" size={22} />Categorías del inventario</h2>

        <div className="grid grid-cols-2 gap-3">
          {categorias.map((c) => {
            const regs = registrados.filter((p) => p.categoria === c.nombre)
            const total = c.base + regs.length
            const pct = totalProductos ? Math.round((total / totalProductos) * 100) : 0
            return (
              <div key={c.nombre} className="chip rounded-xl p-3">
                <div className="mb-2 flex items-start gap-2">
                  <span className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-black" style={{ background: c.color }} />
                  <div className="min-w-0 flex-1">
                    <div className="title truncate text-xl normal-case leading-tight">{c.nombre}</div>
                    <div className="truncate text-sm font-semibold text-black/60">{c.descripcion}</div>
                  </div>
                  <div className="text-right leading-none">
                    <div className="title text-3xl">{total}</div>
                    <div className="text-xs font-bold text-black/50">productos</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2.5 flex-1 rounded-full bg-black/10">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.color }} />
                  </div>
                  <span className="w-9 text-right text-sm font-bold">{pct}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="panel flex flex-col p-4">
        <h2 className="title mb-3 flex items-center gap-2 text-2xl"><FolderPlus className="text-hr-orange" size={22} />Nueva categoría</h2>

        <label className="title mb-1 block text-lg normal-case" htmlFor="cat-nombre">Nombre</label>
        <div className="chip mb-3 flex items-center gap-2 rounded-xl px-3 py-2">
          <Tag size={20} className="text-hr-orange" />
          <input id="cat-nombre" value={nombre} onChange={(e) => { setNombre(e.target.value); setError(''); setOk(false) }}
            placeholder="Ej. Extractos" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
        </div>

        <label className="title mb-1 block text-lg normal-case" htmlFor="cat-desc">Descripción</label>
        <div className="chip mb-3 flex items-center gap-2 rounded-xl px-3 py-2">
          <Package size={20} className="text-hr-orange" />
          <input id="cat-desc" value={descripcion} onChange={(e) => { setDescripcion(e.target.value); setOk(false) }}
            placeholder="Qué agrupa esta categoría" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
        </div>

        <label className="title mb-1 flex items-center gap-2 text-lg normal-case"><Palette size={18} className="text-hr-orange" />Color</label>
        <div className="mb-3 flex flex-wrap gap-2">
          {colores.map((c) => (
            <button key={c} type="button" onClick={() => setColor(c)} aria-label={c}
              className={`h-9 w-9 rounded-lg border-2 border-black shadow-[0_2px_0_#000] ${color === c ? 'ring-2 ring-black ring-offset-2' : ''}`}
              style={{ background: c }} />
          ))}
        </div>

        <div className="chip mb-3 flex items-center gap-2 rounded-xl p-3">
          <span className="h-4 w-4 shrink-0 rounded-full border-2 border-black" style={{ background: color }} />
          <div className="min-w-0 flex-1">
            <div className="title truncate text-lg normal-case leading-tight">{nombre.trim() || 'Nombre de la categoría'}</div>
            <div className="truncate text-sm font-semibold text-black/60">{descripcion.trim() || 'Sin descripción'}</div>
          </div>
          <span className="title text-2xl">0</span>
        </div>

        {error && <div role="alert" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-2 text-base font-bold text-red-700"><X size={18} />{error}</div>}
        {ok && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-2 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Categoría creada correctamente.</div>}

        <button onClick={crear} className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-3xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5 active:shadow-[0_2px_0_#000]">
          <Check size={26} strokeWidth={3} />Crear categoría
        </button>
        <button onClick={onVolver} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] py-2 text-lg normal-case">
          <ArrowLeft size={18} />Volver al inventario
        </button>
      </section>
    </div>
  )
}

function Proveedores({ proveedores, registrados, onProveedor, onToggleProveedor, onVolver }) {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [telefono, setTelefono] = useState('')
  const [emoji, setEmoji] = useState('🧑‍🌾')
  const [activo, setActivo] = useState(true)
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  const crear = (e) => {
    e.preventDefault()
    setOk(false)
    const limpio = nombre.trim()
    if (!limpio) return setError('Ingresá el nombre del proveedor.')
    if (proveedores.some((p) => p.nombre.toLowerCase() === limpio.toLowerCase())) return setError('Ya existe un proveedor con ese nombre.')
    setError('')
    onProveedor({
      emoji, nombre: limpio, descripcion: descripcion.trim() || 'Sin descripción',
      telefono: telefono.trim() || '—', activo,
    })
    setOk(true); setNombre(''); setDescripcion(''); setTelefono(''); setEmoji('🧑‍🌾'); setActivo(true)
  }

  return (
    <div className="grid grid-cols-[1fr_420px] gap-3">
      <section className="panel p-4">
        <div className="mb-3 flex items-center gap-2">
          <h2 className="title flex flex-1 items-center gap-2 text-2xl"><Truck className="text-hr-orange" size={22} />Proveedores</h2>
          <span className="chip rounded-lg px-3 py-1 text-sm font-bold">{proveedores.length} registrados</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {proveedores.length === 0 && <p className="col-span-2 py-8 text-center text-lg font-semibold text-black/50">No hay proveedores registrados. Crea el primero desde el formulario.</p>}
          {proveedores.map((p) => {
            const regs = registrados.filter((r) => r.proveedor === p.nombre).length
            return (
              <div key={p.nombre} className="chip rounded-xl p-3">
                <div className="flex items-start gap-2">
                  <span className="text-5xl leading-none">{p.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="title truncate text-xl normal-case leading-tight">{p.nombre}</div>
                    <div className="truncate text-sm font-semibold text-black/60">{p.descripcion}</div>
                  </div>
                  <span className={`shrink-0 rounded-full border-2 border-black px-2 text-xs font-bold ${p.activo ? 'bg-green-200 text-hr-green' : 'bg-gray-200 text-black/50'}`}>{p.activo ? 'Activo' : 'Inactivo'}</span>
                </div>
                <div className="mt-2 space-y-0.5 text-sm font-semibold">
                  <div className="flex items-center gap-1"><Phone size={14} className="text-hr-orange" />{p.telefono}</div>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-black/10 pt-1 text-sm font-bold">
                  <span>Productos registrados</span><span className="text-hr-green">+ {regs}</span>
                </div>
                <button type="button" onClick={() => onToggleProveedor?.(p)} className={`title mt-2 w-full rounded-lg border-2 border-black py-1.5 text-base normal-case shadow-[0_2px_0_#000] ${p.activo ? 'bg-[#eee] text-red-600' : 'bg-hr-orange text-white'}`}>{p.activo ? 'Desactivar proveedor' : 'Activar proveedor'}</button>
              </div>
            )
          })}
        </div>
      </section>

      <section className="panel flex flex-col p-4">
        <h2 className="title mb-3 flex items-center gap-2 text-2xl"><Plus className="text-hr-orange" size={22} strokeWidth={3} />Nuevo proveedor</h2>

        <label className="title mb-1 block text-lg normal-case" htmlFor="prov-nombre">Nombre</label>
        <div className="chip mb-3 flex items-center gap-2 rounded-xl px-3 py-2">
          <Truck size={20} className="text-hr-orange" />
          <input id="prov-nombre" value={nombre} onChange={(e) => { setNombre(e.target.value); setError(''); setOk(false) }}
            placeholder="Ej. Grow Supplies" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
        </div>

        <label className="title mb-1 block text-lg normal-case" htmlFor="prov-desc">Rubro / descripción</label>
        <div className="chip mb-3 flex items-center gap-2 rounded-xl px-3 py-2">
          <Package size={20} className="text-hr-orange" />
          <input id="prov-desc" value={descripcion} onChange={(e) => { setDescripcion(e.target.value); setOk(false) }}
            placeholder="Qué provee" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
        </div>

        <div>
          <label className="title mb-1 block text-lg normal-case" htmlFor="prov-tel">Teléfono</label>
          <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
            <Phone size={20} className="text-hr-orange" />
            <input id="prov-tel" value={telefono} onChange={(e) => { setTelefono(e.target.value); setOk(false) }}
              placeholder="+54 11 ..." className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
          </div>
        </div>

        <label className="title mb-1 mt-3 block text-lg normal-case">Ícono</label>
        <div className="mb-3 flex flex-wrap gap-2">
          {emojisProveedor.map((e) => (
            <button key={e} type="button" onClick={() => setEmoji(e)}
              className={`grid h-11 w-11 place-items-center rounded-lg border-2 border-black text-2xl shadow-[0_2px_0_#000] ${emoji === e ? 'bg-hr-orange' : 'bg-white'}`}>{e}</button>
          ))}
        </div>

        <label className="title mb-1 block text-lg normal-case">Estado</label>
        <div className="mb-3 flex gap-2">
          {[true, false].map((v) => (
            <button key={String(v)} type="button" onClick={() => setActivo(v)}
              className={`title rounded-xl border-2 border-black px-4 py-1.5 text-base normal-case shadow-[0_2px_0_#000] ${activo === v ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>
              {v ? 'Activo' : 'Inactivo'}
            </button>
          ))}
        </div>

        <div className="chip mb-3 flex items-start gap-2 rounded-xl p-3">
          <span className="text-4xl leading-none">{emoji}</span>
          <div className="min-w-0 flex-1">
            <div className="title truncate text-lg normal-case leading-tight">{nombre.trim() || 'Nombre del proveedor'}</div>
            <div className="truncate text-sm font-semibold text-black/60">{descripcion.trim() || 'Sin descripción'}</div>
            <div className="truncate text-xs font-semibold text-black/50">{telefono.trim() || 'Sin teléfono'}</div>
          </div>
          <span className={`shrink-0 rounded-full border-2 border-black px-2 text-xs font-bold ${activo ? 'bg-green-200 text-hr-green' : 'bg-gray-200 text-black/50'}`}>{activo ? 'Activo' : 'Inactivo'}</span>
        </div>

        {error && <div role="alert" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-2 text-base font-bold text-red-700"><X size={18} />{error}</div>}
        {ok && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-2 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Proveedor agregado correctamente.</div>}

        <button onClick={crear} className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-3xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5 active:shadow-[0_2px_0_#000]">
          <Check size={26} strokeWidth={3} />Agregar proveedor
        </button>
        <button onClick={onVolver} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] py-2 text-lg normal-case">
          <ArrowLeft size={18} />Volver al inventario
        </button>
      </section>
    </div>
  )
}
