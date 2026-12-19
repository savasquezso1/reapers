import { useState, useEffect, useRef } from 'react'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import {
  Crosshair, Store, Gem, Landmark, CreditCard, Wine, Truck, Home, Users, User, Plus, Minus, Check, ShieldAlert,
  ShieldCheck, Trophy, Coins, Percent, Siren, Wallet, Flame, X,
  Plane, Recycle, Pill, HardHat, Scissors, PenTool, Shirt, ThumbsUp, Package, Building2, Dices, LifeBuoy,
  Search, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Camera, ImagePlus,
} from 'lucide-react'

const TIPOS = [
  ['Tienda 24/7', Store], ['Joyería', Gem], ['Banco', Landmark], ['Cajero', CreditCard], ['Licorería', Wine], ['Camión blindado', Truck], ['Vivienda', Home],
  ['Cementerio de aviones', Plane], ['Chatarrería', Recycle], ['Farmacia', Pill], ['Construcción u obra', HardHat], ['Barbería', Scissors], ['Tienda de tattoo', PenTool],
  ['Life Invader', ThumbsUp], ['Almacén del joyero', Package], ['Casa del joyero', Building2], ['Casino ilegal', Dices], ['Tienda de ropa', Shirt], ['Salva vidad', LifeBuoy],
]
const ICON = Object.fromEntries(TIPOS)
const ARMAS = ['Pistola', 'Subfusil', 'Escopeta', 'Fusil', 'Cuerpo a cuerpo', 'Sin armas']
const ARMAS_CUERPO = ['Machete', 'Daga', 'Palanca', 'Botella rota', 'Daga automática', 'Palo de billar', 'Bate']
const ELEMENTOS_ROBO_NPC = ['Ropa', 'Zapatos', 'Tijeras de peluquero', 'Máquina de tatuar', 'Accesorios', 'Teléfono negro', 'Teléfono blanco', 'Fitbit', 'Caja registradora', 'Chaleco salvavidas']
const money = (n) => '$ ' + Math.round(n).toLocaleString('es-CO')
const seed = [
  { id: 8, tipo: 'Joyería', n: 4, armas: ['Subfusil', 'Pistola'], policia: false, botin: 5200000, registradoPor: 'HRP001', participantes: ['HRP001', 'HRP004', 'HRP007', 'HRP012'], objetos: [{ nombre: 'Caja registradora', cantidad: 1 }, { nombre: 'Relojes de lujo', cantidad: 4 }, { nombre: 'Dúctape', cantidad: 2 }], fecha: 'Hoy, 02:14' },
  { id: 7, tipo: 'Tienda 24/7', n: 2, armas: ['Pistola'], policia: false, botin: 640000, registradoPor: 'HRP004', participantes: ['HRP004', 'HRP009'], objetos: [{ nombre: 'Caja registradora', cantidad: 1 }, { nombre: 'Botellas de alcohol', cantidad: 8 }], fecha: 'Ayer, 23:40' },
  { id: 6, tipo: 'Banco', n: 5, armas: ['Fusil', 'Escopeta'], policia: true, botin: 0, registradoPor: 'HRP002', participantes: ['HRP002', 'HRP003', 'HRP005', 'HRP008', 'HRP011'], objetos: [], fecha: 'Ayer, 21:05' },
  { id: 5, tipo: 'Camión blindado', n: 4, armas: ['Fusil', 'Subfusil'], policia: false, botin: 7800000, registradoPor: 'HRP001', participantes: ['HRP001', 'HRP006', 'HRP010', 'HRP013'], objetos: [{ nombre: 'Dúctape', cantidad: 3 }, { nombre: 'Cargador de efectivo', cantidad: 1 }], fecha: '29 Nov, 01:30' },
  { id: 4, tipo: 'Licorería', n: 2, armas: ['Pistola'], policia: false, botin: 380000, registradoPor: 'HRP007', participantes: ['HRP007', 'HRP014'], objetos: [{ nombre: 'Botellas de alcohol', cantidad: 12 }], fecha: '28 Nov, 22:10' },
  { id: 3, tipo: 'Cajero', n: 1, armas: ['Sin armas'], policia: true, botin: 90000, registradoPor: 'HRP009', participantes: ['HRP009'], objetos: [], fecha: '27 Nov, 20:45' },
  { id: 2, tipo: 'Vivienda', n: 3, armas: ['Cuerpo a cuerpo', 'Pistola'], policia: false, botin: 1150000, registradoPor: 'HRP004', participantes: ['HRP004', 'HRP001', 'HRP015'], objetos: [{ nombre: 'Caja registradora', cantidad: 1 }, { nombre: 'Dúctape', cantidad: 1 }], fecha: '26 Nov, 03:20' },
  { id: 1, tipo: 'Tienda 24/7', n: 2, armas: ['Escopeta'], policia: false, botin: 520000, registradoPor: 'HRP006', participantes: ['HRP006', 'HRP002'], objetos: [{ nombre: 'Botellas de alcohol', cantidad: 6 }], fecha: '25 Nov, 23:55' },
]
const load = () => (supabase ? [] : seed)

