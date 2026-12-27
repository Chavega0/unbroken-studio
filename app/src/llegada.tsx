// Registrar la llegada: se escanea el código de la entrada y se llena el corazón del día.
import { useEffect, useRef, useState } from 'react'
import type { Llegada, Panel } from '../compartido/tipos.ts'
import { Fallo } from './cliente.ts'
import { ESTUDIO } from './estudio.ts'
import { bien, toque } from './nativo.ts'
import { fechaHora, tuPremio } from './textos.ts'
import { Barra, Boton, Campo, Corazones, Espera, Forma, Pantalla, useApp, useHaz, usePide } from './ui.tsx'

export function Llegar() {
  const { cli, hoy, avisa } = useApp(), haz = useHaz(), { dato: p, error, recarga } = usePide('panel'), [r, setR] = useState<Llegada | null>(null), [modo, setModo] = useState<'camara' | 'escribe'>('camara'), [aqui, setAqui] = useState(false), [codigo, setCodigo] = useState(''), va = useRef(false)
  if (r && p) return <Listo r={r} p={p} />
  if (!p) return <Pantalla titulo="Registra tu llegada" regresa><Espera error={error} recarga={recarga} /></Pantalla>
  const registra = async (x: string) => { const y = await haz('llegue', { codigo: x }); bien(); setR(y) }
  const sig = p.reservas[0]
  if (cli.ejemplo) return (
    <Pantalla titulo="Registra tu llegada" nota="En el estudio escaneas el código que está en recepción." regresa>
      <Codigo />
      <div className="pie">{sig ? <Boton className="claro" hace={async () => { if (!p.llegar) cli.adelanta?.(sig.inicia); await registra('GUARDIA') }}>Ver cómo se registra</Boton> : <p>Aparta una clase y regresa a esta pantalla.</p>}</div>
    </Pantalla>
  )
  if (!p.llegar && !aqui) return (
    <Pantalla titulo="Registra tu llegada" nota="Al llegar, escanea el código que está en recepción." regresa>
      <Codigo />
      {sig && <p>Tu siguiente clase: <b>{fechaHora(sig, hoy)}</b>. Puedes registrarte desde cuarenta minutos antes.</p>}
      <div className="pie"><Boton className="claro" hace={() => setAqui(true)}>Ya estoy en el estudio</Boton></div>
    </Pantalla>
  )
  if (modo === 'escribe') return (
    <Pantalla titulo="Escribe el código" nota="Está abajo del cuadro, en recepción." regresa={() => setModo('camara')}>
      <Forma boton="Registrar mi llegada" manda={async () => { if (!codigo.trim()) throw new Fallo('Escribe el código.'); await registra(codigo) }}>
        <Campo etiqueta="Código" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} />
      </Forma>
    </Pantalla>
  )
  return (
    <Pantalla titulo="Escanea el código" nota="Está en recepción." regresa>
      <Camara lee={async (x) => { if (va.current) return; va.current = true; toque(); try { await registra(x) } catch (e) { avisa(e instanceof Fallo ? e.message : 'Algo falló. Intenta otra vez.'); setTimeout(() => { va.current = false }, 3500) } }} />
      <div className="pie"><Boton tipo="linea" className="claro" hace={() => setModo('escribe')}>Escribir el código</Boton></div>
    </Pantalla>
  )
}
/** Un dibujo del cuadro de la entrada. */
const Codigo = () => <svg className="cuadro" viewBox="0 0 120 120" aria-hidden="true"><path d="M4 30V10a6 6 0 0 1 6-6h20M90 4h20a6 6 0 0 1 6 6v20M116 90v20a6 6 0 0 1-6 6H90M30 116H10a6 6 0 0 1-6-6V90" /><path className="p" d="M26 26h24v24H26zM70 26h24v24H70zM26 70h24v24H26zM33 33h10v10H33zM77 33h10v10H77zM33 77h10v10H33zM70 70h8v8h-8zM86 70h8v8h-8zM78 78h8v8h-8zM70 86h8v8h-8zM86 86h8v8h-8z" fillRule="evenodd" /></svg>

