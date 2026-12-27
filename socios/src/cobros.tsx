// Inscribirse y pagar. Lo usan el socio en su cuenta y recepción en el mostrador.
import { useEffect, useMemo, useRef, useState } from 'react'
import { pesos } from '../compartido/fechas.ts'
import type { Expediente, PlanVista } from '../compartido/servicio.ts'
import type { Forma as FormaPago } from '../compartido/tipos.ts'
import { Fallo } from './cliente.ts'
import { FORMAS } from './textos.ts'
import { Boton, Campo, Espera, Hoja, Icono, Opciones, Qr, useApp, usePide } from './ui.tsx'

const uuid = () => ('randomUUID' in crypto ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0]! & (15 >> (+c / 4)))).toString(16)))
const periodo = (p: PlanVista) => (p.meses === 12 ? 'al año' : p.pareja ? 'al mes por persona' : 'al mes')

export function Planes({ planes, elige }: { planes: PlanVista[]; elige: (p: PlanVista) => void }) {
  return (
    <ul className="planes">
      {planes.map((p) => (
        <li key={p.clave} className="plan">
          <div>
            <h3>{p.nombre}{p.hoy.fundador && <span className="marca">Fundador</span>}</h3>
            <p className="precio"><b>{pesos(p.hoy.precio)}</b> {periodo(p)}</p>
            <p>{p.detalle}{p.hoy.fundador ? ' Mismo precio por 12 meses y garantía de las primeras 8 clases.' : ''}</p>
          </div>
          <div className="plan-pie"><p>{p.hoy.inscripcion ? <>Hoy pagas <b>{pesos(p.hoy.total)}</b> con inscripción y guantes</> : p.meses === 12 ? <>Un pago de <b>{pesos(p.hoy.total)}</b> o 6 de <b>{pesos(p.hoy.total / 6)}</b> sin intereses, con tarjeta de crédito</> : <>Hoy pagas <b>{pesos(p.hoy.total)}</b></>}</p><Boton hace={() => elige(p)}>Elegir {p.nombre}</Boton></div>
        </li>
      ))}
    </ul>
  )
}

