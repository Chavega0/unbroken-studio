// Deja listo Go High Level para la app: crea lo que falte. No cambia ni borra lo que ya existe; solo con --precios cambia los precios de los productos que creó.
//   npm run prepara                          revisa y dice qué falta
//   npm run prepara -- --crea                lo crea
//   npm run prepara -- --crea --coach=ID     pone a esa persona al frente de las clases nuevas
//   npm run prepara -- --precios             pone en los productos «Plan …» los precios de la app
// Lee GHL_TOKEN y GHL_LOCATION_ID.
import { fileURLToPath } from 'node:url'
import { CAMPOS, ETIQUETAS, llaveDe, PISTAS, QUE_ES, VALORES, type Campo, type Valor } from '../compartido/campos.ts'
import { DIAS, diaSemana, fechaDe, horaDe, masDias, pesos, textoHora, ZONA } from '../compartido/fechas.ts'
import { PLANES, planDe, sinAcentos, type Plan } from '../compartido/reglas.ts'
import { crearGhl, FalloGhl, type CalendarioGhl, type Ghl } from '../servidor/ghl.ts'

export interface Horario { nombre: string; asientos: number; nota: string; horas: readonly (readonly [dias: readonly number[], horas: readonly string[]])[] }
const ENTRE = [1, 2, 3, 4, 5]
/** Las clases de la semana. Lo que va después del punto no se ve en la app; sirve para que cada grupo tenga su coach. */
export const HORARIOS: readonly Horario[] = [
  { nombre: 'UBKN 12 · Mañanas', asientos: 16, nota: 'Clase de una hora, a tu nivel.', horas: [[ENTRE, ['7:00', '8:00']]] },
  { nombre: 'UBKN 12 · Tardes', asientos: 16, nota: 'Clase de una hora, a tu nivel.', horas: [[ENTRE, ['18:00', '19:00', '20:00']]] },
  { nombre: 'UBKN 12 · Sábado', asientos: 16, nota: 'Clase de una hora, a tu nivel.', horas: [[[6], ['10:00']]] },
  { nombre: 'UBKN Kids', asientos: 12, nota: 'Técnica, juego y disciplina.', horas: [[[1, 2, 3, 4], ['17:00']]] },
  { nombre: 'Running club', asientos: 100, nota: 'Corremos juntos. Salimos del estudio.', horas: [[[6], ['8:00']]] },
]
/**
 * Sin «Client Portal booking» nadie aparta desde la página ni desde su cuenta. La documentación no lo menciona, pero la cuenta lo acepta al cambiar un calendario.
 * Nunca se manda junto con openHours: eso le quita al calendario su horario de clases.
 */
const PARA_CLIENTES = { enableClientPortalBooking: true, formSubmitThanksMessage: 'Listo, tu lugar quedó apartado. Llega diez minutos antes.', consentLabel: 'Acepto recibir mensajes de Unbroken Studio sobre mis clases y mi plan.' }
/** Lo que ya se sabe. Lo demás se crea vacío para llenarlo en Go High Level. */
const DATOS: Partial<Record<Valor, () => string>> = { codigo: () => `UBKN-${alAzar(6)}`, fundadorHasta: () => '2027-01-31', fundadorLugares: () => '50' }
const SIN_CREAR = /^precio_/ // los precios ya vienen en la app; el valor se agrega solo si algún día cambian
function alAzar(n: number) { const abc = 'ACDEFGHJKLMNPQRTUVWXY34679'; return Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => abc[x % abc.length]).join('') }

export interface Persona { id: string; nombre: string; papel: string }
export interface Agenda { persona: string; calendario: string; horario: Horario }
export interface Falta { campos: Campo[]; valores: Valor[]; etiquetas: (keyof typeof QUE_ES)[]; horarios: Horario[]; agendas: Agenda[]; planes: Plan[] }
export interface Revision { hay: { campos: number; valores: number; etiquetas: number; clases: string[]; planes: string[]; equipo: Persona[]; automatizaciones: string[] | null }; falta: Falta; avisos: string[] }
const plano = (x: string) => sinAcentos(x).replace(/\s+/g, ' ').trim()

/**
 * Go High Level abre las clases según el horario de la persona al frente, y el que le pone a todos es de lunes a viernes: el sábado no abriría.
 * En vez de cambiar su horario, cada calendario de clases lleva el suyo, con las horas exactas, porque ese es el que manda.
 */