type Detecta = (v: HTMLVideoElement) => Promise<string | null>
async function detector(): Promise<Detecta> {
  const B = (window as unknown as { BarcodeDetector?: { new (x: object): { detect(v: HTMLVideoElement): Promise<{ rawValue: string }[]> }; getSupportedFormats(): Promise<string[]> } }).BarcodeDetector
  if (B && (await B.getSupportedFormats().catch(() => [] as string[])).includes('qr_code')) { const d = new B({ formats: ['qr_code'] }); return async (v) => (await d.detect(v))[0]?.rawValue ?? null }
  const jsQR = (await import('jsqr')).default, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!
  return async (v) => {
    if (!v.videoWidth) return null
    c.width = Math.min(720, v.videoWidth); c.height = Math.round((v.videoHeight * c.width) / v.videoWidth)
    g.drawImage(v, 0, 0, c.width, c.height)
    const x = g.getImageData(0, 0, c.width, c.height)
    return jsQR(x.data, x.width, x.height, { inversionAttempts: 'dontInvert' })?.data ?? null
  }
}
function Camara({ lee }: { lee: (texto: string) => void }) {
  const video = useRef<HTMLVideoElement>(null), ultimo = useRef(lee), [estado, setEstado] = useState<'abre' | 'va' | 'no'>('abre'), [vez, setVez] = useState(0)
  ultimo.current = lee
  useEffect(() => {
    let vivo = true, flujo: MediaStream | null = null, reloj: ReturnType<typeof setTimeout> | undefined
    const abre = async () => {
      setEstado('abre')
      try {
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false })
        if (!vivo) return flujo.getTracks().forEach((t) => t.stop())
        const v = video.current!, detecta = await detector()
        v.srcObject = flujo
        await v.play()
        if (vivo) setEstado('va')
        const paso = async () => { if (!vivo) return; const t = await detecta(v).catch(() => null); if (t && vivo) ultimo.current(t); reloj = setTimeout(paso, 150) }
        void paso()
      } catch { if (vivo) setEstado('no') }
    }
    void abre()
    return () => { vivo = false; clearTimeout(reloj); flujo?.getTracks().forEach((t) => t.stop()) }
  }, [vez])
  return (
    <div className={`camara ${estado}`}>
      <video ref={video} muted playsInline aria-hidden="true" />
      {estado === 'no' ? <div className="vacio"><p>No hay permiso para usar la cámara. Dalo en los Ajustes de tu celular o escribe el código.</p><Boton tipo="linea" className="claro" hace={() => setVez(vez + 1)}>Intentar otra vez</Boton></div> : <i className="mira" />}
    </div>
  )
}

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** El número sube de lo que tenía a lo que tiene. */
function useSube(de: number, a: number) {
  const [n, setN] = useState(quieto() ? a : de)
  useEffect(() => {
    if (de === a || quieto()) { setN(a); return }
    let id = 0; const t0 = performance.now() + 450
    const f = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 800)); setN(Math.round(de + (a - de) * (1 - (1 - k) ** 3))); if (k < 1) id = requestAnimationFrame(f) }
    id = requestAnimationFrame(f)
    return () => cancelAnimationFrame(id)
  }, [de, a])
  return n
}
function Listo({ r, p }: { r: Llegada; p: Panel }) {
  const { ir } = useApp(), n = useSube(r.antes, r.despues), s = p.hits.siguiente
  return (
    <Pantalla titulo={r.ya ? 'Ya estás dentro' : 'Ya llegaste'} nota={r.clase} className="llegaste">
      <Corazones llenos={r.corazones} tope={r.tope} nuevo={!r.ya} />
      <div className="marcador"><p className="cifra" aria-label={`${r.despues} HITs`}>{n.toLocaleString('en-US')}</p><p>{r.ya ? 'HITs' : `HITs. Hoy sumaste ${r.despues - r.antes}.`}</p>{s && !r.premio && <Barra de={0} a={s.hits} va={n} etiqueta="Tus HITs" />}</div>
      {r.premio && <section className="tarjeta premio"><h2>Ganaste {tuPremio(r.premio.nombre)}</h2><p>{r.premio.cosa === 'reconocimiento' ? 'Te lo damos frente al grupo.' : 'Recógela hoy en recepción.'}</p></section>}
      <div className="pie"><p className="frase">{ESTUDIO.frase}</p><Boton className="claro" hace={() => ir('inicio')}>Listo</Boton></div>
    </Pantalla>
  )
}
