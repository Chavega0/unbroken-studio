import { afterEach, describe, expect, it } from 'vitest'
import { Error4, mundo, type Mundo } from './mundo.ts'

let m: Mundo
afterEach(() => m?.sinErrores())
const dice = async (p: Promise<unknown>) => { try { await p } catch (e) { return (e as Error4).message } return 'no falló' }
const clase = (x: { fecha: string; hora: string }[], fecha: string, hora: string) => x.find((c) => c.fecha === fecha && c.hora === hora) as never as { id: string; libres: number; estado: string; mia: string | null; cita: string | null; coach: string }

describe('entrar', () => {
  it('manda un código al correo y crea la cuenta en Go High Level', async () => {
    m = mundo()
    const c = new m.Celular('sofia@example.com')
    await c.llama('pideCodigo', { correo: ' Sofia@Example.com ' })
    expect(m.falso.correos).toHaveLength(1)
    expect([...m.falso.contactos.values()][0]).toMatchObject({ email: 'sofia@example.com', tags: ['app-sin-confirmar'] })
    c.token = (await c.llama('entra', { correo: 'sofia@example.com', codigo: c.codigo })).token
    expect(await c.llama('cuenta')).toMatchObject({ completa: false, correo: 'sofia@example.com' })
    expect(await dice(c.llama('perfil', { nombre: 'Sofía Ramírez', whatsapp: '123', privacidad: true }))).toContain('diez números')
    expect(await dice(c.llama('perfil', { nombre: 'Sofía Ramírez', whatsapp: '5512345678' }))).toContain('aviso de privacidad')
    await c.llama('perfil', { nombre: 'Sofía Ramírez', whatsapp: '55 1234 5678', meta: 'Aprender la técnica', privacidad: true })
    const k = [...m.falso.contactos.values()][0]!
    expect(k).toMatchObject({ firstName: 'Sofía', lastName: 'Ramírez', phone: '+525512345678', tags: ['app-cuenta'] })
    expect([m.campo(k.id, 'meta'), m.campo(k.id, 'privacidad')]).toEqual(['Aprender la técnica', '2027-02-08'])
    expect(await c.llama('cuenta')).toMatchObject({ completa: true, personas: [{ nombre: 'Sofía Ramírez', kid: false }], ajustes: { whatsapp: '+525512345678', tienda: 'https://example.com/tienda' } })
  })
  it('no deja adivinar el código, ni usarlo dos veces, ni después de quince minutos', async () => {
    m = mundo()
    const c = new m.Celular('a@example.com')
    await c.llama('pideCodigo', { correo: c.correo })
    const bueno = c.codigo, malo = bueno === '111111' ? '222222' : '111111'
    for (let i = 0; i < 5; i++) expect(await dice(c.llama('entra', { correo: c.correo, codigo: malo }))).toBe('Ese código no es. Revísalo.')
    expect(await dice(c.llama('entra', { correo: c.correo, codigo: bueno }))).toContain('Fueron muchos intentos')
    expect(await dice(c.llama('pideCodigo', { correo: c.correo }))).toContain('medio minuto')
    m.pasan(1)
    await c.llama('pideCodigo', { correo: c.correo })
    const otro = c.codigo
    await c.llama('entra', { correo: c.correo, codigo: otro })
    expect(await dice(c.llama('entra', { correo: c.correo, codigo: otro }))).toContain('ya no sirve')
    m.pasan(1)
    await c.llama('pideCodigo', { correo: c.correo })
    m.pasan(16)
    expect(await dice(c.llama('entra', { correo: c.correo, codigo: c.codigo }))).toContain('ya no sirve')
  })
  it('responde igual exista o no el correo, y frena a quien pide demasiados', async () => {
    m = mundo()
    const s = await m.socio('Sofia'), c = new m.Celular('nadie@example.com')
    m.pasan(1)
    expect(await c.llama('pideCodigo', { correo: 'nadie@example.com' })).toEqual(await c.llama('pideCodigo', { correo: s.correo }))
    for (let i = 0; i < 28; i++) await c.llama('pideCodigo', { correo: `x${i}@example.com` })
    expect(await dice(c.llama('pideCodigo', { correo: 'y@example.com' }))).toContain('muchos intentos')
  })
  it('se queda con la ficha de quien ya había escrito por WhatsApp', async () => {
    m = mundo()
    const lead = m.falso.id()
    m.falso.contactos.set(lead, { id: lead, locationId: 'L', firstName: 'Sofi', phone: '+525512345678', tags: ['whatsapp'], customFields: [], dateAdded: '2027-01-02T10:00:00Z', assignedTo: m.coaches.gael })
    const c = await new m.Celular('sofia@example.com').crea('Sofía Ramírez', '5512345678')
    expect(m.falso.contactos.size).toBe(1)
    expect(await c.llama('cuenta')).toMatchObject({ id: lead, completa: true })
    expect(m.falso.contactos.get(lead)).toMatchObject({ email: 'sofia@example.com', firstName: 'Sofía', tags: ['whatsapp', 'app-cuenta'] })
    expect((await c.llama('panel')).persona.coach).toBe('Gael')
  })
  it('no le da a nadie la cuenta de otra persona por escribir su WhatsApp', async () => {
    m = mundo()
    const s = await m.socio('Sofia'), tel = m.falso.contactos.get(s.id)!.phone as string
    const c = await new m.Celular('otra@example.com').entra()
    expect(await dice(c.llama('perfil', { nombre: 'Otra', whatsapp: tel, privacidad: true }))).toContain('ya tiene cuenta')
    expect(m.falso.contactos.get(s.id)).toMatchObject({ email: s.correo })
    expect(await dice(c.llama('panel', { persona: s.id }))).toContain('no está en tu familia')
  })
  it('sin sesión no se ve nada, y salir la termina', async () => {
    m = mundo()
    const c = new m.Celular('x@example.com')
    for (const a of ['cuenta', 'panel', 'clases', 'carta', 'pagos'] as const) expect(await dice(c.llama(a))).toBe('Entra otra vez.')
    const s = await m.socio('Sofia')
    await s.llama('sal')
    expect(await dice(s.llama('panel'))).toBe('Entra otra vez.')
  })
  it('termina la sesión si el equipo borró la ficha', async () => {
    m = mundo()
    const s = await m.socio('Sofia')
    m.falso.contactos.delete(s.id)
    expect(await dice(s.llama('panel'))).toBe('Entra otra vez.')
  })
  it('deja entrar a quien revisa la app en las tiendas con su código fijo', async () => {
    m = mundo({ variables: { REVISION_CORREO: 'revision@example.com', REVISION_CODIGO: '246810' } })
    const c = new m.Celular('revision@example.com')
    await c.llama('pideCodigo', { correo: c.correo })
    expect(m.falso.correos).toHaveLength(0)
    expect(await dice(c.llama('entra', { correo: c.correo, codigo: '000000' }))).toContain('no es')
    c.token = (await c.llama('entra', { correo: c.correo, codigo: '246810' })).token
    expect((await c.llama('cuenta')).correo).toBe('revision@example.com')
  })
})

