// Lo que ve cada socio: su estatus, su pase, sus clases, sus HITs y sus pagos.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { diaDelMes, DIAS, diasEntre, diaSemana, fechaDe, masDias, pesos, textoFecha, textoFechaAnio, textoHora } from '../compartido/fechas.ts'
import { PASO, textoPase } from '../compartido/pase.ts'
import { METAS, COSAS, OBJETIVOS, primerNombre, TALLAS } from '../compartido/reglas.ts'
import type { ClaseVista, Panel, PlanVista } from '../compartido/servicio.ts'
import { Fallo } from './cliente.ts'
import { HojaPago, Historial, Planes } from './cobros.tsx'
import { clasesPara, cuando, cuandoMin, cuantos, diaRelativo, faltaPara, FORMAS, mensajeDe, type Va } from './textos.ts'
import { Barra, Boton, Campo, Espera, Forma, Foto, Hoja, Icono, Opciones, Qr, Sena, useApp, usePide } from './ui.tsx'
import playeraUbkn from './playera-ubkn.jpg'
import playeraNegra from './playera-negra.jpg'

export const DIRECCION = 'Av. División del Norte 3396, Coyoacán'
export const MAPA = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Unbroken Studio, Av. División del Norte 3396, Xotepingo, Coyoacán, Ciudad de México')
export const whats = (numero: string | null, texto: string) => `https://wa.me/${(numero ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`

export const PESTANAS = [
  { r: '', n: 'Inicio', i: 'casa' }, { r: 'clases', n: 'Clases', i: 'calendario' }, { r: 'hits', n: 'HITs', i: 'hits' }, { r: 'pagos', n: 'Pagos', i: 'tarjeta' },
] as const

export function Socio({ persona }: { persona: string }) {
  const { cli, ruta } = useApp(), x = usePide('panel', { persona }), { dato: p, recarga } = x
  // Con una clase por empezar, su pase se está leyendo en recepción: la pantalla se pone al día sola.
  const porEmpezar = Boolean(p?.reservas.some((k) => Math.abs(Date.parse(k.inicia) - cli.ahora()) < 3600e3))
  useEffect(() => {
    if (!porEmpezar) return
    const i = setInterval(() => { if (document.visibilityState === 'visible') void recarga() }, 6000)
    return () => clearInterval(i)
  }, [porEmpezar, recarga])
  if (!p) return <Espera {...x} />
  const hoy = fechaDe(new Date(cli.ahora()))
  if (ruta === 'clases') return <Clases key={persona} p={p} hoy={hoy} />
  if (ruta === 'hits') return <Hits p={p} />
  if (ruta === 'pagos') return <Pagos key={persona} p={p} hoy={hoy} />
  if (ruta === 'perfil') return <Perfil key={persona} p={p} />
  return <Inicio p={p} hoy={hoy} />
}

