// Lo que usa el equipo: la puerta, la lista de cada clase, los socios y los números.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DIAS, fechaDe, masDias, pesos, textoFecha, textoFechaAnio, textoHora } from '../compartido/fechas.ts'
import { NOMBRES, OBJETIVOS, primerNombre, type Clave } from '../compartido/reglas.ts'
import type { Acceso, ClaseVista, Falta, Ficha as FichaDe, Lista } from '../compartido/servicio.ts'
import type { Horario, Rol } from '../compartido/tipos.ts'
import { Fallo, type Dato } from './cliente.ts'
import { Historial, HojaPago } from './cobros.tsx'
import { DatosDe, whats } from './socio.tsx'
import { cuando, cuandoMin, cuantos, diaRelativo, faltaPara, fechaCorta, mayuscula, PUESTOS, telefonoLegible } from './textos.ts'
import { acerca, Barra, Boton, Campo, Espera, Forma, Foto, Hoja, Icono, Opciones, Qr, Sena, useApp, usePide } from './ui.tsx'

const TODAS = [
  { r: 'numeros', n: 'Números', i: 'grafica', de: 3 }, { r: 'puerta', n: 'Puerta', i: 'qr', de: 2 }, { r: 'clases', n: 'Clases', i: 'calendario', de: 1 }, { r: 'socios', n: 'Socios', i: 'gente', de: 2 },
  { r: 'faltan', n: 'Faltas', i: 'reloj', de: 1 }, { r: 'horario', n: 'Horario', i: 'lista', de: 3 }, { r: 'equipo', n: 'Equipo', i: 'persona', de: 3 },
] as const
const NIVEL: Record<Rol, number> = { coach: 1, recepcion: 2, direccion: 3 }
export const pestanas = (rol: Rol) => TODAS.filter((x) => x.de <= NIVEL[rol])

export function EquipoApp({ yo }: { yo: { nombre: string; rol: Rol } }) {
  const { ruta } = useApp(), menu = pestanas(yo.rol), r = menu.find((x) => x.r === ruta)?.r ?? menu[0]!.r, [ficha, setFicha] = useState<string | null>(null)
  return (
    <>
      {r === 'puerta' ? <Puerta ver={setFicha} /> : r === 'clases' ? <Dia rol={yo.rol} ver={setFicha} /> : r === 'socios' ? <Socios ver={setFicha} /> : r === 'faltan' ? <Faltan yo={yo.nombre} ver={setFicha} /> : r === 'horario' ? <Semana /> : r === 'equipo' ? <Gente /> : <Numeros />}
      {ficha && <Ficha key={ficha} id={ficha} rol={yo.rol} cierra={() => setFicha(null)} ver={setFicha} />}
    </>
  )
}

// ---------- La puerta ----------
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
  const video = useRef<HTMLVideoElement>(null), ultimo = useRef(lee), [estado, setEstado] = useState<'abre' | 'va' | 'no'>('abre'), [lado, setLado] = useState<'user' | 'environment'>('environment')
  ultimo.current = lee
  useEffect(() => {
    let vivo = true, flujo: MediaStream | null = null, reloj: ReturnType<typeof setTimeout> | undefined
    const abre = async () => {
      setEstado('abre')
      try {
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: lado, width: { ideal: 1280 } }, audio: false })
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
  }, [lado])
  return (
    <div className="camara">
      <video ref={video} muted playsInline hidden={estado === 'no'} />
      {estado === 'no' ? <p>La cámara no está disponible. Da permiso en el navegador o busca a la persona por nombre.</p> : <><i className="mira" /><Boton tipo="linea" chico icono="camara" hace={() => setLado(lado === 'user' ? 'environment' : 'user')}>Cambiar cámara</Boton></>}
    </div>
  )
}
const dePersona = (x: { id: string; nombre: string }) => ({ id: x.id, nombre: x.nombre })

