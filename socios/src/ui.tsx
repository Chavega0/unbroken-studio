// Piezas que comparten todas las pantallas.
import QRCode from 'qrcode'
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Clave } from '../compartido/reglas.ts'
import { Fallo, type Accion, type Cliente, type Dato } from './cliente.ts'

// ---------- Lo que cualquier pantalla puede usar ----------
export interface App {
  cli: Cliente; ruta: string; ir: (ruta: string) => void
  /** Un mensaje corto abajo. Vacío, lo quita. */
  avisar: (mensaje: string, malo?: boolean) => void
  /** Corre algo y, si falla, enseña el mensaje. */
  intenta: <T>(f: () => Promise<T> | T) => Promise<T | undefined>
  capa: HTMLElement | null
  sal: () => Promise<void>
}
export const AppCtx = createContext<App>(null as never)
export const useApp = () => useContext(AppCtx)

/** Pide datos y los vuelve a pedir cuando algo cambia. */
export function usePide<K extends Accion>(accion: K, datos: Record<string, unknown> | null = {}) {
  const { cli } = useApp(), llave = JSON.stringify([accion, datos]), turno = useRef(0)
  const [r, setR] = useState<{ llave: string; dato?: Dato<K>; error?: Fallo }>({ llave: '' })
  const previo = useMemo(() => { const [a, d] = JSON.parse(llave) as [K, Record<string, unknown> | null]; return d ? cli.previo(a, d) : undefined }, [llave, cli])
  const recarga = useCallback(async () => {
    const [a, d] = JSON.parse(llave) as [K, Record<string, unknown> | null]
    if (!d) return
    const mio = ++turno.current
    try { const dato = await cli.llamar(a, d); if (mio === turno.current) setR({ llave, dato }) }
    catch (e) { if (mio === turno.current) setR((v) => ({ llave, ...(v.llave === llave && v.dato !== undefined ? { dato: v.dato } : {}), error: e instanceof Fallo ? e : new Fallo('Algo falló. Intenta otra vez.') })) }
  }, [llave, cli])
  useEffect(() => { void recarga(); const quita = cli.suscribe(() => void recarga()); return () => { quita(); turno.current++ } }, [recarga, cli])
  return { dato: r.llave === llave ? r.dato ?? previo : previo, error: r.llave === llave ? r.error : undefined, recarga }
}

