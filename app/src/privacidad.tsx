import { textoFechaAnio } from '../compartido/fechas.ts'
import { PRIVACIDAD, PRIVACIDAD_FECHA } from '../compartido/privacidad.ts'
import { Hoja } from './ui.tsx'

export const AvisoPrivacidad = ({ cierra }: { cierra: () => void }) => (
  <Hoja titulo="Aviso de privacidad" cierra={cierra}>
    <div className="lectura">{PRIVACIDAD.map((s) => <section key={s.titulo}><h3>{s.titulo}</h3>{s.parrafos.map((p) => <p key={p}>{p}</p>)}</section>)}<p className="nota">Vigente desde el {textoFechaAnio(PRIVACIDAD_FECHA)}.</p></div>
  </Hoja>
)