function Puerta({ ver }: { ver: (id: string) => void }) {
  const { cli, intenta } = useApp(), [a, setA] = useState<Acceso | null>(null), [hoja, setHoja] = useState<'alta' | 'qr' | null>(null), leido = useRef({ texto: '', t: 0, va: false }), dia = usePide('dia'), arriba = useRef<HTMLDivElement>(null)
  const pon = (x: Acceso) => { setA(x); requestAnimationFrame(() => acerca(arriba.current)) }
  async function lee(texto: string) {
    const u = leido.current, t = Date.now()
    if (u.va || (u.texto === texto && t - u.t < 8000)) return
    leido.current = { texto, t, va: true }
    await intenta(async () => pon(await cli.llamar('leerPase', { texto })))
    leido.current = { texto, t: Date.now(), va: false }
  }
  const registra = async (persona: string, x: object = {}) => pon(await cli.llamar('registrarVisita', { persona, ...x }))
  const actual = dia.dato?.clases.find((k) => k.id === dia.dato!.actual), pases = cli.pases?.()
  return (
    <>
      <h1 className="vh" tabIndex={-1}>Puerta</h1>
      <div className="mostrador">
        <div className="lee">
          {pases ? (
            <div className="camara ejemplo-c"><p>En el estudio la tableta lee el pase con la cámara. Aquí, tócalo:</p>{pases.map((x) => <Boton key={x.nombre} icono="qr" hace={() => { leido.current.texto = ''; return lee(x.texto) }}>Leer el pase de {x.nombre}</Boton>)}</div>
          ) : <Camara lee={(t) => void lee(t)} />}
          <Buscador ver={ver} accion={{ texto: 'Llegó', hace: (x) => registra(x.id) }} />
          <div className="filab"><Boton tipo="linea" chico icono="mas" hace={() => setHoja('alta')}>Registrar a alguien</Boton><Boton tipo="linea" chico icono="qr" hace={() => setHoja('qr')}>QR para crear cuenta</Boton></div>
        </div>
        <div ref={arriba} aria-live="polite">
          {a ? <Resultado a={a} registra={registra} cierra={() => setA(null)} ver={ver} /> : dia.dato ? (
            <section className="caja"><h2>{actual ? `Ahora: ${actual.nombre}, ${textoHora(actual.hora)}` : 'No hay clase en este momento'}</h2>
              {actual ? <><p className="cifra"><b>{actual.llegaron}</b> de {actual.apartadas} ya llegaron</p>{actual.apartadas > 0 && <Barra de={0} a={actual.apartadas} va={actual.llegaron} etiqueta="Llegadas" />}<p>{actual.coach ? `Da la clase ${actual.coach}. ` : ''}{actual.libres === null ? 'Sin límite de lugares.' : `${cuantos(actual.cupo! - actual.apartadas, 'lugar libre', 'lugares libres')} de ${actual.cupo}.`}</p></>
                : <p>{(() => { const k = dia.dato.clases.find((x) => !x.cancelada && Date.parse(x.inicia) > cli.ahora()); return k ? `La siguiente es a las ${textoHora(k.hora)}: ${k.nombre}${k.coach ? ` con ${k.coach}` : ''}.` : 'Ya no hay más clases hoy.' })()}</p>}
            </section>
          ) : <Espera {...dia} />}
          {dia.dato && dia.dato.entregas.length > 0 && <section className="caja"><h2>Por entregar</h2><ul className="lineas">{dia.dato.entregas.map((e) => <li key={e.id}><div><b>{e.nombre}</b><span>{e.quien}{e.cosa.startsWith('playera') ? `, ${e.talla ? `talla ${e.talla}` : 'falta su talla'}` : ''}</span></div><Boton tipo="linea" chico hace={() => cli.llamar('entregar', { entrega: e.id })}>Entregar</Boton></li>)}</ul></section>}
        </div>
      </div>
      {hoja === 'alta' && <Alta cierra={() => setHoja(null)} listo={(id) => { setHoja(null); ver(id) }} />}
      {hoja === 'qr' && <Hoja titulo="Crea tu cuenta" cierra={() => setHoja(null)}><div className="granpase"><Qr texto={`${cli.sitio}/?prueba&de=recepci%C3%B3n`} etiqueta="Código para crear una cuenta" /><p>La persona lo escanea con su celular, crea su login y aparta su clase de prueba.</p></div></Hoja>}
    </>
  )
}
function Resultado({ a, registra, cierra, ver }: { a: Acceso; registra: (persona: string, x?: object) => Promise<void>; cierra: () => void; ver: (id: string) => void }) {
  const { cli } = useApp(), [paga, setPaga] = useState<'cobrar' | 'inscribir' | null>(null), p = a.persona, clase = a.clase ? { clase: a.clase.id } : {}
  const tono: Clave = a.estatus && (a.semaforo === 'pasa' || a.estatus === 'pausa') ? (a.estatus === 'por_vencer' ? 'corriente' : a.estatus) : a.semaforo === 'pasa' ? 'corriente' : a.semaforo === 'cobra' ? 'pendiente' : a.semaforo === 'no' ? 'vencido' : 'prueba'
  const [entregadas, setEntregadas] = useState<string[]>([]), porDar = a.entregas.filter((e) => !entregadas.includes(e.id))
  return (
    <section className="acceso">
      <header className={`semaforo k-${tono}`}><h2><Sena clave={tono} />{a.titulo}</h2><p>{a.detalle}</p></header>
      {p && <div className="quien"><Foto foto={p.foto} nombre={p.nombre} /><div><b>{p.nombre}</b><span>{[p.plan, `${p.hits.toLocaleString('en-US')} HITs`].filter(Boolean).join(', ')}</span></div></div>}
      {a.nota && <p className="nota">{a.nota}</p>}
      {p && (
        <div className="filab">
          {a.accion === 'cobrar' && a.pagar && <Boton hace={() => setPaga('cobrar')}>Cobrar {pesos(a.pagar.monto)}</Boton>}
          {a.accion === 'inscribir' && <Boton hace={() => setPaga('inscribir')}>Inscribir</Boton>}
          {a.accion === 'reanudar' && <Boton hace={async () => { await cli.llamar('reanudar', { persona: p.id }); await registra(p.id, clase) }}>Quitar la pausa y entrar</Boton>}
          {a.accion === 'mover_prueba' && <Boton hace={() => registra(p.id, { ...clase, mover: true })}>Cambiarla a hoy</Boton>}
          {a.accion === 'reactivar_prueba' && <Boton hace={async () => { await cli.llamar('reactivarPrueba', { persona: p.id }); await registra(p.id, clase) }}>Reactivar su prueba y entrar</Boton>}
          {a.accion === 'sin_lugar' && <Boton hace={() => registra(p.id, { ...clase, sin_lugar: true })}>Dejar entrar</Boton>}
          {a.opciones.map((k) => <Boton key={k.id} tipo="linea" hace={() => registra(p.id, { clase: k.id })}>{k.nombre}, {textoHora(k.hora)}</Boton>)}
          {porDar.map((e) => <Boton key={e.id} tipo="linea" icono="caja" hace={async () => { await cli.llamar('entregar', { entrega: e.id }); setEntregadas([...entregadas, e.id]) }}>Entregué {e.nombre.charAt(0).toLowerCase() + e.nombre.slice(1)}</Boton>)}
        </div>
      )}
      <div className="filab pie"><Boton tipo="linea" chico hace={cierra}>Siguiente</Boton>{p && <Boton tipo="texto" chico hace={() => ver(p.id)}>Ver ficha</Boton>}{a.nueva && a.visita && <Boton tipo="texto" chico hace={async () => { await cli.llamar('deshacerVisita', { visita: a.visita }); cierra() }}>Fue un error, quitar visita</Boton>}</div>
      {paga && p && <HojaPago mostrador persona={dePersona(p)} {...(paga === 'cobrar' ? { monto: a.pagar!.monto } : {})} cierra={() => setPaga(null)} listo={() => { if (!a.nueva) void registra(p.id, clase) }} />}
    </section>
  )
}
type Renglon = Dato<'buscar'>[number]
function Buscador({ ver, accion }: { ver: (id: string) => void; accion?: { texto: string; hace: (x: Renglon) => Promise<unknown> } }) {
  const [q, setQ] = useState(''), [b, setB] = useState(''), x = usePide('buscar', b.trim().length >= 2 ? { texto: b } : null)
  useEffect(() => { const t = setTimeout(() => setB(q), 220); return () => clearTimeout(t) }, [q])
  return (
    <div className="busca">
      <Campo etiqueta="Buscar por nombre, correo o WhatsApp" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
      {b.trim().length >= 2 && (x.dato ? (x.dato.length ? <ul className="lineas">{x.dato.map((y) => <li key={y.id}><button type="button" className="nombre" onClick={() => ver(y.id)}><Sena clave={y.estatus} /><span><b>{y.nombre}</b><span>{NOMBRES[y.estatus]}{y.plan ? `, ${y.plan}` : ''}{y.kid ? ', Kids' : ''}</span></span></button>{accion && <Boton tipo="linea" chico hace={async () => { await accion.hace(y); setQ(''); setB('') }}>{accion.texto}</Boton>}</li>)}</ul> : <p className="ay">Nadie con ese dato. Regístralo o pídele que cree su cuenta.</p>) : <Espera {...x} />)}
    </div>
  )
}
function Alta({ cierra, listo }: { cierra: () => void; listo: (id: string) => void }) {
  const { cli } = useApp(), [f, setF] = useState({ nombre: '', correo: '', whatsapp: '' }), [meta, setMeta] = useState<string | null>(null), pon = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  return (
    <Hoja titulo="Registrar a alguien" cierra={cierra}>
      <Forma boton="Registrar" manda={async () => listo((await cli.llamar('alta', { ...f, meta })).persona)}>
        <Campo etiqueta="Nombre" autoComplete="off" value={f.nombre} onChange={pon('nombre')} />
        <Campo etiqueta="Correo" type="email" autoComplete="off" value={f.correo} onChange={pon('correo')} ayuda="Cuando entre con este correo, va a encontrar su cuenta lista." />
        <Campo etiqueta="WhatsApp" type="tel" autoComplete="off" value={f.whatsapp} onChange={pon('whatsapp')} />
        <Opciones etiqueta="¿Qué quiere lograr?" opciones={OBJETIVOS} valor={meta} elige={(m) => setMeta(m === meta ? null : m)} />
      </Forma>
    </Hoja>
  )
}

