import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { instante } from '../compartido/fechas.ts'
import { textoPase } from '../compartido/pase.ts'
import * as s from '../compartido/servicio.ts'
import type { Persona, Tabla, Donde, Filas } from '../compartido/tipos.ts'
import { mundo, type Mundo } from './mundo.ts'

const malo = (p: Promise<unknown>) => p.then(() => { throw new Error('debió fallar') }, (e) => { if (!(e instanceof s.Aviso)) throw e; return e.codigo })

for (const tipo of ['memoria', 'postgres'] as const) describe(tipo, () => {
  let m: Mundo, rec: s.Quien, coach: s.Quien, dir: s.Quien, n = 0
  beforeEach(async () => {
    await m?.fin()
    m = await mundo(tipo)
    ;[rec, coach, dir] = [await m.equipo('Recepcion', 'recepcion'), await m.equipo('Coach', 'coach'), await m.equipo('Direccion', 'direccion')]
    await m.clase({ dia: 2, hora: '19:00', coach_id: (coach as unknown as { id: string }).id }); await m.clase({ dia: 4, hora: '19:00' })
  })
  afterAll(() => m.fin())

  const filas = <K extends Tabla>(t: K, d?: Donde<Filas[K]>) => m.base.tx((x) => x.lista(t, d))
  const pon = <K extends Tabla>(t: K, d: Donde<Filas[K]>, c: Partial<Filas[K]>) => m.base.tx((x) => x.cambia(t, d, c))
  async function gente(nombre: string, x: Record<string, unknown> = {}) {
    const q = await m.nuevo(`${nombre.toLowerCase()}${++n}@prueba.local`)
    const { persona } = await s.crearCuenta(m.como(q), { nombre, whatsapp: '55' + String(10000000 + n), privacidad: true, ...x })
    return { q, id: persona, yo: m.como(q) }
  }
  async function socio(nombre: string, plan = 'comercial') {
    const g = await gente(nombre)
    await s.cobrar(m.como(rec), { persona: g.id, forma: 'efectivo', plan })
    return g
  }
  const pase = async (id: string) => { const p = (await filas('personas', { id }))[0] as Persona; return { texto: textoPase(p, m.ahora().getTime()) } }
  const clases = (g: { yo: s.Contexto; id: string }) => s.clases(g.yo, { persona: g.id })
  const estatus = async (g: { yo: s.Contexto; id: string }) => (await s.panel(g.yo, { persona: g.id })).estatus.clave

  it('cada persona crea su cuenta, y un WhatsApp solo tiene una', async () => {
    const a = await gente('Paola', { whatsapp: '55 1234 5678', meta: 'Soltar el estrés' })
    expect(await s.miCuenta(a.yo)).toMatchObject({ equipo: null, personas: [{ nombre: 'Paola', kid: false }] })
    expect(await malo(s.crearCuenta(m.como(await m.nuevo('otro@prueba.local')), { nombre: 'Paola', whatsapp: '+52 1 55 1234 5678', privacidad: true }))).toBe('repetido')
    expect(await malo(s.crearCuenta(a.yo, { nombre: 'Paola', whatsapp: '5511112222', privacidad: true }))).toBe('repetido')
    expect(await malo(s.crearCuenta(m.como(await m.nuevo('mas@prueba.local')), { nombre: 'Luis', whatsapp: '5511112222' }))).toBe('dato')
    expect((await filas('envios')).map((e) => e.evento)).toEqual(['cuenta'])
  })

  it('hay una sola clase de prueba por persona', async () => {
    const p = await gente('Paola', { meta: 'Soltar el estrés' }), ks = await clases(p)
    expect(ks.map((k) => [k.fecha, k.libres])).toEqual([['2027-01-05', 16], ['2027-01-07', 16], ['2027-01-12', 16]])
    await s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id })
    expect((await s.panel(p.yo, { persona: p.id })).prueba.estado).toBe('apartada')
    expect(await malo(s.apartar(p.yo, { persona: p.id, clase: ks[1]!.id }))).toBe('prueba_apartada')
    // Si cancela a tiempo puede elegir otra
    await s.cancelarReserva(p.yo, { reserva: (await clases(p))[0]!.reserva_id })
    await s.apartar(p.yo, { persona: p.id, clase: ks[1]!.id })
    expect(await malo(s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id }))).toBe('prueba_apartada')
    // Llega y su pase suma una sola vez
    m.hora('2027-01-07', '18:52')
    const r = await s.leerPase(m.como(rec), await pase(p.id))
    expect(r).toMatchObject({ semaforo: 'pasa', titulo: 'Pasa', detalle: 'Es su clase de prueba', nueva: true, persona: { hits: 12 } })
    expect(r.nota).toBe('Suma sus primeros 12 HITs. Su meta: soltar el estrés. Préstale guantes.')
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'pasa', nueva: false, persona: { hits: 12 } })
    expect(await malo(s.apartar(p.yo, { persona: p.id, clase: ks[2]!.id }))).toBe('inscribete')
    // Otro día ya no entra sin inscribirse, y no se puede reactivar
    m.hora('2027-01-12', '18:55')
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'no', titulo: 'Falta inscribirse', accion: 'inscribir' })
    expect(await malo(s.reactivarPrueba(m.como(rec), { persona: p.id }))).toBe('aviso')
    expect((await filas('visitas')).length).toBe(1)
  })

  it('no llegar gasta la prueba, y solo recepción la reactiva', async () => {
    const p = await gente('Diego'), ks = await clases(p)
    await s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id })
    m.hora('2027-01-07', '10:00')
    expect((await s.panel(p.yo, { persona: p.id })).prueba.estado).toBe('no_llego')
    expect(await malo(s.apartar(p.yo, { persona: p.id, clase: ks[1]!.id }))).toBe('inscribete')
    expect(await malo(s.reactivarPrueba(p.yo, { persona: p.id }))).toBe('permiso')
    await s.tareas(m.como(null)); await s.tareas(m.como(null))
    expect((await filas('envios', { evento: 'prueba_no_llego' })).length).toBe(1)
    m.hora('2027-01-07', '18:30')
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'no', accion: 'reactivar_prueba' })
    await s.reactivarPrueba(m.como(rec), { persona: p.id })
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'pasa', detalle: 'Es su clase de prueba' })
  })

  it('si el estudio cancela la clase, nadie pierde su prueba', async () => {
    const p = await gente('Marina'), ks = await clases(p)
    await s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id })
    expect(await malo(s.cancelarClase(m.como(rec), { clase: ks[0]!.id }))).toBe('dato')
    expect(await s.cancelarClase(m.como(rec), { clase: ks[0]!.id, motivo: 'Se fue la luz' })).toEqual({ avisadas: 1 })
    expect((await s.panel(p.yo, { persona: p.id })).prueba.estado).toBe('disponible')
    expect(await malo(s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id }))).toBe('aviso')
    await s.apartar(p.yo, { persona: p.id, clase: ks[1]!.id })
  })

  it('la prueba se puede cambiar a hoy en la puerta', async () => {
    const p = await gente('Iván'), ks = await clases(p)
    await s.apartar(p.yo, { persona: p.id, clase: ks[1]!.id })
    m.hora('2027-01-05', '18:50')
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'cobra', accion: 'mover_prueba', detalle: 'La apartó para el jueves 7 de enero, 7:00 pm' })
    expect(await s.registrarVisita(m.como(rec), { persona: p.id, mover: true })).toMatchObject({ semaforo: 'pasa', nueva: true })
    expect((await filas('reservas')).length).toBe(1)
  })

  it('Kids: una cuenta, y cada hijo con su propia prueba', async () => {
    await m.clase({ dia: 3, hora: '16:30', tipo: 'kids', nombre: 'Kids' })
    const p = await gente('Marina', { hijo: 'Leo' }), cuenta = await s.miCuenta(p.yo)
    expect(cuenta.personas.map((x) => [x.nombre, x.kid])).toEqual([['Marina', false], ['Leo', true]])
    const sofi = (await s.agregarHijo(p.yo, { nombre: 'Sofi' })).persona
    expect(await malo(s.agregarHijo(p.yo, { nombre: 'sofi' }))).toBe('repetido')
    const ks = await s.clases(p.yo, { persona: p.id })
    expect(ks.map((k) => k.tipo)).toEqual(['kids'])
    await s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id }); await s.apartar(p.yo, { persona: sofi, clase: ks[0]!.id })
    const mama = cuenta.personas[0]!.id, adultos = await s.clases(p.yo, { persona: mama })
    expect(await malo(s.apartar(p.yo, { persona: mama, clase: ks[0]!.id }))).toBe('aviso')
    await s.apartar(p.yo, { persona: mama, clase: adultos[0]!.id })
    expect((await s.planes(p.yo, { persona: sofi })).map((x) => x.clave)).toEqual(['kids'])
  })

  it('se inscribe como fundador, recibe guantes y reserva sin límite', async () => {
    const p = await gente('Ana'), ks = await clases(p)
    await s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id })
    expect((await s.planes(p.yo, { persona: p.id })).map((x) => [x.clave, x.hoy.total])).toEqual([['elite', 18000], ['comercial', 2498], ['dos', 2300]])
    await s.inscribir(p.yo, { persona: p.id, plan: 'comercial', forma: 'tarjeta' })
    expect(m.llamadas).toEqual(['inscribir comercial 1799+699 tarjeta'])
    expect(await s.cobrar(m.como(rec), { persona: p.id, forma: 'efectivo', plan: 'comercial' })).toEqual({ monto: 2498 })
    const x = await s.panel(p.yo, { persona: p.id })
    expect(x).toMatchObject({ estatus: { clave: 'corriente', proximo: '2027-02-05' }, plan: { fundador: true, precio: 1799 }, garantia: { van: 0, de: 8, hasta: '2027-02-02' } })
    expect(x.entregas.map((e) => e.cosa)).toEqual(['guantes'])
    expect(x.pagos).toMatchObject([{ monto: 2498, concepto: 'Inscripción y primer mes, Comercial', estado: 'pagado' }])
    expect(x.reservas.length).toBe(1)
    await s.apartar(p.yo, { persona: p.id, clase: ks[1]!.id }); await s.apartar(p.yo, { persona: p.id, clase: ks[2]!.id })
    expect((await filas('reservas', { prueba: true })).length).toBe(0)
    expect(await malo(s.inscribir(p.yo, { persona: p.id, plan: 'dos', forma: 'tarjeta' }))).toBe('activo')
  })

  it('cupo, lista de espera y lugares para gente nueva', async () => {
    await m.clase({ dia: 5, hora: '08:00', cupo: 4 })
    const g = [await socio('Ada'), await socio('Beto'), await socio('Cira'), await socio('Dani')], k = (await clases(g[0]!)).find((x) => x.cupo === 4)!
    // Cada quien aparta a su hora: la lista de espera respeta quién llegó primero
    const r = []; for (const [i, x] of g.entries()) { m.hora('2027-01-05', `10:0${i}`); r.push((await s.apartar(x.yo, { persona: x.id, clase: k.id })).estado) }
    expect(r).toEqual(['apartada', 'apartada', 'espera', 'espera'])
    const p = await gente('Paola'), q = await gente('Pedro'), t = await gente('Tere')
    for (const x of [p, q]) expect((await s.apartar(x.yo, { persona: x.id, clase: k.id })).estado).toBe('apartada')
    expect(await malo(s.apartar(t.yo, { persona: t.id, clase: k.id }))).toBe('llena')
    expect((await clases(g[3]!)).find((x) => x.id === k.id)).toMatchObject({ mia: 'espera', turno: 2, libres: 0 })
    await s.cancelarReserva(g[0]!.yo, { reserva: (await clases(g[0]!)).find((x) => x.id === k.id)!.reserva_id })
    expect((await clases(g[2]!)).find((x) => x.id === k.id)!.mia).toBe('apartada')
    expect((await clases(g[3]!)).find((x) => x.id === k.id)).toMatchObject({ mia: 'espera', turno: 1 })
    expect((await filas('envios', { evento: 'lugar_libre' })).length).toBe(1)
    // En la puerta, sin lugar apartado, decide recepción
    m.hora('2027-01-08', '07:50')
    expect(await s.leerPase(m.como(rec), await pase(g[0]!.id))).toMatchObject({ semaforo: 'cobra', accion: 'sin_lugar' })
    expect(await s.registrarVisita(m.como(rec), { persona: g[0]!.id, clase: k.id, sin_lugar: true })).toMatchObject({ semaforo: 'pasa', nueva: true })
  })

  it('de por vencer a vencido, y al pagar entra en ese momento', async () => {
    const p = await socio('Luis')
    const en = async (f: string) => { m.hora(f, '18:50'); return estatus(p) }
    expect([await en('2027-01-30'), await en('2027-01-31'), await en('2027-02-05'), await en('2027-02-06'), await en('2027-02-10'), await en('2027-02-11')])
      .toEqual(['corriente', 'por_vencer', 'por_vencer', 'pendiente', 'pendiente', 'vencido'])
    m.hora('2027-02-09', '18:50')
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'cobra', titulo: 'Pasa y cobra', nueva: true, pagar: { monto: 1799 }, detalle: 'Le toca pagar. Tiene hasta el 10 de febrero' })
    m.hora('2027-02-16', '18:50')
    expect(await malo(s.apartar(p.yo, { persona: p.id, clase: (await clases(p))[0]!.id }))).toBe('paga')
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'no', titulo: 'Cobra antes de entrar', detalle: 'Venció el 11 de febrero', nueva: false })
    await s.cobrar(m.como(rec), { persona: p.id, forma: 'transferencia' })
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'pasa', nueva: true })
    expect((await s.panel(p.yo, { persona: p.id })).estatus.proximo).toBe('2027-03-16')
  })

  it('pagar dentro de los cinco días conserva su fecha de cobro', async () => {
    const p = await socio('Rosa')
    m.hora('2027-02-08', '12:00')
    await s.cobrar(m.como(rec), { persona: p.id, forma: 'efectivo' })
    expect((await s.panel(p.yo, { persona: p.id })).estatus.proximo).toBe('2027-03-05')
  })

  it('a los 100 HITs gana su playera, y una visita se puede deshacer', async () => {
    const p = await socio('Ana')
    await pon('personas', { id: p.id }, { hits: 96, visitas: 8 })
    m.hora('2027-01-05', '18:52')
    const r = await s.leerPase(m.como(rec), await pase(p.id))
    expect(r).toMatchObject({ nueva: true, persona: { hits: 108 }, nota: 'Suma 12 HITs y llega a 108. Ganó su playera UBKN.' })
    expect(r.entregas.map((e) => e.cosa).sort()).toEqual(['guantes', 'playera_ubkn'])
    expect((await s.dia(m.como(rec), {})).entregas.length).toBe(2)
    await s.entregar(m.como(rec), { entrega: r.entregas.find((e) => e.cosa === 'guantes')!.id })
    await s.deshacerVisita(m.como(rec), { visita: r.visita })
    expect((await filas('entregas', { cosa: 'playera_ubkn' })).length).toBe(0)
    expect((await filas('personas', { id: p.id }))[0]).toMatchObject({ hits: 0, visitas: 0, ultima_visita: null })
  })

  it('pausa: recorre el cobro un mes, suelta sus lugares y permite regresar antes', async () => {
    const p = await socio('Diego'), ks = await clases(p)
    await pon('membresias', { persona_id: p.id }, { stripe_subscription_id: 'sub_1' })
    await s.apartar(p.yo, { persona: p.id, clase: ks[1]!.id })
    expect(await s.pausar(p.yo, { persona: p.id })).toEqual({ hasta: '2027-02-05', proximo: '2027-03-05' })
    expect(m.llamadas).toEqual(['mover sub_1 2027-03-05'])
    expect([await estatus(p), (await filas('reservas', { estado: 'apartada' })).length]).toEqual(['pausa', 0])
    m.hora('2027-01-12', '18:50')
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'no', titulo: 'En pausa', detalle: 'Regresa el 5 de febrero', accion: 'reanudar' })
    expect(await s.reanudar(m.como(rec), { persona: p.id })).toEqual({ proximo: '2027-02-09' })
    expect(await s.leerPase(m.como(rec), await pase(p.id))).toMatchObject({ semaforo: 'pasa' })
    m.hora('2027-01-20', '10:00'); await s.pausar(p.yo, { persona: p.id })
    m.hora('2027-02-21', '10:00')
    expect(await malo(s.pausar(p.yo, { persona: p.id }))).toBe('aviso')
  })

  it('cancela el mismo día, entrena lo que pagó y regresa sin pagar inscripción', async () => {
    const p = await socio('Renata')
    await pon('personas', { id: p.id }, { hits: 480, visitas: 40 })
    expect(await s.cancelarPlan(p.yo, { persona: p.id, motivo: 'Me mudo' })).toEqual({ termina: '2027-02-05' })
    expect((await s.panel(p.yo, { persona: p.id })).estatus).toMatchObject({ clave: 'corriente', termina: '2027-02-05', entra: true })
    await s.seguir(p.yo, { persona: p.id }); await s.cancelarPlan(p.yo, { persona: p.id })
    m.hora('2027-02-05', '10:00')
    expect(await estatus(p)).toBe('baja')
    const ks = await clases(p)
    expect(await malo(s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id }))).toBe('inscribete')
    expect((await s.planes(p.yo, { persona: p.id })).find((x) => x.clave === 'comercial')!.hoy).toEqual({ fundador: false, precio: 1800, inscripcion: 0, total: 1800 })
    await s.cobrar(m.como(rec), { persona: p.id, forma: 'efectivo', plan: 'comercial' })
    expect(await s.panel(p.yo, { persona: p.id })).toMatchObject({ estatus: { clave: 'corriente' }, hits: { total: 480 } })
    expect((await filas('entregas', { cosa: 'guantes' })).length).toBe(1)
  })

  it('cada quien ve solo lo suyo', async () => {
    const a = await socio('Ana'), b = await gente('Bruno'), ka = (await clases(a))[0]!
    await s.apartar(a.yo, { persona: a.id, clase: ka.id })
    const r = (await filas('reservas'))[0]!
    for (const f of [s.panel, s.clases, s.planes, s.pausar, s.cancelarPlan, s.cambiarTarjeta]) expect(await malo(f(b.yo, { persona: a.id }))).toBe('permiso')
    for (const f of [s.perfil, s.apartar, s.inscribir, s.pagar]) expect(await malo(f(b.yo, { persona: a.id, clase: ka.id, plan: 'elite', forma: 'tarjeta', nombre: 'X Y' }))).toBe('permiso')
    expect(await malo(s.cancelarReserva(b.yo, { reserva: r.id }))).toBe('permiso')
    for (const f of [s.leerPase, s.registrarVisita, s.buscar, s.ficha, s.dia, s.lista, s.faltan, s.socios, s.numeros, s.cobrar, s.alta, s.entregar, s.horario, s.guardarHorario, s.equipoLista, s.guardarEquipo, s.anotar, s.cancelarClase])
      expect(await malo((f as (c: s.Contexto, d: object) => Promise<unknown>)(b.yo, { persona: a.id, clase: ka.id, forma: 'efectivo', texto: 'ana', entrega: r.id, id: r.id }))).toBe('permiso')
    // El coach pasa lista, pero no cobra ni ve ingresos. Recepción cobra, pero no ve ingresos.
    expect((await s.lista(m.como(coach), { clase: ka.id })).personas.map((x) => [x.nombre, x.estatus, x.primera])).toEqual([['Ana', 'corriente', true]])
    expect(await malo(s.cobrar(m.como(coach), { persona: a.id, forma: 'efectivo' }))).toBe('permiso')
    expect(await malo(s.numeros(m.como(rec)))).toBe('permiso')
    expect(await malo(s.panel(m.como(rec), { persona: a.id }))).toBe('permiso')
    expect((await s.ficha(m.como(rec), { persona: a.id }) as Record<string, unknown>).secreto).toBeUndefined()
    expect(await malo(s.panel(m.como(null), { persona: a.id }))).toBe('entra')
    // Quien sale del equipo pierde el acceso en ese momento
    await pon('equipo', { correo: rec.correo }, { activo: false })
    expect(await malo(s.dia(m.como(rec), {}))).toBe('permiso')
  })

  it('una captura o un pase inventado no entran', async () => {
    const p = await socio('Ana'), viejo = await pase(p.id)
    m.hora('2027-01-05', '18:50')
    expect(await s.leerPase(m.como(rec), viejo)).toMatchObject({ semaforo: 'no', titulo: 'Ese pase ya cambió', persona: null })
    expect(await s.leerPase(m.como(rec), { texto: 'UBKN1.ABCDEFGH.1.0123456789abcdef' })).toMatchObject({ semaforo: 'no', titulo: 'Ese código no es un pase' })
    expect((await filas('visitas')).length).toBe(0)
  })

  it('fuera de horario muestra el estatus y deja capturar la clase de hoy', async () => {
    const p = await socio('Ana')
    m.hora('2027-01-05', '21:00')
    const r = await s.leerPase(m.como(rec), await pase(p.id))
    expect(r).toMatchObject({ semaforo: 'info', titulo: 'Está al corriente', nueva: false, opciones: [{ hora: '19:00' }] })
    expect(await s.registrarVisita(m.como(rec), { persona: p.id, clase: r.opciones[0]!.id })).toMatchObject({ nueva: true })
    m.hora('2027-01-12', '10:00')
    expect(await malo(s.registrarVisita(m.como(rec), { persona: p.id, clase: r.opciones[0]!.id }))).toBe('aviso')
  })

  it('2x1: el código une a dos personas y nada más', async () => {
    const a = await gente('Ana'), b = await gente('Beto'), c = await gente('Ceci')
    await s.cobrar(m.como(rec), { persona: a.id, forma: 'efectivo', plan: 'dos' })
    const g = (await s.panel(a.yo, { persona: a.id })).plan!.grupo!
    expect(await malo(s.inscribir(b.yo, { persona: b.id, plan: 'dos', forma: 'tarjeta', pareja: 'NOEXISTE' }))).toBe('dato')
    expect((await s.inscribir(b.yo, { persona: b.id, plan: 'dos', forma: 'tarjeta', pareja: g.toLowerCase() })).url).toBe('https://pago/dos?grupo=' + g)
    await s.cobrar(m.como(rec), { persona: b.id, forma: 'efectivo', plan: 'dos', pareja: g })
    expect([(await s.panel(a.yo, { persona: a.id })).plan!.pareja, (await s.panel(b.yo, { persona: b.id })).plan!.pareja]).toEqual(['Beto', 'Ana'])
    expect(await malo(s.cobrar(m.como(rec), { persona: c.id, forma: 'efectivo', plan: 'dos', pareja: g }))).toBe('dato')
  })

  it('cambiar a Élite conserva los días pagados y termina la mensualidad', async () => {
    const p = await socio('Tomás')
    await pon('membresias', { persona_id: p.id }, { stripe_subscription_id: 'sub_9' })
    m.hora('2027-01-20', '12:00')
    await s.cobrar(m.como(rec), { persona: p.id, forma: 'transferencia', plan: 'elite' })
    expect(m.llamadas).toEqual(['terminar sub_9'])
    expect(await s.panel(p.yo, { persona: p.id })).toMatchObject({ estatus: { proximo: '2028-02-05', automatico: false }, plan: { clave: 'elite', precio: 18000 } })
    expect((await filas('entregas')).map((e) => e.cosa).sort()).toEqual(['guantes', 'playera_ubkn'])
  })

  it('el mismo pago de Stripe se anota una sola vez', async () => {
    const p = await gente('Ana'), c = m.como(null)
    const x = { persona: p.id, plan: 'comercial', precio: 1799, inscripcion: 699, fundador: true, forma: 'tarjeta' as const, grupo: null, sub: 'sub_1', cliente: 'cus_1', hasta: '2027-02-05', referencia: 'in_1', recibo: null }
    const evento = (id: string, f: (o: s.Op) => Promise<unknown>) => s.conStripe(c, { id, tipo: 'x' }, async (o) => { await f(o) })
    expect([await evento('evt_1', (o) => s.activar(o, x)), await evento('evt_1', (o) => s.activar(o, x)), await evento('evt_2', (o) => s.activar(o, x))]).toEqual([true, false, true])
    expect((await filas('pagos')).length).toBe(1)
    const mem = async () => (await filas('membresias'))[0]!
    m.hora('2027-02-05', '20:00')
    await evento('evt_3', async (o) => s.pagoFallido(o, await mem0(o), 'in_2:1'))
    expect(await estatus(p)).toBe('pendiente')
    await evento('evt_4', async (o) => s.pagoRecibido(o, await mem0(o), { monto: 1799, forma: 'tarjeta', hasta: '2027-03-05', referencia: 'in_2' }))
    await evento('evt_5', async (o) => s.pagoRecibido(o, await mem0(o), { monto: 1799, forma: 'tarjeta', hasta: '2027-03-05', referencia: 'in_2' }))
    expect([(await filas('pagos')).length, (await mem()).pagado_hasta, await estatus(p)]).toEqual([2, '2027-03-05', 'corriente'])
    await evento('evt_6', (o) => s.terminoSub(o, 'sub_1'))
    expect((await mem()).stripe_subscription_id).toBeNull()
    async function mem0(o: s.Op) { return (await o.t.una('membresias', { stripe_subscription_id: 'sub_1' }))! }
  })

  it('con tarjeta automática, el efectivo cierra la factura abierta', async () => {
    const p = await socio('Luis')
    await pon('membresias', { persona_id: p.id }, { stripe_subscription_id: 'sub_1', forma: 'tarjeta' })
    expect(await malo(s.pagar(p.yo, { persona: p.id, forma: 'tarjeta' }))).toBe('automatico')
    expect(await malo(s.cobrar(m.como(rec), { persona: p.id, forma: 'efectivo' }))).toBe('automatico')
    m.hora('2027-02-08', '18:00'); m.cobrador.abierta = { referencia: 'in_7', hasta: '2027-03-05' }
    expect(await s.pagar(p.yo, { persona: p.id, forma: 'tarjeta' })).toEqual({ url: 'https://factura' })
    await s.cobrar(m.como(rec), { persona: p.id, forma: 'efectivo' })
    expect((await s.panel(p.yo, { persona: p.id })).estatus).toMatchObject({ clave: 'corriente', proximo: '2027-03-05' })
    expect((await filas('pagos', { referencia: 'in_7' }))[0]).toMatchObject({ forma: 'efectivo', monto: 1799 })
  })

  it('avisa una sola vez a quien falta y a quien le toca pagar', async () => {
    const p = await socio('Iván'), v = await socio('Vero')
    m.hora('2027-01-12', '18:50'); await s.leerPase(m.como(rec), await pase(v.id))
    m.hora('2027-01-12', '21:05'); await s.tareas(m.como(null)); await s.tareas(m.como(null))
    expect((await filas('envios', { evento: 'falta' })).map((e) => e.persona_id)).toEqual([p.id])
    expect((await s.faltan(m.como(coach))).map((x) => [x.nombre, x.dias])).toEqual([['Iván', 7]])
    m.hora('2027-02-01', '09:00'); await s.tareas(m.como(null)); await s.tareas(m.como(null))
    expect((await filas('envios', { evento: 'por_vencer' })).length).toBe(2)
  })

  it('horario: no mueve una clase con reservas y los números cuadran', async () => {
    const p = await socio('Ana'), ks = await clases(p), h = (await s.horario(m.como(dir))).horario[0]!
    await s.apartar(p.yo, { persona: p.id, clase: ks[0]!.id })
    expect(await malo(s.guardarHorario(m.como(dir), { ...h, hora: '20:00' }))).toBe('reservas')
    await s.guardarHorario(m.como(dir), { ...h, cupo: 10 })
    expect((await clases(p))[0]!.cupo).toBe(10)
    await s.cancelarReserva(p.yo, { reserva: (await clases(p))[0]!.reserva_id })
    await s.guardarHorario(m.como(dir), { ...h, hora: '20:00' })
    expect((await clases(p)).map((k) => k.hora)).toEqual(['20:00', '19:00', '20:00'])
    expect(await s.numeros(m.como(dir))).toMatchObject({ activos: 1, ingreso: 1799, cobrado: 2498, nuevos: 1, cuenta: { corriente: 1 }, fundadores: { van: 1, de: 50 } })
    expect((await s.socios(m.como(rec), { texto: 'an' })).personas.map((x) => x.nombre)).toEqual(['Ana'])
    expect((await s.buscar(m.como(coach), { texto: '55 1000' })).length).toBe(1)
  })

  it('recepción registra a alguien y luego esa persona entra con su correo', async () => {
    const { persona } = await s.alta(m.como(rec), { nombre: 'José Pérez', correo: 'Jose@Prueba.Local', whatsapp: '5577778888' })
    expect((await s.buscar(m.como(rec), { texto: 'jose p' }))[0]!.id).toBe(persona)
    const q = await m.nuevo('jose@prueba.local')
    expect((await s.miCuenta(m.como(q))).personas[0]!.id).toBe(persona)
    expect((await s.panel(m.como(q), { persona })).prueba.estado).toBe('disponible')
  })

  if (tipo === 'postgres') it('aguanta a todos al mismo tiempo', async () => {
    const h = await m.clase({ dia: 6, hora: '09:00', cupo: 12 }), g: Awaited<ReturnType<typeof socio>>[] = []
    for (let i = 0; i < 24; i++) g.push(await socio('S' + i))
    const nuevos = []; for (let i = 0; i < 5; i++) nuevos.push(await gente('N' + i))
    const k = (await filas('clases', { horario_id: h }))[0] ?? (await clases(g[0]!)).find((x) => x.cupo === 12)!
    const r = await Promise.allSettled([...g, ...nuevos].map((x) => s.apartar(x.yo, { persona: x.id, clase: k.id })))
    const rs = await filas('reservas', { clase_id: k.id })
    expect(rs.filter((x) => x.estado === 'apartada').length).toBe(12)
    expect(rs.filter((x) => x.estado === 'apartada' && !x.prueba).length).toBe(10)
    expect(rs.filter((x) => x.estado === 'espera').length).toBe(14)
    expect(r.filter((x) => x.status === 'rejected').length).toBe(3)
    // Una persona nueva aprieta tres clases a la vez: solo una queda
    const p = await gente('Prisa'), ks = await clases(p)
    await Promise.allSettled(ks.map((x) => s.apartar(p.yo, { persona: p.id, clase: x.id })))
    expect((await filas('reservas', { persona_id: p.id })).length).toBe(1)
    // El mismo pase leído cinco veces a la vez suma una sola visita
    m.hora('2027-01-09', '08:55')
    const e = await pase(g[0]!.id), v = await Promise.all(Array.from({ length: 5 }, () => s.registrarVisita(m.como(rec), { persona: g[0]!.id, clase: k.id, sin_lugar: true })))
    expect(e.texto).toContain('UBKN1.')
    expect([v.filter((x) => x.nueva).length, (await filas('personas', { id: g[0]!.id }))[0]!.hits]).toEqual([1, 12])
    // Dos cuentas con el mismo WhatsApp al mismo tiempo: gana una
    const q = [await m.nuevo('x1@prueba.local'), await m.nuevo('x2@prueba.local')]
    const w = await Promise.allSettled(q.map((y) => s.crearCuenta(m.como(y), { nombre: 'Doble', whatsapp: '5500001111', privacidad: true })))
    expect(w.filter((x) => x.status === 'fulfilled').length).toBe(1)
    expect(instante('2027-01-09', '09:00').toISOString()).toBe(k.inicia)
  })
})
