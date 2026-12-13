import { useState } from 'react'
import { supabase } from './supabaseClient.js'
import { Crown, User, Lock, Eye, EyeOff, LogIn, ShieldCheck, Landmark, Package, Sprout, Swords } from 'lucide-react'

const feats = [[Landmark, 'Banco'], [Package, 'Inventario'], [Sprout, 'Cultivos'], [Swords, 'Gang Wars']]

// Respaldo local si Supabase no responde (misma tabla `usuarios`).
const USUARIOS_DEMO = [
  { id: 'HRP001', nombre: 'Sergio Vásquez', rol: 'admin', password: '1234', rango: 'Leader' },
  { id: 'HRP014', nombre: 'Mara', rol: 'miembro', password: '1234', rango: 'Capitana' },
  { id: 'HRP007', nombre: 'Dante', rol: 'miembro', password: '1234', rango: 'Soldado' },
  { id: 'HRP022', nombre: 'Luna', rol: 'miembro', password: '1234', rango: 'Soldado' },
]

export default function Login({ onLogin }) {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const entrarDemo = (id) => {
    const demo = USUARIOS_DEMO.find((x) => x.id === id)
    if (!demo) { setError('Ese ID de miembro no existe.'); return }
    if (demo.password !== pass) { setError('Contraseña incorrecta.'); return }
    onLogin({ user: id, rol: demo.rol, nombre: demo.nombre, rango: demo.rango || '', remember })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!user.trim() || !pass) return setError('Ingresa tu ID de miembro y tu contraseña.')
    setError('')
    const id = user.trim().toUpperCase()
    if (!supabase) { entrarDemo(id); return }
    setCargando(true)
    try {
      const { data, error: errDb } = await supabase.from('usuarios').select('*').eq('id_miembro', id).maybeSingle()
      if (!errDb && data) {
        if (data.password !== pass) { setError('Contraseña incorrecta.'); setCargando(false); return }
        onLogin({ user: id, rol: data.rol === 'admin' ? 'admin' : 'miembro', nombre: data.nombre, rango: data.rango || '', remember })
        return
      }
      if (!errDb && !data) { setError('Ese ID de miembro no existe.'); setCargando(false); return }
      setCargando(false)
      setError('Sin conexión con la base de datos. Inténtalo de nuevo.')
    } catch {
      setCargando(false)
      setError('Sin conexión con la base de datos. Inténtalo de nuevo.')
    }
  }

  return (
    <div className="relative grid min-h-[100dvh] overflow-hidden bg-[#e4e4e4] text-hr-ink lg:grid-cols-[1.15fr_1fr]">
      {/* fondo */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 bottom-0 h-[55%] w-[55%] bg-hr-orange" style={{ clipPath: 'polygon(0 35%, 100% 100%, 0 100%)' }} />
        <div className="absolute -right-10 top-0 h-[28%] w-[40%] bg-hr-ink" style={{ clipPath: 'polygon(30% 0, 100% 0, 100% 100%)' }} />
        <div className="absolute right-0 top-0 h-[28%] w-[34%] bg-hr-orange" style={{ clipPath: 'polygon(60% 0, 100% 0, 100% 70%)' }} />
        <div className="title absolute -bottom-6 left-4 select-none text-[220px] leading-none text-hr-ink/90">HRP</div>
      </div>

      {/* marca */}
      <section className="relative hidden flex-col justify-center gap-6 px-16 lg:flex">
        <div className="title flex items-center gap-3 text-hr-ink" style={{ transform: 'skewX(-8deg)' }}>
          <Crown size={84} className="text-hr-orange" fill="currentColor" />
          <span className="text-[120px] leading-[0.85]">Heat<br /><span className="text-hr-orange">R</span>eapers</span>
        </div>
        <p className="title -mt-1 text-4xl text-hr-ink">Gestión de la banda</p>
        <p className="max-w-md text-xl font-semibold">Banco, inventario, cultivos, ventas y guerras de pandillas, en un solo panel para los miembros.</p>
        <div className="flex gap-3">
          {feats.map(([I, t]) => (
            <span key={t} className="chip flex items-center gap-2 px-3 py-1.5 text-lg font-bold"><I size={20} className="text-hr-orange" />{t}</span>
          ))}
        </div>
      </section>

      {/* formulario */}
      <section className="relative z-10 grid place-items-center p-6">
        <form onSubmit={submit} className="panel w-full max-w-[460px] p-6" noValidate>
          <div className="mb-4 flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-2 border-black bg-hr-orange"><Lock className="text-hr-ink" size={36} /></div>
            <div>
              <h1 className="title text-5xl leading-none">Iniciar sesión</h1>
              <p className="text-lg">Accede al panel de la banda.</p>
            </div>
          </div>

          <label className="title mb-1 block text-xl normal-case" htmlFor="user">ID de miembro</label>
          <div className="chip mb-4 flex items-center gap-3 rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-hr-orange">
            <User size={22} className="text-hr-orange" />
            <input id="user" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" placeholder="HRP001"
              className="w-full bg-transparent text-xl font-semibold outline-none placeholder:text-black/40" />
          </div>

          <label className="title mb-1 block text-xl normal-case" htmlFor="pass">Contraseña</label>
          <div className="chip mb-3 flex items-center gap-3 rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-hr-orange">
            <Lock size={22} className="text-hr-orange" />
            <input id="pass" type={show ? 'text' : 'password'} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" placeholder="••••••••"
              className="w-full bg-transparent text-xl font-semibold outline-none placeholder:text-black/40" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{show ? <EyeOff size={22} /> : <Eye size={22} />}</button>
          </div>

          <div className="mb-4 flex items-center justify-between text-lg font-semibold">
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-5 w-5 accent-[#ff6a00]" />Recordarme</label>
            <button type="button" className="text-hr-orange-dark underline">¿Olvidaste tu contraseña?</button>
          </div>

          {error && <div role="alert" className="mb-3 rounded-lg border-2 border-red-600 bg-red-100 px-3 py-2 text-lg font-bold text-red-700">{error}</div>}

          <button type="submit" disabled={cargando} className="title flex w-full items-center justify-center gap-2 rounded-xl border-2 border-black bg-hr-orange py-3 text-3xl normal-case text-white shadow-[0_4px_0_#000] active:translate-y-0.5 active:shadow-[0_2px_0_#000] disabled:opacity-60">
            <LogIn size={26} />{cargando ? 'Ingresando...' : 'Ingresar'}
          </button>

          <p className="mt-4 flex items-center justify-center gap-2 text-base font-semibold text-black/70"><ShieldCheck size={18} />Acceso solo para miembros autorizados · Temporada T6</p>
        </form>
      </section>
    </div>
  )
}