// ---------- Las clases del día ----------
function Dia({ rol, ver }: { rol: Rol; ver: (id: string) => void }) {
  const { cli, avisar } = useApp(), hoy = fechaDe(new Date(cli.ahora())), [fecha, setFecha] = useState(hoy), x = usePide('dia', { fecha }), [elegida, setElegida] = useState<string | null>(null), [cancela, setCancela] = useState<ClaseVista | null>(null), [motivo, setMotivo] = useState('')
  const fila = useRef<HTMLUListElement>(null), ks = x.dato?.clases ?? [], ahora = cli.ahora(), sel = ks.find((k) => k.id === elegida) ?? ks.find((k) => k.id === x.dato?.actual) ?? ks.find((k) => !k.cancelada && Date.parse(k.inicia) > ahora) ?? ks.at(-1)
  // En celular los horarios van en una fila: que la clase elegida quede a la vista.
  useEffect(() => { const u = fila.current, li = u?.querySelector<HTMLElement>('[aria-pressed=true]')?.parentElement; if (u && li) u.scrollLeft = li.offsetLeft - u.offsetLeft - (u.clientWidth - li.clientWidth) / 2 }, [sel?.id])
  return (
    <>
      <header className="cab conflechas"><h1 tabIndex={-1}>{diaRelativo(fecha, hoy)}</h1><div className="filab"><button type="button" className="ico" aria-label="Día anterior" onClick={() => setFecha(masDias(fecha, -1))}><Icono n="atras" /></button>{fecha !== hoy && <Boton tipo="linea" chico hace={() => setFecha(hoy)}>Hoy</Boton>}<button type="button" className="ico gira" aria-label="Día siguiente" onClick={() => setFecha(masDias(fecha, 1))}><Icono n="atras" /></button></div></header>
      {!x.dato ? <Espera {...x} /> : !ks.length ? <p className="ay">No hay clases este día.</p> : (
        <div className="lista2">
          <ul className="turnos" ref={fila}>{ks.map((k) => <li key={k.id}><button type="button" aria-pressed={k.id === sel?.id} onClick={() => setElegida(k.id)} className={k.cancelada ? 'no' : ''}><b>{textoHora(k.hora)}</b><span>{k.nombre}</span><span>{k.cancelada ? 'Cancelada' : Date.parse(k.inicia) > ahora ? `${k.apartadas}${k.cupo ? ` de ${k.cupo}` : ''} apartados` : cuantos(k.llegaron, 'llegó', 'llegaron')}</span></button></li>)}</ul>
          {sel && <ListaDe key={sel.id} clase={sel.id} rol={rol} ver={ver} cancela={() => { setMotivo(''); setCancela(sel) }} />}
        </div>
      )}
      {cancela && <Hoja titulo="Cancelar esta clase" cierra={() => setCancela(null)}><p>{cancela.nombre}, {cuandoMin(cancela, hoy)}. Se avisa a {cuantos(cancela.apartadas + cancela.en_espera, 'persona', 'personas')} y nadie pierde su clase de prueba.</p>
        <Forma boton="Cancelar la clase" extra={<Boton tipo="linea" hace={() => setCancela(null)}>Conservarla</Boton>} manda={async () => { const r = await cli.llamar('cancelarClase', { clase: cancela.id, motivo }); setCancela(null); avisar(`Clase cancelada. Se avisa a ${cuantos(r.avisadas, 'persona', 'personas')}.`) }}><Campo etiqueta="Motivo" placeholder="Día feriado" value={motivo} onChange={(e) => setMotivo(e.target.value)} ayuda="Se incluye en el mensaje." /></Forma></Hoja>}
    </>
  )
}
function ListaDe({ clase, rol, ver, cancela }: { clase: string; rol: Rol; ver: (id: string) => void; cancela: () => void }) {
  const { cli } = useApp(), x = usePide('lista', { clase }), [a, setA] = useState<Acceso | null>(null), [agrega, setAgrega] = useState(false)
  const registra = async (persona: string, y: object = {}) => { const r = await cli.llamar('registrarVisita', { persona, clase, ...y }); setA(r.semaforo === 'pasa' && !r.entregas.length ? null : r); setAgrega(false) }
  if (!x.dato) return <Espera {...x} />
  const { clase: k, personas, guardados } = x.dato, abierta = !k.cancelada && Date.parse(k.inicia) - 3600e3 <= cli.ahora(), llegaron = personas.filter((p) => p.visita).length
  const fila = (p: Lista['personas'][number]) => (
    <li key={p.id} className={p.visita ? 'ya' : ''}>
      <button type="button" className="nombre" onClick={() => ver(p.id)}><Foto foto={p.foto} nombre={p.nombre} /><span><b>{p.nombre}{p.primera && <span className="marca">Primera vez</span>}</b><span>{p.primera && p.meta ? `Su meta: ${p.meta.charAt(0).toLowerCase() + p.meta.slice(1)}` : p.estatus === 'corriente' || p.estatus === 'por_vencer' ? `${p.hits.toLocaleString('en-US')} HITs` : <em className={`k-${p.estatus}`}><Sena clave={p.estatus} />{NOMBRES[p.estatus]}</em>}</span></span></button>
      {p.visita ? <Boton tipo="texto" chico icono="cerrar" aria-label={`Quitar la visita de ${p.nombre}`} hace={() => cli.llamar('deshacerVisita', { visita: p.visita })}>{textoHora(p.visita_hora!)}</Boton> : abierta && <Boton chico tipo="linea" hace={() => registra(p.id)}>Llegó</Boton>}
    </li>
  )
  const dentro = personas.filter((p) => p.reserva !== 'espera' || p.visita), espera = personas.filter((p) => p.reserva === 'espera' && !p.visita)
  return (
    <section className="caja">
      <header className="entre"><div><h2>{k.nombre}, {textoHora(k.hora)}</h2><p>{k.cancelada ? `Cancelada${k.motivo ? `: ${k.motivo}` : ''}` : `${k.coach ? `${k.coach}. ` : ''}${llegaron} de ${dentro.length} ya llegaron${k.cupo ? `. Caben ${k.cupo}${guardados ? `, ${guardados} de esos lugares son para clases de prueba` : ''}` : ''}.`}</p></div>{abierta && <Boton tipo="linea" chico icono="mas" hace={() => setAgrega(true)}>Agregar</Boton>}</header>
      {dentro.length ? <ul className="lineas">{dentro.map(fila)}</ul> : !k.cancelada && <p className="ay">Todavía nadie aparta lugar.</p>}
      {espera.length > 0 && <><h3>Lista de espera</h3><ul className="lineas">{espera.map(fila)}</ul></>}
      {NIVEL[rol] >= 2 && !k.cancelada && !llegaron && <div className="filab"><Boton tipo="texto" chico hace={cancela}>Cancelar esta clase</Boton></div>}
      {agrega && <Hoja titulo="Agregar a la lista" cierra={() => setAgrega(false)}><Buscador ver={ver} accion={{ texto: 'Llegó', hace: (y) => registra(y.id) }} /></Hoja>}
      {a && <Hoja titulo={a.persona?.nombre ?? 'Acceso'} cierra={() => setA(null)}>{NIVEL[rol] < 2 && a.accion && ['cobrar', 'inscribir', 'reactivar_prueba'].includes(a.accion) ? <><p className="total">{a.titulo}</p><p>{a.detalle}. Pídele que pase a recepción.</p></> : <Resultado a={a} registra={registra} cierra={() => setA(null)} ver={(id) => { setA(null); ver(id) }} />}</Hoja>}
    </section>
  )
}