// ---------- Iconos ----------
const TRAZOS = {
  casa: 'M4 11 12 4l8 7v9h-5.500v-5.500h-5V20H4v-9Z', calendario: 'M4 5.500h16v15H4zM4 10.200h16M8.200 3.400v4M15.800 3.400v4M8 14h3.400v3.200H8z', tarjeta: 'M3 5.800h18v12.600H3zM3 10h18M6.500 14.600h4',
  bolsa: 'M6 8.200h12l1.200 12.300H4.800L6 8.200ZM9 10.800V7a3 3 0 0 1 6 0v3.800', persona: 'M12 12a3.800 3.800 0 1 0 0-7.600 3.800 3.800 0 0 0 0 7.600ZM4.500 20.500c0-3.600 3.300-6 7.500-6s7.500 2.400 7.500 6',
  gente: 'M9 11.400a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400ZM3 19.500c0-3.400 2.700-5.800 6-5.800s6 2.400 6 5.800M15.600 5.600a2.800 2.800 0 0 1 0 5.300M17.400 14.200c2.200.6 3.600 2.600 3.600 5.300',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM17.500 17.500H20V20h-2.500zM19.900 14h.01M14 20h.01M7 7h.01M17 7h.01M7 17h.01',
  hits: 'M12 20.600a8.600 8.600 0 1 0 0-17.200 8.600 8.600 0 0 0 0 17.200ZM12 16.400a4.400 4.400 0 1 0 0-8.800 4.400 4.400 0 0 0 0 8.800ZM12 12h.01', copa: 'M8 4h8v6.200a4 4 0 0 1-8 0V4ZM8 6H4.500c0 3 1.400 4.600 3.800 5M16 6h3.500c0 3-1.400 4.600-3.800 5M12 14.200v3.600M8.500 20.200h7M10 17.800h4',
  recibo: 'M6 3.500h12v17l-2.400-1.600-2.400 1.600-2.400-1.600-2.400 1.600L6 20.500v-17ZM9 8h6M9 12h6', salir: 'M14 4H5v16h9M10 12h11M17.500 8.200 21.200 12l-3.700 3.800', whatsapp: 'M4 20.200 5.300 16A8.200 8.200 0 1 1 8.400 19L4 20.200ZM9 10.500h6M9 13.500h4',
  buscar: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.300 15.300 20.500 20.500', mas: 'M12 5v14M5 12h14', cerrar: 'm6 6 12 12M18 6 6 18', atras: 'M14.500 5 7.500 12l7 7', camara: 'M4 8h3.500L9 5.500h6L16.500 8H20v11.500H4V8ZM12 16.800a3.400 3.400 0 1 0 0-6.800 3.400 3.400 0 0 0 0 6.800Z',
  grafica: 'M4 20h16M7 16.500V11M12 16.500V5M17 16.500V8.500', reloj: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM12 7.500V12l3 2', caja: 'M4 8.500 12 4l8 4.500v8L12 21l-8-4.500v-8ZM4 8.500l8 4.500 8-4.500M12 13v8', lista: 'M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01',
  lapiz: 'M5 19h3.500L19 8.500 15.500 5 5 15.500V19ZM13 7.500l3.500 3.500', pin: 'M12 21s-6.600-6-6.600-11a6.600 6.600 0 0 1 13.200 0c0 5-6.600 11-6.600 11ZM12 12.400a2.400 2.400 0 1 0 0-4.800 2.400 2.400 0 0 0 0 4.800Z', candado: 'M5 10.800h14v9.600H5zM8.200 10.800V7.600a3.800 3.800 0 0 1 7.600 0v3.200M12 14.500v2.200',
  guantes: 'M8 16.500C6.300 14.600 5 12.600 5 9.800 5 6 7.700 3.500 11.700 3.500S19 6.200 19 10c0 2.600-1 4.300-2 6.500H8ZM8 16.500V20h9v-3.500M5.600 8.200c2.600-.9 5.400.7 5.800 3.400',
} as const
export type Nombre = keyof typeof TRAZOS
export const Icono = ({ n }: { n: Nombre }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={TRAZOS[n]} /></svg>
const SENAS: Record<Clave, string> = {
  prueba: 'M8.500 8 12.500 5v14M8.500 19h8', corriente: 'm5 12.500 4.600 4.700L19 7.400', por_vencer: 'M12 20.400a8.400 8.400 0 1 0 0-16.800 8.400 8.400 0 0 0 0 16.800ZM12 7.400V12l3.200 2', pendiente: 'M12 4.500v9.200M12 18.800h.01',
  vencido: 'm6 6 12 12M18 6 6 18', pausa: 'M8.500 5.500v13M15.500 5.500v13', baja: 'M5.500 12h13',
}
/** El único color de la app es el estatus, y siempre lleva su icono. */
export const Sena = ({ clave }: { clave: Clave }) => <svg className={`sena k-${clave}`} viewBox="0 0 24 24" aria-hidden="true"><path d={SENAS[clave]} /></svg>

// ---------- Botones y campos ----------
type PropsBoton = { hace?: () => unknown; tipo?: 'lleno' | 'linea' | 'texto' | 'mal'; chico?: boolean; icono?: Nombre } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>
export function Boton({ hace, tipo = 'lleno', chico, icono, children, className = '', disabled, ...x }: PropsBoton) {
  const { intenta } = useApp(), [va, setVa] = useState(false), vivo = useRef(true)
  useEffect(() => { vivo.current = true; return () => { vivo.current = false } }, [])
  return (
    <button type={hace ? 'button' : 'submit'} className={`b b-${tipo}${chico ? ' b-ch' : ''} ${className}`} disabled={disabled || va} aria-busy={va || undefined}
      onClick={hace && (async () => { setVa(true); await intenta(async () => { await hace() }); if (vivo.current) setVa(false) })} {...x}>
      {icono && <Icono n={icono} />}{children}
    </button>
  )
}
export function Campo({ etiqueta, ayuda, error, ...x }: { etiqueta: string; ayuda?: ReactNode; error?: string | undefined } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} aria-invalid={error ? true : undefined} aria-describedby={ayuda || error ? id + 'a' : undefined} {...x} />
      {(error || ayuda) && <p id={id + 'a'} className={error ? 'err' : 'ay'}>{error || ayuda}</p>}
    </div>
  )
}
/** Un formulario que no se manda dos veces y enseña su error junto al botón. */
export function Forma({ manda, boton, children, extra }: { manda: () => Promise<unknown>; boton: string; children: ReactNode; extra?: ReactNode }) {
  const [va, setVa] = useState(false), [error, setError] = useState(''), vivo = useRef(true)
  useEffect(() => { vivo.current = true; return () => { vivo.current = false } }, [])
  return (
    <form noValidate onSubmit={async (e) => {
      e.preventDefault()
      if (va) return
      setVa(true); setError('')
      try { await manda() } catch (err) { if (vivo.current) setError(err instanceof Fallo ? err.message : 'Algo falló. Intenta otra vez.') }
      if (vivo.current) setVa(false)
    }}>
      {children}
      {error && <p className="err" role="alert">{error}</p>}
      <div className="filab"><button type="submit" className="b b-lleno" disabled={va} aria-busy={va || undefined}>{boton}</button>{extra}</div>
    </form>
  )
}
export function Opciones<T extends string>({ etiqueta, opciones, valor, elige, ocultar }: { etiqueta: string; opciones: readonly (T | { v: T; n: ReactNode })[]; valor: T | null; elige: (v: T) => void; ocultar?: boolean }) {
  const id = useId()
  return (
    <div className="campo" role="group" aria-labelledby={id}>
      <p id={id} className={ocultar ? 'vh' : 'et'}>{etiqueta}</p>
      <div className="chips">{opciones.map((o) => { const v = typeof o === 'string' ? o : o.v; return <button key={v} type="button" className="chip" aria-pressed={valor === v} onClick={() => elige(v)}>{typeof o === 'string' ? o : o.n}</button> })}</div>
    </div>
  )
}

