import { useEffect, useRef, useState } from 'react'
import { supabase, guardarEnSupabase, suscribirRealtime } from './supabaseClient.js'
import { Users, UserPlus, Trash2, Search, ShieldCheck, Crown, CheckCircle2, Pencil, Check, X, ChevronLeft, ChevronRight } from 'lucide-react'

const DEMO = [
  { id_miembro: 'HRP001', nombre: 'Sergio Vásquez', rol: 'admin', password: '1234', rango: 'Leader' },
  { id_miembro: 'HRP014', nombre: 'Mara', rol: 'miembro', password: '1234', rango: 'Capitana' },
  { id_miembro: 'HRP007', nombre: 'Dante', rol: 'miembro', password: '1234', rango: 'Soldado' },
  { id_miembro: 'HRP022', nombre: 'Luna', rol: 'miembro', password: '1234', rango: 'Soldado' },
]
const RANGOS_DEF = ['Leader', 'Capitana', 'Soldado', 'Miembro']

const Stat = ({ icon: I, l, v, c = 'text-hr-orange' }) => (
  <div className="chip flex items-center gap-2 rounded-xl px-3 py-2">
    <I className={c} size={36} strokeWidth={2.5} />
    <div className="leading-none"><div className="text-[15px] font-semibold">{l}</div><div className="text-[26px] font-extrabold">{v}</div></div>
  </div>
)
const Head = ({ icon: I, children, sub }) => (
  <h2 className="title mb-2 flex items-center gap-2 text-2xl"><I className="text-hr-orange" size={22} />{children}
    {sub && <span className="text-sm normal-case not-italic font-semibold">{sub}</span>}</h2>
)
const iniciales = (nombre) => (nombre || '?').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()