// ---------- Inicio ----------
function useVa(p: Panel) {
  const { cli, ir, avisar } = useApp(), [paga, setPaga] = useState(false)
  const va = async (a: Va) => {
    if (a === 'clases') ir('clases')
    else if (a === 'planes') ir('pagos')
    else if (a === 'pagar') setPaga(true)
    else if (a === 'escribir') { if (cli.whatsapp) cli.abre(whats(cli.whatsapp, `Hola, soy ${p.persona.nombre}. No pude llegar a mi clase de prueba y quiero reactivarla.`)); else avisar('Escríbenos por WhatsApp y la reactivamos.') }
    else if (a === 'reanudar') { const r = await cli.llamar('reanudar', { persona: p.persona.id }); avisar(`Listo, ya puedes entrenar. Tu próximo cobro es el ${textoFecha(r.proximo)}.`) }
    else { await cli.llamar('seguir', { persona: p.persona.id }); avisar('Tu plan continúa.') }
  }
  const hoja = paga && <HojaPago persona={p.persona} monto={p.estatus.monto!} automatico={p.estatus.automatico} cierra={() => setPaga(false)} />
  return { va, hoja }
}
function Inicio({ p, hoy }: { p: Panel; hoy: string }) {
  const { ir } = useApp(), m = mensajeDe(p, hoy), { va, hoja } = useVa(p), ficha = p.pagos.find((x) => x.estado === 'pendiente')
  const kid = p.persona.kid, pendientes = p.entregas.filter((e) => !e.entregada), prueba = m.clave === 'prueba', apartada = prueba && p.prueba.estado === 'apartada'
  const reserva = p.estatus.entra && !p.reservas.length
  return (
    <div className="dos">
      <div>
        <h1 className="vh" tabIndex={-1}>Inicio</h1>
        <section className={`estatus k-${m.clave}`} aria-label="Estatus">
          <h2><Sena clave={m.clave} />{m.titulo}</h2>
          <p>{m.detalle}</p>
          {m.boton && <Boton hace={() => va(m.boton!.va)}>{m.boton.texto}</Boton>}
        </section>
        <Pase p={p} texto={m.pase} activo={m.activo} />
        {ficha && <section className="caja"><h2>Tienes una ficha de OXXO por {pesos(ficha.monto)}</h2><p>Al pagarla, tu plan se activa solo. OXXO suele confirmar en un día hábil.</p>{ficha.recibo && <a className="b b-linea" href={ficha.recibo} target="_blank" rel="noreferrer">Ver mi ficha</a>}</section>}
      </div>
      <div>
        {apartada && <section className="caja"><h2>Antes de venir</h2><p>Llega diez minutos antes: platicamos {p.persona.meta ? `de tu meta, ${p.persona.meta.charAt(0).toLowerCase() + p.persona.meta.slice(1)},` : 'de tu meta'} y te prestamos guantes. Trae ropa cómoda y agua.</p><a className="b b-linea" href={MAPA} target="_blank" rel="noreferrer"><Icono n="pin" />{DIRECCION}</a></section>}
        {(p.reservas.length > 0 || reserva) && <section className="caja"><h2>{prueba ? 'Lugar apartado' : kid ? 'Sus clases' : 'Tus clases'}</h2><Reservas p={p} hoy={hoy} />{reserva && <><p>Todavía no hay ningún lugar apartado.</p><Boton tipo="linea" hace={() => ir('clases')}>Apartar una clase</Boton></>}</section>}
        <button type="button" className="caja vahits" onClick={() => ir('hits')}>
          <span className="cifra"><b>{p.hits.total.toLocaleString('en-US')}</b> {p.hits.siguiente ? `de ${p.hits.siguiente.hits.toLocaleString('en-US')} ` : ''}HITs</span>
          {p.hits.siguiente && <Barra de={p.hits.desde} a={p.hits.siguiente.hits} va={p.hits.total} etiqueta="Avance al siguiente premio" />}
          <span>{faltaPara(p)}</span>
        </button>
        {pendientes.length > 0 && <section className="caja"><h2>{kid ? 'Le espera' : 'Te espera'} en recepción</h2><ul className="lineas">{pendientes.map((e) => <li key={e.id}><div><b>{e.nombre}</b>{e.cosa.startsWith('playera') && <span>{p.persona.talla ? `Talla ${p.persona.talla}` : 'Falta la talla'}</span>}</div>{e.cosa.startsWith('playera') && !p.persona.talla && <Boton tipo="linea" chico hace={() => ir('perfil')}>Elegir talla</Boton>}</li>)}</ul></section>}
        {p.garantia && <section className="caja"><h2>Garantía de las primeras 8 clases</h2><ol className="ocho" aria-label={`Llevas ${p.garantia.van} de 8`}>{Array.from({ length: 8 }, (_, i) => <li key={i} className={i < p.garantia!.van ? 'si' : ''} />)}</ol><p>{p.garantia.van >= 8 ? 'Completaste las ocho. Si el sistema no es para ti, pide tu inscripción de regreso en recepción.' : `Llevas ${p.garantia.van} de 8. Completa las ocho antes del ${textoFecha(p.garantia.hasta)}; si el sistema no es para ti, te devolvemos la inscripción.`}</p></section>}
      </div>
      {hoja}
    </div>
  )
}
function useTurno() {
  const { cli } = useApp(), [t, setT] = useState(() => cli.ahora())
  useEffect(() => { const i = setInterval(() => setT(cli.ahora()), 1000); return () => clearInterval(i) }, [cli])
  return { t, queda: 1 - (t % PASO) / PASO }
}
function Pase({ p, texto, activo }: { p: Panel; texto: string; activo: boolean }) {
  const [grande, setGrande] = useState(false), { t, queda } = useTurno(), qr = textoPase({ codigo: p.persona.codigo, secreto: p.secreto }, t)
  return (
    <>
      <button type="button" className={`pase${activo ? '' : ' apagado'}`} onClick={() => setGrande(true)}>
        <Qr texto={qr} etiqueta="Mi pase" />
        <span className="pase-t"><b>{p.persona.kid ? `Pase de ${primerNombre(p.persona.nombre)}` : 'Mi pase'}</b><span>{texto}</span>{activo && <i className="tiempo"><i style={{ transform: `scaleX(${queda})` }} /></i>}</span>
      </button>
      {grande && <Hoja titulo={primerNombre(p.persona.nombre)} cierra={() => setGrande(false)}><div className="granpase"><Qr texto={qr} etiqueta="Mi pase" /><i className="tiempo"><i style={{ transform: `scaleX(${queda})` }} /></i><p>{activo ? 'Acércalo a la cámara de recepción.' : `${texto} Si lo muestras en recepción, ahí te ayudan.`}</p></div></Hoja>}
    </>
  )
}
function Reservas({ p, hoy }: { p: Panel; hoy: string }) {
  const { cli, avisar } = useApp(), [quita, setQuita] = useState<ClaseVista | null>(null), prueba = p.estatus.clave === 'prueba'
  return (
    <>
      <ul className="lineas">
        {p.reservas.map((k) => (
          <li key={k.id}><div><b>{cuando(k, hoy)}</b><span>{k.nombre}{k.coach ? ` con ${k.coach}` : ''}{k.mia === 'espera' ? `. Lugar ${k.turno} en la lista de espera` : ''}</span></div>{Date.parse(k.inicia) > cli.ahora() && <Boton tipo="linea" chico hace={() => setQuita(k)}>Cancelar</Boton>}</li>
        ))}
      </ul>
      {quita && <Hoja titulo={quita.mia === 'espera' ? '¿Salir de la lista de espera?' : '¿Cancelar el lugar?'} cierra={() => setQuita(null)}>
        <p>{cuando(quita, hoy)}. {prueba ? 'La clase de prueba regresa a la cuenta y puedes elegir otro día.' : quita.mia === 'espera' ? 'Se pierde el turno en la lista.' : 'El lugar pasa a quien esté en la lista de espera.'}</p>
        <div className="filab"><Boton hace={async () => { await cli.llamar('cancelarReserva', { reserva: quita.reserva_id }); setQuita(null); avisar(prueba ? 'Listo. Elige otro día cuando quieras.' : 'Listo, el lugar quedó libre.') }}>{quita.mia === 'espera' ? 'Salir de la lista' : 'Cancelar el lugar'}</Boton><Boton tipo="linea" hace={() => setQuita(null)}>Conservarlo</Boton></div>
      </Hoja>}
    </>
  )
}