describe('la clase de prueba', () => {
  it('es una sola por persona', async () => {
    m = mundo()
    const c = await new m.Celular('sofia@example.com').crea('Sofía Ramírez', '5512345678')
    expect((await c.llama('panel')).prueba).toBe('disponible')
    const l = await c.llama('clases')
    expect(l.some((x) => x.nombre !== 'UBKN 12')).toBe(false)
    const x = clase(l, '2027-02-10', '07:00')
    expect(x).toMatchObject({ libres: 2, estado: 'abierta', coach: 'Gael' })
    const r = await c.llama('aparta', { clase: x.id })
    expect(r).toMatchObject({ fecha: '2027-02-10', hora: '07:00', coach: 'Gael' })
    expect([...m.falso.citas.values()][0]).toMatchObject({ title: 'Prueba: Sofía Ramírez', startTime: '2027-02-10T07:00:00-06:00', endTime: '2027-02-10T08:00:00-06:00', appointmentStatus: 'confirmed' })
    expect(await dice(c.llama('aparta', { clase: clase(l, '2027-02-11', '07:00').id }))).toContain('Ya tienes tu clase de prueba')
    expect(m.campo((await c.llama('cuenta')).id, 'prueba')).toBe('apartada')
    // cambiar de día: cancela y aparta otra
    await c.llama('cancela', { cita: r.cita })
    await c.llama('aparta', { clase: clase(l, '2027-02-11', '07:00').id })
    m.es('2027-02-11', '06:50')
    const v = await c.llama('llegue', { codigo: 'guardia' })
    expect(v).toMatchObject({ ya: false, antes: 0, despues: 12, corazones: 1, premio: null })
    expect((await c.llama('panel')).prueba).toBe('tomada')
    expect(await dice(c.llama('aparta', { clase: clase(await c.llama('clases'), '2027-02-12', '07:00').id }))).toContain('Elige tu plan')
  })
  it('si no llegó, el equipo le da otra al cancelar esa en Go High Level', async () => {
    m = mundo()
    const c = await new m.Celular('sofia@example.com').crea('Sofía', '5512345678')
    const r = await c.llama('aparta', { clase: clase(await c.llama('clases'), '2027-02-10', '07:00').id })
    m.es('2027-02-10', '12:00')
    expect((await c.llama('panel')).prueba).toBe('no_llego')
    expect(await dice(c.llama('aparta', { clase: clase(await c.llama('clases'), '2027-02-11', '07:00').id }))).toContain('Escríbenos')
    m.falso.citas.get(r.cita)!.appointmentStatus = 'cancelled'
    expect((await c.llama('panel')).prueba).toBe('disponible')
  })
  it('quien aparta su prueba desde la página ocupa un lugar de prueba, no de socio', async () => {
    m = mundo()
    const s = await m.socio('Sofia'), web = m.falso.id()
    m.falso.contactos.set(web, { id: web, locationId: 'L', firstName: 'Web', tags: [], customFields: [], dateAdded: '2027-02-01T10:00:00Z' })
    m.tomo(web, ['2027-02-10'], 'confirmed'); [...m.falso.citas.values()][0]!.notes = 'Clase de prueba. WhatsApp: +525500000000'
    expect(clase(await s.llama('clases'), '2027-02-10', '07:00').libres).toBe(14)
  })
  it('dos toques al mismo tiempo apartan una sola vez', async () => {
    m = mundo()
    const c = await new m.Celular('sofia@example.com').crea('Sofía', '5512345678'), l = await c.llama('clases')
    const r = await Promise.allSettled(['07:00', '08:00', '18:00'].map((h) => c.llama('aparta', { clase: clase(l, '2027-02-10', h).id })))
    expect(r.filter((x) => x.status === 'fulfilled')).toHaveLength(1)
    expect(m.falso.citas.size).toBe(1)
  })
})

describe('las clases', () => {
  it('aparta, muestra lugares y cancela', async () => {
    m = mundo()
    const s = await m.socio('Sofia'), l = await s.llama('clases'), x = clase(l, '2027-02-10', '07:00')
    expect(l[0]).toMatchObject({ fecha: '2027-02-08', hora: '18:00' })
    expect(l.at(-1)).toMatchObject({ fecha: '2027-02-15', hora: '20:00' })
    expect(l.filter((c) => c.fecha === '2027-02-13').map((c) => [c.hora, c.nombre])).toEqual([['08:00', 'Running club'], ['10:00', 'UBKN 12']])
    expect(x.libres).toBe(14)
    const r = await s.llama('aparta', { clase: x.id })
    expect(clase(await s.llama('clases'), '2027-02-10', '07:00')).toMatchObject({ libres: 13, mia: 'apartada', cita: r.cita })
    expect(await dice(s.llama('aparta', { clase: x.id }))).toBe('Ya tienes lugar en esa clase.')
    await s.llama('cancela', { cita: r.cita })
    expect(m.falso.citas.get(r.cita)!.appointmentStatus).toBe('cancelled')
    expect(clase(await s.llama('clases'), '2027-02-10', '07:00')).toMatchObject({ libres: 14, mia: null })
  })
  it('nadie cancela la clase de otra persona', async () => {
    m = mundo()
    const a = await m.socio('Ana'), b = await m.socio('Beto'), r = await a.llama('aparta', { clase: clase(await a.llama('clases'), '2027-02-10', '07:00').id })
    await b.llama('cancela', { cita: r.cita })
    expect(m.falso.citas.get(r.cita)!.appointmentStatus).toBe('confirmed')
  })
  it('al llenarse deja dos lugares para pruebas, y la lista de espera se reparte sola', async () => {
    m = mundo()
    const s = [] as Awaited<ReturnType<Mundo['socio']>>[]
    for (let i = 0; i < 16; i++) s.push(await m.socio('Socio' + String.fromCharCode(65 + i)))
    const id = clase(await s[0]!.llama('clases'), '2027-02-10', '19:00').id, citas = [] as string[]
    for (const c of s.slice(0, 14)) citas.push((await c.llama('aparta', { clase: id })).cita)
    expect(clase(await s[14]!.llama('clases'), '2027-02-10', '19:00')).toMatchObject({ estado: 'llena', libres: 0 })
    expect(await dice(s[14]!.llama('aparta', { clase: id }))).toContain('se acaba de llenar')
    const nueva = await new m.Celular('nueva@example.com').crea('Nueva', '5599999999')
    expect(clase(await nueva.llama('clases'), '2027-02-10', '19:00')).toMatchObject({ estado: 'abierta', libres: 2 })
    await s[14]!.llama('espera', { clase: id }); m.pasan(1); await s[15]!.llama('espera', { clase: id })
    expect((await s[14]!.llama('panel')).espera).toMatchObject([{ clase: id, nombre: 'UBKN 12' }])
    await s[0]!.llama('cancela', { cita: citas[0] })
    const p = await s[14]!.llama('panel')
    expect([p.reservas.length, p.espera.length]).toEqual([1, 0])
    expect(m.falso.contactos.get(s[14]!.id)!.tags).toContain('app-lugar-libre')
    expect((await s[15]!.llama('panel')).espera).toHaveLength(1)
    // ahora cancela el equipo desde Go High Level: lo encuentra la revisión automática
    m.falso.citas.get(citas[1]!)!.appointmentStatus = 'cancelled'
    m.pasan(10); await m.reloj()
    expect((await s[15]!.llama('panel')).reservas).toHaveLength(1)
  })
  it('si alguien gana el último lugar desde otro lado, avisa que se llenó', async () => {
    m = mundo()
    const s = await m.socio('Sofia'), id = clase(await s.llama('clases'), '2027-02-10', '07:00').id
    m.falso.calendarios[0]!.appointmentPerSlot = 0
    expect(await dice(s.llama('aparta', { clase: id }))).toContain('se acaba de llenar')
  })
  it('aparta sus dos días de un toque y dice cuáles ya están llenas', async () => {
    m = mundo()
    const s = await m.socio('Sofia')
    expect(await dice(s.llama('dias', { dias: [1], hora: '07:00' }))).toContain('dos días')
    const r = await s.llama('dias', { dias: [1, 3], hora: '07:00', aparta: true })
    expect(r.apartadas.map((x) => x.fecha)).toEqual(['2027-02-10', '2027-02-15'])
    expect([m.campo(s.id, 'dias'), m.campo(s.id, 'hora')]).toEqual(['lunes, miércoles', '7:00 am'])
    expect((await s.llama('dias', { aparta: true })).apartadas).toEqual([])
    expect((await s.llama('panel')).persona).toMatchObject({ dias: [1, 3], hora: '07:00' })
    // el sábado hay una sola clase: es esa, aunque su hora sea otra
    const sab = await s.llama('dias', { dias: [2, 6], hora: '19:00', aparta: true })
    expect(sab.apartadas.map((x) => [x.fecha, x.hora])).toEqual([['2027-02-09', '19:00'], ['2027-02-13', '10:00']])
  })
  it('enseña el nombre del coach, menos cuando es quien administra la cuenta', async () => {
    m = mundo()
    const cal = (x: string) => m.falso.calendarios.find((c) => c.name.startsWith(x))!, s = await m.socio('Sofia'), coach = async (h: string) => { m.pasan(4); return (await s.llama('clases')).find((c) => c.hora === h)!.coach }
    expect(await coach('07:00')).toBe('Gael')
    m.falso.usuarios.push({ id: 'admin00000001', firstName: 'Dirección', roles: { type: 'account', role: 'admin' } }); cal('UBKN 12 · Gael').teamMembers = [{ userId: 'admin00000001' }]
    expect(await coach('07:00')).toBeNull()
    cal('UBKN 12 · Gael').description = '<p>Clase de una hora.</p><p>Coach: Raúl</p>'
    expect(await coach('07:00')).toBe('Raúl')
  })
  it('sin pagar no aparta, y dice qué hacer', async () => {
    m = mundo()
    const de = async (hasta: string, mas = {}) => { const s = await m.socio('Sofia', hasta); m.falso.pon(s.id, mas); return dice(s.llama('aparta', { clase: clase(await s.llama('clases'), '2027-02-10', '07:00').id })) }
    expect(await de('2027-02-03')).toBe('no falló')
    expect(await de('2027-02-02')).toBe('Tu plan terminó el 2 de febrero. Págalo y aparta tu lugar.')
    expect(await de('2026-12-01')).toContain('Activa tu plan para apartar')
    expect(await de('2027-03-06', { pausa: '2027-03-01' })).toContain('Tu pausa termina el 1 de marzo')
  })
  it('el día cerrado no aparece', async () => {
    m = mundo()
    m.falso.calendarios[0]!.cerrados = ['2027-02-10']
    const s = await m.socio('Sofia')
    expect(clase(await s.llama('clases'), '2027-02-10', '07:00')).toBeUndefined()
  })
})