// ---------- Socios ----------
const CLAVES: Clave[] = ['corriente', 'por_vencer', 'pendiente', 'vencido', 'pausa', 'prueba', 'baja']
function Socios({ ver }: { ver: (id: string) => void }) {
  const { cli } = useApp(), [q, setQ] = useState(''), [estatus, setEstatus] = useState<Clave | null>(null), x = usePide('socios', { estatus }), hoy = fechaDe(new Date(cli.ahora())), [alta, setAlta] = useState(false)
  const s = q.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim(), ps = x.dato?.personas.filter((p) => !s || p.nombre.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().includes(s)) ?? []
  return (
    <>
      <header className="cab entre"><h1 tabIndex={-1}>Socios</h1><Boton tipo="linea" chico icono="mas" hace={() => setAlta(true)}>Registrar a alguien</Boton></header>
      <div className="chips filtros" role="group" aria-label="Filtrar por estatus"><button type="button" className="chip" aria-pressed={!estatus} onClick={() => setEstatus(null)}>Todos {x.dato ? x.dato.total : ''}</button>{CLAVES.map((c) => <button key={c} type="button" className="chip" aria-pressed={estatus === c} disabled={!x.dato?.cuenta[c]} onClick={() => setEstatus(c)}><Sena clave={c} />{NOMBRES[c]} {x.dato?.cuenta[c] ?? 0}</button>)}</div>
      <Campo etiqueta="Buscar por nombre" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      {!x.dato ? <Espera {...x} /> : ps.length ? (
        <table className="tabla"><thead><tr><th>Nombre</th><th>Estatus</th><th>Plan</th><th>Próximo pago</th><th>HITs</th><th>Última visita</th></tr></thead>
          <tbody>{ps.map((p) => <tr key={p.id} onClick={() => ver(p.id)}><td><button type="button" className="enlace">{p.nombre}</button></td><td><span className="est"><Sena clave={p.estatus} />{NOMBRES[p.estatus]}</span></td><td>{p.plan ?? 'Sin plan'}</td><td>{p.proximo && p.estatus !== 'baja' ? `${fechaCorta(p.proximo, hoy)}, ${pesos(p.monto!)}` : ''}</td><td className="num">{p.hits.toLocaleString('en-US')}</td><td>{p.ultima_visita ? fechaCorta(p.ultima_visita, hoy) : 'Todavía no'}</td></tr>)}</tbody></table>
      ) : <p className="ay">Nadie con ese filtro.</p>}
      {alta && <Alta cierra={() => setAlta(false)} listo={(id) => { setAlta(false); ver(id) }} />}
    </>
  )
}
function Ficha({ id, rol, cierra, ver }: { id: string; rol: Rol; cierra: () => void; ver: (id: string) => void }) {
  const x = usePide('ficha', { persona: id }), p = x.dato
  return <Hoja titulo={p?.persona.nombre ?? 'Ficha'} cierra={cierra} ancha>{p ? <FichaCuerpo p={p} rol={rol} ver={ver} /> : <Espera {...x} />}</Hoja>
}
function FichaCuerpo({ p, rol, ver }: { p: FichaDe; rol: Rol; ver: (id: string) => void }) {
  const { cli, avisar } = useApp(), hoy = fechaDe(new Date(cli.ahora())), [hoja, setHoja] = useState<'cobrar' | 'inscribir' | 'apartar' | 'editar' | 'cancelar' | 'pausar' | 'tarjeta' | null>(null), [a, setA] = useState<Acceso | null>(null), [notas, setNotas] = useState(p.notas ?? ''), [link, setLink] = useState('')
  const e = p.estatus, sin = e.clave === 'prueba' || e.clave === 'baja', caja = NIVEL[rol] >= 2, per = p.persona, tel = per.whatsapp ?? p.tutor?.whatsapp ?? null, corriente = e.clave === 'corriente' || e.clave === 'por_vencer'
  const registra = async (persona: string, y: object = {}) => setA(await cli.llamar('registrarVisita', { persona, ...y })), fuera = () => setHoja(null)
  return (
    <>
      <div className="quien grande"><Foto foto={per.foto} nombre={per.nombre} /><div><span className="est"><Sena clave={e.clave} />{e.termina && e.clave !== 'baja' ? `Al corriente, termina el ${textoFecha(e.termina)}` : NOMBRES[e.clave]}</span><span>{p.plan ? `${p.plan.nombre}${p.plan.fundador ? ', fundador' : ''}, ${pesos(p.plan.precio)} ${p.plan.meses === 12 ? 'al año' : 'al mes'}` : { disponible: 'No ha usado su clase de prueba', apartada: `Prueba apartada: ${p.prueba.clase ? cuandoMin(p.prueba.clase, hoy) : ''}`, tomada: 'Ya tomó su clase de prueba', no_llego: 'No llegó a su clase de prueba' }[p.prueba.estado]}</span></div></div>
      <div className="filab">
        {tel && <a className="b b-linea b-ch" href={whats(tel, `Hola ${primerNombre(p.tutor?.nombre ?? per.nombre)}, `)} target="_blank" rel="noreferrer"><Icono n="whatsapp" />WhatsApp</a>}
        <Boton tipo="linea" chico hace={() => registra(per.id)}>Registrar entrada</Boton>
        <Boton tipo="linea" chico hace={() => setHoja('apartar')}>Apartar clase</Boton>
        {caja && <>
          {sin ? <Boton chico hace={() => setHoja('inscribir')}>Inscribir</Boton> : !e.termina && e.clave !== 'pausa' && (!e.automatico || !corriente) && <Boton chico tipo={corriente ? 'linea' : 'lleno'} hace={() => setHoja('cobrar')}>Cobrar {pesos(e.monto!)}</Boton>}
          {e.clave === 'prueba' && p.prueba.estado === 'no_llego' && <Boton tipo="linea" chico hace={async () => { await cli.llamar('reactivarPrueba', { persona: per.id }); avisar('Ya puede apartar otra clase de prueba.') }}>Reactivar su prueba</Boton>}
          {corriente && !e.termina && <Boton tipo="linea" chico hace={() => setHoja('pausar')}>Pausar</Boton>}
          {e.clave === 'pausa' && <Boton tipo="linea" chico hace={async () => { const r = await cli.llamar('reanudar', { persona: per.id }); avisar(`Listo. Su próximo cobro es el ${textoFecha(r.proximo)}.`) }}>Quitar la pausa</Boton>}
          {e.automatico && !e.termina && <Boton tipo="linea" chico hace={async () => { setLink((await cli.llamar('cambiarTarjeta', { persona: per.id })).url); setHoja('tarjeta') }}>Cambiar tarjeta</Boton>}
          {e.termina && e.clave !== 'baja' ? <Boton tipo="linea" chico hace={async () => { await cli.llamar('seguir', { persona: per.id }); avisar('Su plan continúa.') }}>Continuar su plan</Boton> : !sin && !e.termina && <Boton tipo="texto" chico hace={() => setHoja('cancelar')}>Cancelar plan</Boton>}
          <Boton tipo="texto" chico icono="lapiz" hace={() => setHoja('editar')}>Editar datos</Boton>
        </>}
      </div>
      {a && <Resultado a={a} registra={registra} cierra={() => setA(null)} ver={() => setA(null)} />}
      <div className="dos">
        <section className="caja"><h3>Datos</h3><dl className="datos">
          {([['Meta', per.meta], ['Coach', p.coach], ['Talla', per.talla], ['WhatsApp', tel && telefonoLegible(tel)], ['Correo', per.correo], ['Mamá o papá', p.tutor?.nombre], ['Llegó por', p.fuente && mayuscula(p.fuente)], ['Desde', textoFechaAnio(per.desde)], ['Permiso de fotos', per.permiso_fotos ? 'Sí' : 'No'], ['Código de 2x1', p.plan?.grupo && (p.plan.pareja ? `Con ${p.plan.pareja}` : p.plan.grupo)]] as [string, ReactNode][]).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="rompe">{v}</dd></div>)}
          {!sin && e.clave !== 'pausa' && <div><dt>{e.automatico ? 'Próximo cobro' : 'Pagado hasta'}</dt><dd>{textoFechaAnio(e.proximo!)}</dd></div>}
          {e.pausa && <div><dt>Regresa</dt><dd>{textoFechaAnio(e.pausa.hasta)}</dd></div>}
        </dl>{(p.hijos.length > 0 || p.tutor) && <div className="filab">{[...p.hijos, ...(p.tutor ? [p.tutor] : [])].map((h) => <Boton key={h.id} tipo="linea" chico hace={() => ver(h.id)}>Ver a {primerNombre(h.nombre)}</Boton>)}</div>}</section>
        <section className="caja"><h3>HITs</h3><p className="cifra"><b>{p.hits.total.toLocaleString('en-US')}</b> en {cuantos(per.visitas, 'clase', 'clases')}</p>{p.hits.siguiente && <><Barra de={p.hits.desde} a={p.hits.siguiente.hits} va={p.hits.total} etiqueta="Avance" /><p>{faltaPara(p, true)}</p></>}
          {p.entregas.length > 0 && <ul className="lineas">{p.entregas.map((y) => <li key={y.id}><div><b>{y.nombre}</b><span>{y.entregada ? `Entregado ${fechaCorta(fechaDe(y.entregada), hoy)}` : 'Por entregar'}</span></div>{!y.entregada && caja && <Boton tipo="linea" chico hace={() => cli.llamar('entregar', { entrega: y.id })}>Entregar</Boton>}</li>)}</ul>}</section>
        <section className="caja"><h3>Notas del equipo</h3><Forma boton="Guardar nota" manda={async () => { await cli.llamar('anotar', { persona: per.id, notas }); avisar('Nota guardada.') }}><div className="campo"><label className="vh" htmlFor="notas">Notas</label><textarea id="notas" rows={3} value={notas} onChange={(y) => setNotas(y.target.value)} placeholder="Solo las ve el equipo." /></div></Forma></section>
        <section className="caja"><h3>Últimas visitas</h3>{p.visitas.length ? <ul className="lineas">{p.visitas.map((v) => <li key={v.id}><div><b>{mayuscula(fechaCorta(v.fecha, hoy))}, {textoHora(v.hora)}</b><span>{v.nombre}{v.prueba ? ', clase de prueba' : ''}</span></div></li>)}</ul> : <p className="ay">Todavía no ha venido.</p>}</section>
        {caja && <section className="caja"><h3>Pagos</h3><Historial pagos={p.pagos} /></section>}
        {p.reservas.length > 0 && <section className="caja"><h3>Apartadas</h3><ul className="lineas">{p.reservas.map((k) => <li key={k.id}><div><b>{cuando(k, hoy)}</b><span>{k.nombre}{k.mia === 'espera' ? ', en espera' : ''}</span></div><Boton tipo="linea" chico hace={() => cli.llamar('cancelarReserva', { reserva: k.reserva_id })}>Cancelar</Boton></li>)}</ul></section>}
      </div>
      {(hoja === 'cobrar' || hoja === 'inscribir') && <HojaPago mostrador persona={dePersona(per)} {...(hoja === 'cobrar' ? { monto: e.monto! } : {})} cierra={fuera} />}
      {hoja === 'apartar' && <Apartar persona={dePersona(per)} hoy={hoy} cierra={fuera} />}
      {hoja === 'editar' && <Hoja titulo="Editar datos" cierra={fuera}><DatosDe p={per} kid={per.kid} /></Hoja>}
      {hoja === 'tarjeta' && <Hoja titulo="Cambiar su tarjeta" cierra={fuera}><div className="granpase"><Qr texto={link} etiqueta="Código para cambiar la tarjeta" /><p>Que lo escanee con su celular y guarde la tarjeta nueva.</p></div></Hoja>}
      {hoja === 'pausar' && <Hoja titulo={`Pausar a ${per.nombre}`} cierra={fuera}><p>Empieza hoy, dura un mes y no se cobra. Se cancelan los lugares que tenga apartados.</p><div className="filab"><Boton hace={async () => { const r = await cli.llamar('pausar', { persona: per.id }); fuera(); avisar(`En pausa hasta el ${textoFecha(r.hasta)}.`) }}>Pausar un mes</Boton><Boton tipo="linea" hace={fuera}>Regresar</Boton></div></Hoja>}
      {hoja === 'cancelar' && <CancelarPlan p={p} cierra={fuera} />}
    </>
  )
}
function CancelarPlan({ p, cierra }: { p: FichaDe; cierra: () => void }) {
  const { cli, avisar } = useApp(), [motivo, setMotivo] = useState('')
  return <Hoja titulo={`Cancelar el plan de ${p.persona.nombre}`} cierra={cierra}><p>Se cancela hoy y no hay más cobros. Entrena hasta terminar lo que ya pagó y conserva sus HITs.</p>
    <Forma boton="Cancelar el plan" extra={<Boton tipo="linea" hace={cierra}>Conservarlo</Boton>} manda={async () => { const r = await cli.llamar('cancelarPlan', { persona: p.persona.id, motivo }); cierra(); avisar(`Cancelado. Entrena hasta el ${textoFecha(r.termina)}.`) }}><Campo etiqueta="Motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} /></Forma></Hoja>
}
function Apartar({ persona, hoy, cierra }: { persona: { id: string; nombre: string }; hoy: string; cierra: () => void }) {
  const { cli, avisar } = useApp(), x = usePide('clases', { persona: persona.id })
  return <Hoja titulo={`Apartar para ${persona.nombre}`} cierra={cierra}>{x.dato ? (x.dato.length ? <ul className="lineas">{x.dato.map((k) => <li key={k.id}><div><b>{cuando(k, hoy)}</b><span>{k.nombre}{k.coach ? ` con ${k.coach}` : ''}. {k.cancelada ? 'Cancelada' : k.mia === 'apartada' ? 'Ya tiene lugar' : k.mia ? 'En espera' : k.libres === null ? 'Lugares abiertos' : cuantos(k.libres, 'lugar', 'lugares')}</span></div>{!k.mia && !k.cancelada && <Boton tipo="linea" chico hace={async () => { const r = await cli.llamar('apartar', { persona: persona.id, clase: k.id }); cierra(); avisar(r.estado === 'apartada' ? `Lugar apartado para ${cuandoMin(k, hoy)}.` : 'Quedó en la lista de espera.') }}>Apartar</Boton>}</li>)}</ul> : <p className="ay">No hay clases abiertas.</p>) : <Espera {...x} />}</Hoja>
}

