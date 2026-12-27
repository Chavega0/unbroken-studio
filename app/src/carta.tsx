// La carta de amor: se escribe, se fotografía o se graba, y se abre en el reto anual.
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { textoFecha, textoFechaAnio } from '../compartido/fechas.ts'
import type { Carta as TipoCarta, Panel } from '../compartido/tipos.ts'
import { Fallo } from './cliente.ts'
import { guarda } from './guarda.ts'
import { Yo } from './inicio.tsx'
import { bien, comparte, toque } from './nativo.ts'
import { Prueba } from './prueba.tsx'
import { nueva } from './textos.ts'
import { Boton, CampoLargo, Espera, Hoja, Icono, Opcion, Pantalla, SinRed, Sobre, useApp, useHaz, usePermisos, usePide, type Nombre } from './ui.tsx'

// ---------- El borrador ----------
// El texto se guarda solo en el celular mientras se escribe. Las fotos y la voz esperan en la memoria hasta que se guarda la carta.
interface Archivo { blob: Blob; url: string; subio: boolean }
interface Borrador { texto: string | null; respuesta: string | null; hojas: Archivo[]; voz: Archivo | null }
const memoria = new Map<string, Pick<Borrador, 'hojas' | 'voz'>>()
export function olvidaCartas() { for (const b of memoria.values()) for (const x of [...b.hojas, b.voz]) if (x) URL.revokeObjectURL(x.url); memoria.clear(); guarda.olvida('ejemplo:') }
const deBlob = (blob: Blob): Archivo => ({ blob, url: URL.createObjectURL(blob), subio: false })
function useBorrador(llave: string) {
  const [b, setB] = useState<Borrador>(() => ({ texto: null, respuesta: null, ...guarda.json<Pick<Borrador, 'texto' | 'respuesta'>>(llave), hojas: [], voz: null, ...memoria.get(llave) }))
  useEffect(() => {
    memoria.set(llave, { hojas: b.hojas, voz: b.voz })
    if (b.texto === null && b.respuesta === null) guarda.borra(llave); else guarda.pon(llave, JSON.stringify({ texto: b.texto, respuesta: b.respuesta }))
  }, [b, llave])
  return { b, pon: (x: Partial<Borrador> | ((v: Borrador) => Partial<Borrador>)) => setB((v) => ({ ...v, ...(typeof x === 'function' ? x(v) : x) })), limpia: () => { for (const x of [...b.hojas, b.voz]) if (x) URL.revokeObjectURL(x.url); setB({ texto: null, respuesta: null, hojas: [], voz: null }) } }
}
type Mi = ReturnType<typeof useBorrador>
const hayBorrador = (b: Borrador) => Boolean(b.texto?.trim() || b.respuesta?.trim() || b.hojas.length || b.voz)

export function Carta() {
  const { cli, cuenta, persona, ruta } = useApp(), quien = persona || cuenta!.id, mi = useBorrador(`${cli.ejemplo ? 'ejemplo:' : ''}carta:${quien}`)
  const { dato: p, error: e1, recarga: r1 } = usePide('panel'), { dato: c, error: e2, recarga: r2 } = usePide('carta', p?.carta.hay ? {} : null)
  if (!p || (p.carta.hay && !c)) return <Pantalla titulo="Tu carta" derecha={<Yo />}><Espera error={e1 ?? e2} recarga={() => Promise.all([r1(), r2()])} /></Pantalla>
  if (nueva(p)) return <Prueba p={p} error={e1} />
  const x = { p, c: c ?? null, mi, quien }, paso = ruta.split('/')[1]
  if (paso === 'escribir') return <Escribir {...x} />
  if (paso === 'foto') return <Fotos {...x} />
  if (paso === 'voz') return <Voz {...x} />
  if (paso === 'guardar') return <Guardar {...x} />
  if (!p.carta.hay) return <Empezar {...x} error={e1} />
  return p.carta.abierta ? <Abierta {...x} error={e1 ?? e2} /> : <Guardada {...x} error={e1 ?? e2} />
}
interface Todo { p: Panel; c: TipoCarta | null; mi: Mi; quien: string }

