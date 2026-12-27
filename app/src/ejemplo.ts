// El ejemplo: las mismas reglas del servidor corriendo dentro del celular, con los datos de Sofía.
import { CODIGO_ENTRADA, crearEjemplo } from '../demo/ejemplo.ts'
import { PLANES } from '../compartido/reglas.ts'
import { Aviso } from '../servidor/servicio.ts'
import { emisor, Fallo, LEE, llaveDe, type Accion, type Cliente } from './cliente.ts'

export async function clienteEjemplo(que: 'socio' | 'nueva'): Promise<Cliente & { codigoEntrada: string }> {
  const e = await crearEjemplo(que), ultimos = new Map<string, unknown>(), { suscribe, avisa } = emisor()
  const traduce = (x: unknown) => { if (x instanceof Aviso) return new Fallo(x.message, x.codigo); console.error(x); return new Fallo('Algo falló en el ejemplo. Ciérralo y vuelve a abrirlo.', 'falla') }
  const con = async <T>(f: () => Promise<T>) => { await new Promise((s) => setTimeout(s, 120)); try { return await f() } catch (x) { throw traduce(x) } }
  const llama = <K extends Accion>(k: K, d: Record<string, unknown> = {}) => con(async () => {
    const r = await (e.servicio.acciones[k] as (q: unknown, d: unknown) => Promise<unknown>)(await e.quien(), d)
    if (LEE.has(k)) ultimos.set(llaveDe(k, d), r); else avisa()
    return r as never
  })
  return {
    ejemplo: true, codigoEntrada: CODIGO_ENTRADA, suscribe, avisa, ahora: e.ahora, llama,
    sesion: async () => (await e.quien()).contacto !== null,
    previo: (k, d) => ultimos.get(llaveDe(k, d)) as never,
    pideCodigo: async (correo) => { await llama('pideCodigo', { correo }); return e.codigo() },
    entra: async (correo, codigo) => { await con(() => e.servicio.acciones.entra({ contacto: null, huella: null, ip: 'ejemplo' }, { correo, codigo })); await e.entra() },
    sal: async () => { await llama('sal'); ultimos.clear() },
    sube: (persona, a) => con(async () => { await e.servicio.sube(await e.quien(), { persona }, a); avisa() }),
    baja: (persona, n) => con(async () => { const { cuerpo, tipo } = await e.servicio.baja(await e.quien(), { persona, n }); return new Blob([await new Response(cuerpo).arrayBuffer()], { type: tipo }) }),
    paga: async (_, plan) => { const p = PLANES.find((x) => x.clave === plan); await new Promise((s) => setTimeout(s, 700)); if (p) e.paga(p); await e.almacen.borra('cobros:' + (await e.quien()).contacto); avisa() },
    adelanta: (i) => { e.adelanta(i); avisa() },
  }
}