/** Una hoja que sube desde abajo en celular y queda al centro en pantallas grandes. */
export function Hoja({ titulo, cierra, children, ancha }: { titulo: string; cierra: () => void; children: ReactNode; ancha?: boolean }) {
  const { capa, avisar } = useApp(), velo = useRef<HTMLDivElement>(null), id = useId(), cerrar = useRef(cierra)
  cerrar.current = cierra
  useEffect(() => {
    const v = velo.current
    if (!v || !capa) return
    avisar('') // un aviso anterior no debe tapar los botones de la hoja
    const antes = document.activeElement as HTMLElement | null
    const otros = [...(capa.parentElement?.children ?? []), ...capa.children].filter((n) => n !== capa && n !== v && !n.hasAttribute('inert') && !n.classList.contains('avisos'))
    for (const n of otros) n.setAttribute('inert', '')
    v.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    return () => { for (const n of otros) n.removeAttribute('inert'); antes?.focus({ preventScroll: true }) }
  }, [capa, avisar])
  if (!capa) return null
  return createPortal(
    <div className="velo" ref={velo} onMouseDown={(e) => { if (e.target === e.currentTarget) cerrar.current() }} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar.current() } }}>
      <div className={`hoja${ancha ? ' ancha' : ''}`} role="dialog" aria-modal="true" aria-labelledby={id}>
        <header><h2 id={id} tabIndex={-1}>{titulo}</h2><button type="button" className="ico" aria-label="Cerrar" onClick={() => cerrar.current()}><Icono n="cerrar" /></button></header>
        <div className="hoja-c">{children}</div>
      </div>
    </div>, capa)
}

// ---------- Cosas que se repiten ----------
/** Acerca algo a la vista dentro de la app, sin mover la página que la contiene. */
export function acerca(el: HTMLElement | null) {
  const m = el?.closest('main')
  if (!el || !m) return
  const a = el.getBoundingClientRect(), b = m.getBoundingClientRect()
  if (a.top < b.top || a.bottom > b.bottom) m.scrollTo({ top: m.scrollTop + a.top - b.top - 16 })
}
export function Qr({ texto, etiqueta }: { texto: string; etiqueta: string }) {
  const { n, d } = useMemo(() => {
    const m = QRCode.create(texto, { errorCorrectionLevel: 'M' }).modules
    let d = ''
    for (let y = 0; y < m.size; y++) for (let x = 0; x < m.size; x++) if (m.data[y * m.size + x]) { let w = 1; while (x + w < m.size && m.data[y * m.size + x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w }
    return { n: m.size, d }
  }, [texto])
  return <svg className="qr" viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label={etiqueta} shapeRendering="crispEdges"><path fill="#fff" d={`M-2-2h${n + 4}v${n + 4}h-${n + 4}z`} /><path fill="#000" d={d} /></svg>
}
export const Foto = ({ foto, nombre }: { foto: string | null; nombre: string }) => foto ? <img className="foto" src={foto} alt="" /> : <span className="foto" aria-hidden="true">{nombre.trim().charAt(0).toUpperCase()}</span>
export const Barra = ({ de, a, va, etiqueta }: { de: number; a: number; va: number; etiqueta: string }) => (
  <div className="avance" role="progressbar" aria-label={etiqueta} aria-valuemin={de} aria-valuemax={a} aria-valuenow={va}><i style={{ width: `${Math.max(0, Math.min(100, ((va - de) / (a - de)) * 100))}%` }} /></div>
)
export const Cargando = () => <p className="cargando" role="status">Cargando…</p>
export function Espera({ error, recarga, children }: { error: Fallo | undefined; recarga: () => unknown; children?: ReactNode }) {
  return error ? <div className="vacio"><p>{error.message}</p><Boton tipo="linea" hace={recarga}>Intentar otra vez</Boton></div> : children ?? <Cargando />
}
