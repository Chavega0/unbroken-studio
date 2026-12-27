// Entrar con un código y crear la cuenta. Sin contraseñas.
import { useEffect, useRef, useState } from 'react'
import { OBJETIVOS } from '../compartido/reglas.ts'
import { Fallo } from './cliente.ts'
import { Boton, Campo, Forma, Icono, Opciones, useApp } from './ui.tsx'

const TITULOS: Record<string, [string, string]> = {
  prueba: ['Aparta tu clase de prueba', 'Entra con tu correo y elige el día. Es gratis y hay una sola por persona.'],
  inscribirme: ['Inscríbete', 'Entra con tu correo y elige tu plan.'],
  enlace: ['Entra a tu cuenta', 'Ese enlace ya no sirve o lo pediste en otro navegador. Pide uno nuevo.'],
  pago: ['Tu pago quedó', 'Entra con tu correo para ver tu cuenta y mostrar tu pase.'],
}
export function Entrar({ motivo, entro }: { motivo: string | null; entro: () => void }) {
  const { cli } = useApp(), [correo, setCorreo] = useState(''), [codigo, setCodigo] = useState(''), [paso, setPaso] = useState<'correo' | 'codigo'>('correo')
  const [deEjemplo, setDeEjemplo] = useState<string | null>(null), [falta, setFalta] = useState(0), [error, setError] = useState(''), [va, setVa] = useState(false), campo = useRef<HTMLDivElement>(null)
  const [titulo, detalle] = TITULOS[motivo ?? ''] ?? ['Entra a tu cuenta', 'Tu estatus, tu pase, tus clases y tus HITs. Si es tu primera vez, aquí mismo la creas.']
  useEffect(() => { if (!falta) return; const t = setTimeout(() => setFalta(falta - 1), 1000); return () => clearTimeout(t) }, [falta])
  useEffect(() => { if (paso === 'codigo') campo.current?.querySelector('input')?.focus() }, [paso])

  async function pide() {
    const c = correo.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)) throw new Fallo('Revisa tu correo.', 'dato')
    setCorreo(c); setDeEjemplo(await cli.pideCodigo(c)); setCodigo(''); setError(''); setPaso('codigo'); setFalta(60)
  }
  async function verifica(x: string) {
    if (va) return
    setVa(true); setError('')
    try { await cli.entra(correo, x); entro() } catch (e) { setCodigo(''); setError(e instanceof Fallo ? e.message : 'Algo falló. Intenta otra vez.'); setVa(false); campo.current?.querySelector('input')?.focus() }
  }
  return (
    <section className="puerta">
      {paso === 'correo' ? (
        <>
          <h1 tabIndex={-1}>{titulo}</h1>
          <p className="lead">{detalle}</p>
          <Forma manda={pide} boton="Mandarme el código">
            <Campo etiqueta="Tu correo" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="nombre@correo.com" value={correo} onChange={(e) => setCorreo(e.target.value)} ayuda="Te llega un código de seis números. No hay contraseña." />
          </Forma>
          <p className="lema">Hoy le ganas al de ayer</p>
        </>
      ) : (
        <>
          <h1 tabIndex={-1}>Escribe tu código</h1>
          <p className="lead">Lo mandamos a <b className="rompe">{correo}</b>.</p>
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (codigo.length === 6) void verifica(codigo); else setError('Son seis números.') }}>
            <div ref={campo} className="codigo">
              <Campo etiqueta="Código de seis números" inputMode="numeric" autoComplete="one-time-code" maxLength={11} value={codigo} disabled={va} error={error}
                onChange={(e) => { const x = e.target.value.replace(/\D/g, '').slice(0, 6); setCodigo(x); if (x.length === 6 && x !== codigo) void verifica(x) }} />
            </div>
            {deEjemplo && <p className="ejemplo">En la demostración no se manda ningún correo. Tu código es <b>{deEjemplo}</b>.</p>}
            <div className="filab"><button type="submit" className="b b-lleno" disabled={va} aria-busy={va || undefined}>Entrar</button></div>
          </form>
          <p className="ay">¿No llegó? Revisa tu carpeta de spam{falta ? ` o pide otro en ${falta} segundos.` : '.'}</p>
          <div className="filab">
            <Boton tipo="linea" chico disabled={falta > 0} hace={pide}>Mandar otro código</Boton>
            <Boton tipo="texto" chico hace={() => { setPaso('correo'); setError('') }}>Usar otro correo</Boton>
          </div>
        </>
      )}
    </section>
  )
}

export function CrearCuenta({ correo, listo }: { correo: string; listo: (persona: string) => void }) {
  const { cli, sal } = useApp(), [para, setPara] = useState<'yo' | 'hijo'>('yo'), [nombre, setNombre] = useState(''), [whatsapp, setWhatsapp] = useState(''), [hijo, setHijo] = useState(''), [meta, setMeta] = useState<string | null>(null), [ok, setOk] = useState(false)
  return (
    <section className="puerta">
      <h1 tabIndex={-1}>Crea tu cuenta</h1>
      <p className="lead">Es tu primera vez con <b className="rompe">{correo}</b>.</p>
      <Forma boton="Crear mi cuenta" manda={async () => {
        if (para === 'hijo' && hijo.trim().length < 2) throw new Fallo('Escribe el nombre de tu hija o hijo.', 'dato')
        const r = await cli.llamar('crearCuenta', { nombre, whatsapp, meta, privacidad: ok, fuente: cli.fuente(), ...(para === 'hijo' ? { hijo } : {}) })
        listo(r.persona)
      }}>
        <Opciones etiqueta="¿Quién va a entrenar?" opciones={[{ v: 'yo', n: 'Yo' }, { v: 'hijo', n: 'Mi hija o hijo' }]} valor={para} elige={setPara} />
        <Campo etiqueta="Tu nombre" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        {para === 'hijo' && <Campo etiqueta="Nombre de tu hija o hijo" autoComplete="off" value={hijo} onChange={(e) => setHijo(e.target.value)} ayuda="Después puedes agregar a otro. Cada quien tiene su propia clase de prueba." />}
        <Campo etiqueta="Tu WhatsApp" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="55 1234 5678" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} ayuda="Ahí te confirmamos tu clase." />
        {para === 'yo' && <Opciones etiqueta="¿Qué quieres lograr? Tu coach lo va a leer" opciones={OBJETIVOS} valor={meta} elige={(m) => setMeta(m === meta ? null : m)} />}
        <label className="acepta"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>Acepto el {cli.privacidad ? <a href={cli.privacidad} target="_blank" rel="noreferrer">aviso de privacidad</a> : 'aviso de privacidad'} y que me escriban por WhatsApp sobre mi cuenta.</span></label>
      </Forma>
      <p className="filab"><Boton tipo="texto" chico icono="salir" hace={sal}>Entrar con otro correo</Boton></p>
    </section>
  )
}
export const Marca = ({ src }: { src: string }) => <img className="logo" src={src} alt="Unbroken Studio" width="420" height="186" />
export const SinRed = () => <p className="sinred" role="status"><Icono n="reloj" />Sin internet. Ves lo último que se guardó; tu pase sí funciona.</p>
