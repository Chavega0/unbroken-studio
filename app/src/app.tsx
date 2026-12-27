// El marco de la app: quién entró, qué pantalla se ve y los avisos.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { fechaDe } from '../compartido/fechas.ts'
import { primerNombre } from '../compartido/reglas.ts'
import type { Cliente } from './cliente.ts'
import { Carta, olvidaCartas } from './carta.tsx'
import { Clases } from './clases.tsx'
import { Cuenta } from './cuenta.tsx'
import { Completa, Entrar } from './entrar.tsx'
import { SERVIDOR } from './estudio.ts'
import { guarda } from './guarda.ts'
import { Hits } from './hits.tsx'
import { Inicio } from './inicio.tsx'
import { Llegar } from './llegada.tsx'
import { barras, listo, oyeCelular, ponRecordatorios, quitaRecordatorios, tamanoDeLetra } from './nativo.ts'
import { clienteNube } from './nube.ts'
import { Pagos } from './pagos.tsx'
import { nueva } from './textos.ts'
import { AppCtx, cierraHoja, Espera, Pantalla, useApp, usePide, type App, regresaPaso } from './ui.tsx'

const MENU = [['inicio', 'Inicio'], ['clases', 'Clases'], ['hits', 'HITs'], ['carta', 'Carta'], ['pagos', 'Pagos']] as const
const PANTALLAS: Record<string, () => ReactNode> = { inicio: Inicio, clases: Clases, hits: Hits, carta: Carta, pagos: Pagos, cuenta: Cuenta, llegar: Llegar }
const nube = SERVIDOR ? clienteNube(SERVIDOR) : null
/** Mientras no hay nadie dentro ni servidor, la app solo puede enseñar el ejemplo. */
const NADIE: Cliente = { ejemplo: false, ahora: () => new Date(), sesion: async () => false, llama: () => Promise.reject(new Error('sin servidor')), previo: () => undefined, pideCodigo: () => Promise.reject(new Error('sin servidor')), entra: async () => {}, sal: async () => {}, sube: async () => {}, baja: () => Promise.reject(new Error('sin servidor')), paga: async () => {}, suscribe: () => () => {}, avisa: () => {} }

export function Raiz() {
  const [cli, setCli] = useState<Cliente>(nube ?? NADIE), [dentro, setDentro] = useState<boolean | null>(nube ? null : false), [falta, setFalta] = useState<string | null>(null)
  const [pila, setPila] = useState<string[]>(['inicio']), [persona, setPersona] = useState(''), [capa, setCapa] = useState<HTMLElement | null>(null), [aviso, setAviso] = useState<{ n: number; texto: string } | null>(null)
  const [cruda, setCruda] = useState<{ cli: Cliente; cuenta: App['cuenta'] } | null>(null), pasos = useRef(0), ruta = pila.at(-1)!, [, repinta] = useState(0)

  const ir = useCallback((r: string) => setPila((p) => {
    const nueva = r === 'inicio' ? ['inicio'] : MENU.some(([k]) => k === r) ? ['inicio', r] : [...p.filter((x) => x !== r), r]
    try { history.pushState({ pila: nueva }, ''); pasos.current++ } catch { /* sin historial también funciona */ }
    return nueva
  }), [])
  const atras = useCallback(() => { if (pasos.current > 0) try { history.back(); return } catch { /* sigue abajo */ } setPila((p) => (p.length > 1 ? p.slice(0, -1) : p)) }, [])
  useEffect(() => { const f = (e: PopStateEvent) => { pasos.current = Math.max(0, pasos.current - 1); cierraHoja(); setPila((e.state as { pila?: string[] } | null)?.pila ?? ['inicio']) }; addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  const estado = useRef({ pila, cli }); estado.current = { pila, cli }
  useEffect(() => oyeCelular(() => { if (cierraHoja() || regresaPaso()) return true; if (estado.current.pila.length < 2) return false; atras(); return true }, () => { tamanoDeLetra(); repinta((n) => n + 1); estado.current.cli.avisa() }), [atras])

  const avisa = useCallback((texto: string) => setAviso((v) => ({ n: (v?.n ?? 0) + 1, texto })), [])
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(null), 3500 + aviso.texto.length * 45); return () => clearTimeout(t) }, [aviso])

  // ¿Hay alguien dentro? Se revisa al abrir y cada vez que el servidor dice que hay que entrar otra vez.
  useEffect(() => { let vivo = true; const f = () => void cli.sesion().then((x) => { if (vivo) setDentro((antes) => (antes === true || x === false || antes === null ? x : antes)) }); f(); const quita = cli.suscribe(f); return () => { vivo = false; quita() } }, [cli])
  useEffect(() => { if (dentro !== null) listo() }, [dentro])
  const empieza = useCallback(() => { setPila(['inicio']); setPersona(''); pasos.current = 0; try { history.replaceState({ pila: ['inicio'] }, '') } catch { /* nada */ } }, [])
  const ejemplo = useCallback(async (que: 'socio' | 'nueva') => { const { clienteEjemplo } = await import('./ejemplo.ts'), c = await clienteEjemplo(que); guarda.borra('entrar'); olvidaCartas(); empieza(); setCruda(null); setFalta(null); setDentro(que === 'socio'); setCli(c) }, [empieza])
  useEffect(() => { const h = location.hash; if (h.startsWith('#ejemplo')) void ejemplo(h.includes('nueva') ? 'nueva' : 'socio') }, [ejemplo])
  const sal = useCallback(async () => { if (!cli.ejemplo) { await cli.sal(); await quitaRecordatorios(); for (const k of ['carta:', 'entrar']) guarda.olvida(k) } olvidaCartas(); empieza(); setCruda(null); setFalta(null); setDentro(false); if (cli.ejemplo) setCli(nube ?? NADIE) }, [cli, empieza])

  const cuenta = cruda?.cli === cli ? cruda.cuenta : null, hoy = fechaDe(cli.ahora())
  const app = useMemo<App>(() => ({ cli, cuenta, persona, elige: setPersona, ruta, ir, atras, avisa, hoy, capa, sal }), [cli, cuenta, persona, ruta, ir, atras, avisa, hoy, capa, sal])
  const base = ruta.split('/')[0]!, [oscuro, setOscuro] = useState(true)
  return (
    <AppCtx value={app}>
      <div className={`marco${oscuro ? ' oscuro' : ''}`}>
        {cli.ejemplo && <div className="banda"><span>Estás viendo un ejemplo</span><button type="button" onClick={() => void sal()}>Salir</button></div>}
        {dentro === null ? <Oscuro pon={setOscuro} si><div className="pantalla" /></Oscuro>
          : dentro ? <Dentro key={cli.ejemplo ? 'e' : 'n'} base={base} falta={falta} listo={() => setFalta(null)} cuenta={(c) => setCruda({ cli, cuenta: c })} oscuro={setOscuro} />
          : <Fuera key={cli.ejemplo ? 'e' : 'n'} oscuro={setOscuro} ejemplo={ejemplo} entro={(a) => { empieza(); setFalta(a); setDentro(true) }} />}
        <div className="capa" ref={setCapa} />
        <div className="avisos" role="status" aria-live="polite">{aviso && <p key={aviso.n}>{aviso.texto}</p>}</div>
      </div>
    </AppCtx>
  )
}
/** Pinta de negro el marco y cambia el color de la hora y la batería. */
function Oscuro({ si, pon, children }: { si?: boolean; pon: (x: boolean) => void; children: ReactNode }) { useEffect(() => { pon(Boolean(si)); barras(Boolean(si)) }, [si, pon]); return children }

