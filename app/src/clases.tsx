// Apartar clases: se elige el día y se toca la hora.
import { useState } from 'react'
import { DIAS, diaSemana, textoHora } from '../compartido/fechas.ts'
import type { Clase, Reserva } from '../compartido/tipos.ts'
import { Pago, Yo } from './inicio.tsx'
import { bien, nativo, permiteAvisos, quiereAvisos, reprograma, toque } from './nativo.ts'
import { Prueba } from './prueba.tsx'
import { claseTexto, cuando, elDia, fechaHora, junta, mayus, nombreDias, nueva, plural } from './textos.ts'
import { Boton, Espera, Hoja, Pantalla, SinRed, useApp, useHaz, usePide } from './ui.tsx'

export const diasDe = (l: readonly Clase[]) => [...new Set(l.map((c) => c.fecha))].sort()

export function Clases() {
  const { hoy, ir, avisa } = useApp(), haz = useHaz(), { dato: p, error: e1, recarga: r1 } = usePide('panel'), { dato: l, error: e2, recarga: r2 } = usePide('clases')
  const [dia, setDia] = useState(''), [quita, setQuita] = useState<Reserva | null>(null), recuerda = useRecordar()
  if (!p || !l) return <Pantalla titulo="Aparta tus clases" derecha={<Yo />}><Espera error={e2 ?? e1} recarga={() => Promise.all([r1(), r2()])} /></Pantalla>
  if (nueva(p)) return <Prueba p={p} error={e1} />
  const fechas = diasDe(l), fecha = fechas.includes(dia) ? dia : fechas[0] ?? '', lista = l.filter((c) => c.fecha === fecha), puede = p.estatus.entra, { dias, hora } = p.persona
  // De sus días fijos, los que todavía no aparta.
  const sueltas = l.filter((c) => !c.mia && !c.corre && c.estado === 'abierta' && dias.includes(diaSemana(c.fecha)) && (c.hora === hora || diaSemana(c.fecha) === 6) && !l.some((x) => x.mia === 'apartada' && x.fecha === c.fecha))
  async function apartaMisDias() {
    const { apartadas, llenas } = await haz('dias', { aparta: true }), cuales = (x: readonly { fecha: string }[]) => junta(x.map((c) => elDia(c.fecha, hoy)))
    if (apartadas.length) bien()
    avisa([apartadas.length && `Apartamos ${cuales(apartadas)}.`, llenas.length && `Sin lugar: ${cuales(llenas)}. Puedes entrar a la lista de espera.`].filter(Boolean).join(' ') || 'Ya tenías apartados tus días.')
    if (apartadas.length) recuerda.ofrece()
  }
  return (
    <Pantalla titulo="Aparta tus clases" derecha={<Yo />}>
      <SinRed error={e2 ?? e1} />
      <Pago p={p} />
      {puede && (dias.length < 2 ? <section className="tarjeta gris"><h2>Elige tus dos días</h2><p>Después apartas toda tu semana con un toque.</p><Boton tipo="chico" hace={() => ir('cuenta/dias')}>Elegirlos</Boton></section>
        : sueltas.length > 0 && <section className="tarjeta gris"><h2>Tus días</h2><p>{mayus(nombreDias(dias))}{hora && `, ${textoHora(hora)}`}</p><Boton tipo="chico" className="negro" hace={apartaMisDias}>Apartar mis días</Boton></section>)}
      {!fechas.length ? <p className="vacio">No hay clases abiertas en estos días.</p> : <>
        <Dias fechas={fechas} elegida={fecha} cambia={setDia} mias={l.filter((c) => c.mia === 'apartada').map((c) => c.fecha)} />
        <section className="dia">
          <h2>{cuando(fecha, hoy)}</h2>
          <ul className="filas">{lista.map((c) => (
            <li key={c.id}>
              <span><b>{textoHora(c.hora)}</b><small>{claseTexto(c)}</small>{puede && !c.mia && c.estado === 'abierta' && c.libres !== null && c.libres <= 5 && <small>{c.libres === 1 ? 'Queda' : 'Quedan'} {plural(c.libres, 'lugar', 'lugares')}</small>}</span>
              <Toca c={c} puede={puede} aparto={recuerda.ofrece} cancela={() => setQuita({ cita: c.cita!, clase: c.id, inicia: c.inicia, fecha: c.fecha, hora: c.hora, nombre: c.nombre, coach: c.coach })} />
            </li>
          ))}</ul>
          {puede && lista.some((c) => c.mia === 'espera' || (c.estado === 'llena' && !c.mia)) && <p className="nota">Si se libera un lugar, es tuyo y te avisamos por WhatsApp.</p>}
        </section>
      </>}
      {quita && <Cancelar r={quita} cierra={() => setQuita(null)} />}
      <Recordar {...recuerda} />
    </Pantalla>
  )
}
function Toca({ c, puede, cancela, aparto }: { c: Clase; puede: boolean; cancela: () => void; aparto: () => void }) {
  const { avisa, hoy } = useApp(), haz = useHaz(), que = `${textoHora(c.hora)}, ${claseTexto(c)}`
  if (c.mia === 'apartada') return <Boton tipo="chico" className="negro" icono="paloma" aria-label={`Apartada, ${que}. Toca para cancelar`} hace={cancela}>Apartada</Boton>
  if (!puede) return null
  if (c.mia === 'espera') return <Boton tipo="chico" icono="paloma" aria-label={`En lista, ${que}. Toca para salir de la lista`} hace={async () => { await haz('dejaEspera', { clase: c.id }); avisa('Saliste de la lista de espera.') }}>En lista</Boton>
  if (c.estado === 'abierta') return <Boton tipo="chico" aria-label={`Apartar, ${que}`} hace={async () => { const r = await haz('aparta', { clase: c.id }); bien(); avisa(`Listo. ${fechaHora(r, hoy)}.`); aparto() }}>Apartar</Boton>
  return <Boton tipo="chico" aria-label={`Lista de espera, ${que}`} hace={async () => { await haz('espera', { clase: c.id }); avisa('Estás en la lista de espera.') }}>Lista de espera</Boton>
}

