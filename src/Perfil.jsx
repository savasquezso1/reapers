import { useEffect, useRef, useState } from 'react'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import {
  User, Camera, Copy, Crown, Calendar, Clock, Leaf, Package, PiggyBank, ShoppingCart,
  Pencil, Tag, Gamepad2, Shield, Users, X, Check, LogIn, LogOut, Lock, Trash2,
} from 'lucide-react'

// (tarjetas e info se arman desde el perfil cargado, con valores de ejemplo como respaldo)

const Head = ({ icon: I, children, sub, right }) => (
  <h2 className="title mb-2 flex items-center gap-2 text-2xl"><I className="text-hr-orange" size={22} />{children}
    {sub && <span className="text-sm normal-case font-semibold">{sub}</span>}{right}</h2>
)

export default function Perfil({ user = '', onFotoChange }) {
  const [perfil, setPerfil] = useState(supabase ? { id: null, nombreCorto: user || '', idMiembro: user || '', rango: '', ultimaConexion: '', estado: '', nombreCompleto: '', alias: '', correo: '', discord: '', fechaIngreso: '', permisos: '', foto: null } : { id: null, nombreCorto: user || 'Sergio Vásquez #001', idMiembro: user || 'HRP001', rango: 'Leader', ultimaConexion: 'Hoy, 10:24', estado: 'Activo', nombreCompleto: 'Sergio Andrés Vásquez Socarraz', alias: 'Sergio #001', correo: 'sergio@heatreapers.com', discord: 'SergioV#001', fechaIngreso: '12 de Octubre, 2025', permisos: 'Administrador', foto: null })
  const [conteos, setConteos] = useState(supabase ? { cultivos: 0, gastos: 0, operaciones: 0, ventas: 0 } : { cultivos: 12, gastos: 27, operaciones: 48, ventas: 36 })
  const [err, setErr] = useState('')
  const [editando, setEditando] = useState(null)
  const [errEdit, setErrEdit] = useState('')
  const [okEdit, setOkEdit] = useState(false)
  const [cambiando, setCambiando] = useState(false)
  const [canForm, setCanForm] = useState({ actual: '', nueva: '', confirmar: '' })
  const [errCan, setErrCan] = useState('')
  const [confirmandoFoto, setConfirmandoFoto] = useState(false)
  const inputFotoRef = useRef(null)
  const tocadoRef = useRef(false)
  const foto = perfil.foto
  const [historialFich, setHistorialFich] = useState([])
  const [enServicio, setEnServicio] = useState(false)

  const cargarFichajes = async (forzar = false) => {
    if (!supabase || !user) return
    try {
      const { data, error } = await supabase.from('fichajes').select('*').eq('id_miembro', user).order('created_at', { ascending: false }).limit(50)
      if (!error && data && (!tocadoRef.current || forzar)) {
        const h = data.map((r) => ({ id: Number(r.id), tipo: r.tipo, fechaISO: r.created_at }))
        setHistorialFich(h)
        setEnServicio(h[0]?.tipo === 'entrada')
      }
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) }
  }
  useEffect(() => { cargarFichajes() }, [user])
  useEffect(() => {
    if (!supabase || !user) return
    let timer = null
    const limpiar = suscribirRealtime(['fichajes'], (payload) => {
      const fila = payload?.new?.id_miembro || payload?.old?.id_miembro
      if (fila && fila !== user) return
      clearTimeout(timer); timer = setTimeout(() => cargarFichajes(true), 500)
    })
    return () => { clearTimeout(timer); limpiar() }
  }, [user])

  const fichar = async () => {
    const tipo = enServicio ? 'salida' : 'entrada'
    tocadoRef.current = true
    const entrada = { id: Date.now(), tipo, fechaISO: new Date().toISOString() }
    const histPrevio = historialFich
    const enServicioPrevio = enServicio
    setHistorialFich([entrada, ...historialFich])
    setEnServicio(tipo === 'entrada')
    setErr('')
    if (supabase) {
      const { error } = await supabase.from('fichajes').insert({ id_miembro: user, nombre: perfil.nombreCorto, tipo })
      if (error) {
        console.warn('Supabase fichajes:', error.message)
        setHistorialFich(histPrevio)
        setEnServicio(enServicioPrevio)
        setErr('No se pudo guardar el fichaje en la base. Revisa tu conexión e inténtalo de nuevo.')
      }
    }
  }
  const fmtHora = (iso) => new Date(iso).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })

  const cargarConteos = async () => {
    if (!supabase || !user) return
    try {
      const [cCult, cGast, cMovs, cVent] = await Promise.all([
        supabase.from('ventas').select('id', { count: 'exact', head: true }).eq('categoria', 'Cultivos').eq('registrado_por', user),
        supabase.from('gastos').select('id', { count: 'exact', head: true }).eq('registrado_por', user),
        supabase.from('movimientos').select('id', { count: 'exact', head: true }).eq('usuario', user),
        supabase.from('ventas').select('id', { count: 'exact', head: true }).eq('registrado_por', user),
      ])
      const contar = (r, campo) => (!r.error && typeof r.count === 'number') ? { [campo]: r.count } : {}
      setConteos((cur) => ({ ...cur, ...contar(cCult, 'cultivos'), ...contar(cGast, 'gastos'), ...contar(cMovs, 'operaciones'), ...contar(cVent, 'ventas') }))
    } catch {}
  }

  useEffect(() => {
    if (!supabase || !user) return
    ;(async () => {
      try {
        const perfilR = await supabase.from('perfil').select('*').eq('id_miembro', user).maybeSingle()
        if (!tocadoRef.current && !perfilR.error && perfilR.data) {
          const r = perfilR.data
          setPerfil({
            id: r.id, nombreCorto: r.nombre_corto || user, idMiembro: r.id_miembro || user, rango: r.rango || 'Miembro',
            ultimaConexion: r.ultima_conexion || 'Hoy, 10:24', estado: r.estado || 'Activo',
            nombreCompleto: r.nombre_completo || user, alias: r.alias || user,
            correo: r.correo || '', discord: r.discord || '',
            fechaIngreso: r.fecha_ingreso || '', permisos: r.permisos || 'Miembro', foto: r.foto || null,
          })
        } else if (!perfilR.error && !perfilR.data && !tocadoRef.current) {
          const { data: uRow } = await supabase.from('usuarios').select('*').eq('id_miembro', user).maybeSingle()
          const { data: maxRows } = await supabase.from('perfil').select('id').order('id', { ascending: false }).limit(1)
          const nuevoId = ((maxRows && maxRows[0]?.id) || 0) + 1
          const base = { id: nuevoId, id_miembro: user, nombre_corto: uRow?.nombre || user, nombre_completo: uRow?.nombre || user, alias: user, rango: uRow?.rango || 'Miembro', permisos: uRow?.rol === 'admin' ? 'Administrador' : 'Miembro', ultima_conexion: 'Hoy', estado: 'Activo' }
          setPerfil((cur) => ({ ...cur, id: nuevoId, nombreCorto: base.nombre_corto, idMiembro: user, rango: base.rango, nombreCompleto: base.nombre_completo, alias: base.alias, permisos: base.permisos, ultimaConexion: 'Hoy', estado: 'Activo', foto: cur.foto || null }))
          guardarEnSupabase(supabase.from('perfil').insert(base))
        }
        cargarConteos()
      } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) }
    })()
  }, [user])

  useEffect(() => {
    if (!supabase || !user) return
    let timer = null
    const limpiar = suscribirRealtime(['ventas', 'gastos', 'movimientos'], () => { clearTimeout(timer); timer = setTimeout(cargarConteos, 700) })
    return () => { clearTimeout(timer); limpiar() }
  }, [user])

  const asegurarIdPerfil = async () => {
    if (!supabase) return perfil.id || null
    try {
      // La fila manda: se busca por id_miembro (nunca se asume un id de otro usuario)
      const { data: fila, error } = await supabase.from('perfil').select('id').eq('id_miembro', user).maybeSingle()
      if (!error && fila?.id) {
        if (fila.id !== perfil.id) setPerfil((cur) => ({ ...cur, id: fila.id }))
        return fila.id
      }
      if (!error && !fila && perfil.id) return perfil.id
      const { data: maxRows } = await supabase.from('perfil').select('id').order('id', { ascending: false }).limit(1)
      const nuevoId = ((maxRows && maxRows[0]?.id) || 0) + 1
      setPerfil((cur) => ({ ...cur, id: nuevoId }))
      return nuevoId
    } catch { return perfil.id || null }
  }

  const subirFoto = async (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setErr('El archivo debe ser una imagen.'); e.target.value = ''; return }
    if (file.size > 5 * 1024 * 1024) { setErr('La foto no puede superar los 5 MB.'); e.target.value = ''; return }
    e.target.value = ''
    tocadoRef.current = true
    let fotoFinal = null
    // Camino principal: Supabase Storage (URL pública chica y permanente)
    if (supabase) {
      try {
        const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png'
        const path = `perfil-${user || 'user'}-${Date.now()}.${ext}`
        const { error: errSubida } = await supabase.storage.from('fotos').upload(path, file, { contentType: file.type, upsert: true })
        if (errSubida) throw errSubida
        const { data } = supabase.storage.from('fotos').getPublicUrl(path)
        fotoFinal = data.publicUrl
      } catch (err) {
        console.warn('Supabase Storage: usando foto local de respaldo:', err?.message || err)
      }
    }
    if (!fotoFinal) {
      fotoFinal = await new Promise((res) => {
        const reader = new FileReader()
        reader.onload = () => res(reader.result)
        reader.readAsDataURL(file)
      })
    }
    setPerfil((cur) => ({ ...cur, foto: fotoFinal }))
    setErr('')
    if (!supabase) { try { localStorage.setItem(`hr_foto_perfil_${user}`, fotoFinal) } catch {} }
    onFotoChange?.(fotoFinal)
    if (supabase) {
      const idFila = await asegurarIdPerfil()
      if (idFila) {
        const { error: errUp } = await supabase.from('perfil').upsert({ id: idFila, id_miembro: user, foto: fotoFinal }, { onConflict: 'id_miembro' })
        if (errUp) console.warn('Supabase perfil.foto:', errUp.message)
      }
    }
  }

  const quitarFoto = async () => {
    tocadoRef.current = true
    setPerfil((cur) => ({ ...cur, foto: null }))
    if (!supabase) { try { localStorage.removeItem(`hr_foto_perfil_${user}`) } catch {} }
    onFotoChange?.(null)
    if (supabase) {
      const idFila = await asegurarIdPerfil()
      if (idFila) {
        const { error: errUp } = await supabase.from('perfil').upsert({ id: idFila, id_miembro: user, foto: null }, { onConflict: 'id_miembro' })
        if (errUp) console.warn('Supabase perfil.foto:', errUp.message)
      }
    }
  }

  const abrirEditarPerfil = () => {
    setEditando({
      nombreCorto: perfil.nombreCorto, nombreCompleto: perfil.nombreCompleto, alias: perfil.alias,
      correo: perfil.correo, discord: perfil.discord, fechaIngreso: perfil.fechaIngreso,
      ultimaConexion: perfil.ultimaConexion, estado: perfil.estado,
    })
    setErrEdit(''); setOkEdit(false)
  }

  const guardarPerfil = async (e) => {
    e.preventDefault()
    if (!editando.nombreCorto.trim()) return setErrEdit('Escribe el nombre visible.')
    if (!editando.nombreCompleto.trim()) return setErrEdit('Escribe el nombre completo.')
    tocadoRef.current = true
    const datos = {
      nombreCorto: editando.nombreCorto.trim(), nombreCompleto: editando.nombreCompleto.trim(),
      alias: editando.alias.trim(), discord: editando.discord.trim(),
      fechaIngreso: editando.fechaIngreso.trim(),
      ultimaConexion: editando.ultimaConexion.trim(), estado: editando.estado,
    }
    setPerfil((cur) => ({ ...cur, ...datos }))
    if (supabase) {
      const idFila = await asegurarIdPerfil()
      if (idFila) {
        const { error: errUp } = await supabase.from('perfil').upsert({ id: idFila, id_miembro: user, nombre_corto: datos.nombreCorto, nombre_completo: datos.nombreCompleto, alias: datos.alias, discord: datos.discord, fecha_ingreso: datos.fechaIngreso, ultima_conexion: datos.ultimaConexion, estado: datos.estado }, { onConflict: 'id_miembro' })
        if (errUp) console.warn('Supabase perfil:', errUp.message)
      }
    }
    setEditando(null); setOkEdit(true)
  }

  const guardarPassword = async (e) => {
    e.preventDefault()
    const { actual, nueva, confirmar } = canForm
    if (!actual || !nueva || !confirmar) return setErrCan('Completa todos los campos.')
    if (nueva.length < 4) return setErrCan('La nueva contraseña debe tener al menos 4 caracteres.')
    if (nueva !== confirmar) return setErrCan('Las contraseñas nuevas no coinciden.')
    let passOk = false
    if (supabase) {
      try {
        const { data, error } = await supabase.from('usuarios').select('password').eq('id_miembro', user).maybeSingle()
        if (!error && data) passOk = data.password === actual
        else passOk = actual === '1234'
      } catch { passOk = actual === '1234' }
    } else passOk = actual === '1234'
    if (!passOk) return setErrCan('La contraseña actual no es correcta.')
    tocadoRef.current = true
    if (supabase) await guardarEnSupabase(supabase.from('usuarios').update({ password: nueva }).eq('id_miembro', user))
    setCambiando(false)
    setCanForm({ actual: '', nueva: '', confirmar: '' })
    setOkEdit(true)
  }

  const info = [[User, 'Nombre:', perfil.nombreCompleto], [Tag, 'Alias:', perfil.alias], [Gamepad2, 'Discord:', perfil.discord], [Calendar, 'Fecha de Ingreso:', perfil.fechaIngreso]]

  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-start gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><User className="text-hr-ink" size={46} fill="currentColor" /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Mi perfil</h1>
            <p className="mt-1 text-lg">Tu ficha de miembro, tus tarjetas y tu información personal.</p>
          </div>
          <div className="title relative mr-6 -mt-1 hidden items-center gap-2 text-[84px] leading-none text-hr-ink md:flex" style={{ transform: 'skewX(-8deg)' }}>
            <Crown className="text-hr-orange" size={56} />Heat<span className="text-hr-orange">R</span>eapers
          </div>
        </div>
      </section>

      <div className="grid grid-cols-[640fr_760fr] gap-3">
        <section className="panel flex flex-col gap-4 p-3 sm:flex-row">
          <div className="relative grid h-56 w-full shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-black bg-hr-orange sm:w-60">
            {foto
              ? <img src={foto} alt="Foto de perfil" className="h-full w-full object-cover" />
              : <User size={150} className="text-hr-ink" fill="currentColor" />}
            <button type="button" title={foto ? 'Cambiar foto' : 'Subir foto'} aria-label={foto ? 'Cambiar foto' : 'Subir foto'} onClick={() => inputFotoRef.current?.click()} className="absolute right-2 top-2 grid h-8 w-8 cursor-pointer place-items-center rounded-md bg-white"><Camera size={18} /></button>
            <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/80 px-2 py-0.5 text-sm font-bold text-white"><i className="h-3 w-3 rounded-full bg-green-500" />En Línea</span>
            {foto && <button type="button" title="Eliminar foto" aria-label="Eliminar foto" onClick={() => setConfirmandoFoto(true)} className="absolute bottom-2 right-2 grid h-8 w-8 cursor-pointer place-items-center rounded-md bg-white text-red-600"><X size={18} /></button>}
            <input ref={inputFotoRef} type="file" accept="image/*" className="sr-only" onChange={subirFoto} />
          </div>
          <div className="flex-1">
            <div className="title text-4xl normal-case">{perfil.nombreCorto}</div>
            <div className="flex items-center gap-2 text-lg">ID: {user || perfil.idMiembro} <Copy size={16} /></div>
            <span className="title mt-1 inline-flex items-center gap-1.5 rounded-lg border-2 border-black bg-hr-orange px-3 py-0.5 text-xl normal-case text-white"><Crown size={20} />{perfil.rango}</span>
            <dl className="mt-2 space-y-1.5 text-lg font-semibold">
              <div className="flex items-center gap-3"><Clock size={20} /><b>Última Conexión:</b> {perfil.ultimaConexion}</div>
              <div className="flex items-center gap-3"><User size={20} /><b>Estado:</b> <span className="rounded bg-green-200 px-2 text-hr-green">{perfil.estado}</span></div>
            </dl>
            {err && <div role="alert" className="mt-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
            <div className="mt-3 border-t-2 border-black/10 pt-2">
              <div className="flex flex-wrap items-center gap-2 text-base font-semibold">
                <Clock size={20} />
                <span>Servicio:</span>
                <span className={`rounded px-2 font-bold ${enServicio ? 'bg-green-200 text-hr-green' : 'bg-[#eee] text-black/60'}`}>{enServicio ? 'En servicio' : 'Fuera de servicio'}</span>
                {historialFich[0] && <span className="text-sm text-black/50">Último fichaje: {historialFich[0].tipo} {fmtHora(historialFich[0].fechaISO)}</span>}
              </div>
              <button type="button" onClick={fichar} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]">
                {enServicio ? <LogOut size={22} /> : <LogIn size={22} />}Fichar<span className="text-base normal-case opacity-80">· {enServicio ? 'Salir de servicio' : 'Entrar en servicio'}</span>
              </button>
            </div>
          </div>
        </section>

        <section className="panel p-3">
          <Head icon={User} right={<button type="button" title="Editar información personal" aria-label="Editar información personal" onClick={abrirEditarPerfil} className="ml-auto grid h-8 w-8 place-items-center rounded-md border-2 border-black bg-white"><Pencil size={16} /></button>}>Información personal</Head>
          {info.map(([I, l, v]) => (
            <div key={l} className="flex items-center gap-3 border-b border-black/10 py-1.5 text-base"><I size={20} /><b className="w-36">{l}</b><span>{v}</span></div>
          ))}
          <div className="flex items-center gap-3 py-1.5 text-base"><Shield size={20} /><b className="w-36">Permisos:</b>
            <span className="inline-flex items-center gap-1 rounded-lg bg-hr-orange px-4 py-0.5 text-white"><Users size={16} />{perfil.permisos}</span></div>
          <button type="button" onClick={() => { setCambiando(true); setErrCan('') }} className="title mt-2 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-[#eee] py-2 text-lg normal-case shadow-[0_2px_0_#000]"><Lock size={18} />Cambiar contraseña</button>
          {okEdit && <div role="status" className="mt-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-1.5 text-base font-bold text-hr-green">Perfil actualizado correctamente.</div>}
        </section>
      </div>

      <section className="panel grid grid-cols-4 gap-3 p-3">
        {[[Leaf, 'Cultivos Gestionados', conteos.cultivos, 'text-hr-green'], [PiggyBank, 'Gastos Registrados', conteos.gastos, 'text-hr-orange'], [Package, 'Operaciones Realizadas', conteos.operaciones, 'text-hr-orange'], [ShoppingCart, 'Ventas Realizadas', conteos.ventas, 'text-hr-orange']].map(([I, l, v, c]) => (
          <div key={l} className="chip flex items-center gap-3 rounded-xl px-3 py-2"><I className={c} size={46} fill="currentColor" fillOpacity=".3" /><div className="leading-none"><div className="text-sm font-bold">{l}</div><div className="mt-1 text-4xl font-extrabold">{v}</div></div></div>
        ))}
      </section>

      {confirmandoFoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setConfirmandoFoto(false)}>
          <div className="panel w-full max-w-sm bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center gap-2 border-b-2 border-black pb-2">
              <Trash2 className="text-red-600" size={24} />
              <h3 className="title flex-1 text-2xl normal-case">Eliminar foto</h3>
              <button type="button" onClick={() => setConfirmandoFoto(false)} aria-label="Cerrar" className="chip grid h-8 w-8 cursor-pointer place-items-center rounded-lg"><X size={18} /></button>
            </div>
            <p className="mb-3 text-lg font-semibold">¿Estás seguro de eliminar la foto de perfil? Se quitará de tu ficha y del avatar del encabezado. Podrás subir una nueva cuando quieras.</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setConfirmandoFoto(false)} className="chip title flex-1 cursor-pointer rounded-xl px-3 py-2 text-lg normal-case">Cancelar</button>
              <button type="button" onClick={async () => { setConfirmandoFoto(false); await quitarFoto() }} className="title flex-1 cursor-pointer rounded-xl border-2 border-black bg-red-600 px-3 py-2 text-lg normal-case text-white shadow-[0_2px_0_#000]"><Trash2 size={18} className="mr-1 inline" />Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}

      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditando(null)}>
          <form onSubmit={guardarPerfil} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
              <Pencil className="text-hr-orange" size={24} />
              <h3 className="title flex-1 text-2xl normal-case">Editar perfil</h3>
              <button type="button" onClick={() => setEditando(null)} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
            </div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="pf-nombreCorto">Nombre visible (ficha)</label>
            <input id="pf-nombreCorto" value={editando.nombreCorto} onChange={(e) => setEditando({ ...editando, nombreCorto: e.target.value })} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <label className="title mb-1 block text-lg normal-case" htmlFor="pf-nombreCompleto">Nombre completo</label>
            <input id="pf-nombreCompleto" value={editando.nombreCompleto} onChange={(e) => setEditando({ ...editando, nombreCompleto: e.target.value })} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <div className="mb-2 grid grid-cols-2 gap-2">
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="pf-alias">Alias</label>
                <input id="pf-alias" value={editando.alias} onChange={(e) => setEditando({ ...editando, alias: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
              </div>
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="pf-discord">Discord</label>
                <input id="pf-discord" value={editando.discord} onChange={(e) => setEditando({ ...editando, discord: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
              </div>
            </div>
            <div className="mb-2">
              <label className="title mb-1 block text-lg normal-case" htmlFor="pf-estado">Estado</label>
              <select id="pf-estado" value={editando.estado} onChange={(e) => setEditando({ ...editando, estado: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                {['Activo', 'Inactivo'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="mb-2 grid grid-cols-2 gap-2">
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="pf-ingreso">Fecha de ingreso</label>
                <input id="pf-ingreso" value={editando.fechaIngreso} onChange={(e) => setEditando({ ...editando, fechaIngreso: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
              </div>
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="pf-ultima">Última conexión</label>
                <input id="pf-ultima" value={editando.ultimaConexion} onChange={(e) => setEditando({ ...editando, ultimaConexion: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
              </div>
            </div>
            {errEdit && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{errEdit}</div>}
            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Check size={22} />Guardar cambios</button>
          </form>
        </div>
      )}

      {cambiando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setCambiando(false)}>
          <form onSubmit={guardarPassword} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
              <Lock className="text-hr-orange" size={24} />
              <h3 className="title flex-1 text-2xl normal-case">Cambiar contraseña</h3>
              <button type="button" onClick={() => setCambiando(false)} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
            </div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="can-actual">Contraseña actual</label>
            <input id="can-actual" type="password" value={canForm.actual} onChange={(e) => setCanForm({ ...canForm, actual: e.target.value })} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <label className="title mb-1 block text-lg normal-case" htmlFor="can-nueva">Nueva contraseña</label>
            <input id="can-nueva" type="password" value={canForm.nueva} onChange={(e) => setCanForm({ ...canForm, nueva: e.target.value })} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <label className="title mb-1 block text-lg normal-case" htmlFor="can-confirmar">Confirmar nueva contraseña</label>
            <input id="can-confirmar" type="password" value={canForm.confirmar} onChange={(e) => setCanForm({ ...canForm, confirmar: e.target.value })} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            {errCan && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{errCan}</div>}
            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Check size={22} />Guardar contraseña</button>
          </form>
        </div>
      )}
    </main>
  )
}
