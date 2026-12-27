// Piezas que comparten todas las pantallas.
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import type { Cuenta, Panel, Permisos } from '../compartido/tipos.ts'
import { Fallo, type Accion, type Cliente, type Dato } from './cliente.ts'
import { toque } from './nativo.ts'

// ---------- Lo que cualquier pantalla puede usar ----------
export interface App {
  cli: Cliente
  cuenta: Cuenta | null
  /** Para quién se ve la app: uno mismo o uno de sus hijos. */
  persona: string
  elige: (persona: string) => void
  ruta: string
  ir: (ruta: string) => void
  atras: () => void
  /** Un mensaje corto abajo. */
  avisa: (mensaje: string) => void
  hoy: string
  capa: HTMLElement | null
  sal: () => Promise<void>
}
export const AppCtx = createContext<App>(null as never)
export const useApp = () => useContext(AppCtx)
const mensajeDe = (e: unknown) => { if (e instanceof Fallo) return e.message; console.error(e); return 'Algo falló. Intenta otra vez.' }

/** Pide datos y los vuelve a pedir cuando algo cambia. Mientras llegan, enseña lo último que se vio. */
export function usePide<K extends Accion>(accion: K, mas?: Record<string, unknown> | null) {
  const { cli, persona } = useApp(), llave = JSON.stringify([accion, mas === null ? null : { ...(persona ? { persona } : {}), ...mas }]), turno = useRef(0)
  const [r, setR] = useState<{ llave: string; dato?: Dato<K>; error?: Fallo }>({ llave: '' })
  const previo = useMemo(() => { const [a, d] = JSON.parse(llave) as [K, Record<string, unknown> | null]; return d ? cli.previo(a, d) : undefined }, [llave, cli])
  const recarga = useCallback(async () => {
    const [a, d] = JSON.parse(llave) as [K, Record<string, unknown> | null]
    if (!d) return
    const mio = ++turno.current
    try { const dato = await cli.llama(a, d); if (mio === turno.current) setR({ llave, dato }) }
    catch (e) { if (mio === turno.current) setR((v) => ({ llave, ...(v.llave === llave && v.dato !== undefined ? { dato: v.dato } : {}), error: e instanceof Fallo ? e : new Fallo(mensajeDe(e), 'falla') })) }
  }, [llave, cli])
  useEffect(() => { void recarga(); const quita = cli.suscribe(() => void recarga()); return () => { quita(); turno.current++ } }, [recarga, cli])
  return { dato: r.llave === llave ? r.dato ?? previo : previo, error: r.llave === llave ? r.error : undefined, recarga }
}
/** Hace algo a nombre de la persona que se está viendo. */
export function useHaz() {
  const { cli, persona } = useApp()
  return useCallback(<K extends Accion>(accion: K, datos: Record<string, unknown> = {}) => cli.llama(accion, { ...(persona ? { persona } : {}), ...datos }), [cli, persona])
}

/** Los permisos cambian al tocarlos. Si no se pudieron guardar, regresan a como estaban. */
export function usePermisos(p: Panel) {
  const haz = useHaz(), { avisa } = useApp(), [mios, setMios] = useState<Partial<Permisos>>({})
  return {
    x: { ...p.permisos, ...mios },
    cambia: (y: Partial<Permisos>) => { setMios((v) => ({ ...v, ...y })); haz('permisos', y).catch((e) => { setMios((v) => Object.fromEntries(Object.entries(v).filter(([k]) => !(k in y)))); avisa(mensajeDe(e)) }) },
  }
}

// ---------- Iconos ----------
const TRAZOS = {
  atras: 'M15 5l-7 7 7 7', sigue: 'M9 5l7 7-7 7', paloma: 'M5 12.500l4.500 4.500L19 7.500', cerrar: 'M6 6l12 12M18 6L6 18', mas: 'M12 5v14M5 12h14',
  lapiz: 'M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8.500 19zM14.500 6l3 3', camara: 'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.400a3.400 3.400 0 1 0 0-6.800 3.400 3.400 0 0 0 0 6.800z',
  micro: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3', persona: 'M12 12a3.800 3.800 0 1 0 0-7.600 3.800 3.800 0 0 0 0 7.600zM4.500 20c0-3.600 3.300-6 7.500-6s7.500 2.400 7.500 6',
  pase: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18.500 14.500h1M14.500 19h1', pin: 'M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11zM12 12.400a2.400 2.400 0 1 0 0-4.800 2.400 2.400 0 0 0 0 4.800z',
  play: 'M8 5.500v13l10.500-6.500z', alto: 'M7 7h10v10H7z', quita: 'M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7',
} as const
export type Nombre = keyof typeof TRAZOS
export const Icono = ({ n }: { n: Nombre }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={TRAZOS[n]} {...(n === 'alto' || n === 'play' ? { fill: 'currentColor' } : {})} /></svg>
const CORAZON = 'M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54z'
/** El rojo de la app es solo de los corazones. */
export function Corazones({ llenos, tope, chicos, nuevo }: { llenos: number; tope: number; chicos?: boolean; nuevo?: boolean }) {
  return (
    <div className={`corazones${chicos ? ' chicos' : ''}`} role="img" aria-label={`${llenos} de ${tope} corazones`}>
      {Array.from({ length: tope }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < llenos ? `lleno${nuevo && i === llenos - 1 ? ' nuevo' : ''}` : ''} aria-hidden="true"><path d={CORAZON} /></svg>)}
    </div>
  )
}
export const Sobre = () => <svg className="sobre" viewBox="0 0 58 42" aria-hidden="true"><rect x="1.500" y="1.500" width="55" height="39" rx="5" /><path d="M3 5l26 19L55 5" /><path className="c" transform="translate(20 16) scale(.75)" d={CORAZON} /></svg>
export const Barra = ({ de, a, va, etiqueta }: { de: number; a: number; va: number; etiqueta: string }) => (
  <div className="barra" role="progressbar" aria-label={etiqueta} aria-valuemin={de} aria-valuemax={a} aria-valuenow={Math.min(a, Math.max(de, va))}><i style={{ width: `${Math.max(0, Math.min(100, ((va - de) / (a - de)) * 100))}%` }} /></div>
)

