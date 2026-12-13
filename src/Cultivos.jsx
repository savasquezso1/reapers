import { useEffect, useRef, useState } from 'react'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import {
  Sprout, Leaf, Plus, Minus, Check, CheckCircle2, Package, X, ShoppingBag, Tag, User, ArrowLeft,
  TrendingUp, Banknote, ClipboardList, ImagePlus, Trash2,
} from 'lucide-react'

const money = (n) => '$ ' + Math.round(n).toLocaleString('es-CO')
const CALIDADES = ['Normal', 'Raro', 'Épico', 'Legendario']
const PRECIO_G = { Normal: 450, Raro: 550, 'Épico': 650, Legendario: 800 }
const EMOJIS = { 'OG Kush': '🌿', 'Purple Haze': '🍇', 'Blue Dream': '🌿', 'White Widow': '🥦', 'Northern Lights': '🌿', 'Gelato 41': '🍨' }
const EMOJI_OPCIONES = ['🌿', '🍇', '🥦', '🍨', '🌱', '🍀', '🌸', '💊']
const emojiDe = (l) => l?.emoji || EMOJIS[l?.producto] || '🌿'
const stockDe = (l) => Math.max(l.elaborado - l.retirado - l.vendido, 0)
const badgeCalidad = {
  Normal: 'border-black/40 bg-[#eee] text-black/60',
  Raro: 'border-blue-600 bg-blue-100 text-blue-700',
  'Épico': 'border-purple-700 bg-purple-100 text-purple-800',
  Legendario: 'border-hr-orange bg-orange-100 text-hr-orange',
}

const seed = [
  { id: 1, producto: 'OG Kush', calidad: 'Legendario', elaborado: 2450, retirado: 1200, vendido: 1005, emoji: '🌿', imagen: null },
  { id: 2, producto: 'Purple Haze', calidad: 'Raro', elaborado: 1500, retirado: 900, vendido: 504, emoji: '🍇', imagen: null },
  { id: 3, producto: 'Blue Dream', calidad: 'Épico', elaborado: 2000, retirado: 1100, vendido: 580, emoji: '🌿', imagen: null },
  { id: 4, producto: 'White Widow', calidad: 'Raro', elaborado: 1600, retirado: 1000, vendido: 420, emoji: '🥦', imagen: null },
  { id: 5, producto: 'Northern Lights', calidad: 'Normal', elaborado: 1200, retirado: 760, vendido: 300, emoji: '🌿', imagen: null },
  { id: 6, producto: 'Gelato 41', calidad: 'Épico', elaborado: 900, retirado: 520, vendido: 300, emoji: '🍨', imagen: null },
]

const Stat = ({ icon: I, l, v, c = 'text-hr-orange' }) => (
  <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
    <I className={c} size={36} strokeWidth={2.5} />
    <div className="leading-none"><div className="text-[15px] font-semibold">{l}</div><div className="text-[26px] font-extrabold">{v}</div></div>
  </div>
)
const Head = ({ icon: I, children, sub, right }) => (
  <h2 className="title mb-2 flex items-center gap-2 text-2xl"><I className="text-hr-orange" size={22} />{children}
    {sub && <span className="text-sm normal-case not-italic font-semibold">{sub}</span>}{right}</h2>
)