/** La tira de días. Un punto marca los que ya tienen clase apartada. */
export function Dias({ fechas, elegida, cambia, mias = [] }: { fechas: readonly string[]; elegida: string; cambia: (f: string) => void; mias?: readonly string[] }) {
  const { hoy } = useApp()
  return (
    <div className="dias" role="group" aria-label="Elige el día">
      {fechas.map((f) => <button key={f} type="button" aria-pressed={f === elegida} aria-label={cuando(f, hoy) + (mias.includes(f) ? ', ya apartaste' : '')} onClick={(e) => { toque(); cambia(f); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }) }}>
        <small>{f === hoy ? 'Hoy' : mayus(DIAS[diaSemana(f) - 1]!.slice(0, 3))}</small><b>{Number(f.slice(8))}</b><i className={mias.includes(f) ? 'si' : ''} />
      </button>)}
    </div>
  )
}
export function Cancelar({ r, prueba, cierra }: { r: Reserva; prueba?: boolean; cierra: () => void }) {
  const { hoy, avisa } = useApp(), haz = useHaz()
  return (
    <Hoja titulo={prueba ? '¿Cambias tu clase?' : '¿Cancelas tu clase?'} cierra={cierra}>
      <p><b>{fechaHora(r, hoy)}</b><br />{claseTexto(r)}</p>
      <p>{prueba ? 'Soltamos este lugar y eliges otro día.' : 'Tu lugar pasa a quien sigue en la lista de espera.'}</p>
      <Boton hace={async () => { await haz('cancela', { cita: r.cita }); avisa(prueba ? 'Soltamos tu lugar. Elige otro día.' : 'Listo. Soltamos tu lugar.'); cierra() }}>{prueba ? 'Elegir otro día' : 'Cancelar mi clase'}</Boton>
      <Boton tipo="linea" hace={cierra}>Conservar mi lugar</Boton>
    </Hoja>
  )
}

// ---------- Recordatorios ----------
/** Después de apartar por primera vez se pregunta si quiere recordatorios. Una sola vez. */
export function useRecordar() {
  const { cli } = useApp(), [abierta, setAbierta] = useState(false)
  return { abierta, cierra: () => setAbierta(false), ofrece: () => { if (nativo && !cli.ejemplo && quiereAvisos() === null) setAbierta(true) } }
}
export function Recordar({ abierta, cierra }: { abierta: boolean; cierra: () => void }) {
  const { cli, avisa } = useApp()
  if (!abierta) return null
  return (
    <Hoja titulo="¿Te recordamos tus clases?" cierra={cierra}>
      <p>Un aviso la tarde anterior y otro dos horas antes.</p>
      <Boton hace={async () => { const si = await permiteAvisos(true); await reprograma(cli.ahora()); avisa(si ? 'Listo. Te avisamos antes de cada clase.' : 'Enciende los avisos de Unbroken en los Ajustes de tu celular.'); cierra() }}>Sí, recuérdame</Boton>
      <Boton tipo="linea" hace={async () => { await permiteAvisos(false); cierra() }}>No, gracias</Boton>
    </Hoja>
  )
}
