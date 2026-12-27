// La demostración: el celular de una persona y la tableta del equipo, con los mismos datos.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { fechaDe, horaDe, pesos, textoHora, textoLargo } from '../compartido/fechas.ts'
import type { Destino } from '../compartido/mensajes.ts'
import type { Quien } from '../compartido/servicio.ts'
import type { Rol } from '../compartido/tipos.ts'
import { App } from '../src/app.tsx'
import logo from '../src/logo.png'
import '../src/estilo.css'
import { diaRelativo, mayuscula, PUESTOS } from '../src/textos.ts'
import { Boton, Hoja, Icono, useApp, type Nombre } from '../src/ui.tsx'
import './demo.css'
import { estudio, type AvisoVisto, type Estudio, type Guardado, type Pedido } from './estudio.ts'
import type { Ejemplo } from './semilla.ts'

const PERSONAS: { k: Ejemplo | 'nueva'; n: string; d: string }[] = [
  { k: 'paola', n: 'Paola', d: 'Viene a probar hoy' }, { k: 'ana', n: 'Ana', d: 'Al corriente, 96 HITs' }, { k: 'luis', n: 'Luis', d: 'Su tarjeta no pasó' }, { k: 'ivan', n: 'Iván', d: 'Vencido' },
  { k: 'diego', n: 'Diego', d: 'En pausa' }, { k: 'renata', n: 'Renata', d: '2x1 con Bruno' }, { k: 'marina', n: 'Marina', d: 'Tiene dos en Kids' }, { k: 'nueva', n: 'Persona nueva', d: 'Crea su login' },
]
const EQUIPO: { k: Rol; n: string; d: string }[] = [{ k: 'recepcion', n: 'Recepción', d: 'Lee pases, cobra y registra' }, { k: 'coach', n: 'Coach', d: 'Su lista y quién no ha venido' }, { k: 'direccion', n: 'Dirección', d: 'Números, horario y equipo' }]

/** La página de pago de ejemplo. No pide ni guarda ninguna tarjeta. */
function Pago({ x, e, cierra }: { x: Pedido; e: Estudio; cierra: () => void }) {
  const { avisar } = useApp(), [ficha, setFicha] = useState(false)
  if (x.tipo === 'tarjeta') return <Hoja titulo="Cambiar tarjeta" cierra={cierra}><p>Aquí se abre la página de Stripe para guardar otra tarjeta. En la demostración no se escribe ninguna.</p><div className="filab"><Boton hace={() => { cierra(); avisar('Tu tarjeta quedó guardada.') }}>Guardar tarjeta de ejemplo</Boton></div></Hoja>
  const total = x.tipo === 'alta' ? x.precio + x.inscripcion : x.monto
  return (
    <Hoja titulo="Pago de ejemplo" cierra={cierra}>
      <p className="total">{pesos(total)}</p>
      <p className="ay sube">Unbroken Studio, {x.plan.nombre}. {ficha ? '' : 'En la app real aquí se abre la página segura de Stripe.'}</p>
      {ficha ? <><p>La ficha ya está en la cuenta. OXXO confirma en un día hábil y el plan se activa solo.</p><div className="filab"><Boton hace={async () => { await e.paga(x); cierra(); avisar('OXXO confirmó el pago.') }}>Simular que ya pagó en OXXO</Boton><Boton tipo="linea" hace={cierra}>Dejarla pendiente</Boton></div></>
        : x.forma === 'oxxo' ? <div className="filab"><Boton hace={async () => { await e.ficha(x); setFicha(true) }}>Generar la ficha</Boton></div>
        : <div className="filab"><Boton hace={async () => { await e.paga(x); cierra(); avisar(`Pago de ${pesos(total)} recibido.`) }}>Pagar con la tarjeta de ejemplo</Boton><Boton tipo="linea" hace={cierra}>Regresar</Boton></div>}
    </Hoja>
  )
}
function Aparato({ e, clase, nombre, cli, llave, pedido, cierra, children }: { e: Estudio; clase: string; nombre: string; cli: Parameters<typeof App>[0]['cli']; llave: string; pedido: Pedido | null; cierra: () => void; children?: ReactNode }) {
  const [nota, setNota] = useState('')
  useEffect(() => { if (!nota) return; const t = setTimeout(() => setNota(''), 4500); return () => clearTimeout(t) }, [nota])
  return (
    <div className={`aparato ${clase}`} onClickCapture={(ev) => {
      const a = (ev.target as HTMLElement).closest?.('a[href^="http"]') as HTMLAnchorElement | null
      if (!a) return
      ev.preventDefault(); ev.stopPropagation()
      setNota(a.href.includes('wa.me') ? 'En la app real, aquí se abre WhatsApp con el mensaje escrito.' : a.href.includes('google') ? 'En la app real, aquí se abre el mapa.' : 'En la app real, aquí se abre el recibo.')
    }}>
      <App key={llave} cli={cli} nombre={nombre} extra={pedido && <Pago x={pedido} e={e} cierra={cierra} />} />
      {children}
      {nota && <p className="nota-demo" role="status">{nota}</p>}
    </div>
  )
}
const ICONO: Record<Exclude<Destino, null> | 'nada', [Nombre, (q: string) => string]> = {
  persona: ['whatsapp', (q) => `WhatsApp para ${q}`], coach: ['reloj', () => 'Tarea para su coach'], recepcion: ['reloj', () => 'Tarea para Charly'], direccion: ['reloj', () => 'Tarea para dirección'], nada: ['lista', (q) => `Ficha de ${q}`],
}
function Avisos({ e, v }: { e: Estudio; v: number }) {
  const [tope, setTope] = useState(6), [x, setX] = useState<{ total: number; lista: AvisoVisto[] } | null>(null), hoy = fechaDe(e.ahora())
  useEffect(() => { let vivo = true; void e.listo.then(() => e.avisos(tope)).then((y) => { if (vivo) setX(y) }); return () => { vivo = false } }, [e, v, tope])
  return (
    <section className="avisos-ghl" aria-labelledby="av">
      <h2 id="av">Lo que la app le avisa a Go High Level</h2>
      <p>Cada movimiento actualiza el contacto y le pone una etiqueta. Esa etiqueta arranca el mensaje o la tarea. Los textos son propuestas.</p>
      <ol>{x?.lista.map((a) => { const [i, f] = ICONO[a.a ?? 'nada']; return <li key={a.id}><Icono n={i} /><div><b>{f(a.quien)}</b><span className="mom">{diaRelativo(fechaDe(a.cuando), hoy)}, {textoHora(horaDe(a.cuando))}. {a.nombre}</span><p>{a.texto}</p></div></li> })}</ol>
      {x && x.total > x.lista.length && <button type="button" className="b b-linea" onClick={() => setTope(tope + 12)}>Ver más</button>}
    </section>
  )
}