describe('llegar, HITs y corazones', () => {
  it('registra la llegada, llena un corazón y entrega la playera a los 100', async () => {
    m = mundo({ fecha: '2027-02-10', hora: '06:00' })
    const s = await m.socio('Sofia')
    m.tomo(s.id, ['2027-01-06', '2027-01-11', '2027-01-13', '2027-01-18', '2027-01-20', '2027-01-25', '2027-01-27', '2027-02-01'])
    m.falso.pon(s.id, { dias: 'lunes, miércoles', hora: '7:00 am', diasDesde: '2027-01-06', talla: 'M' })
    let p = await s.llama('panel')
    expect(p.hits).toEqual({ total: 96, clases: 8, siguiente: { hits: 100, nombre: 'Playera UBKN', faltan: 4 } })
    expect(p.semanas.map((x) => x.corazones)).toEqual([0, 1, 2, 2, 2, 1])
    expect(m.campo(s.id, 'faltas')).toBe(2)
    await s.llama('aparta', { clase: clase(await s.llama('clases'), '2027-02-10', '07:00').id })
    expect(await dice(s.llama('llegue', { codigo: 'GUARDIA' }))).toContain('cuarenta minutos')
    m.pasan(30)
    expect((await s.llama('panel')).llegar).toMatchObject({ hora: '07:00' })
    expect(await dice(s.llama('llegue', { codigo: 'otro' }))).toContain('no es el código')
    expect(await s.llama('llegue', { codigo: 'https://ubkn.example/#llegue=Guardia' })).toMatchObject({ ya: false, antes: 96, despues: 108, corazones: 1, premio: { cosa: 'playera_ubkn' } })
    expect(await s.llama('llegue', { codigo: 'GUARDIA' })).toMatchObject({ ya: true, despues: 108, premio: null })
    p = await s.llama('panel')
    expect(p.premios.map((x) => x.estado)).toEqual(['recoger', 'falta', 'falta'])
    expect([m.campo(s.id, 'hits'), m.campo(s.id, 'clases'), m.campo(s.id, 'corazones'), m.campo(s.id, 'faltas'), m.campo(s.id, 'ultima')]).toEqual([108, 9, 1, undefined, '2027-02-10'].map((x, i) => (i === 3 ? 0 : x)))
    expect(m.falso.tareas).toHaveLength(1)
    expect(m.falso.tareas[0]).toMatchObject({ title: 'Entregar: Playera UBKN', completed: false })
    m.falso.pon(s.id, { entregados: 'playera ubkn' })
    expect((await s.llama('panel')).premios[0]!.estado).toBe('entregado')
  })
  it('quien llega sin apartar entra si hay lugar', async () => {
    m = mundo({ fecha: '2027-02-10', hora: '06:45' })
    const s = await m.socio('Sofia')
    expect(await s.llama('llegue', { codigo: 'GUARDIA' })).toMatchObject({ despues: 12, clase: 'UBKN 12, 7:00 am' })
    expect([...m.falso.citas.values()][0]).toMatchObject({ appointmentStatus: 'showed' })
    m.es('2027-02-10', '12:00')
    expect(await dice(s.llama('llegue', { codigo: 'GUARDIA' }))).toContain('no hay clase')
  })
  it('cuenta igual si el coach lo marca en Go High Level, y lo quita si lo corrige', async () => {
    m = mundo({ fecha: '2027-02-10', hora: '12:00' })
    const s = await m.socio('Sofia')
    m.tomo(s.id, ['2027-02-08', '2027-02-10', '2027-02-10'])
    expect((await s.llama('panel')).hits.total).toBe(24) // la misma clase dos veces cuenta una
    for (const e of m.falso.citas.values()) if (e.startTime.startsWith('2027-02-08')) e.appointmentStatus = 'noshow'
    const p = await s.llama('panel')
    expect([p.hits.total, p.semanas[0]!.corazones, m.campo(s.id, 'hits')]).toEqual([12, 1, 12])
  })
  it('la garantía cuenta las ocho clases de las primeras cuatro semanas', async () => {
    m = mundo({ fecha: '2027-01-25', hora: '12:00' })
    const s = await m.socio('Sofia')
    m.tomo(s.id, ['2027-01-06', '2027-01-11', '2027-01-13'])
    expect((await s.llama('panel')).garantia).toEqual({ van: 3, hasta: '2027-02-02', antes: '2027-02-06', lista: false })
    // es solo del plan Fundador
    m.falso.pon(s.id, { plan: 'comercial' })
    const p = await s.llama('panel')
    expect([p.plan, p.garantia]).toEqual([{ nombre: 'Comercial', precio: '$1,799 al mes' }, null])
    m.falso.pon(s.id, { plan: 'Fundador' }); m.es('2027-02-03', '12:00')
    expect((await s.llama('panel')).garantia).toBeNull()
  })
  it('la revisión de la madrugada deja al día las faltas de todos', async () => {
    m = mundo({ fecha: '2027-02-08', hora: '12:00' })
    const s = await m.socio('Sofia')
    m.falso.pon(s.id, { dias: 'lunes, miércoles', hora: '7:00 am', diasDesde: '2027-01-06' })
    m.tomo(s.id, ['2027-02-01'])
    m.es('2027-02-09', '03:50'); expect(await m.reloj()).toMatchObject({ revisadas: 0 })
    m.es('2027-02-09', '04:10'); expect(await m.reloj()).toMatchObject({ revisadas: 1, termino: true })
    expect(m.campo(s.id, 'faltas')).toBe(2)
    m.pasan(10); expect(await m.reloj()).toMatchObject({ revisadas: 0, termino: true })
    m.es('2027-02-11', '04:10'); await m.reloj()
    expect(m.campo(s.id, 'faltas')).toBe(3)
    expect((await m.manda('reloj', { method: 'POST' })).status).toBe(401)
  })
})