const textoAbre = (abre: string | null) => abre ? { fecha: `El ${textoFecha(abre)}, en el reto anual`, nota: 'A los 90 días te recordamos que la releas.' } : { fecha: 'En el reto anual', nota: 'Te avisamos la fecha. A los 90 días te recordamos que la releas.' }
const Lee = ({ p }: { p: Panel }) => <>La van a leer <b>{p.persona.kid ? 'ustedes' : 'tú'} y {p.persona.coach ? `${p.persona.coach}, ${p.persona.kid ? 'su' : 'tu'} coach` : p.persona.kid ? 'su coach' : 'tu coach'}</b>. Nunca se publica.</>

// ---------- Empezarla ----------
function Empezar({ p, mi, error }: Todo & { error: Fallo | undefined }) {
  const { ir } = useApp(), [como, setComo] = useState(false), { b } = mi
  return (
    <Pantalla titulo={p.persona.kid ? 'Que le escriba a quien va a ser en un año' : 'Escríbele a quien vas a ser en un año'} derecha={<Yo />}>
      <SinRed error={error} />
      <section className="tarjeta gris conicono"><Sobre /><p><Lee p={p} /></p></section>
      {hayBorrador(b) && <section className="tarjeta"><h2>Tienes una carta empezada</h2><p>Está guardada en este celular.</p><Boton tipo="chico" className="negro" hace={() => ir(b.texto?.trim() || b.respuesta?.trim() ? 'carta/escribir' : b.hojas.length ? 'carta/foto' : 'carta/voz')}>Seguir donde iba</Boton></section>}
      <div className="caminos">
        <Camino n="lapiz" titulo="Escribirla aquí" nota="Desde tu celular" hace={() => ir('carta/escribir')} />
        <Camino n="camara" titulo="Subir una foto" nota="Si la escribiste a mano" hace={() => ir('carta/foto')} />
        {tipoVoz() && <Camino n="micro" titulo="Grabar mi voz" nota="Si te sale mejor hablando" hace={() => ir('carta/voz')} />}
      </div>
      <section><h2>Qué puedes contarle</h2><ul className="puntos"><li>Qué quieres lograr</li><li>Qué te ha frenado</li><li>Por qué empiezas hoy</li></ul></section>
      <Boton tipo="liga" hace={() => setComo(true)}>Cómo funciona la carta</Boton>
      {como && <ComoFunciona p={p} cierra={() => setComo(false)} />}
    </Pantalla>
  )
}
const Camino = ({ n, titulo, nota, hace }: { n: Nombre; titulo: string; nota: string; hace: () => void }) => <button type="button" className="camino" onClick={() => { toque(); hace() }}><Icono n={n} /><span><b>{titulo}</b><small>{nota}</small></span></button>
const ComoFunciona = ({ p, cierra }: { p: Panel; cierra: () => void }) => (
  <Hoja titulo="Cómo funciona la carta" cierra={cierra}>
    <dl className="reglas">
      <div><dt>Es tuya</dt><dd>No hay forma correcta de hacerla. Puedes cambiarla cuando quieras.</dd></div>
      <div><dt>La lee tu coach</dt><dd>Así sabe por qué entrenas y te acompaña mejor. También puede abrirla quien administra el sistema del estudio. Nunca se publica.</dd></div>
      <div><dt>Se abre {p.carta.abre ? `el ${textoFecha(p.carta.abre)}` : 'en el reto anual'}</dt><dd>La lees junto a todo lo que hiciste en el año y escribes la siguiente.</dd></div>
      <div><dt>Tú decides cómo la usamos</dt><dd>Antes de guardarla eliges si usamos tus palabras en tus mensajes y si te la mandamos cuando dejas de venir.</dd></div>
    </dl>
  </Hoja>
)

