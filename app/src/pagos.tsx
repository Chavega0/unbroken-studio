// El plan, los pagos y lo que se puede pedir. El cobro lo hace Go High Level en su propia página.
import { useEffect, useState } from 'react'
import { pesos, textoFecha } from '../compartido/fechas.ts'
import { GARANTIA, primerNombre, VISITAS_GARANTIA } from '../compartido/reglas.ts'
import type { Pago, Pagos as TipoPagos, Panel } from '../compartido/tipos.ts'
import { Fallo } from './cliente.ts'
import { Yo } from './inicio.tsx'
import { bien } from './nativo.ts'
import { Escribe } from './prueba.tsx'
import { fecha, nueva, plural, saluda, textoPago } from './textos.ts'
import { Boton, CampoLargo, Espera, Hoja, Opcion, Pantalla, Renglon, SinRed, useApp, useHaz, usePide } from './ui.tsx'

export function Pagos() {
  const { hoy } = useApp(), { dato: p, error: e1, recarga: r1 } = usePide('panel'), { dato: d, error: e2, recarga: r2 } = usePide('pagos'), [hecho, setHecho] = useState<{ que: 'pago' | 'espera'; antes: string } | null>(null)
  if (!p || !d) return <Pantalla titulo="Tu plan" derecha={<Yo />}><Espera error={e1 ?? e2} recarga={() => Promise.all([r1(), r2()])} /></Pantalla>
  const e = p.estatus, sinPlan = e.clave === 'prueba', aviso = sinPlan ? null : textoPago(p, hoy), kid = p.persona.kid, dia = e.proximo && fecha(e.proximo, hoy)
  const regresa = (que: 'pago' | 'espera') => setHecho({ que, antes: e.clave })
  // Se renueva a mano: es un solo pago, pagó en recepción o su plan ya terminó.
  const renueva = !sinPlan && !e.fallo && !e.automatico && ['baja', 'vencido', 'pendiente', 'por_vencer'].includes(e.clave)
  const nota = !dia || e.fallo ? null : e.clave === 'baja' ? `Terminó el ${dia}` : e.clave === 'pausa' ? (e.automatico ? 'Sin cobros durante la pausa' : null) : aviso ? null : e.automatico ? `Se cobra solo el ${dia}` : `Termina el ${dia}. No se renueva solo`
  return (
    <Pantalla titulo={sinPlan ? (kid ? 'Elige su plan' : 'Elige tu plan') : kid ? 'Su plan' : 'Tu plan'} derecha={nueva(p) ? undefined : <Yo />} regresa={nueva(p)}>
      <SinRed error={e1 ?? e2} />
      {hecho && <Regreso listo={e.clave === 'corriente'} nuevo={hecho.que === 'pago' || hecho.antes !== 'corriente'} kid={kid} cierra={() => setHecho(null)} />}
      {aviso && <section className="tarjeta gris"><h2>{aviso.titulo}</h2><p>{aviso.nota}</p></section>}
      {!sinPlan && p.plan && <section className="tarjeta fuerte"><p className="entre"><b className="grande">{p.plan.nombre}</b><b>{p.plan.precio}</b></p>{nota && <p>{nota}</p>}{d.tarjeta && !e.fallo && e.automatico && <p className="suave">{d.tarjeta}</p>}</section>}
      {e.fallo && <Arregla p={p} d={d} />}
      {e.clave === 'pausa' && <div className="acciones"><Escribe tipo="linea" texto={`${saluda(p)} Quiero terminar la pausa.`}>Quiero regresar</Escribe></div>}
      {renueva && <Renovar p={p} d={d} hecho={regresa} />}
      {sinPlan && <Planes p={p} d={d} hecho={regresa} />}
      {!sinPlan && e.clave !== 'baja' && <Necesitas p={p} />}
      {d.hechos.length > 0 && <Historia l={d.hechos} hoy={hoy} />}
    </Pantalla>
  )
}