describe('la carta', () => {
  it('se guarda en la ficha, con sus permisos, y el coach la puede leer ahí', async () => {
    m = mundo()
    const s = await m.socio('Sofia')
    expect(await dice(s.llama('guardaCarta', { texto: '  ' }))).toContain('vacía')
    await s.llama('guardaCarta', { texto: 'Hoy empiezo porque quiero aprender la técnica.', respuesta: 'Claro que era para ti.', palabras: true, mandar: false })
    expect([m.campo(s.id, 'carta'), m.campo(s.id, 'respuesta'), m.campo(s.id, 'cartaFecha'), m.campo(s.id, 'palabras'), m.campo(s.id, 'mandar')]).toEqual(['Hoy empiezo porque quiero aprender la técnica.', 'Claro que era para ti.', '2027-02-08', 'Sí', 'No'])
    expect(m.falso.contactos.get(s.id)!.tags).toContain('app-carta')
    expect((await s.llama('panel')).carta).toEqual({ hay: true, fecha: '2027-02-08', hojas: 0, voz: false, abre: '2027-11-20', abierta: false })
    m.es('2027-11-20', '09:00'); m.falso.pon(s.id, { pagado: '2027-12-06' })
    expect(await dice(s.llama('panel'))).toBe('Entra otra vez.') // seis meses sin abrir la app
    await s.entra()
    expect((await s.llama('panel')).carta.abierta).toBe(true)
    // la siguiente: la anterior se queda como nota en su ficha
    await s.llama('otraCarta')
    expect(m.falso.notas[0]).toMatchObject({ contactId: s.id, body: 'Carta del 8 de febrero de 2027\n\nHoy empiezo porque quiero aprender la técnica.\n\nLo que me contesta:\nClaro que era para ti.' })
    expect((await s.llama('panel')).carta).toMatchObject({ hay: false, fecha: null })
    await s.llama('guardaCarta', { texto: 'La segunda' })
    expect((await s.llama('panel')).carta).toMatchObject({ hay: true, fecha: '2027-11-20', abierta: false })
    await s.llama('otraCarta'); await s.llama('otraCarta')
    expect(m.falso.notas).toHaveLength(2)
  })
  it('guarda fotos y voz, y solo su dueño las abre', async () => {
    m = mundo()
    const s = await m.socio('Sofia'), otro = await m.socio('Beto'), h = (t: string, tipo?: string) => ({ authorization: 'Bearer ' + t, ...(tipo ? { 'content-type': tipo } : {}) })
    const foto = new Uint8Array(500).fill(7)
    expect((await m.manda('archivo', { method: 'POST', body: foto, headers: h(s.token, 'image/jpeg') })).status).toBe(200)
    expect((await m.manda('archivo', { method: 'POST', body: foto, headers: h(s.token, 'audio/mp4;codecs=opus') })).status).toBe(200)
    expect((await m.manda('archivo', { method: 'POST', body: foto, headers: h(s.token, 'text/html') })).status).toBe(422)
    expect((await m.manda('archivo', { method: 'POST', body: foto, headers: { 'content-type': 'image/jpeg' } })).status).toBe(401)
    expect((await s.llama('carta')).archivos).toEqual([{ n: 0, tipo: 'foto' }, { n: 1, tipo: 'voz' }])
    const r = await m.manda('archivo?n=0', { headers: h(s.token) })
    expect([r.headers.get('content-type'), new Uint8Array(await r.arrayBuffer())]).toEqual(['image/jpeg', foto])
    expect((await m.manda('archivo?n=0', { headers: h(otro.token) })).status).toBe(422)
    expect((await m.manda(`archivo?n=0&persona=${s.id}`, { headers: h(otro.token) })).status).toBe(422)
    await s.llama('quitaArchivos')
    expect((await s.llama('carta')).archivos).toEqual([])
  })
})