// ---------- Clases ----------
function Clases({ p, hoy }: { p: Panel; hoy: string }) {
  const { cli, avisar } = useApp(), x = usePide('clases', { persona: p.persona.id }), ks = x.dato, [dia, setDia] = useState<string | null>(null), [confirma, setConfirma] = useState<ClaseVista | null>(null), m = mensajeDe(p, hoy), { va, hoja } = useVa(p)
  const prueba = m.clave === 'prueba', estado = p.prueba.estado, puede = prueba ? estado === 'disponible' : p.estatus.entra, dias = useMemo(() => {
    const ult = ks?.at(-1)?.fecha ?? hoy
    return Array.from({ length: Math.min(8, Math.max(1, diasEntre(hoy, ult) + 1)) }, (_, i) => masDias(hoy, i))
  }, [ks, hoy])
  if (!ks) return <Espera {...x} />
  const elegido = dia && dias.includes(dia) ? dia : dias.find((f) => ks.some((k) => k.fecha === f)) ?? hoy, deldia = ks.filter((k) => k.fecha === elegido), kid = p.persona.kid ? primerNombre(p.persona.nombre) : null
  async function aparta(k: ClaseVista) {
    const r = await cli.llamar('apartar', { persona: p.persona.id, clase: k.id })
    setConfirma(null)
    avisar(r.estado === 'apartada' ? `Lugar apartado para ${cuandoMin(k, hoy)}.` : 'Estás en la lista de espera. Si se libera un lugar, te avisamos.')
  }
  return (
    <>
      <header className="cab"><h1 tabIndex={-1}>Clases{kid ? ` de ${kid}` : ''}</h1><p>{prueba && estado === 'disponible' ? 'Elige una para tu clase de prueba. Es una sola, así que elige un día en el que sí puedas venir.' : 'Una hora con coach. Cada clase suma 12 HITs.'}</p></header>
      {!puede && <section className={`estatus k-${m.clave} corto`}><h2><Sena clave={m.clave} />{m.titulo}</h2><p>{prueba && estado === 'apartada' ? `${m.detalle}. Para cambiar de día, cancélala aquí abajo y elige otra.` : m.detalle}</p>{m.boton && <Boton hace={() => va(m.boton!.va)}>{m.boton.texto}</Boton>}</section>}
      <div className="dias" role="group" aria-label="Día">
        {dias.map((f) => <button key={f} type="button" className="dia" aria-pressed={f === elegido} disabled={!ks.some((k) => k.fecha === f)} onClick={() => setDia(f)} aria-label={diaRelativo(f, hoy)}><span>{f === hoy ? 'hoy' : DIAS[diaSemana(f) - 1]!.slice(0, 3)}</span><b>{diaDelMes(f)}</b></button>)}
      </div>
      <h2 className="subt">{diaRelativo(elegido, hoy)}</h2>
      {deldia.length === 0 ? <p className="ay">No hay clases este día.</p> : (
        <ul className="horas">
          {deldia.map((k) => {
            const llena = k.libres !== null && k.libres <= 0
            const lugares = k.cancelada ? `Cancelada${k.motivo ? `: ${k.motivo}` : ''}` : k.mia === 'espera' ? `Lugar ${k.turno} en la lista de espera` : k.libres === null ? 'Lugares abiertos' : llena ? (k.en_espera ? `Llena, ${k.en_espera} en espera` : 'Llena') : cuantos(k.libres, 'lugar', 'lugares')
            return (
              <li key={k.id} className={k.mia ? 'mia' : k.cancelada ? 'no' : ''}>
                <b className="hora">{textoHora(k.hora)}</b>
                <div><b>{k.nombre}</b><span>{k.coach ? `${k.coach}. ` : ''}{lugares}</span></div>
                {k.mia === 'apartada' ? <span className="listo"><Sena clave="corriente" />Apartada</span> : k.mia ? <span className="listo">En espera</span> : !k.cancelada && puede && (llena ? (prueba ? null : <Boton chico tipo="linea" hace={() => aparta(k)}>Lista de espera</Boton>) : <Boton chico hace={() => (prueba ? setConfirma(k) : aparta(k))}>Apartar</Boton>)}
              </li>
            )
          })}
        </ul>
      )}
      {p.reservas.length > 0 && <section className="caja"><h2>{prueba ? 'Lugar apartado' : 'Lugares apartados'}</h2><Reservas p={p} hoy={hoy} /></section>}
      {confirma && <Hoja titulo={kid ? `Clase de prueba de ${kid}` : 'Tu clase de prueba'} cierra={() => setConfirma(null)}>
        <p className="total">{cuando(confirma, hoy)}</p>
        <p>Es gratis y es una sola por persona. Si no vas a poder, cancélala antes de que empiece y eliges otro día. Si no llegas, se usa.</p>
        <div className="filab"><Boton hace={() => aparta(confirma)}>Apartar mi clase</Boton><Boton tipo="linea" hace={() => setConfirma(null)}>Ver otra</Boton></div>
      </Hoja>}
      {hoja}
    </>
  )
}