export default function Usuarios({ userActual = '', alCambiarMiId }) {
  const [lista, setLista] = useState(DEMO)
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [form, setForm] = useState({ id: '', nombre: '', rol: 'miembro', rango: 'Soldado', password: '' })
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)
  const [okEdit, setOkEdit] = useState(false)
  const [editando, setEditando] = useState(null)
  const [errEdit, setErrEdit] = useState('')
  const [rangos, setRangos] = useState(RANGOS_DEF)
  const [nuevoRango, setNuevoRango] = useState('')
  const [errRango, setErrRango] = useState('')
  const [okRango, setOkRango] = useState(false)
  const tocadoRef = useRef(false)

  const cargarUsuarios = async (forzar = false) => {
    if (!supabase) return
    try {
      const { data, error } = await supabase.from('usuarios').select('*').order('id_miembro', { ascending: true })
      if (!error && data) {
        if (data.length) {
          if (!tocadoRef.current || forzar) setLista(data.map((r) => ({ id_miembro: r.id_miembro, nombre: r.nombre, rol: r.rol === 'admin' ? 'admin' : 'miembro', password: r.password || '', rango: r.rango || '' })))
        } else if (!forzar) {
          guardarEnSupabase(supabase.from('usuarios').insert(DEMO.map((u) => ({ id_miembro: u.id_miembro, nombre: u.nombre, rol: u.rol, password: u.password, rango: u.rango }))))
        }
      }
    } catch (e) { console.warn('Supabase sin conexión:', e?.message || e) }
  }
  useEffect(() => { cargarUsuarios() }, [])

  // Rangos creados por el admin (tabla `rangos` en la base; sin respaldo local)
  const cargarRangos = async () => {
    if (!supabase) return
    try {
      const { data, error } = await supabase.from('rangos').select('nombre').order('creado', { ascending: true })
      if (!error && data && data.length) setRangos(data.map((r) => r.nombre).filter(Boolean))
    } catch {}
  }
  useEffect(() => { cargarRangos() }, [])
  useEffect(() => {
    if (!supabase) return
    let timer = null
    const limpiar = suscribirRealtime(['usuarios', 'rangos'], () => { clearTimeout(timer); timer = setTimeout(() => { cargarUsuarios(true); cargarRangos() }, 500) })
    return () => { clearTimeout(timer); limpiar() }
  }, [])

  const crearRango = async (e) => {
    e.preventDefault()
    const nombre = nuevoRango.trim().replace(/\s+/g, ' ')
    if (!nombre) return setErrRango('Escribe el nombre del rango.')
    if (nombre.length > 30) return setErrRango('El rango no puede superar los 30 caracteres.')
    if (rangos.some((r) => r.toLowerCase() === nombre.toLowerCase())) return setErrRango('Ese rango ya existe.')
    const previo = rangos
    setRangos((cur) => [...cur, nombre])
    setNuevoRango(''); setErrRango(''); setOkRango(true); setTimeout(() => setOkRango(false), 3000)
    if (supabase) {
      const { error } = await supabase.from('rangos').insert({ nombre })
      if (error) { console.warn('Supabase rangos:', error.message); setRangos(previo); setOkRango(false); setErrRango('No se pudo guardar el rango en la base. Revisa tu conexión e inténtalo de nuevo.') }
    }
  }

  const eliminarRango = async (nombre) => {
    if (rangos.length <= 1) return setErrRango('Debe quedar al menos un rango.')
    const previo = rangos
    const resto = rangos.filter((r) => r !== nombre)
    setRangos(resto)
    setForm((cur) => (cur.rango === nombre ? { ...cur, rango: resto[0] } : cur))
    setEditando((cur) => (cur && cur.rango === nombre ? { ...cur, rango: resto[0] } : cur))
    setErrRango(''); setOkRango(false)
    if (supabase) {
      const { error } = await supabase.from('rangos').delete().eq('nombre', nombre)
      if (error) { console.warn('Supabase rangos:', error.message); setRangos(previo); setErrRango('No se pudo eliminar el rango de la base. Revisa tu conexión e inténtalo de nuevo.') }
    }
  }

  const admins = lista.filter((u) => u.rol === 'admin').length
  const filtrados = lista.filter((u) => {
    const q = busqueda.trim().toLowerCase()
    return !q || u.id_miembro.toLowerCase().includes(q) || u.nombre.toLowerCase().includes(q)
  })
  const POR_PAGINA = 10
  const totalPag = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA))
  const pagActual = Math.min(pagina, totalPag)
  const desde = (pagActual - 1) * POR_PAGINA
  const paginados = filtrados.slice(desde, desde + POR_PAGINA)

  const crear = (e) => {
    e.preventDefault()
    const id = form.id.trim().toUpperCase()
    if (!id) return setErr('Escribe el ID de miembro.')
    if (!form.nombre.trim()) return setErr('Escribe el nombre.')
    if (!form.password) return setErr('Escribe la contraseña inicial.')
    if (lista.some((u) => u.id_miembro === id)) return setErr(`Ya existe un usuario con el ID ${id}.`)
    tocadoRef.current = true
    const nuevo = { id_miembro: id, nombre: form.nombre.trim(), rol: form.rol, rango: form.rango, password: form.password }
    setLista([...lista, nuevo])
    if (supabase) guardarEnSupabase(supabase.from('usuarios').insert(nuevo))
    setErr(''); setOk(true)
    setForm({ id: '', nombre: '', rol: 'miembro', rango: 'Soldado', password: '' })
  }

  const cambiarRol = (u, nuevoRol) => {
    if (u.rol === 'admin' && nuevoRol === 'miembro' && admins <= 1) return setErr('Debe quedar al menos un administrador.')
    tocadoRef.current = true
    setErr(''); setOk(false)
    setLista((cur) => cur.map((x) => (x.id_miembro === u.id_miembro ? { ...x, rol: nuevoRol } : x)))
    if (supabase) guardarEnSupabase(supabase.from('usuarios').update({ rol: nuevoRol }).eq('id_miembro', u.id_miembro))
  }

  const eliminar = (u) => {
    if (u.id_miembro === userActual) return setErr('No podés eliminar tu propio usuario.')
    if (u.rol === 'admin' && admins <= 1) return setErr('Debe quedar al menos un administrador.')
    if (!window.confirm(`¿Eliminar al usuario ${u.id_miembro} (${u.nombre})?`)) return
    tocadoRef.current = true
    setErr(''); setOk(false)
    setLista((cur) => cur.filter((x) => x.id_miembro !== u.id_miembro))
    if (supabase) guardarEnSupabase(supabase.from('usuarios').delete().eq('id_miembro', u.id_miembro))
  }

  const abrirEditar = (u) => {
    setEditando({ originalId: u.id_miembro, id: u.id_miembro, nombre: u.nombre, rol: u.rol, rango: u.rango || 'Soldado', password: '' })
    setErrEdit(''); setOkEdit(false)
  }

  const guardarEdicion = (e) => {
    e.preventDefault()
    const nuevoId = editando.id.trim().toUpperCase()
    if (!nuevoId) return setErrEdit('Escribe el ID de miembro.')
    if (!editando.nombre.trim()) return setErrEdit('Escribe el nombre.')
    if (nuevoId !== editando.originalId && lista.some((x) => x.id_miembro === nuevoId)) return setErrEdit(`Ya existe un usuario con el ID ${nuevoId}.`)
    const actual = lista.find((x) => x.id_miembro === editando.originalId)
    if (actual.rol === 'admin' && editando.rol === 'miembro' && admins <= 1) return setErrEdit('Debe quedar al menos un administrador.')
    const actualizado = { id_miembro: nuevoId, nombre: editando.nombre.trim(), rol: editando.rol, rango: editando.rango, password: editando.password ? editando.password : actual.password }
    tocadoRef.current = true
    setLista((cur) => cur.map((x) => (x.id_miembro === editando.originalId ? actualizado : x)))
    if (editando.originalId === userActual && nuevoId !== editando.originalId) alCambiarMiId?.(nuevoId)
    if (supabase) guardarEnSupabase(supabase.from('usuarios').update(actualizado).eq('id_miembro', editando.originalId))
    setEditando(null); setOkEdit(true)
  }

  return (
    <main className="flex-1 space-y-3 p-3">
      <section className="panel p-3">
        <div className="flex items-center gap-4">
          <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Users className="text-hr-ink" size={44} /></div>
          <div className="flex-1">
            <h1 className="title text-5xl leading-none">Usuarios</h1>
            <p className="mt-1 text-lg">Creá miembros, asignales el rol y administrá quién entra a la app.</p>
          </div>
          <Stat icon={Users} l="Usuarios" v={String(lista.length)} />
          <Stat icon={ShieldCheck} l="Administradores" v={String(admins)} />
          <Stat icon={UserPlus} l="Miembros" v={String(lista.length - admins)} c="text-hr-green" />
        </div>
      </section>

      <section className="panel p-3">
        <div className="mb-2 flex items-center gap-2">
          <Head icon={Users}>Usuarios registrados</Head>
          <div className="chip ml-auto flex w-64 items-center gap-2 px-3 py-1 text-black/50">
            <Search size={18} className="text-black" />
            <input id="usu-buscar" value={busqueda} onChange={(e) => { setBusqueda(e.target.value); setPagina(1) }} placeholder="Buscar por ID o nombre..." className="w-full bg-transparent text-base font-semibold text-black outline-none placeholder:text-black/40" />
          </div>
        </div>
        <div className="grid gcols-usu gap-2 border-b-2 border-black/20 px-2 pb-1 text-sm font-bold uppercase tracking-wide">
          <span>Usuario</span><span>Rol</span><span>Rango</span><span>Contraseña</span><span className="text-right">Acciones</span>
        </div>
        {paginados.map((u) => (
          <div key={u.id_miembro} className="grid gcols-usu items-center gap-2 border-b border-black/10 px-2 py-1.5 text-base font-semibold">
            <span className="flex min-w-0 items-center gap-2">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-black bg-hr-orange text-lg font-extrabold text-white">{iniciales(u.nombre)}</span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate font-bold">{u.nombre}</span>
                <span className="block text-sm text-black/60">{u.id_miembro}{u.id_miembro === userActual ? ' · vos' : ''}</span>
              </span>
            </span>
            <span>
              <select aria-label={`Rol de ${u.id_miembro}`} value={u.rol} onChange={(e) => cambiarRol(u, e.target.value)}
                className="chip rounded-lg bg-white px-2 py-1 text-base font-bold outline-none disabled:opacity-50">
                <option value="admin">Admin</option>
                <option value="miembro">Miembro</option>
              </select>
            </span>
            <span className="flex items-center gap-1 text-black/70">{u.rol === 'admin' && <Crown size={16} className="text-hr-orange" />}{u.rango || '—'}</span>
            <span className="text-black/50">••••••</span>
            <span className="flex justify-end gap-1">
              <button type="button" title={`Editar usuario ${u.id_miembro}`} aria-label={`Editar usuario ${u.id_miembro}`}
                onClick={() => abrirEditar(u)} className="chip grid h-9 w-9 place-items-center rounded-lg text-hr-orange"><Pencil size={17} /></button>
              <button type="button" title={`Eliminar usuario ${u.id_miembro}`} aria-label={`Eliminar usuario ${u.id_miembro}`} disabled={u.id_miembro === userActual}
                onClick={() => eliminar(u)} className="chip grid h-9 w-9 place-items-center rounded-lg text-red-600 disabled:opacity-40"><Trash2 size={17} /></button>
            </span>
          </div>
        ))}
        {filtrados.length === 0 && <p className="py-8 text-center text-black/50">No hay usuarios que coincidan con la búsqueda.</p>}
        {filtrados.length > 0 && (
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
        )}
        {err && <div role="alert" className="mt-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{err}</div>}
        {ok && <div role="status" className="mt-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-1.5 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Usuario creado. Ya puede ingresar con su ID y contraseña.</div>}
        {okEdit && <div role="status" className="mt-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-1.5 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Usuario actualizado correctamente.</div>}
      </section>

      <section className="panel p-3">
        <Head icon={UserPlus}>Crear usuario</Head>
        <form onSubmit={crear}>
          <div className="grid grid-cols-[0.8fr_1.2fr_0.8fr_0.8fr_1fr_auto] items-end gap-2">
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="usu-id">ID de miembro</label>
              <input id="usu-id" value={form.id} onChange={(e) => { setForm({ ...form, id: e.target.value }); setErr(''); setOk(false) }} placeholder="Ej: HRP015" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="usu-nombre">Nombre</label>
              <input id="usu-nombre" value={form.nombre} onChange={(e) => { setForm({ ...form, nombre: e.target.value }); setErr(''); setOk(false) }} placeholder="Ej: Tomás" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="usu-rol">Rol</label>
              <select id="usu-rol" value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                <option value="miembro">Miembro</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="usu-rango">Rango</label>
              <select id="usu-rango" value={form.rango} onChange={(e) => setForm({ ...form, rango: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                {rangos.map((r) => <option key={r} value={r}>{r}</option>)}
                {form.rango && !rangos.includes(form.rango) && <option value={form.rango}>{form.rango}</option>}
              </select>
            </div>
            <div>
              <label className="title mb-1 block text-lg normal-case" htmlFor="usu-pass">Contraseña</label>
              <input id="usu-pass" type="text" value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); setErr(''); setOk(false) }} placeholder="1234" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            </div>
            <button type="submit" className="title flex items-center gap-2 rounded-xl border-2 border-black bg-hr-orange px-4 py-2.5 text-lg normal-case text-white shadow-[0_3px_0_#000]"><UserPlus size={20} />Crear usuario</button>
          </div>
        </form>
        <p className="mt-2 text-sm text-black/50">El rol Admin puede hacer todo. El rol Miembro tiene los permisos limitados definidos (sin acciones en Banco ni edición en Precios).</p>
      </section>

      <section className="panel p-3">
        <Head icon={Crown}>Rangos de la organización</Head>
        <p className="mb-2 text-sm text-black/50">Estos rangos aparecen en el desplegable al crear o editar un usuario. Solo los administradores pueden crearlos y cambiarlos.</p>
        <form onSubmit={crearRango} className="mb-3 flex flex-wrap items-end gap-2">
          <div className="min-w-64 flex-1">
            <label className="title mb-1 block text-lg normal-case" htmlFor="usu-rango-nuevo">Nuevo rango</label>
            <input id="usu-rango-nuevo" value={nuevoRango} onChange={(e) => { setNuevoRango(e.target.value); setErrRango(''); setOkRango(false) }} placeholder="Ej: Lugarteniente" className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
          </div>
          <button type="submit" className="title flex items-center gap-2 rounded-xl border-2 border-black bg-hr-orange px-4 py-2.5 text-lg normal-case text-white shadow-[0_3px_0_#000]"><Crown size={20} />Crear rango</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {rangos.map((r) => (
            <span key={r} className="chip flex items-center gap-1.5 rounded-full px-3 py-1 text-base font-bold">{r}<button type="button" onClick={() => eliminarRango(r)} aria-label={`Eliminar rango ${r}`} title={`Eliminar rango ${r}`} className="cursor-pointer text-red-600"><X size={15} /></button></span>
          ))}
        </div>
        {errRango && <div role="alert" className="mt-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{errRango}</div>}
        {okRango && <div role="status" className="mt-2 flex items-center gap-2 rounded-lg border-2 border-hr-green bg-green-100 px-3 py-1.5 text-base font-bold text-hr-green"><CheckCircle2 size={18} />Rango creado. Ya aparece en el desplegable al crear usuario.</div>}
      </section>

      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditando(null)}>
          <form onSubmit={guardarEdicion} className="panel w-full max-w-md bg-[#f2f2f2] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center gap-2 border-b-2 border-black pb-2">
              <Pencil className="text-hr-orange" size={24} />
              <h3 className="title flex-1 text-2xl normal-case">Editar usuario {editando.originalId}</h3>
              <button type="button" onClick={() => setEditando(null)} aria-label="Cerrar" className="chip grid h-8 w-8 place-items-center rounded-lg"><X size={18} /></button>
            </div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="edit-id">ID de miembro</label>
            <input id="edit-id" value={editando.id} onChange={(e) => setEditando({ ...editando, id: e.target.value })} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <label className="title mb-1 block text-lg normal-case" htmlFor="edit-nombre">Nombre</label>
            <input id="edit-nombre" value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            <div className="mb-2 grid grid-cols-2 gap-2">
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="edit-rol">Rol</label>
                <select id="edit-rol" value={editando.rol} onChange={(e) => setEditando({ ...editando, rol: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                  <option value="miembro">Miembro</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="title mb-1 block text-lg normal-case" htmlFor="edit-rango">Rango</label>
                <select id="edit-rango" value={editando.rango} onChange={(e) => setEditando({ ...editando, rango: e.target.value })} className="chip w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none">
                  {rangos.map((r) => <option key={r} value={r}>{r}</option>)}
                  {editando.rango && !rangos.includes(editando.rango) && <option value={editando.rango}>{editando.rango}</option>}
                </select>
              </div>
            </div>
            <label className="title mb-1 block text-lg normal-case" htmlFor="edit-pass">Nueva contraseña</label>
            <input id="edit-pass" type="password" value={editando.password} onChange={(e) => setEditando({ ...editando, password: e.target.value })} placeholder="Dejar vacío para mantener la actual" className="chip mb-2 w-full rounded-xl bg-white px-3 py-2 text-lg font-semibold outline-none" />
            {errEdit && <div role="alert" className="mb-2 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-1.5 text-base font-bold text-red-700">{errEdit}</div>}
            <button type="submit" className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-2.5 text-2xl normal-case text-white shadow-[0_3px_0_#000]"><Check size={22} />Guardar cambios</button>
          </form>
        </div>
      )}
    </main>
  )
}