describe('los pagos', () => {
  const sus = (contactId: string, x = {}) => ({ _id: 's' + contactId, altId: 'L', altType: 'location', contactId, amount: 1799, currency: 'MXN', status: 'active', entitySourceType: 'payment_link', entitySourceName: 'Fundador', createdAt: '2027-02-08T15:00:00.000Z', updatedAt: '2027-02-08T15:00:00.000Z', subscriptionSnapshot: { current_period_end: Date.parse('2027-03-08T15:00:00Z') / 1000 }, ...x })
  it('paga con la liga y al regresar ya es socio', async () => {
    m = mundo({ fecha: '2027-01-20' })
    const c = await new m.Celular('sofia@example.com').crea('Sofía', '5512345678'), id = (await c.llama('cuenta')).id
    let p = await c.llama('pagos')
    const datos = '?firstName=Sof%C3%ADa&email=sofia%40example.com&phone=%2B525512345678'
    expect(p.planes.map((x) => [x.clave, x.liga, x.quedan])).toEqual([['elite', 'https://example.com/pago/elite' + datos, null], ['fundador', 'https://example.com/pago/fundador' + datos, 50], ['2x1', 'https://example.com/pago/2x1' + datos, null]])
    m.falso.suscripciones.push(sus(id, { createdAt: '2027-01-20T15:00:00.000Z', subscriptionSnapshot: { items: { data: [{ current_period_end: Date.parse('2027-02-20T15:00:00Z') / 1000 }] } } }))
    m.falso.transacciones.push({ _id: 't1', altId: 'L', altType: 'location', contactId: id, amount: 1799, currency: 'MXN', status: 'succeeded', entitySourceType: 'payment_link', entitySourceName: 'Fundador', paymentMethod: { card: { brand: 'visa', last4: '4242' } }, createdAt: '2027-01-20T15:00:00.000Z', updatedAt: '2027-01-20T15:00:00.000Z', fulfilledAt: '2027-01-20T15:00:00.000Z' })
    p = await c.llama('pagos', { fresco: true })
    expect([p.hechos, p.tarjeta]).toEqual([[{ fecha: '2027-01-20', monto: 1799, concepto: 'Fundador', estado: 'pagado', forma: 'Visa 4242' }], 'Visa 4242'])
    const x = await c.llama('panel')
    expect(x).toMatchObject({ estatus: { clave: 'corriente', entra: true, proximo: '2027-02-20', automatico: true }, plan: { nombre: 'Fundador' }, prueba: 'tomada' })
    expect([m.campo(id, 'plan'), m.campo(id, 'pagado'), m.campo(id, 'desde')]).toEqual(['Fundador', '2027-02-20', '2027-01-20'])
    expect((await c.llama('pagos')).planes.find((y) => y.clave === 'fundador')!.quedan).toBe(50) // la cuenta de lugares se refresca cada diez minutos
    m.pasan(11); expect((await c.llama('pagos')).planes.find((y) => y.clave === 'fundador')!.quedan).toBe(49)
  })
  it('el año de Élite es un solo pago: vale doce meses y no se cobra solo', async () => {
    m = mundo()
    const s = await m.socio('Sofia', '2027-03-06'), tx = (x: object) => ({ altId: 'L', altType: 'location', contactId: s.id, currency: 'MXN', status: 'succeeded', entitySourceType: 'payment_link', createdAt: '2027-02-08T15:00:00.000Z', updatedAt: '2027-02-08T15:00:00.000Z', fulfilledAt: '2027-02-08T15:00:00.000Z', ...x })
    // una compra en la tienda no es un plan
    m.falso.transacciones.push(tx({ _id: 't0', amount: 499, entitySourceName: 'Playera Élite' }))
    expect((await s.llama('panel')).plan?.nombre).toBe('Fundador')
    m.falso.transacciones.push(tx({ _id: 't1', amount: 17999, entitySourceName: 'Plan Élite' }))
    m.pasan(6)
    expect(await s.llama('panel')).toMatchObject({ plan: { nombre: 'Élite', precio: '$17,999 al año' }, estatus: { clave: 'corriente', entra: true, proximo: '2028-02-08', automatico: false } })
    expect([m.campo(s.id, 'plan'), m.campo(s.id, 'pagado')]).toEqual(['Élite', '2028-02-08'])
    m.falso.transacciones[1]!.status = 'refunded'; m.falso.pon(s.id, { plan: 'Fundador', pagado: '2027-03-06' }); m.pasan(6)
    expect((await s.llama('panel')).plan?.nombre).toBe('Fundador')
  })
  it('un cobro fallido deja cinco días y luego cierra', async () => {
    m = mundo()
    const s = await m.socio('Sofia', '2027-02-06')
    m.falso.suscripciones.push(sus(s.id, { status: 'past_due', createdAt: '2027-01-06T15:00:00Z' }))
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'pendiente', entra: true, limite: '2027-02-11' })
    m.es('2027-02-12', '09:00')
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'vencido', entra: false })
  })
  it('después de enero el plan Fundador se cambia por el Comercial, con el precio que diga Go High Level', async () => {
    m = mundo()
    m.falso.valores.push({ id: 'v', name: 'App Precio Comercial', value: '$1,900 al mes' })
    const s = await m.socio('Sofia')
    expect((await s.llama('pagos')).planes.map((x) => x.precio)).toEqual(['$17,999 al año', '$1,900 al mes', '$2,298 hoy'])
  })
  it('Fighters es por invitación: no se ofrece, pero quien lo tiene entra y aparta', async () => {
    m = mundo()
    const s = await m.socio('Sofia', '2027-02-10')
    m.falso.suscripciones.push(sus(s.id, { amount: 1499, entitySourceName: 'Plan Fighters', createdAt: '2027-01-06T15:00:00Z' }))
    expect(await s.llama('panel')).toMatchObject({ plan: { nombre: 'Fighters', precio: '$1,499 al mes' }, estatus: { clave: 'corriente', entra: true, automatico: true } })
    expect(m.campo(s.id, 'plan')).toBe('Fighters')
    expect((await s.llama('pagos')).planes.map((x) => x.clave)).toEqual(['elite', 'comercial', '2x1'])
  })
  it('cancela desde la app: entrena hasta lo pagado y el equipo recibe la tarea', async () => {
    m = mundo()
    const s = await m.socio('Sofia')
    m.falso.suscripciones.push(sus(s.id, { createdAt: '2027-01-06T15:00:00Z', subscriptionSnapshot: { current_period_end: Date.parse('2027-03-06T15:00:00Z') / 1000 } }))
    expect(await s.llama('pide', { que: 'cancelar', detalle: 'Me mudo.' })).toEqual({ hasta: '2027-03-06', activo: true })
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'corriente', entra: true, termina: '2027-03-06', automatico: false })
    expect(m.falso.tareas[0]).toMatchObject({ title: 'Cancelar hoy el cobro de Sofia Prueba' })
    expect(m.falso.contactos.get(s.id)!.tags).toContain('app-cancelar')
    await s.llama('pide', { que: 'sigue' })
    expect((await s.llama('panel')).estatus).toMatchObject({ termina: null, automatico: true })
    expect(await dice(s.llama('pide', { que: 'otra' }))).toBe('Eso no existe.')
  })
  const tx = (contactId: string, cuando: string, x = {}) => ({ _id: 't' + contactId + cuando, altId: 'L', altType: 'location', contactId, amount: 1799, currency: 'MXN', status: 'succeeded', entitySourceType: 'payment_link', entitySourceName: 'Fundador', createdAt: cuando + 'T15:00:00.000Z', updatedAt: cuando + 'T15:00:00.000Z', fulfilledAt: cuando + 'T15:00:00.000Z', ...x })
  /** Alguien que se inscribió el 6 de enero y no tiene nada escrito a mano. */
  const inscrito = async (nombre: string, x = {}) => { const s = await m.socio(nombre); m.falso.pon(s.id, { plan: null, pagado: null, desde: null }); m.falso.suscripciones.push(sus(s.id, { createdAt: '2027-01-06T15:00:00Z', ...x })); m.falso.transacciones.push(tx(s.id, '2027-01-06', { amount: 1799 })); return s }
  const OCHO = ['2027-01-06', '2027-01-08', '2027-01-11', '2027-01-13', '2027-01-15', '2027-01-18', '2027-01-20', '2027-01-22'], porDevolver = () => m.falso.tareas.filter((x) => x.title === 'Devolver su primer mes a Sofia Prueba')
  it('quien completó sus ocho clases y cancela recupera su primer mes, y el equipo recibe la tarea una sola vez', async () => {
    m = mundo({ fecha: '2027-01-25', hora: '12:00' })
    const s = await inscrito('Sofia')
    m.tomo(s.id, OCHO)
    // La puede pedir también entre el día 28 y su segundo cobro.
    m.es('2027-02-05', '12:00')
    expect((await s.llama('panel')).garantia).toEqual({ van: 8, hasta: '2027-02-02', antes: '2027-02-06', lista: true })
    expect(porDevolver()).toHaveLength(0)
    expect(await s.llama('pide', { que: 'cancelar', detalle: 'Motivo: Esto no es para mí' })).toMatchObject({ hasta: '2027-02-06' })
    expect(m.falso.tareas.map((x) => x.title)).toEqual(['Cancelar hoy el cobro de Sofia Prueba', 'Devolver su primer mes a Sofia Prueba'])
    expect(porDevolver()[0]!.body).toBe('Canceló y cumplió su garantía: vino 8 veces en sus primeras cuatro semanas. Devuélvele $1,799.')
    await s.llama('pide', { que: 'cancelar' }); m.falso.suscripciones[0]!.status = 'canceled'
    m.es('2027-02-06', '04:10'); await m.reloj()
    expect(porDevolver()).toHaveLength(1)
    // Lo sigue viendo una semana, mientras llega su devolución.
    expect((await s.llama('panel')).garantia).toMatchObject({ lista: true })
    m.es('2027-02-14', '12:00'); expect((await s.llama('panel')).garantia).toBeNull()
    // Si se arrepiente, el equipo sabe que ya no se le devuelve.
    m.es('2027-02-08', '12:00'); await s.llama('pide', { que: 'sigue' })
    expect(m.falso.tareas.at(-1)!.body).toContain('Ya no le devuelvas su primer mes.')
  })
  it('la garantía también se cumple si completa sus clases después de cancelar, o si canceló en Go High Level', async () => {
    m = mundo({ fecha: '2027-01-16', hora: '12:00' })
    const s = await inscrito('Sofia')
    m.tomo(s.id, OCHO.slice(0, 5))
    await s.llama('pide', { que: 'cancelar' }); m.falso.suscripciones[0]!.status = 'canceled'
    expect(porDevolver()).toHaveLength(0)
    m.tomo(s.id, OCHO.slice(5)); m.es('2027-01-23', '04:10'); await m.reloj()
    expect(porDevolver()).toHaveLength(1)
    m = mundo({ fecha: '2027-01-25', hora: '12:00' })
    const b = await inscrito('Sofia', { status: 'canceled' })
    m.tomo(b.id, OCHO); m.es('2027-01-26', '04:10'); await m.reloj(); m.es('2027-01-27', '04:10'); await m.reloj()
    expect(porDevolver()).toHaveLength(1)
  })
  it('no se devuelve nada a quien no completó sus clases, canceló después de su segundo cobro o tiene otro plan', async () => {
    m = mundo({ fecha: '2027-01-25', hora: '12:00' })
    const s = await inscrito('Sofia')
    m.tomo(s.id, OCHO.slice(0, 7)); await s.llama('pide', { que: 'cancelar' })
    m.es('2027-02-03', '04:10'); await m.reloj(); expect(porDevolver()).toHaveLength(0)
    m = mundo({ fecha: '2027-02-06', hora: '16:00' })
    const b = await inscrito('Sofia')
    m.falso.transacciones.push(tx(b.id, '2027-02-06')); m.tomo(b.id, OCHO)
    expect((await b.llama('panel')).garantia).toBeNull()
    await b.llama('pide', { que: 'cancelar' }); m.es('2027-02-07', '04:10'); await m.reloj(); expect(porDevolver()).toHaveLength(0)
    m = mundo({ fecha: '2027-01-25', hora: '12:00' })
    const c = await m.socio('Sofia'); m.falso.pon(c.id, { plan: 'Comercial' }); m.tomo(c.id, OCHO)
    await c.llama('pide', { que: 'cancelar' }); expect(porDevolver()).toHaveLength(0)
  })
  it('si la tarjeta falla avisa desde ese día, y al pasar el cobro todo vuelve a la normalidad', async () => {
    m = mundo({ fecha: '2027-02-06' })
    const s = await inscrito('Sofia')
    m.falso.transacciones.push(tx(s.id, '2027-02-06', { status: 'failed' }))
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'pendiente', entra: true, fallo: true, proximo: '2027-02-06', limite: '2027-02-11' })
    m.es('2027-02-12', '09:00')
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'vencido', entra: false, fallo: true })
    expect(await dice(s.llama('aparta', { clase: clase(await s.llama('clases'), '2027-02-15', '07:00').id }))).toBe('Tu pago del 6 de febrero no pasó. Arréglalo y aparta tu lugar.')
    m.falso.transacciones.push(tx(s.id, '2027-02-12'))
    expect((await s.llama('pagos', { fresco: true })).hechos.map((x) => x.estado)).toEqual(['pagado', 'fallido', 'pagado'])
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'corriente', fallo: false, proximo: '2027-03-06' })
  })
  it('un pago en efectivo que llega más lejos quita el aviso de la tarjeta', async () => {
    m = mundo({ fecha: '2027-02-08' })
    const s = await inscrito('Sofia', { status: 'past_due' })
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'pendiente', fallo: true })
    m.falso.pon(s.id, { pagado: '2027-03-08' })
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'corriente', fallo: false, proximo: '2027-03-08' })
  })
  it('con un estado que no se conoce, cuentan los pagos que sí pasaron', async () => {
    m = mundo({ fecha: '2027-02-05' })
    const s = await inscrito('Sofia', { status: 'algo_nuevo' })
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'por_vencer', entra: true, termina: null, proximo: '2027-02-06' })
    m.falso.transacciones.push(tx(s.id, '2027-02-06')); m.es('2027-02-07', '09:00')
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'corriente', fallo: false, proximo: '2027-03-06' })
  })
  it('un cobro que pasa días después no mueve su fecha, y quien se inscribe el 31 paga a fin de mes', async () => {
    m = mundo({ fecha: '2027-02-10' })
    const s = await inscrito('Sofia', { status: 'past_due' })
    m.falso.transacciones.push(tx(s.id, '2027-02-09'))
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'corriente', proximo: '2027-03-06' })
    const b = await m.socio('Beto')
    m.falso.pon(b.id, { plan: null, pagado: null, desde: null }); m.falso.suscripciones.push(sus(b.id, { createdAt: '2027-01-31T15:00:00Z' })); m.falso.transacciones.push(tx(b.id, '2027-01-31'))
    expect((await b.llama('panel')).estatus.proximo).toBe('2027-02-28')
    m.falso.transacciones.push(tx(b.id, '2027-02-28')); m.es('2027-03-01', '09:00')
    expect((await b.llama('panel')).estatus.proximo).toBe('2027-03-31')
  })
  it('si el equipo quita el cobro en Go High Level, entrena hasta lo que pagó', async () => {
    m = mundo({ fecha: '2027-01-25' })
    const s = await inscrito('Sofia', { status: 'canceled' })
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'corriente', entra: true, termina: '2027-02-06', automatico: false })
    // Si se arrepiente, su cobro ya no está: el equipo le manda su liga.
    expect(await s.llama('pide', { que: 'sigue' })).toMatchObject({ activo: false })
    expect(m.falso.tareas.at(-1)!.body).toContain('Mándale su liga')
    m.es('2027-02-07', '09:00')
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'baja', entra: false })
  })
  it('dos años de Élite pagados juntos valen por los dos', async () => {
    m = mundo({ fecha: '2027-02-10' })
    const s = await m.socio('Sofia'), e = { amount: 17999, entitySourceName: 'Plan Élite' }
    m.falso.pon(s.id, { plan: null, pagado: null })
    m.falso.transacciones.push(tx(s.id, '2027-02-01', e), tx(s.id, '2027-02-08', e))
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'corriente', proximo: '2029-02-01', automatico: false })
  })
  it('al cancelar se sueltan las clases que quedan después, y ya no se apartan otras', async () => {
    m = mundo({ fecha: '2027-03-03' })
    const s = await m.socio('Sofia'), otro = await m.socio('Beto', '2027-04-06'), l = await s.llama('clases'), antes = clase(l, '2027-03-05', '07:00'), despues = clase(l, '2027-03-09', '19:00'), otra = clase(l, '2027-03-09', '07:00')
    await s.llama('aparta', { clase: antes.id }); await s.llama('aparta', { clase: despues.id })
    // la otra clase está llena y las dos personas esperan lugar
    const gente = Array.from({ length: 14 }, (_, i) => { const id = m.falso.id(); m.falso.contactos.set(id, { id, locationId: 'L', firstName: 'Socio ' + i, tags: [], customFields: [], dateAdded: '2027-01-02T10:00:00Z' }); return id })
    for (const g of gente) { m.tomo(g, ['2027-03-09'], 'confirmed'); if (gente.indexOf(g) < 13) m.tomo(g, ['2027-03-09'], 'confirmed', '19:00', 'calTardes00001') }
    m.pasan(1)
    await s.llama('espera', { clase: otra.id }); await otro.llama('espera', { clase: despues.id })
    await s.llama('pide', { que: 'cancelar' })
    const p = await s.llama('panel')
    expect([p.reservas.map((r) => r.fecha), p.espera]).toEqual([['2027-03-05'], []])
    expect((await otro.llama('panel')).reservas.map((r) => r.fecha)).toEqual(['2027-03-09']) // le tocó el lugar que se soltó
    expect((await s.llama('clases')).at(-1)!.fecha).toBe('2027-03-06')
    expect(await dice(s.llama('aparta', { clase: otra.id }))).toBe('Tu plan termina el 6 de marzo. Esa clase es después.')
    expect(await dice(s.llama('espera', { clase: otra.id }))).toContain('Esa clase es después')
    expect((await s.llama('dias', { dias: [2, 5], hora: '07:00', aparta: true })).apartadas).toEqual([])
  })
  it('de madrugada suelta las clases de quien está en pausa o dejó de pagar, y no toca la clase de prueba', async () => {
    m = mundo({ fecha: '2027-02-08' })
    const [pausa, debe, bien] = [await m.socio('Ana'), await m.socio('Beto', '2027-02-03'), await m.socio('Carla')], nueva = await new m.Celular('nueva@example.com').crea('Nueva', '5599999999')
    const id = clase(await bien.llama('clases'), '2027-02-10', '18:00').id
    for (const x of [pausa, debe, bien, nueva]) await x.llama('aparta', { clase: id })
    m.falso.pon(pausa.id, { pausa: '2027-03-08' })
    m.es('2027-02-09', '04:10')
    // una noche en que los pagos no contestan no se le quita nada a nadie
    m.falso.falla = (_, r) => (r.startsWith('/payments/') ? 401 : null); await m.reloj(); m.falso.falla = null
    expect([...m.falso.citas.values()].map((c) => c.appointmentStatus)).toEqual(['confirmed', 'confirmed', 'confirmed', 'confirmed'])
    m.es('2027-02-10', '04:10'); await m.reloj()
    expect([...m.falso.citas.values()].map((c) => c.appointmentStatus)).toEqual(['cancelled', 'cancelled', 'confirmed', 'confirmed'])
    expect(await dice(pausa.llama('aparta', { clase: id }))).toContain('Tu pausa termina el 8 de marzo')
  })
  it('en pausa sin fecha dice que escriba cuando quiera regresar', async () => {
    m = mundo({ fecha: '2027-02-10' })
    const s = await inscrito('Sofia', { status: 'paused' })
    expect((await s.llama('panel')).estatus).toMatchObject({ clave: 'pausa', entra: false, pausa: null })
    expect(await dice(s.llama('aparta', { clase: clase(await s.llama('clases'), '2027-02-11', '07:00').id }))).toBe('Tu plan está en pausa. Escríbenos cuando quieras regresar.')
  })
  it('si canceló y su cobro sigue activo, el equipo recibe una tarea cada día', async () => {
    m = mundo({ fecha: '2027-01-25' })
    const s = await inscrito('Sofia'), van = () => m.falso.tareas.filter((x) => x.title === 'Sigue activo el cobro de Sofia Prueba').length
    await s.llama('pide', { que: 'cancelar' })
    m.es('2027-01-25', '23:00'); await m.reloj(); expect(van()).toBe(0)
    m.es('2027-01-26', '04:10'); await m.reloj(); m.pasan(10); await m.reloj(); expect(van()).toBe(1)
    m.es('2027-01-27', '04:10'); await m.reloj(); expect(van()).toBe(2)
    m.falso.suscripciones[0]!.status = 'canceled'
    m.es('2027-01-28', '04:10'); await m.reloj(); expect(van()).toBe(2)
  })
  it('si alguien cambia de plan y se quedan dos cobros, avisa una sola vez', async () => {
    m = mundo({ fecha: '2027-01-25' })
    const s = await inscrito('Sofia'), van = () => m.falso.tareas.filter((x) => x.title === 'Sofia Prueba tiene dos cobros activos')
    m.falso.transacciones.push(tx(s.id, '2027-01-25', { amount: 17999, entitySourceName: 'Plan Élite' }))
    m.es('2027-01-26', '04:10'); await m.reloj(); m.es('2027-01-27', '04:10'); await m.reloj()
    expect(van()).toHaveLength(1)
    expect(van()[0]!.body).toContain('Fundador, $1,799\nÉlite, $17,999')
  })
  it('si los pagos no contestan, la app sigue con la última fecha guardada', async () => {
    m = mundo()
    const s = await m.socio('Sofia')
    m.falso.falla = (_, r) => (r.startsWith('/payments/') ? 401 : null)
    expect((await s.llama('panel')).estatus.clave).toBe('corriente')
  })
})