const SEMANA = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
function reglasAgenda(h: Horario) {
  const hora = (x: string, mas = 0) => { const [a, b] = x.split(':'); return `${String(Number(a) + mas).padStart(2, '0')}:${b}` }
  return h.horas.flatMap(([dias, horas]) => dias.map((d) => {
    const intervals: { from: string; to: string }[] = []
    for (const x of horas) { const ultimo = intervals.at(-1); if (ultimo?.to === hora(x)) ultimo.to = hora(x, 1); else intervals.push({ from: hora(x), to: hora(x, 1) }) }
    return { type: 'wday', day: SEMANA[d % 7]!, intervals }
  }))
}
async function faltanAgendas(ghl: Ghl, cals: CalendarioGhl[]): Promise<Agenda[]> {
  const deQuien = new Map<string, Set<string>>(), r: Agenda[] = []
  for (const horario of HORARIOS) {
    const c = cals.find((x) => plano(x.name) === plano(horario.nombre) && x.isActive !== false), persona = c?.teamMembers?.[0]?.userId
    if (!c || !persona) continue
    if (!deQuien.has(persona)) {
      const { schedules = [] } = await ghl.llama<{ schedules?: { calendarIds?: string[] }[] }>('GET', '/calendars/schedules/search', { query: { locationId: ghl.lugar, userId: persona, limit: 100 } })
      deQuien.set(persona, new Set(schedules.flatMap((s) => s.calendarIds ?? [])))
    }
    if (!deQuien.get(persona)!.has(c.id)) r.push({ persona, calendario: c.id, horario })
  }
  return r
}

const productoDe = (p: Plan, l: string) => ({ locationId: l, name: `Plan ${p.nombre}`, description: p.detalle, productType: 'SERVICE', availableInStore: false })
const precioDe = (p: Plan, l: string) => ({ locationId: l, name: p.nombre, currency: 'MXN', amount: p.monto, ...(p.meses === 1 ? { type: 'recurring', recurring: { interval: 'month', intervalCount: 1 }, ...(p.inscripcion ? { setupFee: p.inscripcion } : {}) } : { type: 'one_time' }) })
/** Compara los productos que creó esta herramienta con los planes de la app y dice qué no cuadra. Con `cambia`, los deja como en la app. */
export async function cuadraPrecios(ghl: Ghl, cambia = false): Promise<string[]> {
  const l = ghl.lugar, query = { locationId: l }, dice: string[] = [], texto = (monto: number, inscripcion: number) => pesos(monto) + (inscripcion ? ` y ${pesos(inscripcion)} de inscripción` : '')
  const hay = (await ghl.llama<{ products?: { _id: string; name: string; description?: string }[] }>('GET', '/products/', { query: { ...query, limit: 100 } })).products ?? []
  for (const p of PLANES) {
    const x = hay.find((y) => plano(y.name) === plano(`Plan ${p.nombre}`)); if (!x) continue
    const precio = ((await ghl.llama<{ prices?: { _id: string; name: string; amount: number; setupFee?: number | null }[] }>('GET', `/products/${x._id}/price`, { query })).prices ?? []).find((y) => plano(y.name) === plano(p.nombre))
    if (!precio) { dice.push(`El producto «${x.name}» no tiene su precio «${p.nombre}».`); continue }
    const igual = precio.amount === p.monto && (precio.setupFee ?? 0) === p.inscripcion
    if (igual && x.description === p.detalle) continue
    dice.push(igual ? `El producto «${x.name}» tiene otra descripción.${cambia ? '' : ' Se cambia con --precios.'}` : `El producto «${x.name}» cobra ${texto(precio.amount, precio.setupFee ?? 0)}; la app dice ${texto(p.monto, p.inscripcion)}.${cambia ? '' : ' Se cambia con --precios.'}`)
    if (!cambia) continue
    if (!igual) await ghl.llama('PUT', `/products/${x._id}/price/${precio._id}`, { cuerpo: { ...precioDe(p, l), setupFee: p.inscripcion } })
    if (x.description !== p.detalle) await ghl.llama('PUT', `/products/${x._id}`, { cuerpo: productoDe(p, l) })
  }
  return dice
}