// ---------- HITs ----------
const FOTOS: Partial<Record<string, string>> = { playera_ubkn: playeraUbkn, playera_negra: playeraNegra }
function Hits({ p }: { p: Panel }) {
  const h = p.hits
  return (
    <>
      <header className="cab hits-c"><h1 tabIndex={-1}><b>{h.total.toLocaleString('en-US')}</b> HITs</h1><p>{faltaPara(p)}</p></header>
      <ol className="metas">
        {METAS.map((x, i) => {
          const antes = METAS[i - 1]?.hits ?? 0, listo = h.total >= x.hits, e = p.entregas.find((y) => y.cosa === x.cosa), va = h.siguiente?.hits === x.hits
          return (
            <li key={x.hits} className={listo ? 'si' : va ? 'va' : ''}>
              {FOTOS[x.cosa] ? <img src={FOTOS[x.cosa]} alt="" width="160" height="200" loading="lazy" /> : <span className="sinfoto"><Icono n="gente" /></span>}
              <div>
                <span className="cifra"><b>{x.hits.toLocaleString('en-US')}</b> HITs</span>
                <h2>{COSAS[x.cosa]}</h2>
                {va && <Barra de={antes} a={x.hits} va={h.total} etiqueta={`Avance a ${COSAS[x.cosa]}`} />}
                <p>{e?.entregada ? 'Entregado.' : e ? 'En recepción, por entregar.' : listo ? 'Meta cumplida.' : clasesPara(x.hits - h.total) === 1 ? 'Falta una clase.' : `Faltan ${clasesPara(x.hits - h.total)} clases.`}</p>
              </div>
            </li>
          )
        })}
      </ol>
      <section className="caja"><h2>Cómo se suman</h2><p>Cada clase son doce HITs. El running club del sábado también cuenta. Los HITs no se borran, tampoco con una pausa.</p>
        <dl className="datos"><div><dt>Clases tomadas</dt><dd>{p.persona.visitas}</dd></div><div><dt>Desde</dt><dd>{textoFechaAnio(p.persona.desde)}</dd></div></dl></section>
    </>
  )
}