// ---------- Escribirla ----------
function Escribir({ c, mi: { b, pon } }: Todo) {
  const { ir, atras, avisa } = useApp(), texto = b.texto ?? c?.texto ?? '', respuesta = b.respuesta ?? c?.respuesta ?? ''
  return (
    <Pantalla titulo={c?.texto ? 'Cambia tu carta' : 'Escribe tu carta'} nota="Se guarda sola en este celular mientras escribes." regresa>
      <CampoLargo etiqueta="Para quien voy a ser en un año" rows={9} maxLength={8000} placeholder="Hoy empiezo porque…" value={texto} onChange={(e) => pon({ texto: e.target.value })} />
      <CampoLargo etiqueta="Lo que me contesta" ayuda="Escríbelo como si ya hubiera pasado el año." rows={5} maxLength={8000} value={respuesta} onChange={(e) => pon({ respuesta: e.target.value })} />
      <div className="pie">
        <Boton hace={() => (texto.trim() ? ir('carta/guardar') : avisa('Escribe aunque sea una línea.'))}>Siguiente</Boton>
        <Boton tipo="liga" hace={atras}>Seguir después</Boton>
      </div>
    </Pantalla>
  )
}

// ---------- Con fotos ----------
const TOPE = 8
/** Una foto derecha, de máximo 1600 puntos por lado. Así pesa poco y se lee bien. */
async function achica(f: Blob): Promise<Blob> {
  const url = URL.createObjectURL(f), img = new Image()
  try {
    img.src = url
    await img.decode()
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k))
    const g = c.getContext('2d')!
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height)
    const b = await new Promise<Blob | null>((s) => c.toBlob(s, 'image/jpeg', 0.82))
    if (!b) throw 0
    return b
  } catch { throw new Fallo('No pudimos abrir esa foto. Prueba con otra.', 'dato') } finally { URL.revokeObjectURL(url) }
}
function Fotos({ c, mi: { b, pon } }: Todo) {
  const { ir, avisa } = useApp(), [va, setVa] = useState(false), quedan = TOPE - (c?.archivos.length ?? 0) - b.hojas.length - (b.voz ? 1 : 0)
  async function agrega(e: ChangeEvent<HTMLInputElement>) {
    const l = [...(e.target.files ?? [])].slice(0, quedan)
    e.target.value = ''
    if (!l.length) return
    setVa(true)
    try { for (const f of l) { const x = deBlob(await achica(f)); pon((v) => ({ hojas: [...v.hojas, x] })) } } catch (x) { avisa(x instanceof Fallo ? x.message : 'No pudimos abrir esa foto. Prueba con otra.') }
    setVa(false)
  }
  const otra = b.hojas.length > 0
  return (
    <Pantalla titulo={otra ? 'Tus hojas' : 'Una foto de tu carta'} nota="Con buena luz y la hoja completa." regresa>
      {otra && <ol className="hojas">{b.hojas.map((h, i) => <li key={h.url}><img src={h.url} alt={`Hoja ${i + 1}`} /><button type="button" className="redondo" aria-label={`Quitar la hoja ${i + 1}`} onClick={() => { toque(); URL.revokeObjectURL(h.url); pon((v) => ({ hojas: v.hojas.filter((y) => y !== h) })) }}><Icono n="cerrar" /></button></li>)}</ol>}
      {quedan > 0 ? (
        <div className="acciones">
          <label className={`b ${otra ? 'b-linea' : 'b-lleno'}`} aria-busy={va || undefined}><input type="file" accept="image/*" capture="environment" className="oculto" disabled={va} onChange={agrega} /><Icono n="camara" /><span>{otra ? 'Tomar otra hoja' : 'Tomar foto'}</span></label>
          <label className="b b-linea" aria-busy={va || undefined}><input type="file" accept="image/*" multiple className="oculto" disabled={va} onChange={agrega} /><span>{otra ? 'Elegir otra foto' : 'Elegir una foto'}</span></label>
        </div>
      ) : <p className="nota">Caben ocho archivos por carta.</p>}
      {otra && <div className="pie"><Boton disabled={va} hace={() => ir('carta/guardar')}>Siguiente</Boton></div>}
    </Pantalla>
  )
}