export async function revisa(ghl: Ghl): Promise<Revision> {
  const avisos: string[] = [], de = { locationId: ghl.lugar }
  async function lee<T>(que: string, permiso: string, f: () => Promise<T>): Promise<T | null> {
    try { return await f() } catch (e) { if (!(e instanceof FalloGhl)) throw e; avisos.push(/NOT_ENABLED/.test(e.message) ? 'La conexión para crear automatizaciones está apagada. Se prende en Settings > Labs, en «Workflows API & MCP».' : [401, 403].includes(e.estado) ? `No puedo leer ${que}. Falta el permiso ${permiso}. ${e.message}` : `No pude leer ${que}: ${e.message}`); return null }
  }
  const [campos, valores, tags, cals, prods, equipo, flujos] = await Promise.all([
    lee('los campos', 'locations/customFields.readonly', () => ghl.campos()), lee('los valores', 'locations/customValues.readonly', () => ghl.valores()),
    lee('las etiquetas', 'locations/tags.readonly', async () => (await ghl.llama<{ tags?: { name: string }[] }>('GET', `/locations/${ghl.lugar}/tags`)).tags ?? []), lee('los calendarios', 'calendars.readonly', () => ghl.calendarios()),
    lee('los productos', 'products.readonly', async () => (await ghl.llama<{ products?: { _id: string; name: string }[] }>('GET', '/products/', { query: { ...de, limit: 100 } })).products ?? []),
    lee('el equipo', 'users.readonly', async () => ((await ghl.llama<{ users?: { id: string; name?: string; roles?: { role?: string } }[] }>('GET', '/users/', { query: de })).users ?? []).map((u) => ({ id: u.id, nombre: u.name ?? '', papel: u.roles?.role ?? '' }))),
    lee('las automatizaciones', 'workflows.readonly', async () => (await ghl.llama<{ workflows?: { name?: string }[] }>('POST', '/workflows/search', { query: de, cuerpo: { limit: 100 }, version: 'v3' })).workflows ?? []),
  ])
  const porCampo = new Map(campos?.flatMap((c) => [[llaveDe(c.name), c], ...(c.fieldKey ? [[c.fieldKey.replace(/^contact\./, ''), c] as const] : [])] as [string, typeof c][])), falta: Falta = { campos: [], valores: [], etiquetas: [], horarios: [], agendas: [], planes: [] }
  if (campos) for (const k of Object.keys(CAMPOS) as Campo[]) {
    const [nombre, tipo] = CAMPOS[k], hay = porCampo.get(llaveDe(nombre))
    if (!hay) falta.campos.push(k)
    else if (hay.dataType && hay.dataType !== tipo) avisos.push(`El campo «${nombre}» ya existe, pero es ${hay.dataType} y la app necesita ${tipo}.`)
  }
  if (valores) { const v = new Set(valores.map((x) => llaveDe(x.name))); falta.valores = (Object.keys(VALORES) as Valor[]).filter((k) => !SIN_CREAR.test(k) && !v.has(llaveDe(VALORES[k]))) }
  if (tags) { const t = new Set(tags.map((x) => x.name.trim().toLowerCase())); falta.etiquetas = Object.values(ETIQUETAS).filter((x) => !t.has(x)) }
  if (cals) {
    const n = new Set(cals.map((c) => plano(c.name)))
    falta.horarios = HORARIOS.filter((h) => !n.has(plano(h.nombre)))
    const otras = cals.filter((c) => c.calendarType === 'class_booking' && c.isActive !== false && !HORARIOS.some((h) => plano(h.nombre) === plano(c.name)))
    falta.agendas = (await lee('los horarios del equipo', 'calendars.readonly', () => faltanAgendas(ghl, cals))) ?? []
    const cerradas = cals.filter((c) => c.isActive !== false && c.enableClientPortalBooking === false && HORARIOS.some((h) => plano(h.nombre) === plano(c.name)))
    if (cerradas.length) avisos.push(`Desde la página no se puede apartar en: ${cerradas.map((c) => c.name).join(', ')}. Se enciende en cada calendario, en Advanced settings, Booking channels, «Client Portal booking».`)
    if (otras.length) avisos.push(`Estos calendarios de clase ya existían y también se van a ver en la app: ${otras.map((c) => c.name).join(', ')}.`)
  }
  if (prods) { const p = new Set(prods.map((x) => planDe(x.name)?.clave)); falta.planes = PLANES.filter((x) => !p.has(x.clave)); avisos.push(...((await lee('los precios', 'products/prices.readonly', () => cuadraPrecios(ghl))) ?? [])) }
  return {
    hay: { campos: campos?.length ?? 0, valores: valores?.length ?? 0, etiquetas: tags?.length ?? 0, clases: (cals ?? []).map((c) => `${c.name} (${c.calendarType ?? '?'}${c.isActive === false ? ', apagado' : ''})`), planes: (prods ?? []).map((p) => p.name), equipo: equipo ?? [], automatizaciones: flujos?.map((f) => f.name ?? '') ?? null },
    falta, avisos,
  }
}

