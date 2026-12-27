// La app real: habla con el servidor del estudio.
import { emisor, Fallo, LEE, llaveDe, type Accion, type Cliente, type Dato } from './cliente.ts'
import { guarda } from './guarda.ts'
import { abre, llavero } from './nativo.ts'

const SESION = 'sesion', COPIA = 'copia:'
export function clienteNube(servidor: string): Cliente {
  const { suscribe, avisa } = emisor(), raiz = servidor.replace(/\/$/, '') + '/'
  let token: string | null = null
  const olvida = async () => { token = null; await llavero.borra(SESION); guarda.olvida(COPIA) }
  async function manda(ruta: string, o: RequestInit): Promise<Response> {
    let r: Response
    try { r = await fetch(raiz + ruta, { ...o, signal: AbortSignal.timeout(ruta.startsWith('archivo') ? 60_000 : 25_000), headers: { ...(o.headers as Record<string, string>), ...(token ? { authorization: 'Bearer ' + token } : {}) } }) }
    catch { throw new Fallo('No hay internet. Revisa tu conexión y vuelve a intentar.', 'red') }
    if (r.ok) return r
    const x = (await r.json().catch(() => null)) as { mensaje?: string; codigo?: Fallo['codigo'] } | null
    if (x?.codigo === 'entra' && token) { await olvida(); avisa() }
    throw new Fallo(x?.mensaje ?? 'Algo falló de nuestro lado. Intenta otra vez.', x?.codigo ?? 'falla')
  }
  const llama = async <K extends Accion>(k: K, d: Record<string, unknown> = {}) => {
    const r = await (await manda(k, { method: 'POST', body: JSON.stringify(d), headers: { 'content-type': 'application/json' } })).json()
    if (!LEE.has(k)) avisa()
    // La carta no se queda guardada en el celular.
    else if (k !== 'carta') guarda.pon(COPIA + llaveDe(k, d), JSON.stringify(r))
    return r as never
  }
  return {
    ejemplo: false, suscribe, avisa, llama, ahora: () => new Date(),
    async sesion() { token ??= await llavero.lee(SESION); return token !== null },
    previo: <K extends Accion>(k: K, d?: Record<string, unknown>) => guarda.json<Dato<K>>(COPIA + llaveDe(k, d)) ?? undefined,
    async pideCodigo(correo) { await llama('pideCodigo', { correo }); return null },
    async entra(correo, codigo) { const x = (await llama('entra', { correo, codigo })) as { token: string }; token = x.token; await llavero.pon(SESION, x.token) },
    async sal() { await llama('sal').catch(() => null); await olvida() },
    async sube(persona, a) { await manda('archivo?persona=' + persona, { method: 'POST', body: a, headers: { 'content-type': a.type } }); avisa() },
    async baja(persona, n) { return (await manda(`archivo?persona=${persona}&n=${n}`, { method: 'GET' })).blob() },
    async paga(liga) { await abre(liga); avisa() },
  }
}