describe('la familia', () => {
  it('agrega a su hija, aparta su clase y paga su plan', async () => {
    m = mundo()
    const s = await m.socio('Sofia')
    expect(await dice(s.llama('hijo', { nombre: 'Leo', nacimiento: '1999-01-01' }))).toContain('menores de edad')
    const { id } = await s.llama('hijo', { nombre: 'Leo Ramírez (Leo)', nacimiento: '2018-05-04', talla: '8' })
    expect((await s.llama('cuenta')).personas).toEqual([{ id: s.id, nombre: 'Sofia Prueba', kid: false }, { id, nombre: 'Leo Ramírez Leo', kid: true }])
    expect(await s.llama('hijo', { nombre: 'Leo Ramírez Leo', nacimiento: '2018-05-04' })).toEqual({ id })
    const l = await s.llama('clases', { persona: id })
    expect([...new Set(l.map((x) => x.nombre))]).toEqual(['UBKN Kids'])
    await s.llama('aparta', { persona: id, clase: l[0]!.id })
    expect((await s.llama('panel', { persona: id })).prueba).toBe('apartada')
    expect((await s.llama('pagos', { persona: id })).planes.map((x) => x.clave)).toEqual(['kids'])
    m.falso.suscripciones.push({ _id: 'k', altId: 'L', altType: 'location', contactId: s.id, amount: 1299, status: 'active', entitySourceType: 'payment_link', entitySourceName: 'UBKN Kids', createdAt: '2027-02-08T15:00:00Z', updatedAt: '2027-02-08T15:00:00Z' })
    m.pasan(6)
    expect(await s.llama('panel', { persona: id })).toMatchObject({ estatus: { clave: 'corriente', proximo: '2027-03-08' }, plan: { nombre: 'Kids' }, tope: 4 })
    expect((await s.llama('panel')).plan!.nombre).toBe('Fundador')
    const otro = await m.socio('Beto')
    expect(await dice(otro.llama('panel', { persona: id }))).toContain('no está en tu familia')
  })
  it('con dos hijos, cada cobro es de quien se estaba pagando', async () => {
    m = mundo({ fecha: '2027-02-08' })
    const s = await m.socio('Sofia'), k = async (nombre: string) => (await s.llama('hijo', { nombre, nacimiento: '2018-05-04' })).id, leo = await k('Leo'), mia = await k('Mia'), de = async (id: string) => (await s.llama('panel', { persona: id })).estatus.clave
    const paga = async (id: string, n: string, cuando: string) => {
      const { planes } = await s.llama('pagos', { persona: id, abre: 'kids' })
      expect(planes[0]!.liga).toBe(`https://example.com/pago/kids?firstName=Sofia&lastName=Prueba&email=${encodeURIComponent(s.correo)}&phone=${encodeURIComponent(m.falso.contactos.get(s.id)!.phone)}`)
      m.falso.suscripciones.push({ _id: n, altId: 'L', altType: 'location', contactId: s.id, amount: 1299, status: 'active', entitySourceType: 'payment_link', entitySourceName: 'UBKN Kids', createdAt: cuando, updatedAt: cuando })
      await s.llama('pagos', { persona: id, fresco: true })
    }
    // Primero se paga el de Mia, aunque Leo se haya inscrito antes.
    await paga(mia, 'k1', '2027-02-08T15:00:00Z')
    expect([await de(leo), await de(mia)]).toEqual(['prueba', 'corriente'])
    m.pasan(10); await paga(leo, 'k2', '2027-02-08T15:10:00Z')
    expect([await de(leo), await de(mia), m.campo(leo, 'cobro'), m.campo(mia, 'cobro')]).toEqual(['corriente', 'corriente', 'k2', 'k1'])
    // Si se cancela el de Mia, el de Leo sigue.
    await s.llama('pide', { persona: mia, que: 'cancelar' })
    expect([(await s.llama('panel', { persona: mia })).estatus.termina, (await s.llama('panel', { persona: leo })).estatus.termina]).toEqual(['2027-03-08', null])
  })
})

