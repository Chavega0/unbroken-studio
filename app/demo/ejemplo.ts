// El ejemplo: la app completa con los datos de Sofía, sin servidor y sin tocar a nadie. Hoy es martes 9 de febrero de 2027.
import { fechaDe, instante, masMeses } from '../compartido/fechas.ts'
import type { Plan } from '../compartido/reglas.ts'
import { enMemoria } from '../servidor/almacen.ts'
import { crearGhl } from '../servidor/ghl.ts'
import { crearServicio } from '../servidor/servicio.ts'
import { conEstudio, ghlFalso } from './ghl-falso.ts'

export const CODIGO_ENTRADA = 'GUARDIA'
export async function crearEjemplo(que: 'socio' | 'nueva' = 'socio') {
  // El reloj avanza de verdad, pero empieza siempre en el mismo momento.
  let corre = instante('2027-02-09', '18:20').getTime() - Date.now()
  const ahora = () => new Date(Date.now() + corre), f = ghlFalso(ahora), { gael } = conEstudio(f), almacen = enMemoria(ahora)
  const s = crearServicio({ ghl: crearGhl({ token: 'ejemplo', lugar: 'ejemplo', pide: f.pide }), almacen, ahora, config: { sal: 'ejemplo' } })
  const persona = (x: Record<string, unknown>) => { const id = f.id(); f.contactos.set(id, { id, locationId: 'ejemplo', tags: ['app-cuenta'], customFields: [], dateAdded: '2027-01-04T18:00:00Z', ...x }); return id }
  const z = (d: Date) => new Date(d.getTime() - 6 * 3600e3).toISOString().slice(0, 19) + '-06:00'
  const cita = (contactId: string, fecha: string, hora: string, appointmentStatus: string, calendarId = 'calMananas0001') => {
    const id = f.id(), i = instante(fecha, hora)
    f.citas.set(id, { id, title: 'Clase', calendarId, locationId: 'ejemplo', contactId, groupId: '', appointmentStatus, assignedUserId: '', users: [], startTime: z(i), endTime: z(new Date(i.getTime() + 36e5)), dateAdded: z(i), dateUpdated: z(i) })
  }
  const sofia = persona(que === 'socio' ? { firstName: 'Sofía', lastName: 'Ramírez', email: 'sofia@example.com', phone: '+525512345678', assignedTo: gael } : { email: 'sofia@example.com', tags: ['app-sin-confirmar'] })
  if (que === 'socio') {
    f.pon(sofia, {
      meta: 'Aprender la técnica', freno: 'Esto no es para mí', talla: 'M', dias: 'lunes, miércoles', hora: '7:00 am', diasDesde: '2027-01-06', plan: 'Fundador', desde: '2027-01-06', privacidad: '2027-01-04', cartaFecha: '2027-01-09', palabras: 'Sí', mandar: 'Sí', llamadas: 'No', fotos: 'No',
      carta: 'Hoy empiezo porque quiero aprender la técnica y terminar algo que me importa. Lo que más me ha frenado es pensar que esto no era para mí. Si lees esto, ya sabes que sí.',
      respuesta: 'Claro que era para ti. Gracias por ir aquel lunes sin ganas. Hoy aguantas la hora completa y le ayudas a quien va llegando.',
    })
    for (const d of ['2027-01-06', '2027-01-11', '2027-01-13', '2027-01-18', '2027-01-20', '2027-01-25', '2027-01-27', '2027-02-01']) cita(sofia, d, '07:00', 'showed')
    cita(sofia, '2027-02-10', '07:00', 'confirmed')
    const pago = (id: string, fecha: string, amount: number) => ({ _id: id, altId: 'ejemplo', altType: 'location', contactId: sofia, amount, currency: 'MXN', status: 'succeeded', entitySourceType: 'payment_link', entitySourceName: 'Fundador', paymentMethod: { card: { brand: 'visa', last4: '4242' } }, createdAt: fecha, updatedAt: fecha, fulfilledAt: fecha })
    f.transacciones.push(pago('t1', '2027-01-06T14:30:00Z', 1799), pago('t2', '2027-02-06T14:30:00Z', 1799))
    f.suscripciones.push({ _id: 's1', altId: 'ejemplo', altType: 'location', contactId: sofia, amount: 1799, currency: 'MXN', status: 'active', entitySourceType: 'payment_link', entitySourceName: 'Fundador', createdAt: '2027-01-06T14:30:00Z', updatedAt: '2027-02-06T14:30:00Z', subscriptionSnapshot: { current_period_end: Date.parse('2027-03-06T14:30:00Z') / 1000 } })
  }
  // Más gente en las clases de la semana, para que los lugares se vean como en un día normal.
  const gente = Array.from({ length: 16 }, (_, i) => persona({ firstName: 'Socio ' + (i + 1) })), llenas: Record<string, number> = { '2027-02-10 18:00': 6, '2027-02-10 19:00': 14, '2027-02-10 20:00': 9, '2027-02-11 07:00': 11, '2027-02-11 19:00': 14, '2027-02-12 07:00': 5, '2027-02-13 10:00': 12, '2027-02-15 07:00': 8 }
  for (const [k, n] of Object.entries(llenas)) { const [d, h] = k.split(' ') as [string, string]; for (const g of gente.slice(0, n)) cita(g, d, h, 'confirmed', h < '10:00' ? 'calMananas0001' : 'calTardes00001') }
  const huella = await s.huella('ejemplo')
  if (que === 'socio') await almacen.sesion.crea(huella, sofia)
  return {
    servicio: s, almacen, falso: f, ahora,
    quien: () => almacen.sesion.lee(huella).then((contacto) => ({ contacto, huella, ip: 'ejemplo' })),
    entra: () => almacen.sesion.crea(huella, sofia),
    /** El último código que se habría mandado por correo. */
    codigo: () => /\d{6}/.exec(f.correos.at(-1)?.subject ?? '')?.[0] ?? null,
    /** Mueve el reloj del ejemplo a la hora de su siguiente clase, para poder registrar la llegada. */
    adelanta(inicia: string) { corre = Date.parse(inicia) - 10 * 60e3 - Date.now(); void almacen.borra('clases') },
    paga(p: Plan) {
      const t = ahora().toISOString(), base = { altId: 'ejemplo', altType: 'location', contactId: sofia, currency: 'MXN', entitySourceType: 'payment_link', entitySourceName: `Plan ${p.nombre}`, createdAt: t, updatedAt: t }, mensual = p.meses === 1 ? f.id() : null
      f.transacciones.push({ ...base, _id: f.id(), amount: p.monto + p.inscripcion, status: 'succeeded', fulfilledAt: t, ...(mensual ? { subscriptionId: mensual } : {}), paymentMethod: { card: { brand: 'visa', last4: '4242' } } })
      if (mensual) f.suscripciones.push({ ...base, _id: mensual, amount: p.monto, status: 'active', subscriptionSnapshot: { current_period_end: instante(masMeses(fechaDe(t), 1), '12:00').getTime() / 1000 } })
    },
  }
}
export type Ejemplo = Awaited<ReturnType<typeof crearEjemplo>>