export default function Cultivos({ onVenta, user = '', userNombre = '', isAdmin = false }) {
  const [tab, setTab] = useState('Bóveda')
  const [lotes, setLotes] = useState(supabase ? [] : seed)
  const [ventas, setVentas] = useState([])
  const [ajuste, setAjuste] = useState(null)
  const [ventaLoteId, setVentaLoteId] = useState(null)

  const totStock = lotes.reduce((s, l) => s + stockDe(l), 0)
  const totElaborado = lotes.reduce((s, l) => s + l.elaborado, 0)
  const totRet = lotes.reduce((s, l) => s + l.retirado, 0)
  const tocadoRef = useRef(false)
  const [dbListo, setDbListo] = useState(false)
  const [cargando, setCargando] = useState(!!supabase)
  const actualizarLotes = (updater) => { tocadoRef.current = true; setLotes(updater) }

  const cargarLotes = async (forzar = false) => {
    if (!supabase) return
    try {
      const { data, error } = await supabase.from('cultivos_boveda').select('*').order('id', { ascending: true })
      if (!error && data && (!tocadoRef.current || forzar)) {
        setLotes(data.map((r) => ({ id: Number(r.id), producto: r.producto, calidad: r.calidad, elaborado: Number(r.elaborado), retirado: Number(r.retirado), vendido: Number(r.vendido), emoji: r.emoji || '🌿', imagen: r.imagen || null })))
      }
      setDbListo(true)
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) } finally { setCargando(false) }
  }
  useEffect(() => { cargarLotes() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['cultivos_boveda'], () => { clearTimeout(timer); timer = setTimeout(() => cargarLotes(true), 600) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])

  const prevLotesRef = useRef(null)
  useEffect(() => {
    if (!supabase || !dbListo) return
    const prev = prevLotesRef.current
    const cambiados = prev ? lotes.filter((l) => { const p = prev.find((x) => x.id === l.id); return !p || JSON.stringify(p) !== JSON.stringify(l) }) : lotes
    prevLotesRef.current = lotes
    if (!cambiados.length) return
    guardarEnSupabase(supabase.from('cultivos_boveda').upsert(cambiados.map((l) => ({ id: l.id, producto: l.producto, calidad: l.calidad, elaborado: l.elaborado, retirado: l.retirado, vendido: l.vendido, emoji: l.emoji || emojiDe(l), imagen: l.imagen || null })), { onConflict: 'id' }))
  }, [lotes, dbListo])

  const vender = (venta) => {
    const conAutor = { ...venta, registrado_por: user, registrado_nombre: userNombre || user }
    actualizarLotes((cur) => cur.map((l) => (l.id === venta.loteId ? { ...l, vendido: l.vendido + venta.cantidadBase } : l)))
    setVentas((cur) => [conAutor, ...cur])
    onVenta?.({ ...conAutor, categoria: 'Cultivos' })
  }

  if (cargando) return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Sprout className="text-hr-ink" size={44} /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Cultivos · Bóveda</h1>
            <p className="mt-1 text-lg font-bold text-black/60">Cargando cultivos…</p>
          </div>
        </div>
      </section>
    </main>
  )

  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Sprout className="text-hr-ink" size={44} /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Cultivos · Bóveda</h1>
            <p className="mt-1 text-lg">Inventario de la bóveda: elaborado, retirado y stock disponible para vender.</p>
          </div>
          <Stat icon={Package} l="Stock en bóveda" v={totStock.toLocaleString('es-CO')} />
          <Stat icon={Leaf} l="Total elaborado" v={totElaborado.toLocaleString('es-CO')} c="text-hr-green" />
          <Stat icon={Minus} l="Total retirado" v={totRet.toLocaleString('es-CO')} c="text-red-600" />
          <Stat icon={ClipboardList} l="Productos" v={String(lotes.length)} />
        </div>
        <div className="mt-3 flex gap-3">
          {['Bóveda', 'Registrar Venta'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`title rounded-lg border-2 border-black px-4 py-1 text-lg normal-case shadow-[0_2px_0_#000] ${tab === t ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{t}</button>
          ))}
        </div>
      </section>

      {tab === 'Registrar Venta' ? (
        <RegistrarVentaCultivos lotes={lotes} ventas={ventas} loteInicialId={ventaLoteId} onRegistrarVenta={vender} onVolver={() => setTab('Bóveda')} />
      ) : (
        <Boveda lotes={lotes} setLotes={actualizarLotes} onAjustar={setAjuste} onVender={(lote) => { setVentaLoteId(lote.id); setTab('Registrar Venta') }} canDelete={isAdmin} />
      )}

      {ajuste && (
        <AjusteModal lote={ajuste.lote} tipo={ajuste.tipo} onCerrar={() => setAjuste(null)}
          onConfirmar={(tipo, cant) => {
            actualizarLotes((cur) => cur.map((l) => {
              if (l.id !== ajuste.lote.id) return l
              return tipo === 'elaborado' ? { ...l, elaborado: l.elaborado + cant } : { ...l, retirado: l.retirado + cant }
            }))
            setAjuste(null)
          }} />
      )}
    </main>
  )
}

// Vista de bóveda: tarjetas + alta de producto.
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

function Boveda({ lotes, setLotes, onAjustar, onVender, canDelete = false }) {
  const [producto, setProducto] = useState('')
  const [calidad, setCalidad] = useState('Normal')
  const [elaborado, setElaborado] = useState('')
  const [emoji, setEmoji] = useState('🌿')
  const [imagen, setImagen] = useState(null)
  const [imagenFile, setImagenFile] = useState(null)
  const [selId, setSelId] = useState(null)
  const [confirmandoEliminar, setConfirmandoEliminar] = useState(false)
  const [err, setErr] = useState('')
  const sel = lotes.find((l) => l.id === selId) || null
  const selStock = sel ? stockDe(sel) : 0
  const selNivel = sel && sel.elaborado ? Math.round((selStock / sel.elaborado) * 100) : 0

  const subirImagen = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setErr('El archivo debe ser una imagen.'); e.target.value = ''; return }
    if (file.size > 5 * 1024 * 1024) { setErr('La imagen no puede superar los 5 MB.'); e.target.value = ''; return }
    setImagenFile(file)
    const reader = new FileReader()
    reader.onload = () => { setImagen(reader.result); setErr('') }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const agregar = async (e) => {
    e.preventDefault()
    const elab = Number(elaborado) || 0
    if (!producto.trim()) return setErr('Escribe el nombre del producto.')
    if (lotes.some((l) => l.producto.toLowerCase() === producto.trim().toLowerCase() && l.calidad === calidad)) return setErr(`Ya existe ${producto.trim()} en calidad ${calidad}. Se registra 1 vez por categoría.`)
    if (elab < 0) return setErr('El total elaborado no puede ser negativo.')
    const imagenFinal = imagenFile ? ((await subirImagenStorage(imagenFile, 'cultivo')) || imagen) : imagen
    setLotes([...lotes, { id: Math.max(0, ...lotes.map((l) => l.id)) + 1, producto: producto.trim(), calidad, elaborado: elab, retirado: 0, vendido: 0, emoji, imagen: imagenFinal }])
    setProducto(''); setElaborado(''); setImagen(null); setImagenFile(null); setErr('')
  }

  const eliminarLote = async () => {
    if (!sel) return
    const idLote = sel.id
    if (supabase) {
      const { error } = await supabase.from('cultivos_boveda').delete().eq('id', idLote)
      if (error) {
        console.warn('Supabase eliminar cultivo:', error.message)
        setErr('No se pudo eliminar de la base. Revisa tu conexión e inténtalo de nuevo.')
        setConfirmandoEliminar(false)
        return
      }
    }
    setLotes((cur) => cur.filter((l) => l.id !== idLote))
    setConfirmandoEliminar(false)
    setSelId(null)
  }

  return (
    <div className="space-y-3">
      <section className="panel p-3">
        <Head icon={Package} sub={`${lotes.length} productos`}>Inventario en bóveda</Head>
        <div className="grid grid-cols-6 gap-3">
          {lotes.map((l) => {
            const stock = stockDe(l)
            const nivel = l.elaborado ? Math.round((stock / l.elaborado) * 100) : 0
            return (
              <div key={l.id} onClick={() => setSelId(l.id)} title="Ver detalle del producto" className={`chip relative flex cursor-pointer items-center gap-2 rounded-xl p-2.5 pb-7 ${selId === l.id ? 'ring-2 ring-hr-orange' : ''}`}>
                <span className={`absolute right-2.5 top-2.5 h-3 w-3 rounded-full ${stock === 0 ? 'bg-red-500' : 'bg-green-500'}`} />
                <div className="flex flex-1 items-center gap-2">
                  {l.imagen
                    ? <img src={l.imagen} alt={l.producto} className="h-[60px] w-[60px] shrink-0 rounded-xl border-2 border-black object-cover" />
                    : <span className="text-6xl leading-none">{emojiDe(l)}</span>}
                  <div className="min-w-0 flex-1">
                    <div className="title text-lg normal-case leading-tight">{l.producto}</div>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-black/60 px-2 text-xs font-bold">{l.calidad}</span>
                    <div className="mt-1 flex items-center gap-1.5 text-lg font-bold"><Package size={16} />{stock.toLocaleString('es-CO')}</div>
                  </div>
                </div>
                <div className="absolute inset-x-3 bottom-1.5 flex items-center gap-2">
                  <div className="h-2.5 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full" style={{ width: `${nivel}%`, background: stock === 0 ? '#ef2b2b' : '#ff6a00' }} /></div>
                  <span className="w-9 text-right text-sm font-bold">{nivel}%</span>
                </div>
              </div>
            )
          })}
          {lotes.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center gap-1 py-10 text-black/50">
              <Package size={40} />
              <p className="text-lg font-semibold">La bóveda está vacía. Registra el primer producto abajo.</p>
            </div>
          )}
        </div>
        <p className="pt-2 text-sm text-black/50">Stock actual = Total elaborado − Total retirado − Vendido.</p>
      </section>

      <section className="panel p-3">
        <Head icon={Plus}>Registrar en la bóveda</Head>
        <form onSubmit={agregar} className="grid grid-cols-[1.4fr_0.8fr_1fr_auto] items-end gap-2">
          <div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="bov-producto">Producto</label>
            <input id="bov-producto" value={producto} onChange={(e) => setProducto(e.target.value)} placeholder="Ej: AK-47" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
          </div>
          <div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="bov-calidad">Calidad</label>
            <select id="bov-calidad" value={calidad} onChange={(e) => setCalidad(e.target.value)} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
              {CALIDADES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="bov-elaborado">Total elaborado</label>
            <input id="bov-elaborado" type="number" min="0" value={elaborado} onChange={(e) => setElaborado(e.target.value)} placeholder="0" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
          </div>
          <button type="submit" className="title flex items-center gap-2 rounded-xl border-2 border-black bg-hr-orange px-4 py-2.5 text-lg normal-case text-white shadow-[0_3px_0_#000]"><Plus size={20} />Agregar</button>
        </form>
        <label className="title mb-1 mt-3 block text-lg normal-case">Ícono del producto</label>
        <div className="flex flex-wrap gap-2">
          {EMOJI_OPCIONES.map((e) => (
            <button key={e} type="button" onClick={() => { setEmoji(e); setImagen(null); setErr('') }}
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
        {err && <div role="alert" className="mt-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
      </section>

      {sel && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setSelId(null)}>
          <aside className="absolute inset-y-0 right-0 w-[380px] max-w-[92vw] overflow-y-auto border-l-2 border-black bg-[#f2f2f2] p-4 shadow-[-8px_0_0_rgba(0,0,0,0.25)]" onClick={(e) => e.stopPropagation()} aria-label="Detalle del producto">
            <div className="mb-3 flex items-start gap-3 border-b-2 border-black pb-3">
              {sel.imagen
                ? <img src={sel.imagen} alt={sel.producto} className="h-20 w-20 shrink-0 rounded-xl border-2 border-black object-cover" />
                : <span className="text-7xl leading-none">{emojiDe(sel)}</span>}
              <div className="min-w-0 flex-1">
                <div className="title truncate text-3xl normal-case leading-tight">{sel.producto}</div>
                <span className={`mt-1 inline-flex rounded-full border px-2.5 py-0.5 text-sm font-bold ${badgeCalidad[sel.calidad]}`}>{sel.calidad}</span>
              </div>
              <button onClick={() => setSelId(null)} aria-label="Cerrar detalle" className="chip grid h-9 w-9 shrink-0 place-items-center rounded-lg"><X size={20} /></button>
            </div>

            <dl className="mb-3 space-y-1.5 rounded-xl border-2 border-black bg-white p-3 text-base font-semibold">
              <div className="flex justify-between"><dt className="text-black/60">Total elaborado</dt><dd>{sel.elaborado.toLocaleString('es-CO')}</dd></div>
              <div className="flex justify-between"><dt className="text-black/60">Total retirado</dt><dd className="text-red-600">- {sel.retirado.toLocaleString('es-CO')}</dd></div>
              <div className="flex justify-between"><dt className="text-black/60">Vendido</dt><dd>- {sel.vendido.toLocaleString('es-CO')}</dd></div>
              <div className="flex items-center justify-between border-t-2 border-black pt-1.5 text-lg"><dt>Stock actual</dt><dd className={`font-extrabold ${selStock === 0 ? 'text-red-600' : 'text-hr-green'}`}>{selStock.toLocaleString('es-CO')}{selStock === 0 && <span className="ml-1 text-sm">Agotado</span>}</dd></div>
            </dl>

            <div className="mb-3">
              <div className="mb-1 flex justify-between text-sm font-bold"><span>Stock disponible</span><span>{selNivel}%</span></div>
              <div className="h-3 rounded-full border border-black/30 bg-black/10">
                <div className="h-full rounded-full" style={{ width: `${selNivel}%`, background: selStock === 0 ? '#ef2b2b' : '#ff6a00' }} />
              </div>
              <p className="mt-1 text-sm text-black/50">Stock actual = Total elaborado − Total retirado − Vendido.</p>
            </div>

            <div className="space-y-2">
              <button onClick={() => onAjustar({ lote: sel, tipo: 'elaborado' })} className="chip flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-lg font-bold text-hr-green"><Plus size={20} strokeWidth={3} />Sumar elaborado</button>
              <button onClick={() => onAjustar({ lote: sel, tipo: 'retirado' })} className="chip flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-lg font-bold text-red-600"><Minus size={20} strokeWidth={3} />Retirar de la bóveda</button>
              <button onClick={() => onVender(sel)} className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange px-4 py-3 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><ShoppingBag size={22} />Vender</button>
              {canDelete && (
                <button type="button" onClick={() => setConfirmandoEliminar(true)} className="chip flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-lg font-bold text-red-600"><Trash2 size={20} />Eliminar producto</button>
              )}
            </div>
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
            <p className="mb-3 text-lg font-semibold">¿Estás seguro de eliminar <b>{sel.producto}</b> ({sel.calidad})? Se quitará de la bóveda y no podrás recuperarlo.</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmandoEliminar(false)} className="chip title flex-1 cursor-pointer rounded-xl px-3 py-2 text-lg normal-case">Cancelar</button>
              <button type="button" onClick={() => eliminarLote()} className="title flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border-2 border-black bg-red-600 px-3 py-2 text-lg normal-case text-white shadow-[0_2px_0_#000]"><Trash2 size={18} />Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AjusteModal({ lote, tipo, onCerrar, onConfirmar }) {
  const [t, setT] = useState(tipo)
  const [cant, setCant] = useState('')
  const [err, setErr] = useState('')
  const stock = stockDe(lote)
  const submit = (e) => {
    e.preventDefault()
    const c = Number(cant) || 0
    if (c <= 0) return setErr('Ingresa una cantidad mayor a 0.')
    if (t === 'retirado' && c > stock) return setErr(`Solo hay ${stock.toLocaleString('es-CO')} disponibles en la bóveda.`)
    onConfirmar(t, c)
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onCerrar}>
      <form onSubmit={submit} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
          <Leaf className="text-hr-orange" size={24} />
          <h3 className="title flex-1 text-2xl normal-case">Ajustar · {lote.producto}</h3>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
        </div>
        <div className="mb-2 text-base font-semibold">{lote.producto} · {lote.calidad} — Stock actual: <b className="text-hr-green">{stock.toLocaleString('es-CO')}</b></div>
        <div className="mb-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setT('elaborado'); setErr('') }} className={`chip flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-base font-bold ${t === 'elaborado' ? '!bg-hr-orange text-white' : ''}`}><Plus size={18} />Sumar elaborado</button>
          <button type="button" onClick={() => { setT('retirado'); setErr('') }} className={`chip flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-base font-bold ${t === 'retirado' ? '!bg-hr-orange text-white' : ''}`}><Minus size={18} />Retirar</button>
        </div>
        <label className="title mb-1 block text-lg normal-case" htmlFor="aj-cant">Cantidad</label>
        <input id="aj-cant" type="number" min="0" value={cant} onChange={(e) => setCant(e.target.value)} placeholder="0" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
        {err && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
        <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Check size={22} />{t === 'elaborado' ? 'Sumar elaborado' : 'Retirar de la bóveda'}</button>
      </form>
    </div>
  )
}

function RegistrarVentaCultivos({ lotes, ventas, loteInicialId, onRegistrarVenta, onVolver }) {
  const [loteId, setLoteId] = useState(() => {
    const pre = lotes.find((l) => l.id === loteInicialId)
    return pre ? pre.id : (lotes[0]?.id ?? null)
  })
  const lote = lotes.find((l) => l.id === loteId) || lotes[0]
  const [cliente, setCliente] = useState('')
  const [cantidad, setCantidad] = useState('100')
  const precioDe = (l) => PRECIO_G[l.calidad]
  const [precio, setPrecio] = useState(lote ? String(precioDe(lote)) : '')
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)

  const elegirLote = (id) => {
    const l = lotes.find((x) => x.id === Number(id))
    setLoteId(Number(id))
    if (l) setPrecio(String(precioDe(l)))
    setErr(''); setOk(false)
  }

  const cant = Number(cantidad) || 0
  const pu = Number(precio) || 0
  const total = cant * pu
  const cantBase = cant
  const stock = lote ? stockDe(lote) : 0
  const restante = stock - cantBase

  const submit = (e) => {
    e.preventDefault()
    setOk(false)
    if (!lote) return setErr('No hay productos en la bóveda.')
    if (!cliente.trim()) return setErr('Ingresá el nombre del cliente.')
    if (cant <= 0) return setErr('Ingresá una cantidad mayor a 0.')
    if (cantBase > stock) return setErr(`Stock insuficiente: quedan ${stock.toLocaleString('es-CO')} de ${lote.producto} en la bóveda.`)
    if (pu <= 0) return setErr('Ingresá un precio válido.')
    setErr('')
    onRegistrarVenta({
      id: Date.now(), loteId: lote.id, producto: lote.producto, calidad: lote.calidad, emoji: lote.emoji || emojiDe(lote), imagen: lote.imagen || null, fecha: new Date().toISOString().slice(0, 10),
      cantidad: cant, unidad: '', cantidadBase: cantBase,
      precio: pu, total, cliente: cliente.trim(), pago: 'Dinero sucio',
      hora: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    })
    setOk(true); setCliente(''); setCantidad('100')
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[1fr_360px] items-start gap-3">
        <section className="panel p-4">
          <Head icon={ShoppingBag}>Registrar venta de cultivos</Head>
          <form onSubmit={submit}>
            <label className="title mb-1 block text-lg normal-case" htmlFor="cv-producto">Producto (bóveda)</label>
            <select id="cv-producto" value={lote?.id ?? ''} onChange={(e) => elegirLote(e.target.value)} className="chip mb-1 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
              {lotes.map((l) => <option key={l.id} value={l.id}>{l.producto} · {l.calidad} · {stockDe(l).toLocaleString('es-CO')} disponibles</option>)}
              {lotes.length === 0 && <option value="">Sin productos en la bóveda</option>}
            </select>
            {lote && (
              <div className="mb-2 flex items-center gap-2 text-sm font-bold text-black/60">
                <span className={`rounded-full border px-2.5 py-0.5 text-sm font-bold ${badgeCalidad[lote.calidad]}`}>{lote.calidad}</span>
                <span>Elaborado {lote.elaborado.toLocaleString('es-CO')} · Retirado {lote.retirado.toLocaleString('es-CO')} · Vendido {lote.vendido.toLocaleString('es-CO')}</span>
              </div>
            )}

            <label className="title mb-1 block text-lg normal-case" htmlFor="cv-cliente">Cliente</label>
            <div className="chip mb-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2">
              <User size={20} className="text-hr-orange" />
              <input id="cv-cliente" value={cliente} onChange={(e) => { setCliente(e.target.value); setErr(''); setOk(false) }} placeholder="¿Para quién es?" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
            </div>

            <div className="mb-3 grid grid-cols-2 gap-3">
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="cv-cantidad">Cantidad</label>
                <div className="chip flex items-center gap-2 rounded-xl bg-white px-3 py-2">
                  <Package size={20} className="text-hr-orange" />
                  <input id="cv-cantidad" type="number" min="0" step="any" value={cantidad} onChange={(e) => { setCantidad(e.target.value); setErr(''); setOk(false) }} className="w-full bg-transparent text-lg font-semibold outline-none" />
                </div>
              </div>
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="cv-precio">Precio</label>
                <div className="chip flex items-center gap-2 rounded-xl bg-white px-3 py-2">
                  <Tag size={20} className="text-hr-orange" />
                  <input id="cv-precio" type="number" min="0" step="50" value={precio} onChange={(e) => { setPrecio(e.target.value); setErr(''); setOk(false) }} className="w-full bg-transparent text-lg font-semibold outline-none" />
                </div>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-3 text-base font-semibold">
              <div className="chip flex items-center justify-between rounded-xl bg-[#eee] px-3 py-2"><span>Pago</span><b>Dinero sucio</b></div>
              <div className="chip flex items-center justify-between rounded-xl bg-[#eee] px-3 py-2"><span>Ingreso a</span><b>Caja Cultivos</b></div>
            </div>

            {err && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
            {ok && <div role="status" className="mb-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-1.5 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Venta registrada: descontó la bóveda y sumó a Caja Cultivos.</div>}

            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Check size={24} strokeWidth={3} />Confirmar venta</button>
            <button type="button" onClick={onVolver} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] py-2 text-lg normal-case"><ArrowLeft size={18} />Volver a la bóveda</button>
          </form>
        </section>

        <section className="panel sticky top-3 p-4">
          <Head icon={TrendingUp}>Resumen</Head>
          {lote ? (
            <>
              <div className="mb-3 flex items-center gap-3 rounded-xl border-2 border-black bg-[#eee] p-2.5">
                {lote.imagen
                  ? <img src={lote.imagen} alt={lote.producto} className="h-12 w-12 shrink-0 rounded-xl border-2 border-black object-cover" />
                  : <span className="text-4xl leading-none">{emojiDe(lote)}</span>}
                <div className="min-w-0 leading-tight">
                  <div className="title truncate text-xl normal-case">{lote.producto}</div>
                  <div className="text-sm font-semibold">{cant || 0} × {money(pu)}</div>
                </div>
              </div>
              <dl className="space-y-1.5 text-base font-semibold">
                <div className="flex justify-between"><dt>Cliente</dt><dd className="max-w-[60%] truncate font-bold">{cliente.trim() || 'Sin cliente'}</dd></div>
                <div className="flex justify-between"><dt>Calidad</dt><dd>{lote.calidad}</dd></div>
                <div className="flex justify-between"><dt>Pago</dt><dd>Dinero sucio</dd></div>
                <div className="flex justify-between border-t-2 border-black pt-1 text-lg"><dt>Total</dt><dd className="font-extrabold text-hr-green">{money(total)}</dd></div>
              </dl>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-sm font-bold">
                  <span>Stock en bóveda</span>
                  <span className={restante < 0 ? 'text-red-600' : ''}>{stock.toLocaleString('es-CO')} → {Math.max(restante, 0).toLocaleString('es-CO')}</span>
                </div>
                <div className="h-3 rounded-full border border-black/30 bg-black/10">
                  <div className={`h-full rounded-full ${cantBase > stock ? 'bg-red-600' : 'bg-hr-orange'}`} style={{ width: `${stock ? Math.min(100, (cantBase / stock) * 100) : 0}%` }} />
                </div>
              </div>
              <p className="mt-2 rounded-lg border border-black/20 bg-[#eee] p-2 text-sm text-black/60">El ingreso suma a la <b>Caja Cultivos</b> y a la Caja General, y descuenta el stock de la bóveda.</p>
            </>
          ) : (
            <p className="text-black/50">Sin productos en la bóveda.</p>
          )}
        </section>
      </div>

      <section className="panel p-3">
        <Head icon={ShoppingBag} sub={`${ventas.length}`}>Ventas de cultivos en esta sesión</Head>
        {ventas.length === 0 ? (
          <p className="py-4 text-center text-black/50">Todavía no registraste ventas desde la bóveda.</p>
        ) : (
          <>
            <div className="grid gcols-cultv gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
              <span>Producto</span><span>Cliente</span><span>Vendedor</span><span>Cantidad</span><span>Precio unit.</span><span>Total</span><span>Hora</span>
            </div>
            {ventas.map((v) => (
              <div key={v.id} className="grid gcols-cultv items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
                <span className="flex items-center gap-2 font-bold">{v.imagen ? <img src={v.imagen} alt={v.producto} className="h-8 w-8 shrink-0 rounded-md border-2 border-black object-cover" /> : <span className="text-2xl leading-none">{v.emoji || emojiDe(v)}</span>}{v.producto} <span className="text-xs font-bold text-black/50">({v.calidad})</span></span>
                <span className="truncate">{v.cliente}</span>
                <span className="truncate">{v.registrado_nombre || v.registrado_por || '—'}</span>
                <span>{v.cantidad}</span>
                <span>{money(v.precio)}</span>
                <span className="font-extrabold text-hr-green">+ {money(v.total)}</span>
                <span className="text-black/60">{v.hora}</span>
              </div>
            ))}
          </>
        )}
      </section>
    </div>
  )
}
