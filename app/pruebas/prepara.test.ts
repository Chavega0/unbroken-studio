import { describe, expect, it } from 'vitest'
import { CAMPOS, ETIQUETAS } from '../compartido/campos.ts'
import { instante } from '../compartido/fechas.ts'
import { ghlFalso } from '../demo/ghl-falso.ts'
import { crearGhl, idsDe } from '../servidor/ghl.ts'
import { compruebaHorarios, crea, cuadraPrecios, HORARIOS, revisa } from '../scripts/prepara.ts'
import { conContrato } from './contrato.ts'

function cuenta() {
  const ahora = instante('2026-12-28', '12:00'), falso = ghlFalso(() => ahora), errores: string[] = []
  falso.campos = []; falso.usuarios.push({ id: 'dueno00000001', name: 'Dirección', roles: { type: 'account', role: 'admin' } })
  return { falso, errores, ahora, ghl: crearGhl({ token: 'x', lugar: 'LUGARdePRUEBA0000001', pide: conContrato(falso.pide, errores), duerme: async () => {} }) }
}
describe('preparar Go High Level', () => {
  it('crea todo lo que falta, cumple con la documentación y la segunda vez no crea nada', async () => {
    const { falso, errores, ahora, ghl } = cuenta(), r = await revisa(ghl)
    expect([r.falta.campos.length, r.falta.etiquetas.length, r.falta.horarios.length, r.falta.planes.length, r.avisos]).toEqual([Object.keys(CAMPOS).length, Object.keys(ETIQUETAS).length, HORARIOS.length, 6, []])
    expect((await crea(ghl, r.falta, 'dueno00000001', undefined, 0)).fallas).toEqual([])
    expect(idsDe(await ghl.campos()).faltan).toEqual([])
    expect(await compruebaHorarios(ghl, ahora)).toEqual([])
    const otra = await revisa(ghl)
    expect([otra.falta, otra.avisos]).toEqual([{ campos: [], valores: [], etiquetas: [], horarios: [], agendas: [], planes: [] }, []])
    // los cobros: la inscripción va una sola vez y Élite no se vuelve a cobrar solo
    expect(falso.precios.map((p) => [p.name, p.type, p.amount, p.setupFee ?? 0, p.currency])).toEqual([['Élite', 'one_time', 17999, 0, 'MXN'], ['Fundador', 'recurring', 1799, 0, 'MXN'], ['Comercial', 'recurring', 1799, 999, 'MXN'], ['2x1', 'recurring', 1299, 999, 'MXN'], ['Kids', 'recurring', 1299, 999, 'MXN'], ['Fighters', 'recurring', 1499, 0, 'MXN']])
    expect(falso.valores.find((v) => v.name === 'App Código de entrada')?.value).toMatch(/^UBKN-[A-Z0-9]{6}$/)
    // cada calendario lleva su propio horario, con las horas exactas: así abre el sábado
    expect(falso.agendas.map((a) => [a.name, a.calendarIds.length, a.userId, a.timezone, a.rules.length, a.rules[0].day, a.rules[0].intervals.map((y: { from: string; to: string }) => `${y.from}-${y.to}`).join(' ')])).toEqual([
      ['UBKN 12 · Mañanas', 1, 'dueno00000001', 'America/Mexico_City', 5, 'monday', '07:00-09:00'], ['UBKN 12 · Tardes', 1, 'dueno00000001', 'America/Mexico_City', 5, 'monday', '18:00-21:00'], ['UBKN 12 · Sábado', 1, 'dueno00000001', 'America/Mexico_City', 1, 'saturday', '10:00-11:00'],
      ['UBKN Kids', 1, 'dueno00000001', 'America/Mexico_City', 4, 'monday', '17:00-18:00'], ['Running club', 1, 'dueno00000001', 'America/Mexico_City', 1, 'saturday', '08:00-09:00'],
    ])
    // y se puede apartar en ellos desde la página y desde la cuenta de cada persona
    expect(falso.calendarios.every((c) => c.enableClientPortalBooking === true && c.formSubmitThanksMessage.startsWith('Listo'))).toBe(true)
    expect(errores).toEqual([])
  })
  it('avisa si un calendario que ya existía no se puede apartar desde la página, y no lo cambia', async () => {
    const { falso, ghl } = cuenta()
    await crea(ghl, (await revisa(ghl)).falta, 'dueno00000001', undefined, 0)
    const kids = falso.calendarios.find((c) => c.name === 'UBKN Kids')!; kids.enableClientPortalBooking = false
    const r = await revisa(ghl); expect(r.avisos.join(' ')).toMatch(/no se puede apartar en: UBKN Kids\./)
    await crea(ghl, r.falta, 'dueno00000001', undefined, 0); expect(kids.enableClientPortalBooking).toBe(false)
  })
  it('si cambia quién está al frente, le agrega su horario de clases sin tocar el que ya tenía', async () => {
    const { falso, errores, ahora, ghl } = cuenta()
    await crea(ghl, (await revisa(ghl)).falta, 'dueno00000001', undefined, 0)
    const suyo = { id: 'a1', name: 'Work Hours', userId: 'coachRaul0001', calendarIds: ['personal'], rules: [{ type: 'wday', day: 'monday', intervals: [{ from: '08:00', to: '17:00' }] }] }, antes = JSON.stringify(suyo)
    falso.agendas.push(suyo); falso.calendarios.find((c) => c.name === 'UBKN 12 · Sábado')!.teamMembers = [{ userId: 'coachRaul0001' }]
    expect(await compruebaHorarios(ghl, ahora)).toEqual(['UBKN 12 · Sábado: no abre sábado 10:00 am'])
    const r = await revisa(ghl); expect(r.falta.agendas).toHaveLength(1)
    expect(await crea(ghl, r.falta, null, undefined, 0)).toEqual({ creados: 1, fallas: [] })
    expect(await compruebaHorarios(ghl, ahora)).toEqual([])
    expect([JSON.stringify(suyo), errores]).toEqual([antes, []])
  })
  it('no toca lo que ya existe y avisa lo que no cuadra', async () => {
    const { falso, ghl } = cuenta()
    falso.campos.push({ id: 'c1', name: 'App Meta', dataType: 'LARGE_TEXT', fieldKey: 'contact.app_meta' })
    falso.calendarios.push({ id: 'k1', name: 'Yoga', calendarType: 'class_booking', isActive: true, teamMembers: [] }, { id: 'k2', name: 'ubkn kids', calendarType: 'class_booking', isActive: true, teamMembers: [] })
    falso.productos.push({ _id: 'p1', name: 'Mensualidad Comercial' })
    const antes = JSON.stringify([falso.campos, falso.calendarios, falso.productos]), r = await revisa(ghl)
    expect(r.falta.campos).not.toContain('meta')
    expect(r.falta.horarios.some((h) => h.nombre === 'UBKN Kids')).toBe(false)
    expect(r.falta.planes.map((p) => p.clave)).not.toContain('comercial')
    expect(r.avisos.join(' ')).toMatch(/App Meta.*LARGE_TEXT.*Yoga/)
    expect(JSON.stringify([falso.campos, falso.calendarios, falso.productos])).toBe(antes)
  })
  it('si un precio no cuadra con la app lo avisa, y lo cambia solo cuando se le pide', async () => {
    const { falso, errores, ghl } = cuenta()
    await crea(ghl, (await revisa(ghl)).falta, 'dueno00000001', undefined, 0)
    falso.productos.push({ _id: 'suyo', name: 'Mensualidad Comercial', locationId: 'L', productType: 'SERVICE', createdAt: '2026-12-01T15:00:00.000Z', updatedAt: '2026-12-01T15:00:00.000Z' }); falso.precios.push({ _id: 'px', product: 'suyo', name: 'Comercial', amount: 900 })
    const f = falso.precios.find((p) => p.name === 'Fundador')!, kids = falso.precios.find((p) => p.name === 'Kids')!
    Object.assign(f, { amount: 1500, setupFee: 699 }); Object.assign(kids, { setupFee: 1000 })
    const antes = JSON.stringify(falso.precios)
    expect((await revisa(ghl)).avisos).toEqual(['El producto «Plan Fundador» cobra $1,500 y $699 de inscripción; la app dice $1,799. Se cambia con --precios.', 'El producto «Plan Kids» cobra $1,299 y $1,000 de inscripción; la app dice $1,299 y $999 de inscripción. Se cambia con --precios.'])
    expect(JSON.stringify(falso.precios)).toBe(antes)
    expect(await cuadraPrecios(ghl, true)).toHaveLength(2)
    expect([f.amount, f.setupFee, f.type, kids.setupFee, falso.precios.at(-1)!.amount, (await revisa(ghl)).avisos, errores]).toEqual([1799, 0, 'recurring', 999, 900, [], []])
  })
  it('dice qué permiso falta y sigue con lo demás', async () => {
    const { falso, ghl } = cuenta()
    falso.falla = (metodo, ruta) => (/workflows|products/.test(ruta) ? 401 : metodo === 'POST' && /customValues/.test(ruta) ? 403 : null)
    const r = await revisa(ghl), x = await crea(ghl, r.falta, 'dueno00000001', undefined, 0)
    expect(r.avisos.join(' ')).toMatch(/products\.readonly.*workflows\.readonly/)
    expect(x.fallas).toHaveLength(1)
    expect(falso.calendarios).toHaveLength(HORARIOS.length)
  })
})