// Un renglón por día: aunque su documentación enseña varios días juntos, Go High Level solo acepta uno en cada renglón.
const abre = (h: Horario) => h.horas.flatMap(([dias, horas]) => dias.map((d) => ({ daysOfTheWeek: [d % 7], hours: horas.map((x) => { const [a, b] = x.split(':').map(Number) as [number, number]; return { openHour: a, openMinute: b, closeHour: a + 1, closeMinute: b } }) })))
/** Crea lo que falta. Si algo falla, lo dice y sigue con lo demás. Quien queda al frente de cada clase se cambia después en su calendario. */
export async function crea(ghl: Ghl, falta: Falta, coach: string | null, dice: (x: string) => void = () => {}, pausa = 120): Promise<{ creados: number; fallas: string[] }> {
  const fallas: string[] = [], l = ghl.lugar
  let creados = 0, sinPermiso = new Set<string>()
  async function uno(grupo: string, que: string, f: () => Promise<unknown>) {
    if (sinPermiso.has(grupo)) return
    try { await f(); creados++; dice(`creado   ${que}`) }
    catch (e) { if (!(e instanceof FalloGhl)) throw e; fallas.push(`${que}: ${e.message}`); dice(`FALLÓ    ${que}: ${e.message}`); if ([401, 403].includes(e.estado)) sinPermiso.add(grupo) }
    await new Promise((s) => setTimeout(s, pausa))
  }
  for (const k of falta.campos) { const [name, dataType] = CAMPOS[k], placeholder = PISTAS[k]; await uno('campos', `campo ${name}`, () => ghl.llama('POST', `/locations/${l}/customFields`, { cuerpo: { model: 'contact', name, dataType, ...(placeholder ? { placeholder } : {}), ...(dataType === 'FILE_UPLOAD' ? { acceptedFormat: ['all'], isMultipleFile: true, maxNumberOfFiles: 8 } : {}) } })) }
  for (const k of falta.valores) { const value = DATOS[k]?.(); await uno('valores', `valor ${VALORES[k]}`, () => ghl.llama('POST', `/locations/${l}/customValues`, { cuerpo: { name: VALORES[k], ...(value ? { value } : {}) } })) }
  for (const name of falta.etiquetas) await uno('etiquetas', `etiqueta ${name}`, () => ghl.llama('POST', `/locations/${l}/tags`, { cuerpo: { name, description: QUE_ES[name] } }))
  if (falta.horarios.length && !coach) fallas.push('Las clases necesitan a una persona del equipo al frente. Vuelve a correrlo con --coach=ID.')
  else for (const h of falta.horarios) await uno('calendarios', `clases ${h.nombre}`, async () => {
    const { calendar } = await ghl.llama<{ calendar: CalendarioGhl }>('POST', '/calendars/', { cuerpo: {
    locationId: l, name: h.nombre, description: h.nota, calendarType: 'class_booking', isActive: true, eventTitle: '{{contact.name}}', autoConfirm: true, allowReschedule: true, allowCancellation: true, shouldAssignContactToTeamMember: false,
    teamMembers: [{ userId: coach, priority: 0.5, isPrimary: true, locationConfigurations: [{ kind: 'custom', location: 'Av. División del Norte 3396, Xotepingo, Coyoacán' }] }],
    slotDuration: 60, slotDurationUnit: 'mins', slotInterval: 60, slotIntervalUnit: 'mins', appointmentPerSlot: h.asientos, allowBookingAfter: 0, allowBookingAfterUnit: 'hours', allowBookingFor: 14, allowBookingForUnit: 'days', openHours: abre(h),
    } })
    await ghl.llama('PUT', `/calendars/${calendar.id}`, { cuerpo: PARA_CLIENTES })
  })
  // Los calendarios recién creados también necesitan el suyo, por eso se vuelve a preguntar.
  if (falta.horarios.length || falta.agendas.length) for (const a of await faltanAgendas(ghl, await ghl.calendarios())) await uno('agendas', `horario de ${a.horario.nombre}`, () => ghl.llama('POST', '/calendars/schedules', { cuerpo: { locationId: l, name: a.horario.nombre, userId: a.persona, timezone: ZONA, rules: reglasAgenda(a.horario), calendarIds: [a.calendario] } }))
  for (const p of falta.planes) await uno('productos', `plan ${p.nombre}`, async () => {
    const x = await ghl.llama<{ _id: string }>('POST', '/products/', { cuerpo: productoDe(p, l) })
    await ghl.llama('POST', `/products/${x._id}/price`, { cuerpo: precioDe(p, l) })
  })
  return { creados, fallas }
}
/** Pregunta los lugares de los próximos siete días y los compara con el horario. Regresa las diferencias. */
export async function compruebaHorarios(ghl: Ghl, ahora: Date): Promise<string[]> {
  const cals = await ghl.calendarios(), hoy = fechaDe(ahora), mal: string[] = []
  for (const h of HORARIOS) {
    const c = cals.find((x) => plano(x.name) === plano(h.nombre))
    if (!c) { mal.push(`${h.nombre}: no existe`); continue }
    const ve = new Set((await ghl.libres(c.id, ahora, new Date(ahora.getTime() + 8 * 864e5))).map((x) => `${fechaDe(x)} ${horaDe(x)}`)), debe: string[] = []
    for (let i = 1; i <= 7; i++) { const d = masDias(hoy, i); for (const [dias, horas] of h.horas) if (dias.includes(diaSemana(d))) for (const x of horas) debe.push(`${d} ${x.padStart(5, '0')}`) }
    const texto = (l: string[]) => l.map((x) => `${DIAS[diaSemana(x.slice(0, 10)) - 1]} ${textoHora(x.slice(11))}`).join(', '), faltan = debe.filter((x) => !ve.has(x)), sobran = [...ve].filter((x) => x.slice(0, 10) > hoy && x.slice(0, 10) <= masDias(hoy, 7) && !debe.includes(x))
    if (faltan.length) mal.push(`${h.nombre}: no abre ${texto(faltan)}`)
    if (sobran.length) mal.push(`${h.nombre}: abre de más ${texto(sobran)}`)
  }
  return mal
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { GHL_TOKEN: token, GHL_LOCATION_ID: lugar } = process.env, arg = (x: string) => process.argv.find((a) => a.startsWith(`--${x}=`))?.slice(x.length + 3) ?? null
  if (!token || !lugar) { console.error('Faltan GHL_TOKEN y GHL_LOCATION_ID.'); process.exit(1) }
  const ghl = crearGhl({ token, lugar }), r = await revisa(ghl), n = (x: number, uno: string, varios: string) => `${x} ${x === 1 ? uno : varios}`
  console.log(`Ya hay ${n(r.hay.campos, 'campo', 'campos')}, ${n(r.hay.valores, 'valor', 'valores')} y ${n(r.hay.etiquetas, 'etiqueta', 'etiquetas')}.`)
  console.log(`Calendarios: ${r.hay.clases.join(', ') || 'ninguno'}\nProductos: ${r.hay.planes.join(', ') || 'ninguno'}\nAutomatizaciones: ${r.hay.automatizaciones?.join(', ') ?? 'no se pueden leer'}\nEquipo: ${r.hay.equipo.map((u) => `${u.nombre} (${u.papel}, ${u.id})`).join(', ') || 'sin datos'}`)
  for (const a of r.avisos) console.log('AVISO    ' + a)
  const f = r.falta, total = f.campos.length + f.valores.length + f.etiquetas.length + f.horarios.length + f.agendas.length + f.planes.length
  console.log(`\nFalta crear: ${n(f.campos.length, 'campo', 'campos')}, ${n(f.valores.length, 'valor', 'valores')}, ${n(f.etiquetas.length, 'etiqueta', 'etiquetas')}, ${n(f.horarios.length, 'calendario', 'calendarios')}, ${n(f.agendas.length, 'horario de clases', 'horarios de clases')} y ${n(f.planes.length, 'plan', 'planes')}.`)
  if (process.argv.includes('--crea') && total) { const x = await crea(ghl, f, arg('coach') ?? (r.hay.equipo.length === 1 ? r.hay.equipo[0]!.id : null), console.log); console.log(`\n${n(x.creados, 'cosa creada', 'cosas creadas')}. ${x.fallas.length ? 'Fallas:\n- ' + x.fallas.join('\n- ') : 'Sin fallas.'}`) }
  if (process.argv.includes('--precios')) { const m = await cuadraPrecios(ghl, true), queda = await cuadraPrecios(ghl); console.log(m.length ? `\nCambiados:\n- ${m.join('\n- ')}` : '\nLos precios ya cuadran.'); console.log(queda.length ? `No quedaron:\n- ${queda.join('\n- ')}` : 'Leídos de regreso: cuadran con la app.') }
  if (process.argv.includes('--horarios')) { const m = await compruebaHorarios(ghl, new Date()); console.log(m.length ? 'Horarios que no cuadran:\n- ' + m.join('\n- ') : 'Los horarios cuadran con el de la semana.') }
}