describe('borrar la cuenta', () => {
  it('sin plan activo se borra todo en ese momento', async () => {
    m = mundo()
    const c = await new m.Celular('sofia@example.com').crea('Sofía', '5512345678')
    await c.llama('hijo', { nombre: 'Leo', nacimiento: '2018-05-04' })
    await c.llama('aparta', { clase: clase(await c.llama('clases'), '2027-02-10', '07:00').id })
    expect(await c.llama('borraCuenta')).toEqual({ pendiente: false })
    expect(m.falso.contactos.size).toBe(0)
    expect([...m.falso.citas.values()][0]!.appointmentStatus).toBe('cancelled')
    expect(await dice(c.llama('panel'))).toBe('Entra otra vez.')
  })
  it('con plan activo borra la carta, cancela sus clases y le pide al equipo terminar el cobro', async () => {
    m = mundo()
    const s = await m.socio('Sofia')
    await s.llama('guardaCarta', { texto: 'Mi carta', palabras: true })
    await s.llama('aparta', { clase: clase(await s.llama('clases'), '2027-02-10', '07:00').id })
    expect(await s.llama('borraCuenta')).toEqual({ pendiente: true })
    expect([m.campo(s.id, 'carta'), m.campo(s.id, 'palabras'), m.campo(s.id, 'cancelo')]).toEqual([undefined, 'No', '2027-02-08'])
    expect(m.falso.tareas[0]!.title).toBe('Borrar la cuenta de Sofia Prueba')
    expect(m.falso.contactos.get(s.id)!.tags).toContain('app-borrar')
  })
})

