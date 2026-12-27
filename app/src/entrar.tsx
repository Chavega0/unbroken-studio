// Entrar con un código por correo. No hay contraseñas.
import { useEffect, useRef, useState } from 'react'
import { METAS } from '../compartido/reglas.ts'
import logo from './logo.svg'
import { Fallo } from './cliente.ts'
import { ESTUDIO } from './estudio.ts'
import { guarda } from './guarda.ts'
import { bien } from './nativo.ts'
import { AvisoPrivacidad } from './privacidad.tsx'
import { Boton, Campo, Elige, Forma, Hoja, Pantalla, useApp } from './ui.tsx'

type Paso = 'bienvenida' | 'crear' | 'entrar' | 'codigo'
interface Datos { correo: string; nombre: string; whatsapp: string; meta: string; privacidad: boolean; nueva: boolean; pedido: number }
const VACIO: Datos = { correo: '', nombre: '', whatsapp: '', meta: '', privacidad: false, nueva: false, pedido: 0 }
const BORRADOR = 'entrar'
/** Al salir a buscar el código en el correo, el celular puede cerrar la app. Al volver, sigue donde iba. */
function sigue(): Datos | null { const x = guarda.json<Datos>(BORRADOR); return x && Date.now() - x.pedido < 15 * 60e3 ? x : null }

export function Bienvenida({ empieza, ejemplo }: { empieza: (paso: 'crear' | 'entrar') => void; ejemplo: ((que: 'socio' | 'nueva') => void) | null }) {
  const [elige, setElige] = useState(false)
  return (
    <main className="bienvenida">
      <img src={logo} alt="Unbroken Studio" width="420" height="186" />
      <h1>{ESTUDIO.frase}</h1>
      <div className="pie">
        <Boton className="claro" hace={() => empieza('crear')}>Crear mi cuenta</Boton>
        <Boton tipo="linea" className="claro" hace={() => empieza('entrar')}>Ya tengo cuenta</Boton>
        {ejemplo && <Boton tipo="liga" className="claro" hace={() => setElige(true)}>Ver un ejemplo</Boton>}
      </div>
      {elige && ejemplo && (
        <Hoja titulo="Ver un ejemplo" cierra={() => setElige(false)}>
          <p>Son datos inventados. Puedes tocar todo.</p>
          <Boton hace={() => ejemplo('socio')}>Sofía, que ya entrena</Boton>
          <Boton tipo="linea" hace={() => ejemplo('nueva')}>Alguien que llega por primera vez</Boton>
        </Hoja>
      )}
    </main>
  )
}

export function Entrar({ ejemplo, inicia, entro }: { ejemplo: ((que: 'socio' | 'nueva') => void) | null; inicia?: Paso; entro: (aviso: string | null) => void }) {
  const { cli } = useApp(), [x, setX] = useState<Datos>(() => sigue() ?? VACIO), [paso, setPaso] = useState<Paso>(() => inicia ?? (sigue() ? 'codigo' : 'bienvenida'))
  const [muestra, setMuestra] = useState<string | null>(null), pon = (y: Partial<Datos>) => setX((v) => ({ ...v, ...y }))
  if (paso === 'bienvenida') return <Bienvenida ejemplo={ejemplo} empieza={(p) => { pon({ nueva: p === 'crear' }); setPaso(p) }} />
  async function pide(d: Datos) {
    const c = await cli.pideCodigo(d.correo.trim()), y = { ...d, pedido: Date.now() }
    setMuestra(c); setX(y); guarda.pon(BORRADOR, JSON.stringify(y)); setPaso('codigo')
  }
  const regresa = () => { guarda.borra(BORRADOR); setPaso('bienvenida') }
  if (paso === 'codigo') return <Codigo x={x} muestra={muestra} pide={() => pide(x)} regresa={() => { guarda.borra(BORRADOR); setPaso(x.nueva ? 'crear' : 'entrar') }} entra={async (codigo) => {
    await cli.entra(x.correo.trim(), codigo)
    let aviso: string | null = null
    if (x.nueva && !(await cli.llama('cuenta')).completa) try { await cli.llama('perfil', { nombre: x.nombre, whatsapp: x.whatsapp, meta: x.meta, privacidad: x.privacidad }) } catch (e) { if (!(e instanceof Fallo)) throw e; aviso = e.message }
    if (!aviso) guarda.borra(BORRADOR)
    bien(); entro(aviso)
  }} />
  if (paso === 'entrar') return (
    <Pantalla titulo="Entra a tu cuenta" nota="Con el correo que diste al inscribirte." regresa={regresa}>
      <Forma boton="Mandarme mi código" manda={() => pide({ ...x, nueva: false })}>
        <Campo etiqueta="Tu correo" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={x.correo} onChange={(e) => pon({ correo: e.target.value })} />
      </Forma>
    </Pantalla>
  )
  return (
    <Pantalla titulo="Crea tu cuenta" regresa={regresa}>
      <Forma boton="Mandarme mi código" manda={async () => {
        if (x.nombre.trim().length < 2) throw new Fallo('Escribe tu nombre.')
        if (x.whatsapp.replace(/\D/g, '').length < 10) throw new Fallo('Revisa tu WhatsApp. Son diez números.')
        if (!x.privacidad) throw new Fallo('Falta aceptar el aviso de privacidad.')
        await pide({ ...x, nueva: true })
      }}>
        <Datos x={x} pon={pon} />
        <Campo etiqueta="Tu correo" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={x.correo} onChange={(e) => pon({ correo: e.target.value })} />
        <Meta x={x} pon={pon} />
      </Forma>
    </Pantalla>
  )
}
type Pon = (y: Partial<Datos>) => void
const Datos = ({ x, pon }: { x: Datos; pon: Pon }) => <>
  <Campo etiqueta="Tu nombre" autoComplete="name" autoCapitalize="words" value={x.nombre} onChange={(e) => pon({ nombre: e.target.value })} />
  <Campo etiqueta="Tu WhatsApp" type="tel" inputMode="tel" autoComplete="tel" placeholder="55 0000 0000" value={x.whatsapp} onChange={(e) => pon({ whatsapp: e.target.value })} />