const Stat = ({ icon: I, l, v, c = 'text-hr-orange' }) => (
  <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
    <I className={c} size={36} strokeWidth={2.5} />
    <div className="leading-none"><div className="text-[15px] font-semibold">{l}</div><div className="text-[26px] font-extrabold">{v}</div></div>
  </div>
)
const Head = ({ icon: I, children, right }) => <h2 className="title mb-2 flex items-center gap-2 text-2xl"><I className="text-hr-orange" size={22} />{children}{right}</h2>
const Num = ({ n }) => <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-black bg-hr-orange text-base font-extrabold text-white not-italic">{n}</span>
const Label = ({ n, children }) => <div className="title mb-1.5 flex items-center gap-2 text-xl normal-case"><Num n={n} />{children}</div>

export default function Robos({ user = '', onRobo }) {
  const [tab, setTab] = useState('Resumen')
  const [rows, setRows] = useState(load)
  const [filtro, setFiltro] = useState('Todos')
  const [tipo, setTipo] = useState('')
  const [n, setN] = useState(2)
  const [armas, setArmas] = useState([])
  const [cuerpoDetalles, setCuerpoDetalles] = useState([])
  const [fotoArchivo, setFotoArchivo] = useState(null)
  const [fotoPreview, setFotoPreview] = useState(null)
  const inputFotoRoboRef = useRef(null)
  const [pol, setPol] = useState(false)
  const [botin, setBotin] = useState(0)
  const [objetos, setObjetos] = useState([])
  const [registradoPor, setRegistradoPor] = useState(user)
  const [participantes, setParticipantes] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)
  const [buscarTipo, setBuscarTipo] = useState('')
  const [mostrarTodos, setMostrarTodos] = useState(false)
  const [paginaHist, setPaginaHist] = useState(1)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)
  const tocadoRef = useRef(false)
  const cargarRobos = async (forzar = false, reintento = false) => {
    if (!supabase) return
    try {
      const { data, error } = await supabase.from('robos').select('*').order('id', { ascending: false })
      if (error && !reintento) { await new Promise((r) => setTimeout(r, 800)); return cargarRobos(forzar, true) }
      if (!error && data && (!tocadoRef.current || forzar)) {
        setRows(data.map((r) => ({ id: Number(r.id), tipo: r.tipo, n: r.n, armas: r.armas || [], policia: r.policia, botin: Number(r.botin), registradoPor: r.registrado_por || '', participantes: r.participantes || [], objetos: r.objetos || [], fecha: r.fecha, foto: r.foto || null })))
      }
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) }
  }
  useEffect(() => { cargarRobos() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['robos'], () => { clearTimeout(timer); timer = setTimeout(() => cargarRobos(true), 500) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])

  const elegirFoto = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { setErr('La imagen pegada/subida no es válida.'); return }
    if (file.size > 15 * 1024 * 1024) { setErr('La foto no puede superar los 15 MB.'); return }
    setFotoArchivo(file)
    setErr('')
    const reader = new FileReader()
    reader.onload = () => setFotoPreview(reader.result)
    reader.readAsDataURL(file)
  }
  const alElegirFoto = (e) => { elegirFoto(e.target.files && e.target.files[0]); e.target.value = '' }
  const quitarFotoRobo = () => { setFotoArchivo(null); setFotoPreview(null) }

  // Pegar una imagen con Ctrl+V en cualquier parte del formulario (ej: captura copiada de Medal)
  useEffect(() => {
    if (tab !== 'Registrar') return
    const onPegar = (e) => {
      const items = (e.clipboardData && e.clipboardData.items) || []
      const item = [...items].find((i) => i.type.startsWith('image/'))
      const file = item && item.getAsFile()
      if (file) { e.preventDefault(); elegirFoto(file) }
    }
    window.addEventListener('paste', onPegar)
    return () => window.removeEventListener('paste', onPegar)
  }, [tab])

  const toggleArma = (a) => {
    if (a === 'Cuerpo a cuerpo' && armas.includes(a)) setCuerpoDetalles([])
    setArmas((cur) => {
      if (cur.includes(a)) return cur.filter((x) => x !== a)
      if (a === 'Sin armas') return [a]
      return [...cur.filter((x) => x !== 'Sin armas'), a]
    })
  }
  const toggleCuerpo = (m) => setCuerpoDetalles((cur) => (cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]))
  const agregarElementoRapido = (nombre) => {
    setObjetos((cur) => {
      const existe = cur.find((o) => o.nombre.trim().toLowerCase() === nombre.toLowerCase())
      if (existe) return cur.map((o) => (o.id === existe.id ? { ...o, cantidad: Number(o.cantidad) + 1 } : o))
      return [...cur, { id: Date.now() + Math.random(), nombre, cantidad: 1 }]
    })
  }
  const agregarObjeto = () => setObjetos((cur) => [...cur, { id: Date.now() + Math.random(), nombre: '', cantidad: 1 }])
  const cambiarObjeto = (id, campo, valor) => setObjetos((cur) => cur.map((o) => (o.id === id ? { ...o, [campo]: valor } : o)))
  const quitarObjeto = (id) => setObjetos((cur) => cur.filter((o) => o.id !== id))
  const objetosValidos = objetos.filter((o) => o.nombre.trim())
  const armasConDetalle = armas.flatMap((a) => (a === 'Cuerpo a cuerpo' ? (cuerpoDetalles.length ? cuerpoDetalles.map((x) => `Cuerpo a cuerpo: ${x}`) : ['Cuerpo a cuerpo (¿cuál?)']) : [a]))
  const submit = async () => {
    if (!tipo) return setErr('Elige el tipo de robo.')
    if (!registradoPor.trim()) return setErr('Indica quién registra el robo (tu ID de miembro).')
    if (!armas.length) return setErr('Indica el armamento utilizado (o "Sin armas").')
    if (armas.includes('Cuerpo a cuerpo') && !cuerpoDetalles.length) return setErr('Dinos cuál arma cuerpo a cuerpo usaste (machete, daga, botella rota…).')
    if (!fotoArchivo && !fotoPreview) return setErr('Adjunta una foto del robo: súbela del dispositivo o pégala con Ctrl+V.')
    setErr('')
    const d = new Date()
    const fecha = `Hoy, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
    const extras = objetosValidos.map((o) => ({ nombre: o.nombre.trim(), cantidad: Number(o.cantidad) || 0 }))
    const participantesLista = participantes.split(',').map((s) => s.trim()).filter(Boolean)
    tocadoRef.current = true
    let fotoFinal = fotoPreview
    if (fotoArchivo && supabase) {
      try {
        const ext = ((fotoArchivo.name || '').split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '') || ((fotoArchivo.type.split('/')[1] || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png')
        const path = `robo-${user || 'user'}-${Date.now()}.${ext}`
        const { error: errSubida } = await supabase.storage.from('fotos').upload(path, fotoArchivo, { contentType: fotoArchivo.type, upsert: true })
        if (errSubida) throw errSubida
        fotoFinal = supabase.storage.from('fotos').getPublicUrl(path).data.publicUrl
      } catch (e2) {
        console.warn('Supabase Storage (foto del robo): usando imagen local:', e2?.message || e2)
      }
    }
    const armasFinal = armas.flatMap((a) => (a === 'Cuerpo a cuerpo' ? cuerpoDetalles.map((x) => `Cuerpo a cuerpo: ${x}`) : [a]))
    const registradoPorFinal = registradoPor.trim() || user
    const idTemporal = Math.max(0, ...rows.map((r) => r.id)) + 1
    let nuevo = { id: idTemporal, tipo, n, armas: armasFinal, policia: pol, botin, registradoPor: registradoPorFinal, participantes: participantesLista, objetos: extras, fecha, foto: fotoFinal }
    setRows([nuevo, ...rows])
    let guardadoOk = !supabase
    let movimientoOk = !supabase || pol || !(botin > 0)
    if (supabase) {
      // Un solo RPC atómico: crea robo + movimiento en Banco + ingreso a Caja General (si escapó), o no crea nada.
      const argsRpc = {
        p_tipo: tipo,
        p_n: n,
        p_armas: armasFinal,
        p_policia: pol,
        p_botin: botin,
        p_registrado_por: registradoPorFinal,
        p_registrado_nombre: user,
        p_participantes: participantesLista,
        p_objetos: extras,
        p_fecha: fecha,
        p_foto: fotoFinal,
      }
      const { data, error } = await supabase.rpc('registrar_robo', argsRpc)
      if (!error && data && Number(data.id)) {
        guardadoOk = true
        movimientoOk = true
        nuevo = { ...nuevo, id: Number(data.id) }
        setRows((cur) => cur.map((r) => (r.id === idTemporal ? { ...r, id: Number(data.id) } : r)))
      } else {
        console.warn('Supabase registrar_robo:', error?.message || 'sin respuesta')
        // Respaldo: inserta el robo y luego su movimiento/saldo si escapó. Si algo del respaldo falla, se avisa.
        const basePayload = { id: nuevo.id, tipo: nuevo.tipo, n: nuevo.n, armas: nuevo.armas, policia: nuevo.policia, botin: nuevo.botin, registrado_por: nuevo.registradoPor, participantes: nuevo.participantes, objetos: nuevo.objetos, fecha: nuevo.fecha }
        let intento = { ...basePayload, foto: nuevo.foto }
        let guardado = null
        for (let i = 0; i < 4 && !guardado; i++) {
          const { error: errIns } = await supabase.from('robos').insert(intento)
          if (!errIns) { guardado = intento; break }
          const msg = errIns.message || ''
          console.warn('Supabase robos (respaldo):', msg)
          if (/foto|column|schema cache/i.test(msg) && 'foto' in intento) { const { foto, ...sinFoto } = intento; intento = sinFoto; continue }
          if (errIns.code === '23505' || /duplicate|unique/i.test(msg)) {
            try {
              const { data: maxRows2 } = await supabase.from('robos').select('id').order('id', { ascending: false }).limit(1)
              intento = { ...intento, id: Math.max(intento.id, Number((maxRows2 && maxRows2[0]?.id) || 0)) + 1 }
            } catch { intento = { ...intento, id: intento.id + 1 } }
            continue
          }
          break
        }
        if (guardado) {
          guardadoOk = true
          if (guardado.id !== nuevo.id) {
            nuevo = { ...nuevo, id: guardado.id }
            setRows((cur) => cur.map((r) => (r.id === idTemporal ? { ...r, id: guardado.id } : r)))
          }
          if (!pol && botin > 0) {
            const okMov = await onRobo?.(nuevo)
            movimientoOk = okMov !== false
          }
        } else {
          console.warn('Supabase robos: el registro no se pudo guardar en la base')
        }
      }
    }
    setTipo(''); setN(2); setArmas([]); setCuerpoDetalles([]); setPol(false); setBotin(0); setObjetos([]); setFotoArchivo(null); setFotoPreview(null); setRegistradoPor(user); setParticipantes(''); setPaginaHist(1)
    if (guardadoOk && movimientoOk) { setOk(true); setTimeout(() => setOk(false), 3000) }
    else if (guardadoOk && !movimientoOk) setErr('El robo quedó registrado, pero no se pudo confirmar su ingreso al Banco. Revisa Movimientos/Banco o registra el ingreso manual.')
    else setErr('El robo quedó solo en este dispositivo: no se pudo guardar en la base. Revisa tu conexión y vuelve a registrarlo.')
  }

  const total = rows.length, caps = rows.filter((r) => r.policia).length
  const loot = rows.reduce((s, r) => s + r.botin, 0)
  const lootPerdido = rows.filter((r) => r.policia).reduce((s, r) => s + r.botin, 0)
  const lootAsegurado = loot - lootPerdido
  const escapes = total - caps
  const rate = total ? Math.round(((total - caps) / total) * 100) : 0
  const esMioTab = tab === 'Mis registros'
  const base = esMioTab ? rows.filter((r) => (r.registradoPor || '').trim().toUpperCase() === user.trim().toUpperCase()) : rows
  const porTipo = TIPOS.map(([t]) => [t, base.filter((r) => r.tipo === t && !r.policia).reduce((s, r) => s + r.botin, 0)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1])
  const perdidoTipo = TIPOS.map(([t]) => [t, base.filter((r) => r.tipo === t && r.policia).reduce((s, r) => s + r.botin, 0)]).filter(([, v]) => v).sort((a, b) => b[1] - a[1])
  const usoArmas = ARMAS.map((a) => [a, base.filter((r) => r.armas.some((x) => x === a || x.startsWith(a + ':'))).length]).filter(([, v]) => v).sort((a, b) => b[1] - a[1])
  const lista = base.filter((r) => filtro === 'Todos' || (filtro === 'Limpios' ? !r.policia : r.policia))
  const freq = Object.fromEntries(TIPOS.map(([t]) => [t, rows.filter((r) => r.tipo === t).length]))
  const recurrentes = [...TIPOS].sort((a, b) => freq[b[0]] - freq[a[0]]).slice(0, 6)
  const qTipo = buscarTipo.trim().toLowerCase()
  const tiposVisibles = qTipo
    ? TIPOS.filter(([t]) => t.toLowerCase().includes(qTipo))
    : (mostrarTodos ? TIPOS : recurrentes)
  const POR_PAGINA_HIST = 7
  const totalPagHist = Math.max(1, Math.ceil(lista.length / POR_PAGINA_HIST))
  const paginaHistActual = Math.min(paginaHist, totalPagHist)
  const desdeHist = (paginaHistActual - 1) * POR_PAGINA_HIST
  const paginadas = lista.slice(desdeHist, desdeHist + POR_PAGINA_HIST)
  const paginasVisibles = (() => {
    if (totalPagHist <= 7) return Array.from({ length: totalPagHist }, (_, i) => i + 1)
    const s = new Set([1, totalPagHist, paginaHistActual - 1, paginaHistActual, paginaHistActual + 1])
    const ordenadas = [...s].filter((n) => n >= 1 && n <= totalPagHist).sort((a, b) => a - b)
    const salida = []
    ordenadas.forEach((n, i) => {
      if (i > 0 && n - ordenadas[i - 1] > 1) salida.push('…')
      salida.push(n)
    })
    return salida
  })()
  const cambiarFiltro = (f) => { setFiltro(f); setPaginaHist(1) }
  let racha = 0; for (const r of rows) { if (r.policia) break; racha++ }
  const showForm = tab === 'Registrar'
  const showHist = tab === 'Resumen' || tab === 'Historial' || tab === 'Mis registros'
  const showStats = tab === 'Resumen' || tab === 'Mis registros'

  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Crosshair className="text-hr-ink" size={46} /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Control de robos</h1>
          </div>
          <Stat icon={Siren} l="Robos Registrados" v={total} />
          <Stat icon={Percent} l="Tasa de Escape" v={`${rate}%`} c="text-hr-green" />
          <Stat icon={Coins} l="Botín en el banco" v={money(lootAsegurado)} />
          <Stat icon={Siren} l="Perdido en capturas" v={money(lootPerdido)} c="text-red-600" />
          <Stat icon={Wallet} l="Promedio por escape" v={money(escapes > 0 ? lootAsegurado / escapes : 0)} />
          <Stat icon={ShieldAlert} l="Capturas" v={caps} c="text-red-600" />
        </div>
        <div className="mt-3 flex gap-3">
          {['Resumen', 'Registrar', 'Historial', 'Mis registros'].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`title rounded-lg border-2 border-black px-4 py-1 text-lg normal-case shadow-[0_2px_0_#000] ${tab === t ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{t}</button>
          ))}
        </div>
      </section>

      {showForm && (
        <div className="grid grid-cols-[1fr_380px] items-start gap-3">
          <section className="panel p-4">
            <Head icon={Crosshair}>Registro de robo</Head>
            <Label n={1}>Tipo de robo</Label>
            <div className="mb-2 flex items-center gap-2">
              <div className="chip flex flex-1 items-center gap-2 px-3 py-1 text-black/50">
                <Search size={18} className="text-black" />
                <input id="robo-buscar-tipo" value={buscarTipo} onChange={(e) => setBuscarTipo(e.target.value)}
                  placeholder="Buscar tipo de robo..." className="w-full bg-transparent text-base font-semibold text-black outline-none placeholder:text-black/40" />
              </div>
              <button onClick={() => setMostrarTodos((v) => !v)} className="chip flex items-center gap-2 rounded-xl px-3 py-1 text-base font-bold">
                {mostrarTodos ? <><ChevronUp size={18} className="text-hr-orange" />Ver menos</> : <><ChevronDown size={18} className="text-hr-orange" />Ver más ({TIPOS.length})</>}
              </button>
            </div>
            <div className="mb-4 grid grid-cols-5 gap-2">
              {tiposVisibles.map(([t, I]) => (
                <button key={t} onClick={() => setTipo(t)} className={`chip flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-sm font-bold leading-tight ${tipo === t ? '!bg-hr-orange text-white' : ''}`}>
                  <I size={24} className={tipo === t ? 'text-white' : 'text-hr-orange'} />{t}
                </button>
              ))}
              {tiposVisibles.length === 0 && (
                <div className="col-span-5 flex flex-col items-center justify-center gap-1 py-4 text-black/50">
                  <Search size={28} />
                  <p className="text-base font-semibold">No se encontraron tipos de robo.</p>
                </div>
              )}
            </div>
            <div className="mb-4 grid grid-cols-2 gap-5">
              <div>
                <Label n={2}>Nº de atracadores</Label>
                <div className="chip inline-flex items-center gap-4 rounded-xl px-3 py-1.5">
                  <button onClick={() => setN(Math.max(1, n - 1))} aria-label="Menos" className="grid h-9 w-9 place-items-center rounded-lg border-2 border-black bg-[#eee]"><Minus size={18} /></button>
                  <span className="flex w-16 items-center justify-center gap-1 text-4xl font-extrabold"><Users size={22} className="text-hr-orange" />{n}</span>
                  <button onClick={() => setN(Math.min(10, n + 1))} aria-label="Más" className="grid h-9 w-9 place-items-center rounded-lg border-2 border-black bg-hr-orange text-white"><Plus size={18} /></button>
                </div>
              </div>
              <div>
                <Label n={4}>¿Te ha pillado la policía?</Label>
                <div className="chip grid grid-cols-2 overflow-hidden rounded-xl text-lg font-bold">
                  <button onClick={() => setPol(false)} className={`flex items-center justify-center gap-2 py-2.5 ${!pol ? 'bg-hr-green text-white' : ''}`}><ShieldCheck size={20} />No, escapé</button>
                  <button onClick={() => setPol(true)} className={`flex items-center justify-center gap-2 py-2.5 ${pol ? 'bg-red-600 text-white' : ''}`}><Siren size={20} />Sí, me pillaron</button>
                </div>
              </div>
            </div>
            <div className="mb-4 grid grid-cols-2 gap-5">
              <div>
                <div className="title mb-1.5 text-xl normal-case">Registrado por</div>
                <div className="chip flex items-center gap-2 rounded-xl bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-hr-orange">
                  <User size={18} className="text-hr-orange" />
                  <input id="robo-registrado-por" value={registradoPor} onChange={(e) => setRegistradoPor(e.target.value)}
                    placeholder="Tu ID / nombre" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
                </div>
              </div>
              <div>
                <div className="title mb-1.5 text-xl normal-case">Participantes</div>
                <div className="chip flex items-center gap-2 rounded-xl bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-hr-orange">
                  <Users size={18} className="text-hr-orange" />
                  <input id="robo-participantes" value={participantes} onChange={(e) => setParticipantes(e.target.value)}
                    placeholder="Nombres separados por coma" className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
                </div>
              </div>
            </div>
            <Label n={3}>Armamento utilizado</Label>
            <div className="mb-4 flex flex-wrap gap-2">
              {ARMAS.map((a) => (
                <button key={a} onClick={() => toggleArma(a)} className={`chip flex items-center gap-1.5 rounded-full px-4 py-1 text-lg font-bold ${armas.includes(a) ? '!bg-hr-ink text-white' : ''}`}>{armas.includes(a) && <Check size={16} className="text-hr-orange" />}{a}</button>
              ))}
            </div>
            {armas.includes('Cuerpo a cuerpo') && (
              <div className="mb-4 rounded-xl border-2 border-black bg-white p-3">
                <div className="title mb-2 text-lg normal-case">¿Cuál cuerpo a cuerpo?</div>
                <div className="flex flex-wrap gap-2">
                  {ARMAS_CUERPO.map((m) => (
                    <button key={m} onClick={() => toggleCuerpo(m)} className={`chip flex items-center gap-1.5 rounded-full px-4 py-1 text-lg font-bold ${cuerpoDetalles.includes(m) ? '!bg-hr-orange text-white' : ''}`}>{cuerpoDetalles.includes(m) && <Check size={16} />}{m}</button>
                  ))}
                </div>
              </div>
            )}
            <Label n={5}>Botín obtenido</Label>
            <div className="flex flex-wrap items-center gap-2">
              <div className="chip flex items-center gap-2 rounded-xl bg-white px-3 py-1.5 focus-within:ring-2 focus-within:ring-hr-orange">
                <span className="text-2xl font-extrabold text-hr-orange">$</span>
                <input inputMode="numeric" aria-label="Botín obtenido" value={botin ? botin.toLocaleString('es-CO') : ''} placeholder="0"
                  onChange={(e) => setBotin(parseInt(e.target.value.replace(/\D/g, '') || '0', 10))} className="w-44 bg-transparent text-3xl font-extrabold outline-none placeholder:text-black/30" />
              </div>
              {[[100000, '+100K'], [500000, '+500K'], [1000000, '+1M']].map(([v, t]) => (
                <button key={t} onClick={() => setBotin(botin + v)} className="chip rounded-lg px-3 py-1.5 text-lg font-bold">{t}</button>
              ))}
              <button onClick={() => setBotin(0)} className="chip flex items-center gap-1 rounded-lg px-3 py-1.5 text-lg font-bold text-red-600"><X size={16} />Limpiar</button>
            </div>

            <div className="mt-4">
              <Label n={6}>Foto del robo</Label>
              <div>
                {fotoPreview ? (
                  <div className="relative overflow-hidden rounded-xl border-2 border-black">
                    <img src={fotoPreview} alt="Foto del robo" className="h-44 w-full object-cover" />
                    <button type="button" onClick={() => inputFotoRoboRef.current?.click()} className="chip absolute right-2 top-2 flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold"><Camera size={16} />Cambiar</button>
                    <button type="button" onClick={quitarFotoRobo} aria-label="Quitar foto" className="chip absolute bottom-2 right-2 grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-red-600"><X size={18} /></button>
                  </div>
                ) : (
                  <button type="button" onClick={() => inputFotoRoboRef.current?.click()} style={{ borderStyle: 'dashed' }} className="chip flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl px-4 py-5 text-lg font-bold text-black/60">
                    <ImagePlus size={30} className="text-hr-orange" />
                    Subir foto del dispositivo
                    <span className="text-sm font-semibold text-black/50">…o pégala con <b className="text-black">Ctrl+V</b> en cualquier parte del formulario</span>
                  </button>
                )}
                <input ref={inputFotoRoboRef} type="file" accept="image/*" className="sr-only" onChange={alElegirFoto} />
              </div>
            </div>

            <div className="mt-4">
              <Label n={7}>Otros elementos obtenidos</Label>
              <div className="space-y-2">
                {objetos.map((o) => (
                  <div key={o.id} className="flex flex-wrap items-center gap-2">
                    <div className="chip flex items-center gap-2 rounded-xl bg-white px-3 py-1">
                      <span className="text-sm font-bold text-black/50">Cant.</span>
                      <input type="number" min="0" aria-label="Cantidad del elemento" value={o.cantidad}
                        onChange={(e) => cambiarObjeto(o.id, 'cantidad', e.target.value)}
                        className="w-16 bg-transparent text-lg font-extrabold outline-none" />
                    </div>
                    <div className="chip flex min-w-[220px] flex-1 items-center gap-2 rounded-xl bg-white px-3 py-1 focus-within:ring-2 focus-within:ring-hr-orange">
                      <Package size={18} className="text-hr-orange" />
                      <input aria-label="Elemento obtenido" value={o.nombre} placeholder="Ej: Caja registradora, Botellas de alcohol, Dúctape..."
                        onChange={(e) => cambiarObjeto(o.id, 'nombre', e.target.value)}
                        className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-black/40" />
                    </div>
                    <button onClick={() => quitarObjeto(o.id)} aria-label="Quitar elemento" className="chip grid h-9 w-9 place-items-center rounded-lg text-red-600"><X size={18} /></button>
                  </div>
                ))}
                <button onClick={agregarObjeto} className="chip flex items-center gap-2 rounded-xl px-4 py-2 text-lg font-bold text-hr-orange">
                  <Plus size={18} />Agregar elemento
                </button>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="mr-1 text-sm font-bold text-black/50">Botín típico:</span>
                  {ELEMENTOS_ROBO_NPC.map((n) => (
                    <button key={n} type="button" onClick={() => agregarElementoRapido(n)} className="chip rounded-full px-3 py-1 text-sm font-bold text-hr-orange">+{n}</button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="panel sticky top-3 flex flex-col self-start bg-hr-ink p-4 text-white" style={{ background: '#141414' }}>
            <Head icon={Flame}>Resumen del golpe</Head>
            <div className="flex items-center gap-3 rounded-xl border-2 border-white/20 p-3">
              {(() => { const I = ICON[tipo] || Crosshair; return <I size={40} className="text-hr-orange" /> })()}
              <div className="leading-tight"><div className="title text-3xl normal-case">{tipo || 'Sin definir'}</div></div>
            </div>
            <dl className="mt-3 space-y-2 text-xl font-semibold">
              <div className="flex justify-between"><dt>{pol ? 'Botín perdido' : 'Botín'}</dt><dd className={`font-extrabold ${pol ? 'text-red-400' : 'text-hr-orange'}`}>{money(botin)}</dd></div>
              <div className="flex items-center justify-between gap-2"><dt>Arma</dt><dd className="text-right text-lg font-extrabold">{armas.length ? armasConDetalle.join(', ') : '—'}</dd></div>
              <div className="flex items-center justify-between gap-2"><dt>Atracadores</dt><dd className="flex items-center gap-1.5 font-extrabold"><Users size={20} className="text-hr-orange" />{n}</dd></div>
              <div className="flex items-center justify-between gap-2"><dt className="text-lg">¿Te ha pillado la policía?</dt>
                <dd className={`flex shrink-0 items-center gap-1.5 rounded-md px-3 py-0.5 text-lg font-extrabold ${pol ? 'bg-red-600' : 'bg-hr-green'}`}>{pol ? <><Siren size={20} />Sí, me pillaron</> : <><ShieldCheck size={20} />No, escapé</>}</dd></div>
            </dl>
            {objetosValidos.length > 0 && (
              <div className="mt-3 rounded-xl border-2 border-white/20 p-2">
                <div className="title mb-1 text-base normal-case text-white/70">Elementos obtenidos</div>
                <ul className="space-y-0.5 text-base font-semibold">
                  {objetosValidos.map((o) => (
                    <li key={o.id} className="flex justify-between gap-2">
                      <span className="truncate">{o.nombre.trim()}</span>
                      <span className="shrink-0 font-extrabold text-hr-orange">×{Number(o.cantidad) || 0}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {err && <div role="alert" className="mt-3 rounded-lg border-2 border-red-500 bg-red-950 px-3 py-1.5 text-base font-bold text-red-300">{err}</div>}
            {ok && <div role="status" className="mt-3 rounded-lg border-2 border-green-500 bg-green-950 px-3 py-1.5 text-base font-bold text-green-300">Robo registrado correctamente.</div>}
            <button onClick={submit} className="title mt-auto flex items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-3xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5">
              <Check size={26} strokeWidth={3} />Registrar robo
            </button>
          </section>
        </div>
      )}

      <div className={`grid gap-3 ${showHist && showStats ? 'grid-cols-[1.45fr_1fr]' : 'grid-cols-1'}`}>
        {showHist && (
          <section className="panel p-3">
            <Head icon={Siren} right={
              <span className="ml-auto flex gap-2 text-base normal-case not-italic">
                {['Todos', 'Limpios', 'Capturados'].map((f) => <button key={f} onClick={() => cambiarFiltro(f)} className={`rounded-md border-2 border-black px-3 font-bold ${filtro === f ? 'bg-hr-orange text-white' : 'bg-[#eee]'}`}>{f}</button>)}
              </span>}>Historial de robos ({lista.length})</Head>
            <table className="w-full border-separate border-spacing-y-1 text-base">
              <thead><tr className="bg-hr-ink text-sm text-white [&>th]:px-2 [&>th]:py-1 [&>th]:text-left [&>th:first-child]:rounded-l-lg [&>th:last-child]:rounded-r-lg">
                {['#', 'Tipo', 'Atracadores', 'Armamento', 'Policía', 'Botín', 'Elementos', 'Fecha'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {paginadas.map((r) => { const I = ICON[r.tipo]; return (
                  <tr key={r.id} onClick={() => setSeleccionado(r)} title="Ver ficha del robo" className="cursor-pointer font-semibold transition-colors hover:bg-hr-orange/10 [&>td]:border-b [&>td]:border-black/10 [&>td]:px-2 [&>td]:py-1">
                    <td className="text-black/60">R-{String(r.id).padStart(3, '0')}</td>
                    <td><span className="flex items-center gap-2 font-bold"><I size={20} className="text-hr-orange" />{r.tipo}</span></td>
                    <td><span className="flex items-center gap-1"><Users size={16} />{r.n}</span></td>
                    <td className="text-sm">{r.armas.join(' · ')}</td>
                    <td><span className={`rounded-full border px-2.5 text-sm font-bold ${r.policia ? 'border-red-600 bg-red-100 text-red-700' : 'border-hr-green bg-green-100 text-hr-green'}`}>{r.policia ? 'Capturado' : 'Limpio'}</span></td>
                    <td className="font-extrabold text-hr-green">{money(r.botin)}</td>
                    <td className="text-sm">{r.objetos?.length ? r.objetos.map((o) => `${o.nombre} ×${o.cantidad}`).join(' · ') : <span className="text-black/30">—</span>}</td>
                    <td className="text-sm text-black/70">{r.fecha}</td>
                  </tr>) })}
              </tbody>
            </table>
            {lista.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-1 py-8 text-black/50">
                <Siren size={34} />
                <p className="text-base font-semibold">{esMioTab ? `No registraste robos con el ID ${user}.` : 'No hay robos para mostrar.'}</p>
              </div>
            )}
            {lista.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t-2 border-black pt-2">
                <div className="flex flex-wrap items-center gap-1">
                  <button type="button" onClick={() => setPaginaHist(paginaHistActual - 1)} disabled={paginaHistActual === 1} aria-label="Página anterior" className="chip flex items-center justify-center rounded-lg px-2 py-1 disabled:opacity-40 disabled:shadow-none">
                    <ChevronLeft size={18} strokeWidth={3} />
                  </button>
                  {paginasVisibles.map((np, i) => (typeof np === 'number'
                    ? (
                      <button key={np} type="button" onClick={() => setPaginaHist(np)}
                        className={`chip flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-base font-bold ${np === paginaHistActual ? 'bg-hr-orange text-white' : ''}`}>{np}</button>
                    )
                    : <span key={'e' + i} className="px-1 text-base font-bold text-black/50">…</span>
                  ))}
                  <button type="button" onClick={() => setPaginaHist(paginaHistActual + 1)} disabled={paginaHistActual === totalPagHist} aria-label="Página siguiente" className="chip flex items-center justify-center rounded-lg px-2 py-1 disabled:opacity-40 disabled:shadow-none">
                    <ChevronRight size={18} strokeWidth={3} />
                  </button>
                </div>
                <span className="text-sm font-bold text-black/60">Mostrando {desdeHist + 1}–{Math.min(desdeHist + POR_PAGINA_HIST, lista.length)} de {lista.length}</span>
              </div>
            )}
          </section>
        )}
        {showStats && (
          <div className="space-y-3">
            <section className="panel p-3">
              <Head icon={Trophy}>Botín por tipo de robo</Head>
              {porTipo.map(([t, v]) => { const I = ICON[t]; return (
                <div key={t} className="flex items-center gap-2 py-1 text-base font-semibold"><I size={22} className="text-hr-orange" /><span className="w-32">{t}</span>
                  <div className="h-3 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full bg-hr-orange" style={{ width: `${(v / porTipo[0][1]) * 100}%` }} /></div><b className="w-28 text-right">{money(v)}</b></div>) })}
              {perdidoTipo.length > 0 && (
                <>
                  <div className="title mt-3 border-t-2 border-black/10 pt-2 text-base normal-case text-red-600">Perdido en capturas</div>
                  {perdidoTipo.map(([t, v]) => { const I = ICON[t]; return (
                    <div key={t} className="flex items-center gap-2 py-1 text-base font-semibold"><I size={22} className="text-red-600" /><span className="w-32">{t}</span>
                      <div className="h-3 flex-1 rounded-full bg-black/10"><div className="h-full rounded-full bg-red-600" style={{ width: `${(v / perdidoTipo[0][1]) * 100}%` }} /></div><b className="w-28 text-right text-red-600">{money(v)}</b></div>) })}
                </>
              )}
            </section>
            <div className="grid grid-cols-2 gap-3">
              <section className="panel p-3">
                <Head icon={Crosshair}>Armamento</Head>
                {usoArmas.map(([a, v]) => <div key={a} className="flex justify-between border-b border-black/10 py-0.5 text-base font-semibold"><span>{a}</span><b>{v}×</b></div>)}
              </section>
              <section className="panel flex flex-col items-center justify-center p-3 text-center">
                <Flame size={40} className="text-hr-orange" fill="currentColor" />
                <div className="title text-6xl leading-none">{racha}</div>
                <div className="text-lg font-bold">robos limpios seguidos</div>
              </section>
            </div>
          </div>
        )}
      </div>

      {seleccionado && <FichaRobo robo={seleccionado} onCerrar={() => setSeleccionado(null)} />}
    </main>
  )
}

function FichaRobo({ robo, onCerrar }) {
  const I = ICON[robo.tipo] || Crosshair
  const participantes = robo.participantes?.length
    ? robo.participantes
    : Array.from({ length: robo.n }, (_, i) => `Atracador ${i + 1}`)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onCerrar}>
      <div role="dialog" aria-modal="true" aria-label="Ficha del robo" className="panel max-h-[90vh] w-full max-w-lg overflow-y-auto bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center gap-3 border-b-2 border-black pb-2">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2 border-black bg-hr-orange"><I size={30} className="text-hr-ink" /></div>
          <div className="min-w-0 flex-1">
            <div className="title truncate text-3xl normal-case leading-none">{robo.tipo}</div>
            <div className="text-sm font-bold text-black/60">R-{String(robo.id).padStart(3, '0')} · {robo.fecha}</div>
          </div>
          <button onClick={onCerrar} aria-label="Cerrar ficha" className="chip grid h-9 w-9 shrink-0 place-items-center rounded-lg"><X size={20} /></button>
        </div>

        {robo.foto && <img src={robo.foto} alt="Foto del robo" className="mb-3 h-56 w-full rounded-xl border-2 border-black object-cover" />}

        <div className="mb-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border-2 border-black bg-white p-2">
            <div className="text-xs font-bold uppercase tracking-wide text-black/50">Registrado por</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-lg font-extrabold"><User size={18} className="shrink-0 text-hr-orange" /><span className="truncate">{robo.registradoPor || '—'}</span></div>
          </div>
          <div className="rounded-xl border-2 border-black bg-white p-2">
            <div className="text-xs font-bold uppercase tracking-wide text-black/50">¿Te ha pillado la policía?</div>
            <div className={`mt-0.5 inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-lg font-extrabold ${robo.policia ? 'bg-red-600 text-white' : 'bg-hr-green text-white'}`}>{robo.policia ? <><Siren size={18} />Sí, me pillaron</> : <><ShieldCheck size={18} />No, escapé</>}</div>
          </div>
        </div>

        <div className="mb-3 rounded-xl border-2 border-black bg-white p-2">
          <div className="text-xs font-bold uppercase tracking-wide text-black/50">Participantes ({participantes.length})</div>
          <div className="mt-1 flex flex-wrap gap-1">
            {participantes.map((p, i) => <span key={i} className="chip rounded-full px-2.5 py-0.5 text-sm font-bold">{p}</span>)}
          </div>
        </div>

        <dl className="mb-3 space-y-1 rounded-xl border-2 border-black bg-white p-2 text-base font-semibold">
          <div className="flex justify-between gap-2"><dt>Nº de atracadores</dt><dd className="font-extrabold">{robo.n}</dd></div>
          <div className="flex justify-between gap-2"><dt>Armamento</dt><dd className="text-right font-extrabold">{robo.armas.join(' · ')}</dd></div>
          <div className="flex justify-between gap-2"><dt>{robo.policia ? 'Botín perdido' : 'Botín'}</dt><dd className={`font-extrabold ${robo.policia ? 'text-red-600' : 'text-hr-green'}`}>{money(robo.botin)}</dd></div>
        </dl>

        {robo.objetos?.length > 0 && (
          <div className="rounded-xl border-2 border-black bg-white p-2">
            <div className="text-xs font-bold uppercase tracking-wide text-black/50">Elementos obtenidos</div>
            <ul className="mt-1 space-y-0.5 text-base font-semibold">
              {robo.objetos.map((o, i) => (
                <li key={i} className="flex justify-between gap-2"><span className="truncate">{o.nombre}</span><span className="shrink-0 font-extrabold text-hr-orange">×{o.cantidad}</span></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
