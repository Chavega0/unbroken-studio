// Quien viene por primera vez: aparta su clase, sabe a dónde llegar y registra su llegada.
import { useState } from 'react'
import { textoHora, textoLargo } from '../compartido/fechas.ts'
import { primerNombre } from '../compartido/reglas.ts'
import type { Panel, Reserva } from '../compartido/tipos.ts'
import type { Fallo } from './cliente.ts'
import { Cancelar, Dias, diasDe, Recordar, useRecordar } from './clases.tsx'
import { ESTUDIO } from './estudio.ts'
import { Yo } from './inicio.tsx'
import { bien, sale, whatsapp } from './nativo.ts'
import { claseTexto, diaDe, elDia, mayus } from './textos.ts'
import { Boton, Espera, Opcion, Pantalla, SinRed, useApp, useHaz, usePide } from './ui.tsx'

export function Prueba({ p, error }: { p: Panel; error: Fallo | undefined }) {
  const r = p.reservas[0], recuerda = useRecordar()
  return <>
    {p.prueba === 'apartada' && r ? <Apartada p={p} r={r} error={error} /> : p.prueba === 'no_llego' ? <NoLlego p={p} error={error} /> : <Elegir p={p} error={error} aparto={recuerda.ofrece} />}
    <Recordar {...recuerda} />
  </>
}

function Elegir({ p, error, aparto }: { p: Panel; error: Fallo | undefined; aparto: () => void }) {
  const { ir, hoy, avisa } = useApp(), haz = useHaz(), { dato, error: e2, recarga } = usePide('clases'), [dia, setDia] = useState(''), [elegida, setElegida] = useState('')
  const clases = (dato ?? []).filter((c) => c.estado === 'abierta'), fechas = diasDe(clases), fecha = fechas.includes(dia) ? dia : fechas[0] ?? '', lista = clases.filter((c) => c.fecha === fecha), nombre = primerNombre(p.persona.nombre)
  return (
    <Pantalla titulo={p.persona.kid ? `Aparta la clase de ${nombre}` : 'Aparta tu clase de prueba'} nota="Es gratis y hay una sola por persona." derecha={<Yo />}>
      <SinRed error={error} />
      {!dato ? <Espera error={e2} recarga={recarga} /> : !clases.length ? <div className="vacio"><p>Esta semana ya no hay lugares para prueba. Escríbenos y te buscamos uno.</p><Escribe texto="Hola, quiero tomar mi clase de prueba en Unbroken Studio." /></div> : <>
        <Dias fechas={fechas} elegida={fecha} cambia={(f) => { setDia(f); setElegida('') }} />
        <div className="opciones" role="radiogroup" aria-label={`Clases del ${diaDe(fecha)}`}>
          {lista.map((c) => <Opcion key={c.id} tipo="una" nombre="clase" marcada={elegida === c.id} cambia={() => setElegida(c.id)} titulo={textoHora(c.hora)}>{claseTexto(c)}</Opcion>)}
        </div>
        <div className="acciones">
          <Boton hace={async () => { if (!lista.some((c) => c.id === elegida)) return avisa('Elige tu hora.'); const r = await haz('aparta', { clase: elegida }); bien(); avisa(`Listo. ${p.persona.kid ? 'Los' : 'Te'} esperamos ${elDia(r.fecha, hoy)} a las ${textoHora(r.hora)}.`); aparto() }}>{p.persona.kid ? 'Apartar su lugar' : 'Apartar mi lugar'}</Boton>
          <Boton tipo="liga" hace={() => ir('pagos')}>Ya quiero inscribirme</Boton>
        </div>
      </>}
    </Pantalla>
  )
}

function Apartada({ p, r, error }: { p: Panel; r: Reserva; error: Fallo | undefined }) {
  const { ir, hoy } = useApp(), [quita, setQuita] = useState(false), nombre = primerNombre(p.persona.nombre)
  return (
    <Pantalla titulo={`${p.persona.kid ? `La clase de ${nombre}` : 'Tu clase'} es ${elDia(r.fecha, hoy)}`} derecha={<Yo />}>
      <SinRed error={error} />
      <section className="tarjeta fuerte"><p className="medio">{mayus(textoLargo(r.fecha))}, {textoHora(r.hora)}</p><p>{claseTexto(r)}</p></section>
      {p.persona.kid ? <p><b>Lleguen diez minutos antes.</b> Le prestamos guantes. Trae ropa cómoda y agua para {nombre}.</p> : <p><b>Llega diez minutos antes.</b> Platicamos tu meta y te prestamos guantes. Trae ropa cómoda y agua.</p>}
      <section className="tarjeta"><p><b>{ESTUDIO.direccion}</b><br />{ESTUDIO.colonia}</p><Boton tipo="chico" icono="pin" hace={() => sale(ESTUDIO.mapa)}>Cómo llegar</Boton></section>
      <div className="acciones">
        <Boton tipo={p.llegar ? 'lleno' : 'linea'} icono="pase" hace={() => ir('llegar')}>{p.persona.kid ? 'Registrar su llegada' : 'Registrar mi llegada'}</Boton>
        <Boton tipo="liga" hace={() => setQuita(true)}>Cambiar o cancelar</Boton>
      </div>
      {quita && <Cancelar r={r} prueba cierra={() => setQuita(false)} />}
    </Pantalla>
  )
}

const NoLlego = ({ p, error }: { p: Panel; error: Fallo | undefined }) => (
  <Pantalla titulo="Te esperamos otro día" nota="A todos se nos cruza algo. Escríbenos y te apartamos otra clase." derecha={<Yo />}>
    <SinRed error={error} />
    <Escribe texto={`Hola, soy ${p.persona.nombre}. No pude llegar a mi clase de prueba y quiero otro día.`} />
  </Pantalla>
)
/** Abre WhatsApp con el mensaje escrito. Sin número todavía, se pasa a recepción. */
export function Escribe({ texto, children = 'Escribir por WhatsApp', tipo = 'lleno' }: { texto: string; children?: string; tipo?: 'lleno' | 'linea' | 'liga' }) {
  const { cli, cuenta, avisa } = useApp(), n = cuenta?.ajustes.whatsapp ?? null
  return n ? <Boton tipo={tipo} hace={() => (cli.ejemplo ? avisa('En el ejemplo no se manda ningún mensaje.') : sale(whatsapp(n, texto)))}>{children}</Boton> : <p className="suave">Pasa a recepción y lo vemos contigo.</p>
}