// ---------- Quién no ha venido ----------
function Faltan({ yo, ver }: { yo: string; ver: (id: string) => void }) {
  const { cli } = useApp(), hoy = fechaDe(new Date(cli.ahora())), x = usePide('faltan'), sin = x.dato?.filter((p) => !p.proxima) ?? [], con = x.dato?.filter((p) => p.proxima) ?? []
  const mensaje = (p: Falta) => `Hola ${primerNombre(p.nombre)}, soy ${primerNombre(yo)}, de Unbroken. ¿Cómo vas? ¿Qué día te aparto lugar esta semana?`
  const fila = (p: Falta) => (
    <li key={p.id}><button type="button" className="nombre" onClick={() => ver(p.id)}><span className="dias-n"><b>{p.dias}</b>días</span><span><b>{p.nombre}</b><span>{p.proxima ? `Viene ${cuandoMin(p.proxima, hoy)}` : [p.coach && `Coach ${p.coach}`, p.meta && `meta: ${p.meta.charAt(0).toLowerCase() + p.meta.slice(1)}`].filter(Boolean).join(', ') || `${p.hits.toLocaleString('en-US')} HITs`}</span></span></button>{!p.proxima && p.whatsapp && <a className="b b-linea b-ch" href={whats(p.whatsapp, mensaje(p))} target="_blank" rel="noreferrer"><Icono n="whatsapp" />Escribirle</a>}</li>
  )
  return (
    <>
      <header className="cab"><h1 tabIndex={-1}>Faltas</h1><p>Quién lleva cinco días o más sin venir. Escríbele con una hora concreta: es más fácil decir que sí.</p></header>
      {!x.dato ? <Espera {...x} /> : !x.dato.length ? <p className="ay">Todos vinieron en los últimos cinco días.</p> : <>
        <h2 className="subt">Sin lugar apartado, {sin.length}</h2>
        {sin.length ? <ul className="lineas faltas">{sin.map(fila)}</ul> : <p className="ay">Quienes faltaron ya apartaron su siguiente clase.</p>}
        {con.length > 0 && <><h2 className="subt">Ya apartaron, {con.length}</h2><ul className="lineas faltas">{con.map(fila)}</ul></>}
      </>}
    </>
  )
}