/** Abre la página de pago y, al regresar, revisa si ya se ve el cobro. */
function usePaga(hecho: (x: 'pago' | 'espera') => void) {
  const { cli } = useApp(), haz = useHaz()
  return async (liga: string, clave: string) => {
    const antes = (await haz('pagos', { abre: clave })).hechos.length
    await cli.paga(liga, clave)
    const d = await haz('pagos', { fresco: true })
    cli.avisa()
    if (d.hechos.length > antes) bien()
    hecho(d.hechos.length > antes ? 'pago' : 'espera')
  }
}
/** El cobro puede tardar en verse: mientras, se revisa solo cada quince segundos, tres minutos como máximo. */
function Regreso({ listo, nuevo, kid, cierra }: { listo: boolean; nuevo: boolean; kid: boolean; cierra: () => void }) {
  const { cli, ir } = useApp(), haz = useHaz()
  useEffect(() => {
    if (listo) return
    let n = 0
    const t = setInterval(() => { if (++n > 12) clearInterval(t); else haz('pagos', { fresco: true }).then(() => cli.avisa(), () => {}) }, 15_000)
    return () => clearInterval(t)
  }, [listo, haz, cli])
  if (listo && nuevo) return <section className="tarjeta fuerte"><h2>{kid ? 'Listo. Ya puedes apartar sus clases' : 'Listo. Ya puedes apartar tus clases'}</h2><p>Tu recibo te llega por correo.</p><div className="juntos"><Boton tipo="chico" className="negro" hace={() => { cierra(); ir('clases') }}>{kid ? 'Apartar sus clases' : 'Apartar mis clases'}</Boton><Boton tipo="chico" hace={() => { cierra(); ir('cuenta/dias') }}>{kid ? 'Elegir sus dos días' : 'Elegir mis dos días'}</Boton></div></section>
  if (listo) return null
  return <section className="tarjeta fuerte"><h2>Si ya pagaste, en unos minutos se ve aquí</h2><p>No pagues dos veces. Si tarda más, escríbenos.</p><Boton tipo="chico" className="negro" hace={async () => { await haz('pagos', { fresco: true }); cli.avisa() }}>Revisar otra vez</Boton></section>
}

function Planes({ p, d, hecho }: { p: Panel; d: TipoPagos; hecho: (x: 'pago' | 'espera') => void }) {
  const paga = usePaga(hecho), [clave, setClave] = useState(['fundador', 'comercial', 'kids'].find((k) => d.planes.some((x) => x.clave === k)) ?? ''), x = d.planes.find((y) => y.clave === clave) ?? d.planes[0]
  if (!x) return <p>Escríbenos y te ayudamos a elegir tu plan.</p>
  return <>
    <div className="opciones" role="radiogroup" aria-label="Planes">
      {d.planes.map((y) => <Opcion key={y.clave} tipo="una" nombre="plan" marcada={y.clave === x.clave} cambia={() => setClave(y.clave)} titulo={y.nombre} extra={y.precio}>{y.detalle}{y.quedan !== null && ` ${y.quedan === 1 ? 'Queda' : 'Quedan'} ${plural(y.quedan, 'lugar', 'lugares')}.`}</Opcion>)}
    </div>
    {GARANTIA && x.clave === 'fundador' && <p className="nota"><b>Garantía:</b> ven ocho veces en tus primeras cuatro semanas. Si no es para ti, te devolvemos {GARANTIA}.</p>}
    <div className="acciones">
      <p>{x.meses === 1 ? <><b>Se cobra solo cada mes hasta que canceles:</b> {x.inscripcion ? `${pesos(x.monto + x.inscripcion)} hoy y después ${pesos(x.monto)} al mes` : `${pesos(x.monto)} hoy y lo mismo cada mes`}. Cancelas aquí mismo, cuando quieras.</> : <><b>Es un solo pago de {pesos(x.monto + x.inscripcion)}.</b> No se renueva solo.</>}</p>
      {p.persona.correo && <p>Paga con este correo: <b className="corta">{p.persona.correo}</b></p>}
      {x.liga ? <Boton hace={() => paga(x.liga!, x.clave)}>Ir a pagar</Boton> : <Escribe texto={`${saluda(p)} Quiero el plan ${x.nombre}.`}>Pedir mi liga de pago</Escribe>}
    </div>
  </>
}
function Renovar({ p, d, hecho }: { p: Panel; d: TipoPagos; hecho: (x: 'pago' | 'espera') => void }) {
  const paga = usePaga(hecho), anual = p.plan?.nombre === 'Élite' ? d.planes.find((x) => x.clave === 'elite') : undefined
  if (anual?.liga) return <div className="acciones"><p><b>Es un solo pago de {pesos(anual.monto + anual.inscripcion)}.</b> No se renueva solo.</p><Boton hace={() => paga(anual.liga!, anual.clave)}>Pagar otro año</Boton></div>
  return <div className="acciones"><p>Escríbenos y te mandamos tu liga, sin inscripción. También puedes pagar en recepción.</p><Escribe texto={`${saluda(p)} Quiero ${p.estatus.clave === 'baja' ? 'regresar y elegir el plan' : 'pagar el plan'}.`}>Pedir mi liga de pago</Escribe></div>
}
/** El cobro no pasó. Se arregla en la página de pago del estudio o, si no hay liga, por WhatsApp. */
function Arregla({ p, d }: { p: Panel; d: TipoPagos }) {
  const { cli } = useApp(), haz = useHaz(), forma = d.hechos.find((x) => x.estado === 'fallido')?.forma
  return <div className="acciones"><p>El cobro{forma && ` con ${forma}`} no pasó. Suele ser por saldo, límite o una tarjeta vencida.</p>{d.cambiar ? <Boton hace={async () => { await cli.paga(d.cambiar!, ''); await haz('pagos', { fresco: true }); cli.avisa() }}>Arreglar el pago</Boton> : <Escribe texto={`${saluda(p)} El pago no pasó y quiero arreglarlo.`}>Arreglar el pago</Escribe>}</div>
}