// ---------- Pagos ----------
function Pagos({ p, hoy }: { p: Panel; hoy: string }) {
  const { cli, avisar } = useApp(), m = mensajeDe(p, hoy), { va, hoja } = useVa(p), [plan, setPlan] = useState<PlanVista | null>(null), [ver, setVer] = useState<'pausar' | 'cancelar' | 'cambiar' | null>(null), [motivo, setMotivo] = useState('')
  const sin = !p.plan || p.estatus.clave === 'baja', mensual = p.plan && !sin && p.plan.meses === 1, x = usePide('planes', sin || (mensual && !p.persona.kid) ? { persona: p.persona.id } : null), elite = x.dato?.find((y) => y.clave === 'elite')
  const e = p.estatus, corriente = e.clave === 'corriente' || e.clave === 'por_vencer', quedan = p.plan ? p.plan.pausas_al_ano - p.plan.pausas : 0
  const hechos = <section className="caja"><h2>Pagos hechos</h2><Historial pagos={p.pagos} />{p.pagos.length > 0 && <p className="ay">Los recibos no son factura. Si la necesitas, pídela en recepción.</p>}</section>
  return (
    <>
      <header className="cab"><h1 tabIndex={-1}>{sin ? 'Elige tu plan' : 'Pagos'}</h1>{sin && <p>{p.plan ? 'Regresas sin pagar inscripción y conservas tus HITs.' : 'Clases ilimitadas de una hora, con coach. Sin plazo forzoso en los planes mensuales.'}</p>}</header>
      {sin ? (x.dato ? <Planes planes={x.dato} elige={setPlan} /> : <Espera {...x} />) : p.plan && (
        <div className="dos"><div>
          <section className={`estatus k-${m.clave}`}><h2><Sena clave={m.clave} />{m.titulo}</h2><p>{m.detalle}</p>{m.boton && <Boton hace={() => va(m.boton!.va)}>{m.boton.texto}</Boton>}</section>
          <section className="caja">
            <h2>{p.plan.nombre}{p.plan.fundador && <span className="marca">Fundador</span>}</h2>
            <dl className="datos">
              <div><dt>{p.plan.meses === 12 ? 'Al año' : 'Al mes'}</dt><dd>{pesos(p.plan.precio)}</dd></div>
              <div><dt>Se paga con</dt><dd>{p.plan.automatico ? 'Tarjeta, automático' : FORMAS[p.plan.forma]}</dd></div>
              <div><dt>Desde</dt><dd>{textoFechaAnio(p.plan.desde)}</dd></div>
              {p.plan.grupo && <div><dt>{p.plan.pareja ? 'Tu 2x1 es con' : 'Código para tu pareja de 2x1'}</dt><dd>{p.plan.pareja ?? <span className="codigo2">{p.plan.grupo}</span>}</dd></div>}
            </dl>
            <div className="filab">
              {p.plan.automatico && <Boton tipo="linea" chico icono="tarjeta" hace={async () => cli.abre((await cli.llamar('cambiarTarjeta', { persona: p.persona.id })).url)}>Cambiar tarjeta</Boton>}
              {corriente && !e.termina && !p.plan.automatico && p.plan.meses === 1 && e.clave !== 'por_vencer' && <Boton tipo="linea" chico hace={() => va('pagar')}>Pagar por adelantado</Boton>}
              {corriente && !e.termina && <Boton tipo="linea" chico hace={() => setVer('pausar')}>Pausar un mes</Boton>}
              {!e.termina && <Boton tipo="texto" chico hace={() => setVer('cancelar')}>Cancelar el plan</Boton>}
            </div>
          </section>
          </div><div>
          {elite && corriente && !e.termina && <section className="caja"><h2>Pasa a Élite</h2><p>Pagas 10 meses y entrenas 12: {pesos(elite.precio)} al año, hasta en 6 meses sin intereses. Incluye tu playera UBKN. El año empieza cuando termina lo que ya pagaste.</p><Boton tipo="linea" hace={() => setPlan(elite)}>Pasar a Élite</Boton></section>}
          {hechos}
        </div></div>
      )}
      {(sin || !p.plan) && hechos}
      {plan && <HojaPago persona={p.persona} plan={plan} cierra={() => setPlan(null)} />}
      {ver === 'pausar' && <Hoja titulo="Pausar un mes" cierra={() => setVer(null)}>
        {quedan > 0 ? <><p>Por viaje o lesión. Empieza hoy, dura un mes y no se cobra. Los HITs se quedan. {quedan === 1 ? 'Te queda una pausa este año.' : `Tienes ${quedan} pausas al año.`}</p><p>Se cancelan los lugares que tengas apartados este mes.</p>
          <div className="filab"><Boton hace={async () => { const r = await cli.llamar('pausar', { persona: p.persona.id }); setVer(null); avisar(`En pausa hasta el ${textoFecha(r.hasta)}.`) }}>Pausar mi plan</Boton><Boton tipo="linea" hace={() => setVer(null)}>Seguir entrenando</Boton></div></> : <p>Ya usaste tus pausas de este año. Escríbenos y lo vemos contigo.</p>}
      </Hoja>}
      {ver === 'cancelar' && <Hoja titulo="Cancelar el plan" cierra={() => setVer(null)}>
        <p>Se cancela hoy mismo y no hay más cobros. {corriente ? `${p.persona.kid ? primerNombre(p.persona.nombre) + ' entrena' : 'Entrenas'} hasta el ${textoFecha(e.proximo!)}, que ya está pagado.` : ''} Los HITs se guardan por si hay regreso.</p>
        {corriente && quedan > 0 && <p>Si es por un viaje o una lesión, puedes <button type="button" className="enlace" onClick={() => setVer('pausar')}>pausar un mes sin costo</button>.</p>}
        <Opciones etiqueta="¿Qué pasó? Nos ayuda a mejorar" opciones={['Horario', 'Precio', 'Lesión o salud', 'Me mudo', 'No era para mí', 'Otro']} valor={motivo} elige={setMotivo} />
        <div className="filab"><Boton hace={async () => { const r = await cli.llamar('cancelarPlan', { persona: p.persona.id, motivo }); setVer(null); avisar(r.termina > hoy ? `Cancelado. Queda pagado hasta el ${textoFecha(r.termina)}.` : 'El plan quedó cancelado.') }}>Cancelar el plan</Boton><Boton tipo="linea" hace={() => setVer(null)}>Conservarlo</Boton></div>
      </Hoja>}
      {hoja}
    </>
  )
}