describe('la puerta', () => {
  it('solo le contesta a la app', async () => {
    m = mundo({ variables: { ORIGENES: 'https://app.example.com' } })
    const de = (origin: string, method = 'OPTIONS') => m.manda('cuenta', { method, headers: { origin } })
    for (const o of ['capacitor://localhost', 'https://localhost', 'https://app.example.com']) expect((await de(o)).headers.get('access-control-allow-origin')).toBe(o)
    expect((await de('https://malo.example')).headers.get('access-control-allow-origin')).toBeNull()
    expect((await de('https://malo.example', 'POST')).status).toBe(403)
    expect((await m.manda('toString', { method: 'POST' })).status).toBe(404)
    expect((await m.manda('entra', { method: 'POST', body: '{' })).status).toBe(422)
  })
  it('espera y vuelve a intentar cuando Go High Level pide calma, y nunca enseña un error técnico', async () => {
    m = mundo()
    const s = await m.socio('Sofia')
    let n = 0
    m.falso.falla = () => (++n <= 2 ? 429 : null)
    expect((await s.llama('panel')).persona.nombre).toBe('Sofia Prueba')
    m.falso.falla = () => 500
    expect(await dice(s.llama('panel'))).toBe('Hay mucha gente conectada. Intenta en un momento.')
    m.falso.falla = () => 401 // la llave se venció: no se cierra la sesión de nadie
    expect(await dice(s.llama('panel'))).toBe('Algo falló de nuestro lado. Intenta otra vez.')
    m.falso.falla = null
    expect((await s.llama('panel')).persona.nombre).toBe('Sofia Prueba')
  })
  it('dice qué falta configurar', async () => {
    m = mundo()
    expect(await (await m.manda('salud')).json()).toEqual({ datos: true, gohighlevel: true, clases: 4, codigo_de_entrada: true, ligas_de_pago: ['Élite', 'Fundador', 'Comercial', '2x1', 'Kids'] })
    m = mundo(); m.falso.campos.splice(0, 2)
    expect((await (await m.manda('salud')).json()).gohighlevel).toBe('Faltan campos en Go High Level: App Meta, App Freno')
  })
})
