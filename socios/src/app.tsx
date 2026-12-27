// La app completa: quién entró, qué puede ver y en qué pantalla está.
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { primerNombre } from '../compartido/reglas.ts'
import type { Accion, Cliente } from './cliente.ts'
import { Fallo } from './cliente.ts'
import { CrearCuenta, Entrar, Marca, SinRed } from './entrar.tsx'
import { EquipoApp, pestanas } from './equipo.tsx'
import logo from './logo.png'
import { PESTANAS, Socio } from './socio.tsx'
import { PUESTOS } from './textos.ts'
import { AppCtx, Boton, Cargando, Espera, Icono, useApp, usePide, type App as Ctx, type Nombre } from './ui.tsx'

interface Props {
  cli: Cliente
  /** Con qué intención llegó: a probar, a inscribirse o de regreso de pagar. */
  motivo?: string | null
  conHash?: boolean
  nombre?: string
  extra?: ReactNode
}
const deHash = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/')[0] ?? ''

export function App({ cli, motivo = null, conHash, nombre = 'Área de socios', extra }: Props) {
  const [ruta, setRuta] = useState(() => (conHash ? deHash() : '')), [capa, setCapa] = useState<HTMLElement | null>(null), [dentro, setDentro] = useState<boolean | null>(null)
  const [aviso, setAviso] = useState<{ n: number; texto: string; malo: boolean } | null>(null), n = useRef(0)
  useEffect(() => { let vivo = true; void cli.sesion().then((si) => { if (vivo) setDentro(si) }); return () => { vivo = false } }, [cli])
  useEffect(() => { if (!conHash) return; const f = () => setRuta(deHash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [conHash])
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), Math.max(4000, aviso.texto.length * 75)); return () => clearTimeout(t) }, [aviso])

  const avisar = useCallback((texto: string, malo = false) => setAviso(texto ? { n: ++n.current, texto, malo } : null), [])
  const ir = useCallback((r: string) => { if (conHash) location.hash = '/' + r; setRuta(r) }, [conHash])
  const sal = useCallback(async () => { await cli.sal(); ir(''); setDentro(false) }, [cli, ir])
  const intenta = useCallback(async <T,>(f: () => Promise<T> | T) => {
    try { return await f() } catch (e) {
      if (!(e instanceof Fallo)) console.error(e)
      avisar(e instanceof Fallo ? e.message : 'Algo falló. Intenta otra vez.', true)
      if (e instanceof Fallo && e.codigo === 'entra') setDentro(false)
      return undefined
    }
  }, [avisar])
  const ctx = useMemo<Ctx>(() => ({ cli, ruta, ir, avisar, intenta, capa, sal }), [cli, ruta, ir, avisar, intenta, capa, sal])
  return (
    <AppCtx.Provider value={ctx}>
      <div className="app" role="region" aria-label={nombre}>
        {dentro === null ? <div className="marco solo"><Cargando /></div> : dentro ? <Dentro motivo={motivo} fuera={() => setDentro(false)} /> : <Fuera><Entrar motivo={motivo} entro={() => setDentro(true)} /></Fuera>}
        <div className="capa" ref={setCapa}>{extra}</div>
        <div className="avisos" role="status" aria-live="polite">{aviso && <p key={aviso.n} className={aviso.malo ? 'malo' : ''}>{aviso.texto}</p>}</div>
      </div>
    </AppCtx.Provider>
  )
}
const Fuera = ({ children }: { children: ReactNode }) => <div className="marco solo"><header className="barra"><Marca src={logo} /></header><main>{children}</main></div>

