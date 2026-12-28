// Lo primero que se ve: los corazones de la semana, los HITs y la siguiente clase.
import { useState } from 'react'
import { diasEntre, textoFecha } from '../compartido/fechas.ts'
import { GARANTIA, primerNombre, VISITAS_GARANTIA, type Garantia } from '../compartido/reglas.ts'
import type { Panel } from '../compartido/tipos.ts'
import { ESTUDIO } from './estudio.ts'
import { Prueba } from './prueba.tsx'
import { claseTexto, fechaHora, nueva, plural, textoCorazones, textoHits, textoPago } from './textos.ts'
import { Barra, Boton, Corazones, Espera, Hoja, Icono, Pantalla, SinRed, useApp, usePide } from './ui.tsx'

export function Inicio() {
  const { ir, hoy } = useApp(), { dato: p, error, recarga } = usePide('panel'), [como, setComo] = useState(false)
  if (!p) return <Pantalla titulo=""><Espera error={error} recarga={recarga} /></Pantalla>
  if (nueva(p)) return <Prueba p={p} error={error} />
  const c = textoCorazones(p, hoy), sig = p.reservas[0], cola = p.espera[0], nombre = primerNombre(p.persona.nombre)
  return (
    <Pantalla titulo={p.vinoHoy ? `Qué bueno verte, ${nombre}` : `Hola, ${nombre}`} derecha={<Yo />}>
      <SinRed error={error} />
      <Pago p={p} />
      <section className="tarjeta fuerte centro">
        <h2 className="suave">Tus corazones de esta semana</h2>
        <Corazones llenos={p.semanas[0]?.corazones ?? 0} tope={p.tope} />
        <p className="grande">{c.titulo}</p>
        <p>{c.nota}</p>
        <Boton tipo="liga" hace={() => setComo(true)}>Cómo funcionan</Boton>
      </section>
      <Pendientes p={p} />
      <TarjetaHits p={p} />
      {p.garantia && <TuGarantia g={p.garantia} cancelo={Boolean(p.estatus.termina)} />}
      <section className="tarjeta">
        <h2 className="suave">Tu siguiente clase</h2>
        {sig ? <><p className="medio">{fechaHora(sig, hoy)}</p><p>{claseTexto(sig)}. Ya tienes lugar.</p></>
          : cola ? <><p className="medio">{fechaHora(cola, hoy)}</p><p>{cola.nombre}. Estás en la lista de espera.</p></>
          : <p className="medio">Todavía no apartas</p>}
      </section>
      <div className="acciones">
        {p.estatus.entra && !sig && !p.llegar && <Boton hace={() => ir('clases')}>Apartar mi lugar</Boton>}
        {(p.llegar || (p.estatus.entra && !p.vinoHoy)) && <Boton tipo={p.llegar ? 'lleno' : 'linea'} icono="pase" hace={() => ir('llegar')}>Registrar mi llegada</Boton>}
      </div>
      {p.vinoHoy && <p className="frase">{ESTUDIO.frase}</p>}
      {como && <ComoFuncionan p={p} cierra={() => setComo(false)} />}
    </Pantalla>
  )
}
export function Yo() { const { ir } = useApp(); return <button type="button" className="yo" aria-label="Mi cuenta" onClick={() => ir('cuenta')}><Icono n="persona" /></button> }

