// Un estudio completo para probar: reloj propio, Go High Level de mentira revisado contra su documentación y la puerta real del servidor.
import { expect } from 'vitest'
import { instante } from '../compartido/fechas.ts'
import { conEstudio, ghlFalso } from '../demo/ghl-falso.ts'
import { enMemoria, type Almacen } from '../servidor/almacen.ts'
import { crearEntrada, type Variables } from '../servidor/entrada.ts'
import type { Accion, Acciones } from '../servidor/servicio.ts'
import { conContrato } from './contrato.ts'

type Dato<K extends Accion> = Awaited<ReturnType<Acciones[K]>>
export class Error4 extends Error { estado: number; codigo: string; constructor(estado: number, codigo: string, m: string) { super(m); this.estado = estado; this.codigo = codigo } }
export function mundo({ fecha = '2027-02-08', hora = '09:00', almacen, variables = {} }: { fecha?: string; hora?: string; almacen?: (ahora: () => Date) => Almacen; variables?: Variables } = {}) {
  let t = instante(fecha, hora).getTime(), ips = 0
  const ahora = () => new Date(t), falso = ghlFalso(ahora), coaches = conEstudio(falso), errores: string[] = [], mem = (almacen ?? enMemoria)(ahora)
  const entrada = crearEntrada({ GHL_TOKEN: 'pit-prueba', GHL_LOCATION_ID: 'LUGARdePRUEBA0000001', SECRETO: 'x'.repeat(32), RELOJ_SECRETO: 'reloj', ...variables }, { almacen: mem, ahora, pide: conContrato(falso.pide, errores), duerme: async () => {} })
  const manda = (ruta: string, o: RequestInit = {}) => entrada(new Request('https://x.supabase.co/functions/v1/api/' + ruta, o))
  class Celular {
    token = ''; ip = `10.0.0.${++ips}`; correo: string
    constructor(correo: string) { this.correo = correo }
    async llama<K extends Accion>(accion: K, datos: Record<string, unknown> = {}): Promise<Dato<K>> {
      const r = await manda(accion, { method: 'POST', body: JSON.stringify(datos), headers: { 'content-type': 'application/json', origin: 'capacitor://localhost', 'x-forwarded-for': this.ip, ...(this.token ? { authorization: 'Bearer ' + this.token } : {}) } }), x = await r.json()
      if (!r.ok) throw new Error4(r.status, x.codigo, x.mensaje)
      return x
    }
    get codigo() { return /\d{6}/.exec(falso.correos.findLast((c) => c.emailTo === this.correo)?.subject ?? '')?.[0] ?? '' }
    async entra() { await this.llama('pideCodigo', { correo: this.correo }); this.token = (await this.llama('entra', { correo: this.correo, codigo: this.codigo })).token; return this }
    async crea(nombre: string, whatsapp: string) { await this.entra(); await this.llama('perfil', { nombre, whatsapp, meta: 'Aprender la técnica', privacidad: true }); return this }
  }
  /** Un socio con su plan pagado hasta esa fecha. */
  async function socio(nombre: string, hasta = '2027-03-06', desde = '2027-01-06') {
    const n = falso.contactos.size, c = await new Celular(`${nombre.toLowerCase()}${n}@example.com`).crea(nombre + ' Prueba', '55' + String(10000000 + n)), id = (await c.llama('cuenta')).id
    falso.pon(id, { plan: 'Fundador', pagado: hasta, desde })
    return Object.assign(c, { id })
  }
  /** Pone clases que ya tomó, directo en Go High Level. */
  function tomo(id: string, fechas: string[], estado = 'showed', hora = '07:00', calendarId = 'calMananas0001') {
    for (const f of fechas) { const e = falso.id(), x = instante(f, hora), z = (d: Date) => new Date(d.getTime() - 6 * 3600e3).toISOString().slice(0, 19) + '-06:00'; falso.citas.set(e, { id: e, title: 'x', calendarId, locationId: 'LUGARdePRUEBA0000001', contactId: id, groupId: '', appointmentStatus: estado, assignedUserId: '', users: [], startTime: z(x), endTime: z(new Date(x.getTime() + 36e5)), dateAdded: x.toISOString(), dateUpdated: x.toISOString() }) }
  }
  const campo = (id: string, k: Parameters<typeof falso.campoId>[0]) => falso.contactos.get(id)?.customFields.find((c: { id: string }) => c.id === falso.campoId(k))?.value
  return {
    falso, coaches, errores, mem, manda, Celular, socio, tomo, campo, ahora,
    pasan: (minutos: number) => { t += minutos * 60e3 }, es: (f: string, h: string) => { t = instante(f, h).getTime() },
    reloj: async () => (await manda('reloj', { method: 'POST', headers: { authorization: 'Bearer reloj' } })).json(),
    sinErrores: () => expect(errores).toEqual([]),
  }
}
export type Mundo = ReturnType<typeof mundo>
