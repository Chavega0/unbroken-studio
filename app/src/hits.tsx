// Los HITs de la persona, sus premios y sus semanas.
import { textoFecha } from '../compartido/fechas.ts'
import { lunesDe, PREMIOS } from '../compartido/reglas.ts'
import type { Panel } from '../compartido/tipos.ts'
import { Yo } from './inicio.tsx'
import negra from './playera-negra.jpg'
import ubkn from './playera-ubkn.jpg'
import { plural, textoHits, tuPremio } from './textos.ts'
import { Barra, Corazones, Espera, Icono, Pantalla, SinRed, useApp, usePide } from './ui.tsx'

const FOTOS: Record<string, string> = { playera_ubkn: ubkn, playera_negra: negra }
export function Hits() {
  const { hoy } = useApp(), { dato: p, error, recarga } = usePide('panel')
  if (!p) return <Pantalla titulo="Tus HITs" derecha={<Yo />}><Espera error={error} recarga={recarga} /></Pantalla>
  const s = p.hits.siguiente, t = textoHits(p)
  return (
    <Pantalla titulo="Tus HITs" derecha={<Yo />}>
      <SinRed error={error} />
      <section className="marcador">
        <p className="cifra">{p.hits.total.toLocaleString('en-US')}</p>
        <p>{t.fuerte ? <><b>{t.fuerte}</b> {t.nota}</> : s ? `Te faltan ${s.faltan} para ${tuPremio(s.nombre)}.` : t.nota}</p>
        {s && <Barra de={0} a={s.hits} va={p.hits.total} etiqueta="Tus HITs" />}
      </section>
      <ul className="premios">{p.premios.map((x) => (
        <li key={x.cosa} className={x.estado === 'falta' ? '' : 'suyo'}>
          <b className="n">{x.hits.toLocaleString('en-US')}</b>
          <span><b>{x.nombre}</b><small>{notaDe(x)}</small></span>
          {FOTOS[x.cosa] && <img src={FOTOS[x.cosa]} alt="" width="56" height="56" />}
          {x.estado !== 'falta' && <Icono n="paloma" />}
        </li>
      ))}</ul>
      <p>Cada clase suma doce HITs.{p.hits.clases > 0 && <> Llevas <b>{plural(p.hits.clases, 'clase', 'clases')}</b>{p.persona.desde && ` desde el ${textoFecha(p.persona.desde)}`}.</>}</p>
      <section className="semanas">
        <h2>Tus semanas</h2>
        <ul>{p.semanas.map((x) => <li key={x.lunes}><span>{x.lunes === lunesDe(hoy) ? 'Esta semana' : `Del ${textoFecha(x.lunes)}`}</span><Corazones llenos={x.corazones} tope={p.tope} chicos /></li>)}</ul>
      </section>
    </Pantalla>
  )
}
function notaDe(x: Panel['premios'][number]) {
  if (x.estado === 'falta') return PREMIOS.find((y) => y.cosa === x.cosa)!.nota
  if (x.cosa === 'reconocimiento') return x.estado === 'entregado' ? 'Ya es tuyo' : 'Te lo damos frente al grupo'
  return x.estado === 'entregado' ? 'Ya es tuya' : 'Recógela en recepción'
}