const ESTADOS: Record<Pago['estado'], string> = { pagado: '', pendiente: 'En proceso', fallido: 'No pasó', devuelto: 'Devuelto' }
function Historia({ l, hoy }: { l: Pago[]; hoy: string }) {
  const [todos, setTodos] = useState(false), corta = todos ? l : l.slice(0, 4)
  return (
    <section>
      <h2>Tus pagos</h2>
      <ul className="filas">{corta.map((x, i) => <li key={i}><span><b>{fecha(x.fecha, hoy)}</b><small>{[x.concepto, x.forma, ESTADOS[x.estado]].filter(Boolean).join(' · ')}</small></span><b>{pesos(x.monto)}</b></li>)}</ul>
      {l.length > 4 && !todos && <Boton tipo="liga" hace={() => setTodos(true)}>Ver todos</Boton>}
    </section>
  )
}

// ---------- ¿Qué necesitas? ----------
const MOTIVOS = ['No me da tiempo', 'El dinero', 'Una lesión', 'Me cambio de casa', 'Esto no es para mí']
function Necesitas({ p }: { p: Panel }) {
  const { ir, avisa } = useApp(), haz = useHaz(), [que, setQue] = useState<'pausa' | 'platicar' | 'cancelar' | null>(null), e = p.estatus, { kid } = p.persona, cierra = () => setQue(null)
  return (
    <section>
      <h2>¿Qué necesitas?</h2>
      <div className="lista">
        {e.entra && <Renglon titulo="Otro horario" nota={kid ? 'Cambia sus dos días' : 'Cambia tus dos días'} hace={() => ir('cuenta/dias')} />}
        {e.entra && !e.termina && !e.fallo && <Renglon titulo="Una pausa de un mes" nota={`${e.automatico ? 'No se cobra' : 'Se recorre la fecha'} y ${kid ? 'sus' : 'tus'} HITs se conservan`} hace={() => setQue('pausa')} />}
        <Renglon titulo="Platicar con alguien" nota="Diez minutos con alguien del equipo" hace={() => setQue('platicar')} />
        {e.termina ? <Renglon titulo="Ya no quiero cancelar" nota="El plan sigue como estaba" hace={async () => { try { const { activo } = await haz('pide', { que: 'sigue' }); avisa(activo ? 'Listo. El plan sigue.' : 'Listo. Hoy te escribimos para activarlo otra vez.') } catch (x) { avisa(x instanceof Fallo ? x.message : 'Algo falló. Intenta otra vez.') } }} />
          : <Renglon titulo="Cancelar" nota="Queda listo hoy mismo" hace={() => setQue('cancelar')} />}
      </div>
      {que === 'pausa' && <Pide titulo="Una pausa de un mes" que="pausa" etiqueta="¿Desde cuándo?" ejemplo="Desde el lunes, regreso en marzo" boton="Pedir mi pausa" listo="Listo. Hoy te confirmamos tu pausa por WhatsApp." cierra={cierra}>{`${e.automatico ? `Un mes sin cobros. ${kid ? 'Sus' : 'Tus'} HITs se conservan y ${kid ? 'su' : 'tu'} precio también.` : `El plan termina un mes después y ${kid ? 'sus' : 'tus'} HITs se conservan.`} Puedes pedir dos al año.`}</Pide>}
      {que === 'platicar' && <Pide titulo="Platicar con alguien" que="platicar" etiqueta="¿De qué quieres platicar?" ejemplo="Opcional" boton="Pedir que me escriban" listo="Listo. Te escribimos hoy para ponernos de acuerdo." cierra={cierra}>Diez minutos con alguien del equipo, en el estudio o por teléfono.</Pide>}
      {que === 'cancelar' && <Cancela p={p} cierra={cierra} platica={() => setQue('platicar')} />}
    </section>
  )
}
function Pide({ titulo, que, etiqueta, ejemplo, boton, listo, cierra, children }: { titulo: string; que: string; etiqueta: string; ejemplo: string; boton: string; listo: string; cierra: () => void; children: string }) {
  const { avisa } = useApp(), haz = useHaz(), [t, setT] = useState('')
  return <Hoja titulo={titulo} cierra={cierra}><p>{children}</p><CampoLargo etiqueta={etiqueta} placeholder={ejemplo} rows={2} maxLength={600} value={t} onChange={(e) => setT(e.target.value)} /><Boton hace={async () => { await haz('pide', { que, detalle: t }); avisa(listo); cierra() }}>{boton}</Boton></Hoja>
}
function Cancela({ p, cierra, platica }: { p: Panel; cierra: () => void; platica: () => void }) {
  const { avisa, hoy } = useApp(), haz = useHaz(), [m, setM] = useState(''), hasta = p.estatus.proximo && p.estatus.proximo >= hoy ? fecha(p.estatus.proximo, hoy) : null, nombre = p.persona.kid ? primerNombre(p.persona.nombre) : null, g = p.garantia
  return (
    <Hoja titulo={nombre ? `Cancelar el plan de ${nombre}` : 'Cancelar tu plan'} cierra={cierra}>
      <p>{hasta ? <>{nombre ? 'Entrena' : 'Entrenas'} hasta el <b>{hasta}</b> y ya no se vuelve a cobrar. {nombre ? 'Sus' : 'Tus'} clases apartadas después de ese día se cancelan.</> : `${nombre ? 'Su' : 'Tu'} plan termina hoy y ya no se vuelve a cobrar. ${nombre ? 'Sus' : 'Tus'} clases apartadas se cancelan.`} Si un día {nombre ? 'regresa, sus' : 'regresas, tus'} HITs {nombre ? 'le' : 'te'} esperan y no {nombre ? 'paga' : 'pagas'} inscripción.</p>
      {g && (g.lista ? <p><b>Te devolvemos {GARANTIA}.</b> Completaste las ocho clases de tu garantía.</p> : <p className="nota"><b>Tu garantía:</b> llevas {g.van} de {VISITAS_GARANTIA} clases. Si las completas a más tardar el {textoFecha(g.hasta)}, te devolvemos {GARANTIA}.</p>)}
      <fieldset className="opciones"><legend>¿Por qué? Es opcional</legend><div className="fichas">{MOTIVOS.map((x) => <button key={x} type="button" aria-pressed={m === x} onClick={() => setM(m === x ? '' : x)}>{x}</button>)}</div></fieldset>
      <Boton hace={async () => { const { hasta: h } = await haz('pide', { que: 'cancelar', detalle: m && `Motivo: ${m}` }); avisa(h && h >= hoy ? `Listo. ${nombre ? `${nombre} puede` : 'Puedes'} entrenar hasta el ${fecha(h, hoy)}${g?.lista ? ` y te devolvemos ${GARANTIA}` : ''}.` : 'Listo. El plan quedó cancelado.'); cierra() }}>{nombre ? 'Cancelar su plan' : 'Cancelar mi plan'}</Boton>
      <Boton tipo="linea" hace={cierra}>{nombre ? 'Conservar su plan' : 'Conservar mi plan'}</Boton>
      <Boton tipo="liga" hace={platica}>Mejor quiero platicar</Boton>
    </Hoja>
  )
}