// ---------- Mi cuenta ----------
/** Achica la foto en el celular antes de mandarla. */
async function achica(f: File) {
  try {
    const b = await createImageBitmap(f), n = 240, lado = Math.min(b.width, b.height), c = document.createElement('canvas')
    c.width = c.height = n
    c.getContext('2d')!.drawImage(b, (b.width - lado) / 2, (b.height - lado) / 2, lado, lado, 0, 0, n, n)
    return c.toDataURL('image/jpeg', 0.8)
  } catch { throw new Fallo('Esa foto no se pudo abrir. Intenta con otra.', 'dato') }
}
export function DatosDe({ p, kid, extra }: { p: { id: string; nombre: string; whatsapp: string | null; meta: string | null; talla: string | null; foto: string | null; permiso_fotos: boolean }; kid: boolean; extra?: ReactNode }) {
  const { cli, avisar, intenta } = useApp(), [nombre, setNombre] = useState(p.nombre), [whatsapp, setWhatsapp] = useState((p.whatsapp ?? '').replace(/^\+52(?=\d{10}$)/, '')), [meta, setMeta] = useState(p.meta), [talla, setTalla] = useState(p.talla), [fotos, setFotos] = useState(p.permiso_fotos), archivo = useRef<HTMLInputElement>(null)
  return (
    <>
      <div className="confoto"><Foto foto={p.foto} nombre={p.nombre} /><div className="filab"><Boton tipo="linea" chico icono="camara" hace={() => archivo.current?.click()}>{p.foto ? 'Cambiar foto' : 'Poner foto'}</Boton>{p.foto && <Boton tipo="texto" chico hace={() => cli.llamar('perfil', { persona: p.id, foto: null })}>Quitar</Boton>}</div>
        <input ref={archivo} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void intenta(async () => { await cli.llamar('perfil', { persona: p.id, foto: await achica(f) }); avisar('Foto guardada.') }) }} /></div>
      <Forma boton="Guardar" extra={extra} manda={async () => { await cli.llamar('perfil', { persona: p.id, nombre, meta, talla, permiso_fotos: fotos, ...(kid ? {} : { whatsapp }) }); avisar('Guardado.') }}>
        <Campo etiqueta="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        {!kid && <Campo etiqueta="WhatsApp" type="tel" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />}
        {!kid && <Opciones etiqueta="Meta" opciones={OBJETIVOS} valor={meta} elige={(x) => setMeta(x === meta ? null : x)} />}
        <Opciones etiqueta="Talla de playera" opciones={kid ? TALLAS.slice(0, 8) : TALLAS.slice(6)} valor={talla} elige={setTalla} />
        <label className="acepta"><input type="checkbox" checked={fotos} onChange={(e) => setFotos(e.target.checked)} /><span>{kid ? 'Pueden salir sus fotos y su nombre' : 'Pueden salir mis fotos y mi nombre'} en las redes y en la pantalla del estudio.</span></label>
      </Forma>
    </>
  )
}
function Perfil({ p }: { p: Panel }) {
  const { cli, sal, avisar } = useApp(), [hijo, setHijo] = useState<string | null>(null)
  return (
    <>
      <header className="cab"><h1 tabIndex={-1}>{p.persona.nombre}</h1><p className="rompe">{p.persona.correo ?? 'En tu cuenta'}</p></header>
      <div className="dos">
        <section className="caja"><DatosDe key={p.persona.id} p={p.persona} kid={p.persona.kid} /></section>
        <div>
          <section className="caja"><h2>Hijas e hijos</h2><p>Kids tiene su propio grupo en la tarde. Cada quien tiene su clase de prueba, su pase y sus HITs dentro de tu cuenta.</p>
            {hijo === null ? <Boton tipo="linea" icono="mas" hace={() => setHijo('')}>Agregar</Boton> : <Forma boton="Agregar a mi cuenta" manda={async () => { await cli.llamar('agregarHijo', { nombre: hijo }); setHijo(null); avisar('Ya está en tu cuenta. Elige su clase de prueba.') }}><Campo etiqueta="Su nombre" value={hijo} onChange={(e) => setHijo(e.target.value)} /></Forma>}</section>
          <section className="caja"><h2>Ayuda</h2><div className="filab">{cli.whatsapp && <a className="b b-linea" href={whats(cli.whatsapp, 'Hola, necesito ayuda con mi cuenta.')} target="_blank" rel="noreferrer"><Icono n="whatsapp" />Escribirnos</a>}<a className="b b-linea" href={MAPA} target="_blank" rel="noreferrer"><Icono n="pin" />Cómo llegar</a><Boton tipo="linea" icono="salir" hace={sal}>Cerrar sesión</Boton></div></section>
        </div>
      </div>
    </>
  )
}
