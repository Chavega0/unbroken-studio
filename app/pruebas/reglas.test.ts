import { describe, expect, it } from 'vitest'
import { instante } from '../compartido/fechas.ts'
import { avance, cubre, estatusDe, faltas, lugares, metasCruzadas, planDe, semanas, telefono, type Pagado } from '../compartido/reglas.ts'
import { momento } from '../servidor/ghl.ts'
import { claseId, partesDe } from '../servidor/servicio.ts'

const p = (x: Partial<Pagado> = {}): Pagado => ({ plan: 'Fundador', hasta: '2027-03-06', pausa: null, detenido: false, cancelado: false, fallo: false, automatico: false, ...x })
describe('las reglas', () => {
  it('saca el estatus de las fechas', () => {
    const de = (hoy: string, x = {}) => { const e = estatusDe(p(x), hoy); return `${e.clave} ${e.entra}` }
    expect(de('2027-02-28')).toBe('corriente true')
    expect(de('2027-03-01')).toBe('por_vencer true')
    expect(de('2027-03-06')).toBe('por_vencer true')
    expect(de('2027-03-11')).toBe('pendiente true')
    expect(de('2027-03-12')).toBe('vencido false')
    expect(de('2027-04-21')).toBe('baja false')
    // Un cobro que falla cuenta desde el día en que tocaba pagar.
    expect(de('2027-02-10', { fallo: true })).toBe('corriente true')
    expect(de('2027-03-05', { fallo: true })).toBe('por_vencer true')
    expect(de('2027-03-06', { fallo: true })).toBe('pendiente true')
    expect(de('2027-03-12', { fallo: true })).toBe('vencido false')
    expect(de('2027-02-10', { pausa: '2027-03-01' })).toBe('pausa false')
    // Con el cobro en pausa se entrena hasta el último día pagado.
    expect(de('2027-03-06', { detenido: true })).toBe('por_vencer true')
    expect(de('2027-03-07', { detenido: true })).toBe('pausa false')
    // Quien cancela también entrena hasta el último día pagado.
    expect(de('2027-03-06', { cancelado: true })).toBe('corriente true')
    expect(de('2027-03-07', { cancelado: true })).toBe('baja false')
    expect(de('2027-03-06', { hasta: null })).toBe('prueba false')
  })
  it('dice hasta qué clase alcanza su plan', () => {
    const de = (hoy: string, fecha: string, x = {}) => cubre(estatusDe(p(x), hoy), fecha)
    expect([de('2027-03-01', '2027-03-08'), de('2027-03-08', '2027-03-15')]).toEqual([true, true]) // todavía puede pagar a tiempo
    expect(de('2027-03-12', '2027-03-13')).toBe(false)
    expect([de('2027-03-01', '2027-03-06', { cancelado: true }), de('2027-03-01', '2027-03-07', { cancelado: true })]).toEqual([true, false])
    expect([de('2027-02-20', '2027-02-26', { pausa: '2027-03-01' }), de('2027-02-26', '2027-03-01', { pausa: '2027-03-01' }), de('2027-03-07', '2027-03-08', { detenido: true })]).toEqual([false, true, false])
    expect(de('2027-03-01', '2027-03-03', { hasta: null })).toBe(true) // su clase de prueba
  })
  it('dice que el pago no pasó solo mientras se puede arreglar', () => {
    const de = (hoy: string, x = {}) => estatusDe(p({ fallo: true, ...x }), hoy).fallo
    expect([de('2027-02-10'), de('2027-03-06'), de('2027-03-12'), de('2027-04-21'), de('2027-03-06', { cancelado: true }), de('2027-03-06', { fallo: false })]).toEqual([false, true, true, false, false, false])
  })
  it('cada clase llena un corazón, también si son dos el mismo día', () => {
    expect(semanas(['2027-02-08', '2027-02-08', '2027-02-10'], '2027-02-10', 1, 5)).toEqual([{ lunes: '2027-02-08', corazones: 3 }])
  })
  it('da máximo cinco corazones por semana, de lunes a domingo', () => {
    expect(semanas(['2027-02-01', '2027-02-01', '2027-02-02', '2027-02-03', '2027-02-04', '2027-02-05', '2027-02-06', '2027-02-08'], '2027-02-09', 3, 5)).toEqual([{ lunes: '2027-02-08', corazones: 1 }, { lunes: '2027-02-01', corazones: 5 }, { lunes: '2027-01-25', corazones: 0 }])
  })
  it('cuenta las faltas en los días fijos y regresa a cero al venir', () => {
    const f = (ultima: string | null, ayer: string, cerrados: string[] = []) => faltas({ fijos: [1, 3], desde: '2027-01-06', ultima, ayer, cerrados })
    expect(f('2027-02-01', '2027-02-07')).toBe(1)
    expect(f('2027-02-01', '2027-02-08')).toBe(2)
    expect(f('2027-02-01', '2027-02-08', ['2027-02-03'])).toBe(1)
    expect(f('2027-02-10', '2027-02-10')).toBe(0)
    expect(f(null, '2027-01-11')).toBe(2)
  })
  it('guarda dos lugares para quien viene a probar', () => {
    expect(lugares(16, 14, 0)).toEqual({ prueba: 2, socio: 0 })
    expect(lugares(16, 13, 1)).toEqual({ prueba: 1, socio: 1 })
    expect(lugares(16, 14, 2)).toEqual({ prueba: 0, socio: 0 })
    expect(lugares(16, 15, 0)).toEqual({ prueba: 1, socio: 0 })
  })
  it('lleva la cuenta de los HITs', () => {
    expect(avance(96)).toEqual({ total: 96, siguiente: { hits: 100, nombre: 'Playera UBKN', faltan: 4 } })
    expect(avance(1200).siguiente).toBeNull()
    expect(metasCruzadas(96, 108).map((x) => x.cosa)).toEqual(['playera_ubkn'])
  })
  it('entiende teléfonos, planes y horas', () => {
    expect([telefono('55 1234 5678'), telefono('+52 1 55 1234 5678'), telefono('+1 415 555 0123'), telefono('12345')]).toEqual(['+525512345678', '+525512345678', '+14155550123', null])
    expect([planDe('Plan Fundador')?.clave, planDe('UBKN Kids')?.clave, planDe('Link 3', 17999)?.clave, planDe('Mensualidad')?.clave, planDe('Plan Fighters')?.clave, planDe('Link 4', 1499)?.clave, planDe('Link 5', 1799)?.clave, planDe('Link 6', 2798)?.clave, planDe('Guantes'), planDe('Manoplas')]).toEqual(['fundador', 'kids', 'elite', 'comercial', 'fighters', 'fighters', 'comercial', 'comercial', null, null])
    const d = instante('2027-02-10', '07:00')
    expect([momento('2027-02-10 07:00:00'), momento('2027-02-10T07:00:00-06:00'), momento(d.getTime()), momento('2027-02-10T13:00:00.000Z')]).toEqual([d, d, d, d])
    expect(partesDe(claseId('calMananas0001', d))).toEqual({ cal: 'calMananas0001', inicia: d })
    expect(partesDe('../../x.1')).toBeNull()
  })
})