</>
function Meta({ x, pon }: { x: Datos; pon: Pon }) {
  const [lee, setLee] = useState(false)
  return <>
    <Elige etiqueta="¿Qué quieres lograr?" vacio="Elige una" valor={x.meta} cambia={(meta) => pon({ meta })} opciones={METAS} />
    <div className="acepto">
      <label><input type="checkbox" checked={x.privacidad} onChange={(e) => pon({ privacidad: e.target.checked })} /><span>Leí el aviso de privacidad</span></label>
      <Boton tipo="liga" hace={() => setLee(true)}>Leerlo</Boton>
    </div>
    {lee && <AvisoPrivacidad cierra={() => setLee(false)} />}
  </>
}

function Codigo({ x, muestra, pide, entra, regresa }: { x: Datos; muestra: string | null; pide: () => Promise<void>; entra: (codigo: string) => Promise<void>; regresa: () => void }) {
  const [codigo, setCodigo] = useState(''), [ahora, setAhora] = useState(Date.now()), f = useRef<HTMLDivElement>(null), faltan = Math.max(0, Math.ceil((x.pedido + 31e3 - ahora) / 1000))
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t) }, [])
  return (
    <Pantalla titulo="Escribe tu código" nota={<>Lo mandamos a <b className="corta">{x.correo.trim()}</b>. Si no lo ves, busca en correo no deseado.</>} regresa={regresa}>
      <div ref={f}>
        <Forma boton="Entrar" manda={async () => { if (codigo.length < 6) throw new Fallo('Son seis números.'); try { await entra(codigo) } catch (e) { setCodigo(''); f.current?.querySelector('input')?.focus(); throw e } }}
          pie={<Boton tipo="liga" disabled={faltan > 0} hace={async () => { await pide(); setCodigo('') }}>{faltan > 0 ? `Pedir otro código en ${faltan} s` : 'Pedir otro código'}</Boton>}>
          <Campo etiqueta="Código de seis números" className="codigo" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6} autoFocus value={codigo}
            onChange={(e) => { const c = e.target.value.replace(/\D/g, '').slice(0, 6); setCodigo(c); if (c.length === 6 && codigo.length < 6) setTimeout(() => f.current?.querySelector('form')?.requestSubmit(), 60) }} />
          {muestra && <p className="suave">En el ejemplo no se manda ningún correo. Tu código es <b>{muestra}</b>.</p>}
        </Forma>
      </div>
    </Pantalla>
  )
}

/** Entró con su correo, pero le falta decir quién es. */
export function Completa({ aviso, listo }: { aviso: string | null; listo: () => void }) {
  const { cli, sal } = useApp(), [x, setX] = useState<Datos>(() => guarda.json<Datos>(BORRADOR) ?? VACIO), pon = (y: Partial<Datos>) => setX((v) => ({ ...v, ...y }))
  return (
    <Pantalla titulo="Ya casi" nota="Dinos quién eres para guardarte tu lugar.">
      <Forma boton="Guardar" manda={async () => { await cli.llama('perfil', { nombre: x.nombre, whatsapp: x.whatsapp, meta: x.meta, privacidad: x.privacidad }); guarda.borra(BORRADOR); listo() }}
        pie={<Boton tipo="liga" hace={sal}>Usar otro correo</Boton>}>
        {aviso && <p className="suave">{aviso}</p>}
        <Datos x={x} pon={pon} />
        <Meta x={x} pon={pon} />
      </Forma>
    </Pantalla>
  )
}