function Fuera({ ejemplo, entro, oscuro }: { ejemplo: (que: 'socio' | 'nueva') => Promise<void>; entro: (aviso: string | null) => void; oscuro: (x: boolean) => void }) {
  const { cli } = useApp(), sinServidor = cli === NADIE
  const ve = cli.ejemplo ? null : (q: 'socio' | 'nueva') => void ejemplo(q)
  const m = useRef<HTMLDivElement>(null), [negro, setNegro] = useState(true)
  // La bienvenida es negra; los formularios, blancos.
  useEffect(() => { const f = () => setNegro(Boolean(m.current?.querySelector('.bienvenida'))); f(); const o = new MutationObserver(f); if (m.current) o.observe(m.current, { childList: true }); return () => o.disconnect() }, [])
  return <Oscuro pon={oscuro} si={negro}><div className="contenido" ref={m} onClickCapture={sinServidor ? (e) => { const t = (e.target as HTMLElement).closest('.bienvenida > .pie > .b'); if (t && !t.classList.contains('b-liga')) { e.stopPropagation(); e.preventDefault(); void ejemplo('nueva') } } : undefined}><Entrar ejemplo={ve} entro={entro} {...(cli.ejemplo ? { inicia: 'crear' as const } : {})} /></div></Oscuro>
}

function Dentro({ base, falta, listo, cuenta: pon, oscuro }: { base: string; falta: string | null; listo: () => void; cuenta: (c: App['cuenta']) => void; oscuro: (x: boolean) => void }) {
  const { cli, persona, elige, ir, ruta, cuenta } = useApp(), { dato: c, error, recarga } = usePide('cuenta', { persona: undefined }), { dato: p } = usePide('panel', c?.completa ? {} : null)
  useEffect(() => { if (c) pon(c) }, [c]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (persona && c && !c.personas.some((x) => x.id === persona)) elige('') }, [persona, c, elige])
  // Los recordatorios los pone el celular, con las clases que acaban de llegar.
  useEffect(() => { if (p && c && !cli.ejemplo) void ponRecordatorios(p.persona.id, p.persona.id === c.id ? null : primerNombre(p.persona.nombre), p.reservas, cli.ahora()) }, [p, c, cli])
  const negro = base === 'llegar'
  if (!c || !cuenta) return <Oscuro pon={oscuro}><div className="contenido"><Pantalla titulo=""><Espera error={error} recarga={recarga} /></Pantalla></div></Oscuro>
  if (!c.completa) return <Oscuro pon={oscuro}><div className="contenido"><Completa aviso={falta} listo={() => { listo(); void recarga() }} /></div></Oscuro>
  const P = PANTALLAS[base] ?? Inicio, enMenu = MENU.some(([k]) => k === ruta)
  return (
    <Oscuro pon={oscuro} si={negro}>
      {c.personas.length > 1 && (enMenu || base === 'cuenta') && !(ruta !== 'cuenta' && base === 'cuenta') && <div className="familia" role="group" aria-label="Quién">{c.personas.map((x) => <button key={x.id} type="button" aria-pressed={(persona || c.id) === x.id} onClick={() => elige(x.id === c.id ? '' : x.id)}>{primerNombre(x.nombre)}</button>)}</div>}
      <div className="contenido" key={base + persona}><P /></div>
      {/* El menú aparece cuando ya tomó su primera clase. Antes, lo único importante es apartarla. */}
      {enMenu && p && !nueva(p) && <nav className="menu" aria-label="Menú">{MENU.map(([k, n]) => <button key={k} type="button" aria-current={ruta === k ? 'page' : undefined} onClick={() => ir(k)}>{n}</button>)}</nav>}
    </Oscuro>
  )
}