/** Solo aparece cuando hay algo que pagar, elegir o saber. */
export function Pago({ p }: { p: Panel }) {
  const { ir, hoy } = useApp(), x = textoPago(p, hoy)
  if (!x) return null
  return <section className="tarjeta gris"><h2>{x.titulo}</h2><p>{x.nota}</p>{x.boton && <Boton tipo="chico" className="negro" hace={() => ir('pagos')}>{x.boton}</Boton>}</section>
}
function TuGarantia({ g, cancelo }: { g: Garantia; cancelo: boolean }) {
  const nota = !g.lista ? `Tienes hasta el ${textoFecha(g.hasta)}. Si no es para ti, te devolvemos ${GARANTIA}.` : cancelo ? `Cancelaste a tiempo. Te devolvemos ${GARANTIA}.` : `Si esto no es para ti, cancela tu plan antes del ${textoFecha(g.antes)} y te devolvemos ${GARANTIA}.`
  return <section className="tarjeta"><h2 className="suave">Tu garantía</h2><p className="medio">{g.lista ? 'Completaste tus ocho clases' : `Llevas ${g.van} de ${VISITAS_GARANTIA} clases`}</p><p>{nota}</p></section>
}
function TarjetaHits({ p }: { p: Panel }) {
  const { ir } = useApp(), t = textoHits(p), meta = p.hits.siguiente?.hits
  return (
    <button type="button" className="tarjeta toca" onClick={() => ir('hits')}>
      <span className="entre"><b>{plural(p.hits.total, 'HIT', 'HITs')}</b>{meta && <span className="suave">de {meta.toLocaleString('en-US')}</span>}</span>
      {meta && <Barra de={0} a={meta} va={p.hits.total} etiqueta="Tus HITs" />}
      <span>{t.fuerte && <b>{t.fuerte} </b>}{t.nota}</span>
    </button>
  )
}
/** Lo que le falta para arrancar. Desaparece cuando ya está todo. */
function Pendientes({ p }: { p: Panel }) {
  const { ir, hoy } = useApp()
  if (!p.estatus.entra) return null
  const primera = p.persona.desde !== null && diasEntre(p.persona.desde, hoy) < 21
  const l = [
    { listo: p.hits.clases > 0, que: 'Toma tu primera clase', ruta: 'clases', siempre: false },
    { listo: p.persona.dias.length > 1, que: 'Elige tus dos días', ruta: 'cuenta/dias', siempre: true },
    { listo: p.carta.hay, que: 'Escribe tu carta', ruta: 'carta', siempre: true },
    { listo: p.reservas.length > 0, que: 'Aparta tu siguiente clase', ruta: 'clases', siempre: false },
  ].filter((x) => primera || (x.siempre && !x.listo))
  if (l.every((x) => x.listo)) return null
  return (
    <section className="tarjeta">
      <h2>{primera ? 'Tu primera semana' : 'Te falta'}</h2>
      <ul className="lista">{l.map((x) => <li key={x.que}>{x.listo ? <span className="hecho"><Icono n="paloma" /><span>{x.que}<span className="oculto">, listo</span></span></span> : <button type="button" className="renglon" onClick={() => ir(x.ruta)}><span><b>{x.que}</b></span><Icono n="sigue" /></button>}</li>)}</ul>
    </section>
  )
}
const ComoFuncionan = ({ p, cierra }: { p: Panel; cierra: () => void }) => (
  <Hoja titulo="Cómo funcionan" cierra={cierra}>
    <dl className="reglas">
      <div><dt>Cada lunes, {p.persona.kid ? 'cuatro' : 'cinco'} nuevos</dt><dd>Todos empezamos la semana igual, con {p.persona.kid ? 'cuatro' : 'cinco'} corazones por llenar.</dd></div>
      <div><dt>Cada corazón son 12 HITs</dt><dd>Es lo que suma una clase. Se llena cuando registras tu llegada.{!p.persona.kid && ' Si tomas dos clases el mismo día, llenas dos. El running club del sábado también cuenta.'}</dd></div>
      <div><dt>Con dos, vas bien</dt><dd>Son las clases de tus dos días fijos.</dd></div>
      <div><dt>{p.persona.kid ? 'Cuatro' : 'Cinco'}, semana inquebrantable</dt><dd>Se reconoce en clase, frente al grupo.</dd></div>
      <div><dt>Tus HITs nunca bajan</dt><dd>Los corazones empiezan de cero cada lunes. Los HITs se quedan: sumas doce en cada clase.</dd></div>
    </dl>
  </Hoja>
)