// ---------- Dirección ----------
function Numeros() {
  const x = usePide('numeros'), n = x.dato
  if (!n) return <Espera {...x} />
  const max = Math.max(1, ...n.horas.map((h) => h.cupo)), maxP = Math.max(1, ...n.planes.map((p) => p.personas))
  return (
    <>
      <h1 className="titulo" tabIndex={-1}>Números</h1>
      <dl className="cifras">
        <div><dt>Socios activos</dt><dd>{n.activos}</dd><dd>{cuantos(n.nuevos, 'nuevo', 'nuevos')} y {cuantos(n.bajas, 'cancelación', 'cancelaciones')} en 30 días</dd></div>
        <div><dt>Ingreso al mes</dt><dd>{pesos(n.ingreso)}</dd><dd>Élite repartido en 12 meses</dd></div>
        <div><dt>Cobrado este mes</dt><dd>{pesos(n.cobrado)}</dd><dd>Mensualidades, inscripciones y Élite</dd></div>
        <div><dt>Por cobrar</dt><dd>{pesos(n.deben.monto)}</dd><dd>{cuantos(n.deben.personas, 'persona', 'personas')}</dd></div>
        <div><dt>De prueba a socio</dt><dd>{n.pruebas.tomadas ? `${Math.round((n.pruebas.inscritas / n.pruebas.tomadas) * 100)}%` : 'Sin datos'}</dd><dd>{n.pruebas.inscritas} de {cuantos(n.pruebas.tomadas, 'prueba', 'pruebas')} en 30 días</dd></div>
        <div><dt>Lugares de fundador</dt><dd>{n.fundadores.van} <small>de {n.fundadores.de}</small></dd><dd>Hasta el {textoFecha(n.fundadores.hasta)}</dd></div>
      </dl>
      <div className="dos">
        <section className="caja"><h2>Asistencia por horario</h2><p className="ay sube">Promedio por clase, últimas 4 semanas</p>{n.horas.length ? <ul className="barras">{n.horas.map((h) => <li key={h.hora}><span>{textoHora(h.hora)}</span><i style={{ width: `${(h.cupo / max) * 100}%` }}><i style={{ width: `${Math.min(100, (h.promedio / h.cupo) * 100)}%` }} /></i><b>{h.promedio.toFixed(1)} <small>de {Math.round(h.cupo)}</small></b></li>)}</ul> : <p className="ay">Aparece con las primeras clases.</p>}</section>
        <div>
        <section className="caja"><h2>Socios por plan</h2><p className="ay sube">Personas activas hoy</p>{n.planes.length ? <ul className="barras">{n.planes.map((p) => <li key={p.nombre}><span>{p.nombre}</span><i style={{ width: '100%' }} className="sinfondo"><i style={{ width: `${(p.personas / maxP) * 100}%` }} /></i><b>{p.personas}</b></li>)}</ul> : <p className="ay">Todavía no hay socios.</p>}</section>
        <section className="caja"><h2>Personas por estatus</h2>{CLAVES.some((c) => n.cuenta[c]) ? <ul className="lineas corta">{CLAVES.filter((c) => n.cuenta[c]).map((c) => <li key={c}><span className="est"><Sena clave={c} />{NOMBRES[c]}</span><b className="num">{n.cuenta[c]}</b></li>)}</ul> : <p className="ay">Todavía no hay nadie registrado.</p>}</section>
        {n.avisos_con_error > 0 && <section className="caja"><h2>Avisos sin enviar</h2><p>{cuantos(n.avisos_con_error, 'aviso no pudo', 'avisos no pudieron')} llegar a Go High Level. Se intentan otra vez solos; si el número crece, revisa la llave de conexión.</p></section>}
        </div>
      </div>
    </>
  )
}
const TIPO = { adultos: 'Adultos', kids: 'Kids', evento: 'Evento' } as const
function Semana() {
  const x = usePide('horario'), [edita, setEdita] = useState<Partial<Horario> | null>(null), nombres = new Map(x.dato?.coaches.map((c) => [c.id, c.nombre]))
  return (
    <>
      <header className="cab entre"><div><h1 tabIndex={-1}>Horario</h1><p>Las clases se abren solas cada semana a partir de aquí.</p></div><Boton icono="mas" chico hace={() => setEdita({ dia: 1, hora: '19:00', minutos: 60, tipo: 'adultos', nombre: 'UBKN 12', cupo: 16, coach_id: null })}>Agregar clase</Boton></header>
      {!x.dato ? <Espera {...x} /> : <div className="semana">{DIAS.map((d, i) => ({ d, hs: x.dato!.horario.filter((h) => h.dia === i + 1) })).filter((y) => y.hs.length).map(({ d, hs }) => <section key={d}><h2>{mayuscula(d)}</h2><ul>{hs.map((h) => <li key={h.id}><button type="button" onClick={() => setEdita(h)}><b>{textoHora(h.hora)}</b><span>{h.nombre}</span><span>{h.coach_id ? nombres.get(h.coach_id) : 'Sin coach'}{h.cupo ? `, ${h.cupo}` : ''}</span></button></li>)}</ul></section>)}</div>}
      {edita && x.dato && <EditaClase h={edita} coaches={x.dato.coaches} cierra={() => setEdita(null)} />}
    </>
  )
}
function EditaClase({ h, coaches, cierra }: { h: Partial<Horario>; coaches: { id: string; nombre: string }[]; cierra: () => void }) {
  const { cli, avisar } = useApp(), [f, setF] = useState({ nombre: h.nombre ?? '', tipo: h.tipo ?? 'adultos', dia: String(h.dia ?? 1), hora: h.hora ?? '19:00', minutos: String(h.minutos ?? 60), cupo: h.cupo == null ? '' : String(h.cupo), coach_id: h.coach_id ?? '' })
  return (
    <Hoja titulo={h.id ? 'Editar clase' : 'Agregar clase'} cierra={cierra}>
      <Forma boton="Guardar" extra={h.id && <Boton tipo="texto" hace={async () => { await cli.llamar('quitarHorario', { id: h.id }); cierra(); avisar('Clase quitada del horario.') }}>Quitar del horario</Boton>} manda={async () => {
        await cli.llamar('guardarHorario', { ...(h.id ? { id: h.id } : {}), nombre: f.nombre, tipo: f.tipo, dia: Number(f.dia), hora: f.hora, minutos: Number(f.minutos), cupo: f.cupo === '' ? null : Number(f.cupo), coach_id: f.coach_id || null })
        cierra(); avisar('Horario guardado.')
      }}>
        <Campo etiqueta="Nombre de la clase" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
        <Opciones etiqueta="Para" opciones={(['adultos', 'kids', 'evento'] as const).map((v) => ({ v, n: TIPO[v] }))} valor={f.tipo} elige={(tipo) => setF({ ...f, tipo })} />
        <Opciones etiqueta="Día" opciones={DIAS.map((d, i) => ({ v: String(i + 1), n: mayuscula(d) }))} valor={f.dia} elige={(dia) => setF({ ...f, dia })} />
        <div className="par"><Campo etiqueta="Hora" type="time" value={f.hora} onChange={(e) => setF({ ...f, hora: e.target.value })} /><Campo etiqueta="Minutos" inputMode="numeric" value={f.minutos} onChange={(e) => setF({ ...f, minutos: e.target.value })} /><Campo etiqueta="Lugares" inputMode="numeric" placeholder="Sin límite" value={f.cupo} onChange={(e) => setF({ ...f, cupo: e.target.value })} /></div>
        <Opciones etiqueta="Coach" opciones={[{ v: '', n: 'Sin asignar' }, ...coaches.map((c) => ({ v: c.id, n: c.nombre }))]} valor={f.coach_id} elige={(coach_id) => setF({ ...f, coach_id })} />
      </Forma>
    </Hoja>
  )
}
type Miembro = Dato<'equipoLista'>[number]
function Gente() {
  const { cli, avisar } = useApp(), x = usePide('equipoLista'), [e, setE] = useState<Partial<Miembro> | null>(null)
  return (
    <>
      <header className="cab entre"><div><h1 tabIndex={-1}>Equipo</h1><p>Cada quien entra con su correo y ve lo que le toca.</p></div><Boton icono="mas" chico hace={() => setE({ rol: 'coach', activo: true })}>Agregar</Boton></header>
      {!x.dato ? <Espera {...x} /> : <ul className="lineas">{x.dato.map((m) => <li key={m.id} className={m.activo ? '' : 'no'}><button type="button" className="nombre" onClick={() => setE(m)}><Foto foto={null} nombre={m.nombre} /><span><b>{m.nombre}{m.yo ? ', tú' : ''}</b><span className="rompe">{m.correo}. {m.activo ? (m.entro ? PUESTOS[m.rol] : `${PUESTOS[m.rol]}, no ha entrado`) : 'Sin acceso'}</span></span></button><Icono n="lapiz" /></li>)}</ul>}
      {e && <Hoja titulo={e.id ? e.nombre! : 'Agregar al equipo'} cierra={() => setE(null)}>
        <Forma boton="Guardar" extra={e.id && !e.yo && <Boton tipo="texto" hace={async () => { await cli.llamar('guardarEquipo', { ...e, activo: !e.activo }); setE(null); avisar(e.activo ? 'Ya no tiene acceso.' : 'Ya puede entrar otra vez.') }}>{e.activo ? 'Quitar acceso' : 'Dar acceso otra vez'}</Boton>} manda={async () => { if (!e.rol) throw new Fallo('Elige un puesto.', 'dato'); await cli.llamar('guardarEquipo', { ...e }); setE(null); avisar('Guardado. Entra con su correo, igual que los socios.') }}>
          <Campo etiqueta="Nombre" value={e.nombre ?? ''} onChange={(y) => setE({ ...e, nombre: y.target.value })} />
          <Campo etiqueta="Correo" type="email" value={e.correo ?? ''} onChange={(y) => setE({ ...e, correo: y.target.value })} />
          <Opciones etiqueta="Puesto" opciones={(['coach', 'recepcion', 'direccion'] as const).map((v) => ({ v, n: PUESTOS[v] }))} valor={e.rol ?? null} elige={(rol) => setE({ ...e, rol })} />
          <p className="ay sube">{e.rol === 'coach' ? 'Ve las listas de sus clases, marca llegadas y escribe a quien falta. No ve los pagos.' : e.rol === 'recepcion' ? 'Lee pases, registra, cobra, pausa y cancela.' : 'Ve todo: números, horario y equipo.'}</p>
        </Forma>
      </Hoja>}
    </>
  )
}