// ---------- Con su voz ----------
const TIPOS_VOZ = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4;codecs=opus', 'audio/mp4'], MAXIMO = 300
function tipoVoz(): string | null { try { return typeof navigator.mediaDevices?.getUserMedia === 'function' ? TIPOS_VOZ.find((t) => MediaRecorder.isTypeSupported(t)) ?? null : null } catch { return null } }
const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
function Voz({ mi: { b, pon } }: Todo) {
  const { ir } = useApp(), [seg, setSeg] = useState<number | null>(null), para = useRef<(() => void) | null>(null)
  // Si sale de la pantalla o de la app, se guarda lo que ya grabó.
  useEffect(() => { const f = () => { if (document.visibilityState === 'hidden') para.current?.() }; document.addEventListener('visibilitychange', f); return () => { document.removeEventListener('visibilitychange', f); para.current?.() } }, [])
  async function graba() {
    let flujo: MediaStream
    try { flujo = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch { throw new Fallo('No hay permiso para usar el micrófono. Dalo en los Ajustes de tu celular.') }
    const rec = new MediaRecorder(flujo, { mimeType: tipoVoz()!, audioBitsPerSecond: 48_000 }), partes: Blob[] = [], empezo = Date.now()
    const cuenta = setInterval(() => { const s = Math.floor((Date.now() - empezo) / 1000); setSeg(s); if (s >= MAXIMO) para.current?.() }, 250)
    para.current = () => { para.current = null; clearInterval(cuenta); setSeg(null); if (rec.state !== 'inactive') rec.stop() }
    rec.ondataavailable = (e) => { if (e.data.size) partes.push(e.data) }
    rec.onstop = () => { para.current?.(); for (const t of flujo.getTracks()) t.stop(); const x = new Blob(partes, { type: 'audio/mp4' }); if (x.size > 100) pon({ voz: deBlob(x) }) }
    rec.start(); setSeg(0)
  }
  return (
    <Pantalla titulo={b.voz ? 'Escúchala' : 'Graba tu carta'} nota={b.voz ? undefined : 'Hasta cinco minutos. Puedes repetirla.'} regresa>
      {b.voz && seg === null ? <>
        <audio controls src={b.voz.url} preload="metadata" />
        <Boton tipo="linea" icono="micro" hace={() => { URL.revokeObjectURL(b.voz!.url); pon({ voz: null }) }}>Grabarla otra vez</Boton>
        <div className="pie"><Boton hace={() => ir('carta/guardar')}>Siguiente</Boton></div>
      </> : <>
        <p className="tiempo" role="timer">{reloj(seg ?? 0)}</p>
        <div className="pie">{seg === null ? <Boton icono="micro" hace={graba}>Empezar a grabar</Boton> : <Boton icono="alto" hace={() => para.current?.()}>Terminar</Boton>}</div>
      </>}
    </Pantalla>
  )
}

// ---------- Antes de guardarla ----------
const Permisos = ({ x, cambia }: { x: { palabras: boolean; mandar: boolean }; cambia: (y: { palabras?: boolean; mandar?: boolean }) => void }) => (
  <fieldset className="opciones">
    <legend>Tú decides</legend>
    <Opcion tipo="varias" nombre="palabras" marcada={x.palabras} cambia={(palabras) => cambia({ palabras })} titulo="Usar mis palabras en mis mensajes">Una IA saca unas frases, como tu meta, y con ellas te escribimos y te llamamos.</Opcion>
    <Opcion tipo="varias" nombre="mandar" marcada={x.mandar} cambia={(mandar) => cambia({ mandar })} titulo="Mándamela si dejo de venir">Te llega a las cuatro faltas seguidas.</Opcion>
  </fieldset>
)
function Guardar({ p, c, mi: { b, limpia }, quien }: Todo) {
  const { cli, ir, avisa } = useApp(), haz = useHaz(), [x, setX] = useState({ palabras: p.permisos.palabras, mandar: p.permisos.mandar }), [sube, setSube] = useState<string | null>(null), abre = textoAbre(p.carta.abre), texto = b.texto ?? c?.texto ?? ''
  if (!texto.trim() && !b.hojas.length && !b.voz && !c?.archivos.length) return <Pantalla titulo="Tu carta está vacía" regresa><Boton hace={() => ir('carta')}>Empezarla</Boton></Pantalla>
  async function guardaTodo() {
    const faltan = [...b.hojas, ...(b.voz ? [b.voz] : [])].filter((a) => !a.subio)
    try {
      // Si la red se corta a la mitad, lo que ya subió no se manda otra vez.
      for (const [i, a] of faltan.entries()) { setSube(faltan.length > 1 ? `Subiendo ${i + 1} de ${faltan.length}…` : 'Subiendo tu carta…'); await cli.sube(quien, a.blob); a.subio = true }
      await haz('guardaCarta', { texto, respuesta: b.respuesta ?? c?.respuesta ?? '', ...x })
    } finally { setSube(null) }
    limpia(); bien(); avisa('Guardamos tu carta.'); ir('carta')
  }
  return (
    <Pantalla titulo="Antes de guardarla" regresa>
      <section className="tarjeta gris conicono"><span className="cara"><Icono n="persona" /></span><p><b>{p.persona.coach ?? (p.persona.kid ? 'Su coach' : 'Tu coach')} la va a leer</b><br />Para acompañarte mejor. Nunca se publica.</p></section>
      <Permisos x={x} cambia={(y) => setX((v) => ({ ...v, ...y }))} />
      <section className="tarjeta"><h2 className="suave">Se abre</h2><p className="medio">{abre.fecha}</p><p>{abre.nota}</p></section>
      <div className="pie"><p className="nota" role="status">{sube ?? 'Puedes cambiar esto cuando quieras.'}</p><Boton hace={guardaTodo}>Guardar mi carta</Boton></div>
    </Pantalla>
  )
}

// ---------- Ya guardada ----------
function Texto({ c, quien }: { c: TipoCarta; quien: string }) {
  return (
    <section className="tarjeta fuerte lacarta">
      {c.texto && <div><h2>Para quien voy a ser en un año</h2><p>{c.texto}</p></div>}
      {c.respuesta && <div><h2>Lo que me contesta</h2><p>{c.respuesta}</p></div>}
      {c.archivos.length > 0 && <div className="adjuntos">{c.archivos.map((a) => <Adjunto key={a.n} a={a} quien={quien} />)}</div>}
    </section>
  )
}
/** Las hojas y la voz viven en Go High Level: se piden al verlas y no se quedan en el celular. */
function Adjunto({ a, quien }: { a: TipoCarta['archivos'][number]; quien: string }) {
  const { cli } = useApp(), [url, setUrl] = useState<string | null | undefined>(undefined)
  useEffect(() => { let u = '', vivo = true; cli.baja(quien, a.n).then((x) => { u = URL.createObjectURL(x); if (vivo) setUrl(u); else URL.revokeObjectURL(u) }, () => { if (vivo) setUrl(null) }); return () => { vivo = false; if (u) URL.revokeObjectURL(u) } }, [cli, quien, a.n])
  if (url === undefined) return <p className="cargando">Cargando…</p>
  if (url === null) return <p className="nota">{a.tipo === 'voz' ? 'No pudimos traer tu grabación.' : 'No pudimos traer esta hoja.'}</p>
  return a.tipo === 'voz' ? <audio controls src={url} preload="metadata" /> : <img src={url} alt={`Hoja ${a.n + 1} de tu carta`} />
}
function Guardada({ p, c, quien, mi, error }: Todo & { error: Fallo | undefined }) {
  const { ir, avisa } = useApp(), haz = useHaz(), permisos = usePermisos(p), [quita, setQuita] = useState(false), abre = textoAbre(p.carta.abre), caben = c!.archivos.length < TOPE
  return (
    <Pantalla titulo="Tu carta" nota={p.carta.fecha ? `La escribiste el ${textoFechaAnio(p.carta.fecha)}` : undefined} derecha={<Yo />}>
      <SinRed error={error} />
      {hayBorrador(mi.b) && <section className="tarjeta gris"><h2>Tienes cambios sin guardar</h2><div className="juntos"><Boton tipo="chico" className="negro" hace={() => ir('carta/guardar')}>Guardarlos</Boton><Boton tipo="chico" hace={mi.limpia}>Descartarlos</Boton></div></section>}
      <Texto c={c!} quien={quien} />
      <section className="tarjeta"><h2 className="suave">Se abre</h2><p className="medio">{abre.fecha}</p><p>{abre.nota}</p></section>
      <Permisos {...permisos} />
      <div className="acciones">
        <Boton tipo="linea" icono="lapiz" hace={() => ir('carta/escribir')}>{c!.texto ? 'Cambiar mi carta' : 'Escribir algo más'}</Boton>
        {caben && <Boton tipo="linea" icono="camara" hace={() => ir('carta/foto')}>Agregar una hoja</Boton>}
        {caben && tipoVoz() && !p.carta.voz && <Boton tipo="linea" icono="micro" hace={() => ir('carta/voz')}>Agregar mi voz</Boton>}
        {c!.archivos.length > 0 && c!.texto && <Boton tipo="liga" hace={() => setQuita(true)}>Quitar las hojas y la voz</Boton>}
      </div>
      {quita && <Hoja titulo="¿Quitamos las hojas y la voz?" cierra={() => setQuita(false)}><p>Se borran de tu carta. El texto se queda.</p><Boton hace={async () => { await haz('quitaArchivos'); avisa('Listo. Se quedó solo el texto.'); setQuita(false) }}>Quitarlas</Boton><Boton tipo="linea" hace={() => setQuita(false)}>Dejarlas</Boton></Hoja>}
    </Pantalla>
  )
}

// ---------- El día que se abre ----------
function Abierta({ p, c, quien, error }: Todo & { error: Fallo | undefined }) {
  const { hoy, avisa } = useApp(), haz = useHaz(), [otra, setOtra] = useState(false), playeras = p.premios.filter((x) => x.estado !== 'falta' && x.cosa !== 'reconocimiento').length
  return (
    <Pantalla titulo={p.carta.abre === hoy ? 'Hoy se abre tu carta' : 'Se abrió tu carta'} nota={p.carta.fecha ? `La escribiste el ${textoFechaAnio(p.carta.fecha)}` : undefined} derecha={<Yo />}>
      <SinRed error={error} />
      <Texto c={c!} quien={quien} />
      <section className="tarjeta gris centro"><h2>Lo que has hecho</h2><dl className="cifras"><div><dd>{p.hits.clases.toLocaleString('en-US')}</dd><dt>{p.hits.clases === 1 ? 'clase' : 'clases'}</dt></div><div><dd>{p.hits.total.toLocaleString('en-US')}</dd><dt>HITs</dt></div><div><dd>{playeras}</dd><dt>{playeras === 1 ? 'playera' : 'playeras'}</dt></div></dl></section>
      <div className="pie"><Boton hace={() => setOtra(true)}>Escribir la siguiente</Boton></div>
      {otra && (
        <Hoja titulo="Escribir la siguiente" cierra={() => setOtra(false)}>
          <p>Esta carta se guarda en tu ficha del estudio y deja de verse en la app. Si la quieres a la mano, guarda una copia.</p>
          {c!.texto && <Boton tipo="linea" hace={() => comparte([c!.texto, c!.respuesta].filter(Boolean).join('\n\n'), null)}>Guardar una copia</Boton>}
          <Boton hace={async () => { await haz('otraCarta'); setOtra(false); avisa('Lista para la siguiente.') }}>Empezar la siguiente</Boton>
        </Hoja>
      )}
    </Pantalla>
  )
}