// ---------- Botones y campos ----------
type PropsBoton = { hace?: () => unknown; tipo?: 'lleno' | 'linea' | 'liga' | 'chico'; icono?: Nombre } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onClick'>
/** Un botón que no se manda dos veces y que enseña su error. */
export function Boton({ hace, tipo = 'lleno', icono, children, className = '', disabled, ...x }: PropsBoton) {
  const { avisa } = useApp(), [va, setVa] = useState(false), vivo = useRef(true)
  useEffect(() => { vivo.current = true; return () => { vivo.current = false } }, [])
  return (
    <button type={hace ? 'button' : 'submit'} className={`b b-${tipo} ${className}`} disabled={disabled || va} aria-busy={va || undefined}
      onClick={hace && (async () => { toque(); let r: unknown; try { r = hace() } catch (e) { avisa(mensajeDe(e)); return } if (r instanceof Promise) { setVa(true); try { await r } catch (e) { avisa(mensajeDe(e)) } if (vivo.current) setVa(false) } })} {...x}>
      {icono && <Icono n={icono} />}<span>{children}</span>
    </button>
  )
}
export function Campo({ etiqueta, ayuda, ...x }: { etiqueta: string; ayuda?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return <div className="campo"><label htmlFor={id}>{etiqueta}</label><input id={id} aria-describedby={ayuda ? id + 'a' : undefined} {...x} />{ayuda && <p id={id + 'a'} className="ay">{ayuda}</p>}</div>
}
export function CampoLargo({ etiqueta, ayuda, ...x }: { etiqueta: string; ayuda?: ReactNode } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId(), r = useRef<HTMLTextAreaElement>(null)
  // Crece con lo que se escribe.
  useEffect(() => { const t = r.current; if (!t) return; const m = t.closest('main'), y = m?.scrollTop; t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; if (m && y !== undefined) m.scrollTop = y }, [x.value])
  return <div className="campo"><label htmlFor={id}>{etiqueta}</label><textarea id={id} ref={r} aria-describedby={ayuda ? id + 'a' : undefined} {...x} />{ayuda && <p id={id + 'a'} className="ay">{ayuda}</p>}</div>
}
export function Elige({ etiqueta, valor, cambia, opciones, vacio }: { etiqueta: string; valor: string; cambia: (v: string) => void; opciones: readonly string[]; vacio?: string }) {
  const id = useId()
  return <div className="campo"><label htmlFor={id}>{etiqueta}</label><select id={id} value={valor} onChange={(e) => cambia(e.target.value)}>{vacio !== undefined && <option value="">{vacio}</option>}{opciones.map((o) => <option key={o}>{o}</option>)}</select></div>
}
/** Una tarjeta que se elige: una sola de varias, o las que quieras. */
export function Opcion({ tipo, nombre, marcada, cambia, titulo, extra, children, disabled }: { tipo: 'una' | 'varias'; nombre: string; marcada: boolean; cambia: (si: boolean) => void; titulo: ReactNode; extra?: ReactNode; children?: ReactNode; disabled?: boolean }) {
  return (
    <label className={`opcion${marcada ? ' si' : ''}`}>
      <input type={tipo === 'una' ? 'radio' : 'checkbox'} name={nombre} checked={marcada} disabled={disabled} onChange={(e) => { toque(); cambia(e.target.checked) }} />
      <span className="o-c"><span className="o-t"><b>{titulo}</b>{extra && <b className="o-x">{extra}</b>}</span>{children && <span className="o-n">{children}</span>}</span>
    </label>
  )
}
/** Un formulario que no se manda dos veces y enseña su error junto al botón. */
export function Forma({ manda, boton, children, pie }: { manda: () => Promise<unknown>; boton: string; children: ReactNode; pie?: ReactNode }) {
  const [va, setVa] = useState(false), [error, setError] = useState(''), vivo = useRef(true)
  useEffect(() => { vivo.current = true; return () => { vivo.current = false } }, [])
  return (
    <form className="forma" noValidate onSubmit={async (e) => {
      e.preventDefault()
      if (va) return
      toque(); setVa(true); setError('')
      try { await manda() } catch (err) { if (vivo.current) setError(mensajeDe(err)) }
      if (vivo.current) setVa(false)
    }}>
      {children}
      <div className="pie">
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="b b-lleno" disabled={va} aria-busy={va || undefined}><span>{boton}</span></button>
        {pie}
      </div>
    </form>
  )
}

// ---------- La pantalla ----------
const pasos: (() => void)[] = []
/** El botón de atrás del celular hace lo mismo que «Regresar» cuando la pantalla tiene su propio paso anterior. */
export const regresaPaso = () => { const f = pasos.at(-1); f?.(); return Boolean(f) }
export function Pantalla({ titulo, nota, derecha, regresa, children, className = '' }: { titulo: ReactNode; nota?: ReactNode; derecha?: ReactNode; regresa?: boolean | (() => void); children: ReactNode; className?: string }) {
  const { atras, ruta } = useApp(), h = useRef<HTMLHeadingElement>(null), primera = useRef(ruta), paso = useRef(regresa), propio = typeof regresa === 'function'
  paso.current = regresa
  useEffect(() => { if (!propio) return; const f = () => { if (typeof paso.current === 'function') paso.current() }; pasos.push(f); return () => { pasos.splice(pasos.indexOf(f), 1) } }, [propio])
  // Al cambiar de pantalla, quien usa lector de pantalla escucha el título nuevo.
  useEffect(() => { if (primera.current !== 'inicio' || document.activeElement !== document.body) h.current?.focus({ preventScroll: true }) }, [])
  return (
    <main className={`pantalla ${className}`}>
      {regresa && <button type="button" className="regresa" onClick={() => { toque(); if (typeof regresa === 'function') regresa(); else atras() }}><Icono n="atras" />Regresar</button>}
      <header className="cab"><div><h1 ref={h} tabIndex={-1}>{titulo}</h1>{nota && <p className="nota">{nota}</p>}</div>{derecha}</header>
      {children}
    </main>
  )
}
export const Cargando = () => <p className="cargando" role="status">Cargando…</p>
/** Lo que se ve mientras llegan los datos o cuando no llegaron. */
export function Espera({ error, recarga }: { error: Fallo | undefined; recarga: () => unknown }) {
  return error ? <div className="vacio"><p>{error.message}</p><Boton tipo="linea" hace={recarga}>Intentar otra vez</Boton></div> : <Cargando />
}
/** Sin internet se ve lo último que se guardó, y se dice. */
export const SinRed = ({ error }: { error: Fallo | undefined }) => error ? <p className="sinred" role="status">{error.codigo === 'red' ? 'No hay internet. Esto es lo último que vimos.' : error.message}</p> : null

// ---------- La hoja que sube desde abajo ----------
const abiertas: (() => void)[] = []
/** El botón de atrás del celular cierra primero la hoja que esté abierta. */
export const cierraHoja = () => { const f = abiertas.at(-1); f?.(); return Boolean(f) }
export function Hoja({ titulo, cierra, children }: { titulo: string; cierra: () => void; children: ReactNode }) {
  const { capa } = useApp(), velo = useRef<HTMLDivElement>(null), id = useId(), cerrar = useRef(cierra)
  cerrar.current = cierra
  useEffect(() => {
    const v = velo.current, f = () => cerrar.current()
    if (!v || !capa) return
    abiertas.push(f)
    const antes = document.activeElement as HTMLElement | null, otros = [...(capa.parentElement?.children ?? []), ...capa.children].filter((n) => n !== capa && n !== v && !n.hasAttribute('inert') && !n.classList.contains('avisos'))
    for (const n of otros) n.setAttribute('inert', '')
    v.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    return () => { abiertas.splice(abiertas.indexOf(f), 1); for (const n of otros) n.removeAttribute('inert'); antes?.focus({ preventScroll: true }) }
  }, [capa])
  if (!capa) return null
  return createPortal(
    <div className="velo" ref={velo} onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar.current() }} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar.current() } }}>
      <div className="hoja" role="dialog" aria-modal="true" aria-labelledby={id}>
        <header><h2 id={id} tabIndex={-1}>{titulo}</h2><button type="button" className="cierra" aria-label="Cerrar" onClick={() => cerrar.current()}><Icono n="cerrar" /></button></header>
        <div className="hoja-c">{children}</div>
      </div>
    </div>, capa)
}
/** Un renglón que lleva a otra pantalla. */
export const Renglon = ({ titulo, nota, hace, icono = 'sigue' }: { titulo: string; nota?: ReactNode; hace: () => unknown; icono?: Nombre }) => <button type="button" className="renglon" onClick={() => { toque(); void hace() }}><span><b>{titulo}</b>{nota && <small>{nota}</small>}</span><Icono n={icono} /></button>