const OXXO = 10000
type Persona = { id: string; nombre: string }
/** Elegir cómo se paga. En el mostrador también hay efectivo, transferencia y un QR para pagar en su celular. */
export function HojaPago({ persona, plan, monto, automatico, mostrador, cierra, listo }: {
  persona: Persona; plan?: PlanVista; monto?: number; automatico?: boolean; mostrador?: boolean; cierra: () => void; listo?: () => void
}) {
  const { cli, avisar } = useApp(), [elegido, setElegido] = useState<PlanVista | null>(plan ?? null), alta = monto === undefined
  const lista = usePide('planes', alta && !plan ? { persona: persona.id } : null), [forma, setForma] = useState<FormaPago>('tarjeta'), [pareja, setPareja] = useState(''), [url, setUrl] = useState<string | null>(null)
  const clave = useMemo(uuid, []), total = elegido ? elegido.hoy.total : monto ?? 0, anual = elegido?.meses === 12
  const formas: { v: FormaPago; n: string }[] = [
    { v: 'tarjeta', n: mostrador ? 'Tarjeta en su celular' : 'Tarjeta' }, ...(total <= OXXO ? [{ v: 'oxxo' as const, n: mostrador ? 'OXXO en su celular' : 'OXXO' }] : []),
    ...(mostrador ? [{ v: 'efectivo' as const, n: 'Efectivo' }, { v: 'transferencia' as const, n: 'Transferencia' }] : []),
  ]
  const nota = forma === 'tarjeta' ? (anual ? 'Un solo pago o hasta 6 meses sin intereses. Lo eliges al pagar.' : alta ? 'La mensualidad se cobra sola cada mes. Se cancela cuando quieras.' : automatico ? 'Tu mensualidad sigue automática el próximo mes.' : 'Es un pago único por este mes.')
    : forma === 'oxxo' ? 'Te damos una ficha que vence en 3 días. El plan se activa cuando OXXO confirma el pago.' : 'Confirma que ya lo recibiste. Queda anotado con tu nombre.'
  async function paga() {
    if (!elegido && alta) throw new Fallo('Elige un plan.', 'dato')
    const x = { persona: persona.id, forma, ...(elegido ? { plan: elegido.clave, ...(elegido.pareja && pareja.trim() ? { pareja } : {}) } : {}) }
    if (forma === 'efectivo' || forma === 'transferencia') {
      const r = await cli.llamar('cobrar', { ...x, clave })
      avisar(`Pago de ${pesos(r.monto)} anotado.`); listo?.(); cierra()
      return
    }
    const r = await cli.llamar(alta ? 'inscribir' : 'pagar', x)
    if (mostrador) setUrl(r.url)
    else { cierra(); cli.abre(r.url) }
  }
  if (url) return <Hoja titulo="Que lo escanee con su celular" cierra={cierra}><PagoEnCelular persona={persona} url={url} total={total} listo={() => { listo?.(); cierra() }} /></Hoja>
  if (alta && !elegido) return (
    <Hoja titulo={`Inscribir a ${persona.nombre}`} cierra={cierra} ancha>
      {lista.dato ? <Planes planes={lista.dato} elige={setElegido} /> : <Espera {...lista} />}
    </Hoja>
  )
  return (
    <Hoja titulo={alta ? `${elegido!.nombre}${mostrador ? ` para ${persona.nombre}` : ''}` : mostrador ? `Cobrar a ${persona.nombre}` : 'Pagar mi mensualidad'} cierra={cierra}>
      <p className="total">{pesos(total)}</p>
      {elegido && elegido.hoy.inscripcion > 0 && <p className="ay sube">Inscripción con guantes {pesos(elegido.hoy.inscripcion)} y {elegido.meses === 12 ? 'el año' : 'primer mes'} {pesos(elegido.hoy.precio)}.</p>}
      {elegido?.pareja && <Campo etiqueta={`Código de ${mostrador ? 'su' : 'tu'} pareja de 2x1`} placeholder="Si ya se inscribió" autoCapitalize="characters" value={pareja} onChange={(e) => setPareja(e.target.value)} ayuda={mostrador ? 'Si es la primera persona, déjalo vacío. Al pagar sale un código para que se una la otra.' : 'Si eres la primera persona, déjalo vacío. Al pagar te damos un código para que se una la otra.'} />}
      <Opciones etiqueta="Cómo se paga" opciones={formas} valor={forma} elige={setForma} />
      <p className="ay sube">{nota}</p>
      <div className="filab"><Boton hace={paga}>{forma === 'efectivo' || forma === 'transferencia' ? `Ya recibí ${pesos(total)}` : mostrador ? 'Mostrar el QR de pago' : forma === 'oxxo' ? 'Obtener mi ficha' : `Pagar ${pesos(total)}`}</Boton></div>
      {!mostrador && <p className="ay">También puedes pagar en recepción con efectivo o transferencia. El número de tu tarjeta lo guarda Stripe y no pasa por el estudio.</p>}
    </Hoja>
  )
}
/** La persona abre el pago en su celular y aquí se ve cuando queda. */
function PagoEnCelular({ persona, url, total, listo }: { persona: Persona; url: string; total: number; listo: () => void }) {
  const { cli, avisar } = useApp(), { dato, recarga } = usePide('ficha', { persona: persona.id }), antes = useRef<number | null>(null)
  const pagados = dato?.pagos.filter((x) => x.estado === 'pagado').length
  useEffect(() => { const i = setInterval(() => void recarga(), 4000); return () => clearInterval(i) }, [recarga])
  useEffect(() => {
    if (pagados === undefined) return
    if (antes.current === null) antes.current = pagados
    else if (pagados > antes.current) { antes.current = pagados; avisar(`${persona.nombre} pagó ${pesos(total)}.`); listo() }
  }, [pagados, avisar, listo, persona.nombre, total])
  return (
    <div className="qrpago">
      <Qr texto={url} etiqueta="Código para abrir el pago" />
      <p>Son <b>{pesos(total)}</b>. Aquí se ve en cuanto quede el pago.</p>
      {cli.demo && <Boton hace={() => cli.abre(url)}>Abrir el pago de ejemplo</Boton>}
    </div>
  )
}

export function Historial({ pagos }: { pagos: Expediente['pagos'] }) {
  if (!pagos.length) return <p className="ay">Aquí van a aparecer los pagos y sus recibos.</p>
  const NOTA: Record<string, string> = { pendiente: 'Ficha por pagar', vencido: 'La ficha venció', devuelto: 'Se devolvió' }
  return (
    <ul className="lineas">
      {pagos.map((x) => (
        <li key={x.id}>
          <div><b>{x.concepto}</b><span>{x.fecha.split('-').reverse().join('/')}, {x.forma === 'oxxo' ? 'OXXO' : FORMAS[x.forma].toLowerCase()}{NOTA[x.estado] ? `. ${NOTA[x.estado]}` : ''}</span></div>
          <span className="monto">{pesos(x.monto)}</span>
          {x.recibo ? <a className="ico" href={x.recibo} target="_blank" rel="noreferrer" aria-label={x.estado === 'pendiente' ? 'Ver ficha de OXXO' : 'Ver recibo'}><Icono n="recibo" /></a> : <span className="ico" />}
        </li>
      ))}
    </ul>
  )
}