// Si la página se actualiza mientras alguien la usa, sigue donde iba. Sube VERSION cuando cambien las tablas de ejemplo.
const VERSION = 1
interface Antes { version: number; estudio: Guardado; quien: Ejemplo | 'nueva'; nueva: Quien | null; rol: Rol; ver: 'celular' | 'tableta' }
const viva = (window as { claude?: { hot?: { snapshot?: (f: () => Antes) => void; ready?: (f: (d?: Partial<Antes>) => void) => void; data?: Partial<Antes> } } }).claude?.hot

function Demo({ antes }: { antes: Antes | null }) {
  const [e, setE] = useState(() => estudio(antes?.estudio)), [quien, setQuien] = useState<Ejemplo | 'nueva'>(antes?.quien ?? 'paola'), [rol, setRol] = useState<Rol>(antes?.rol ?? 'recepcion'), [ver, setVer] = useState<'celular' | 'tableta'>(antes?.ver ?? 'celular'), [v, setV] = useState(0), [pasa, setPasa] = useState(false), [, setSeg] = useState(0)
  const [pago, setPago] = useState<{ en: 'celular' | 'tableta'; x: Pedido } | null>(null), [vez, setVez] = useState(0)
  useEffect(() => e.suscribe(() => setV((n) => n + 1)), [e])
  useEffect(() => { const i = setInterval(() => setSeg((n) => n + 1), 5000); return () => clearInterval(i) }, [])
  const abre = useCallback((en: 'celular' | 'tableta') => (url: string) => { const x = e.pedido(url); if (x) setPago({ en, x }) }, [e])
  const nueva = useRef(antes?.nueva ?? null)
  const celular = useMemo(() => { const q = quien === 'nueva' ? nueva.current : e.ejemplo(quien); nueva.current = null; return e.cliente(q, abre('celular')) }, [e, quien, abre])
  const actual = useRef(celular); actual.current = celular
  const tableta = useMemo(() => e.cliente(e.equipo(rol), abre('tableta'), () => e.pasesDe(actual.current.quien())), [e, rol, abre])
  const ahora = e.ahora(), avanza = async (h: number) => { setPasa(true); await e.avanza(h); setPasa(false) }
  const cierra = () => setPago(null)
  useEffect(() => { viva?.snapshot?.(() => ({ version: VERSION, estudio: e.guarda(), quien, nueva: quien === 'nueva' ? celular.quien() : null, rol, ver })) }, [e, quien, celular, rol, ver])
  return (
    <div className="demo">
      <header className="d-cab">
        <img src={logo} alt="Unbroken Studio" width="420" height="186" />
        <div><h1>Área de socios</h1><p>El celular es lo que ve cada persona. La tableta es lo que usa el equipo. Comparten los mismos datos: lo que pasa en una pantalla se ve en la otra.</p></div>
      </header>
      <div className="d-reloj" role="group" aria-label="Fecha de la demostración">
        <p><b>{mayuscula(textoLargo(fechaDe(ahora)))}</b> {textoHora(horaDe(ahora))}</p>
        <button type="button" className="b b-linea b-ch" disabled={pasa} onClick={() => void avanza(1)}>Una hora después</button>
        <button type="button" className="b b-linea b-ch" disabled={pasa} onClick={() => void avanza(24)}>Al día siguiente</button>
        <button type="button" className="b b-texto b-ch" onClick={() => { setPago(null); setQuien('paola'); setRol('recepcion'); setE(estudio()); setVez(vez + 1) }}>Empezar de nuevo</button>
        <span>Personas, pagos y horario de ejemplo</span>
      </div>
      <div className="d-ver chips" role="group" aria-label="Qué pantalla ver">
        <button type="button" className="chip" aria-pressed={ver === 'celular'} onClick={() => setVer('celular')}>El celular de cada quien</button>
        <button type="button" className="chip" aria-pressed={ver === 'tableta'} onClick={() => setVer('tableta')}>La tableta del equipo</button>
      </div>
      <div className={`d-par ve-${ver}`}>
        <section className="d-cel" aria-label="El celular de cada quien">
          <div className="d-elige"><h2>El celular de</h2><div className="d-quien" role="group" aria-label="De quién es el celular">{PERSONAS.map((p) => <button key={p.k} type="button" aria-pressed={quien === p.k} onClick={() => { setPago(null); setQuien(p.k) }}><b>{p.n}</b><span>{p.d}</span></button>)}</div></div>
          <Aparato e={e} clase="celular" nombre="Celular" cli={celular} llave={`c${vez}${quien}`} pedido={pago?.en === 'celular' ? pago.x : null} cierra={cierra} />
        </section>
        <section className="d-tab" aria-label="La tableta del equipo">
          <div className="d-elige"><h2>La tableta de</h2><div className="d-quien" role="group" aria-label="Quién usa la tableta">{EQUIPO.map((p) => <button key={p.k} type="button" aria-pressed={rol === p.k} onClick={() => { setPago(null); setRol(p.k) }}><b>{p.n}</b><span>{p.d}</span></button>)}</div></div>
          <Aparato e={e} clase="tableta" nombre={`Tableta de ${PUESTOS[rol].toLowerCase()}`} cli={tableta} llave={`t${vez}${rol}`} pedido={pago?.en === 'tableta' ? pago.x : null} cierra={cierra} />
        </section>
      </div>
      <div className="d-abajo">
        <section className="d-prueba" aria-labelledby="pr">
          <h2 id="pr">Cinco cosas para probar</h2>
          <ol>
            <li><b>Paola llega a su clase de prueba.</b> En la tableta, toca «Leer el pase de Paola». Suma sus primeros 12 HITs y su celular le pide inscribirse.</li>
            <li><b>Paola se inscribe.</b> En su celular elige un plan y paga con la tarjeta de ejemplo. Queda al corriente en ese momento.</li>
            <li><b>Ana gana su playera.</b> Cambia el celular a Ana y lee su pase: llega a 108 HITs y recepción ve qué entregarle.</li>
            <li><b>Alguien nuevo crea su login.</b> Elige «Persona nueva», escribe cualquier correo y aparta una clase. Después intenta apartar otra: solo hay una de prueba.</li>
            <li><b>Iván paga y entra.</b> Lee su pase: la tableta pide cobrar antes. Al recibir el pago, entra a clase.</li>
          </ol>
        </section>
        <Avisos e={e} v={v} />
      </div>
    </div>
  )
}
// La demostración se abre dentro de un marco que puede no dejar mandar formularios. El botón, o Enter, le avisa directo al suyo.
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest?.<HTMLButtonElement>('button[type=submit]')
  if (!b?.form || b.disabled) return
  e.preventDefault()
  b.form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: b }))
})
const empieza = (d?: Partial<Antes>) => createRoot(document.getElementById('raiz')!).render(<Demo antes={d?.version === VERSION ? (d as Antes) : null} />)
if (viva?.ready) viva.ready(empieza)
else empieza(viva?.data)