function Dentro({ motivo, fuera }: { motivo: string | null; fuera: () => void }) {
  const { cli, ruta, ir, avisar } = useApp(), x = usePide('miCuenta'), c = x.dato, [elegida, setElegida] = useState<string | null>(null), [como, setComo] = useState<'equipo' | 'socio'>('equipo'), principal = useRef<HTMLElement>(null), primera = useRef(true)
  const enLinea = useSyncExternalStore(cli.red.suscribe, cli.red.hay)
  useEffect(() => { if (x.error?.codigo === 'entra') fuera() }, [x.error, fuera])
  // De regreso de pagar: el aviso de Stripe tarda unos segundos en llegar.
  useEffect(() => {
    const textos: Record<string, string> = { pago: 'Recibimos tu pago. En unos segundos se ve en tu cuenta.', oxxo: 'Tu ficha de OXXO está lista. Al pagarla, tu plan se activa solo.', despues: 'No se hizo ningún cobro. Puedes pagar cuando quieras.', tarjeta: 'Tu tarjeta quedó guardada.' }
    if (!motivo || !textos[motivo]) return
    avisar(textos[motivo])
    if (motivo === 'inscribirme') ir('pagos')
  }, [motivo, avisar, ir])
  useEffect(() => {
    if (primera.current) { primera.current = false; return }
    principal.current?.scrollTo(0, 0)
    principal.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
  }, [ruta, elegida, como])
  if (!c) return <Fuera><Espera {...x} /></Fuera>
  const modo = c.equipo && (como !== 'socio' || !c.personas.length) ? 'equipo' : 'socio'
  if (modo === 'socio' && !c.personas.length) return <Fuera><CrearCuenta correo={c.correo} listo={(id) => { setElegida(id); ir(motivo === 'inscribirme' ? 'pagos' : 'clases') }} /></Fuera>
  // Si nadie ha elegido, se abre la cuenta de quien sí entrena.
  const persona = c.personas.find((p) => p.id === elegida) ?? c.personas.find((p) => p.estatus !== 'prueba') ?? c.personas.at(-1)!
  const menu: readonly { r: string; n: string; i: Nombre }[] = modo === 'equipo' ? pestanas(c.equipo!.rol) : PESTANAS, activa = menu.some((m) => m.r === ruta) ? ruta : modo === 'equipo' ? menu[0]!.r : ''
  return (
    <div className={`marco ${modo}`}>
      <header className="barra">
        <button type="button" className="alinicio" onClick={() => ir('')} aria-label="Ir al inicio"><Marca src={logo} /></button>
        <div className="barra-d">
          {modo === 'socio' && cli.tienda && <a className="b b-texto b-ch" href={cli.tienda}>Tienda</a>}
          {c.equipo && c.personas.length > 0 && <Boton tipo="texto" chico hace={() => { setComo(modo === 'equipo' ? 'socio' : 'equipo'); ir('') }}>{modo === 'equipo' ? 'Mi cuenta' : 'Equipo'}</Boton>}
          {modo === 'equipo' ? <><span className="puesto">{PUESTOS[c.equipo!.rol]}</span><SalirEquipo nombre={c.equipo!.nombre} /></> : <button type="button" className="yo" onClick={() => ir('perfil')} aria-current={ruta === 'perfil' ? 'page' : undefined}><Icono n="persona" />{primerNombre(persona.nombre)}</button>}
        </div>
      </header>
      <nav className="menu" aria-label="Secciones">{menu.map((m) => <button key={m.r} type="button" aria-current={activa === m.r && ruta !== 'perfil' ? 'page' : undefined} onClick={() => ir(m.r)}><Icono n={m.i} /><span>{m.n}</span></button>)}</nav>
      <main ref={principal}>
        {!enLinea && <SinRed />}
        {modo === 'socio' && c.personas.length > 1 && <div className="chips familia" role="group" aria-label="De quién es la cuenta">{c.personas.map((p) => <button key={p.id} type="button" className="chip" aria-pressed={p.id === persona.id} onClick={() => setElegida(p.id)}>{primerNombre(p.nombre)}</button>)}</div>}
        {modo === 'equipo' ? <EquipoApp yo={c.equipo!} /> : <Socio persona={persona.id} />}
      </main>
    </div>
  )
}
function SalirEquipo({ nombre }: { nombre: string }) {
  const { sal } = useApp()
  return <button type="button" className="yo" onClick={() => void sal()} aria-label={`${nombre}. Cerrar sesión`}>{primerNombre(nombre)}<Icono n="salir" /></button>
}
export type { Accion }
