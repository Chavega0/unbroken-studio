import { createHmac } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { diaSemana, fechaDe, horaDe, instante, masMeses, textoFecha, textoHora, textoLargo } from '../compartido/fechas.ts'
import { partesPase, revisaPase, secretoNuevo, textoPase } from '../compartido/pase.ts'
import { avance, estatusDe, lugares, precioDe, telefono } from '../compartido/reglas.ts'
import type { Membresia } from '../compartido/tipos.ts'
import { AJUSTES, PLANES } from './mundo.ts'

const m = (x: Partial<Membresia> = {}): Membresia => ({
  id: '', persona_id: '', plan: 'comercial', fundador: true, precio: 1799, forma: 'tarjeta', desde: '2027-01-16', dia: 16, pagado_hasta: '2027-02-16', cobro_fallido: null,
  pausa_desde: null, pausa_hasta: null, cancelada: null, motivo: null, grupo: null, stripe_subscription_id: 'sub', creada: '', ...x,
})
const en = (hoy: string, x: Partial<Membresia> = {}) => { const e = estatusDe(m(x), hoy, AJUSTES); return [e.clave, e.entra] }

describe('estatus', () => {
  it('sigue el calendario de cobro', () => {
    expect(estatusDe(null, '2027-02-09', AJUSTES).clave).toBe('prueba')
    expect(en('2027-02-10')).toEqual(['corriente', true])
    expect(en('2027-02-11')).toEqual(['por_vencer', true])
    expect(en('2027-02-16')).toEqual(['por_vencer', true])
    expect(en('2027-02-16', { cobro_fallido: 'x' })).toEqual(['pendiente', true])
    expect(en('2027-02-17')).toEqual(['pendiente', true])
    expect(en('2027-02-21', { cobro_fallido: 'x' })).toEqual(['pendiente', true])
    expect(en('2027-02-22', { cobro_fallido: 'x' })).toEqual(['vencido', false])
    expect(estatusDe(m(), '2027-02-22', AJUSTES).limite).toBe('2027-02-21')
  })
  it('respeta pausas y cancelaciones', () => {
    const p = { pausa_desde: '2027-03-01', pausa_hasta: '2027-04-01', pagado_hasta: '2027-04-16' }
    expect(en('2027-03-04', p)).toEqual(['pausa', false])
    expect(en('2027-04-01', p)).toEqual(['corriente', true])
    expect(en('2027-02-10', { cancelada: 'x' })).toEqual(['corriente', true])
    expect(en('2027-02-16', { cancelada: 'x' })).toEqual(['baja', false])
  })
})
it('fechas de la Ciudad de México', () => {
  expect(instante('2027-02-09', '19:00').toISOString()).toBe('2027-02-10T01:00:00.000Z')
  expect(fechaDe('2027-02-10T01:00:00Z')).toBe('2027-02-09')
  expect(horaDe('2027-02-10T01:00:00Z')).toBe('19:00')
  expect(diaSemana('2027-02-09')).toBe(2)
  expect([masMeses('2027-01-31', 1), masMeses('2027-02-28', 1, 31), masMeses('2027-12-15', 1), masMeses('2027-01-16', 12)]).toEqual(['2027-02-28', '2027-03-31', '2028-01-15', '2028-01-16'])
  expect([textoFecha('2027-02-16'), textoLargo('2027-02-09'), textoHora('19:00'), textoHora('00:30'), textoHora('12:00')]).toEqual(['16 de febrero', 'martes 9 de febrero', '7:00 pm', '12:30 am', '12:00 pm'])
})
it('teléfonos', () => {
  expect(['55 1234 5678', '+52 55 1234 5678', '521 55 1234 5678', '(55) 1234-5678'].map(telefono)).toEqual(Array(4).fill('+525512345678'))
  expect(telefono('+1 415 555 0100')).toBe('+14155550100')
  expect(['1234', '', '55 1234 567', '+52 1234'].map(telefono)).toEqual([null, null, null, null])
})
it('lugares guardados para clases de prueba', () => {
  expect(lugares(16, 14, 0, 2)).toEqual({ prueba: 2, socio: 0 })
  expect(lugares(16, 13, 1, 2)).toEqual({ prueba: 2, socio: 1 })
  expect(lugares(16, 10, 6, 2)).toEqual({ prueba: 0, socio: 0 })
  expect(lugares(null, 90, 0, 2).socio).toBe(Infinity)
})
it('precios al entrar', () => {
  const c = PLANES.find((p) => p.clave === 'comercial')!, e = PLANES.find((p) => p.clave === 'elite')!
  expect(precioDe(c, AJUSTES, '2027-01-31', 49, false)).toMatchObject({ fundador: true, total: 2498 })
  expect(precioDe(c, AJUSTES, '2027-02-01', 3, false)).toMatchObject({ fundador: false, total: 2800 })
  expect(precioDe(c, AJUSTES, '2027-01-10', 50, false)).toMatchObject({ fundador: false, total: 2800 })
  expect(precioDe(c, AJUSTES, '2027-01-10', 0, true)).toMatchObject({ fundador: false, inscripcion: 0, total: 1800 })
  expect(precioDe(e, AJUSTES, '2027-01-10', 0, false).total).toBe(18000)
})
it('metas de HITs', () => {
  expect(avance(96).siguiente).toEqual({ hits: 100, premio: 'Playera UBKN', faltan: 4 })
  expect(avance(108)).toMatchObject({ desde: 100, siguiente: { hits: 500, faltan: 392 } })
  expect(avance(1008).siguiente).toBeNull()
})
it('el pase cambia, vence y no se puede inventar', () => {
  const p = { codigo: 'ABCD2345', secreto: secretoNuevo() }, t = Date.UTC(2027, 1, 10, 1), q = partesPase(textoPase(p, t))!
  expect(q.firma).toBe(createHmac('sha256', Buffer.from(p.secreto, 'hex')).update(`ABCD2345.${q.turno}`).digest('hex').slice(0, 16))
  expect(textoPase(p, t)).not.toBe(textoPase(p, t + 30_000))
  expect([0, 60e3, -80e3].map((d) => revisaPase(q, p.secreto, t + d))).toEqual(['ok', 'ok', 'ok'])
  expect(revisaPase(q, p.secreto, t + 5 * 60e3)).toBe('viejo')
  expect(revisaPase({ ...q, turno: q.turno + 1 }, p.secreto, t)).toBe('falso')
  expect(revisaPase(q, secretoNuevo(), t)).toBe('falso')
  expect(partesPase('https://otra-cosa')).toBeNull()
})
