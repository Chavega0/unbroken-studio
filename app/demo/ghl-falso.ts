// Un Go High Level de mentira, con las mismas rutas y respuestas. Sirve para el ejemplo dentro de la app y para las pruebas.
import { CAMPOS, llaveDe } from '../compartido/campos.ts'
import { diaSemana, fechaDe, horaDe, instante, masDias } from '../compartido/fechas.ts'
import type { Pide } from '../servidor/ghl.ts'

type Obj = Record<string, any>
export interface Falso {
  pide: Pide; contactos: Map<string, Obj>; citas: Map<string, Obj>; calendarios: Obj[]; campos: Obj[]; valores: Obj[]; usuarios: Obj[]; etiquetas: string[]; productos: Obj[]; precios: Obj[]; flujos: Obj[]; agendas: Obj[]
  suscripciones: Obj[]; transacciones: Obj[]; correos: Obj[]; tareas: Obj[]; notas: Obj[]; archivos: Map<string, Blob>; pedidos: { metodo: string; ruta: string }[]
  /** Para probar qué pasa cuando Go High Level falla. */
  falla: ((metodo: string, ruta: string) => number | null) | null
  id(): string; campoId(nombre: keyof typeof CAMPOS): string; pon(contacto: string, campos: Partial<Record<keyof typeof CAMPOS, unknown>>): void
}
const LUGAR = 'LUGARdePRUEBA0000001'
const conZona = (d: Date) => new Date(d.getTime() - 6 * 3600e3).toISOString().slice(0, 19) + '-06:00'

export function ghlFalso(ahora: () => Date, lugar = LUGAR): Falso {
  let n = 0
  const id = () => 'x' + (++n).toString(36).padStart(4, '0') + 'AbCdEfGhIjKlMno'
  const f: Falso = {
    pide: null as never, contactos: new Map(), citas: new Map(), calendarios: [], usuarios: [], etiquetas: [], productos: [], precios: [], flujos: [], agendas: [], suscripciones: [], transacciones: [], correos: [], tareas: [], notas: [], archivos: new Map(), pedidos: [], falla: null, id,
    campos: Object.values(CAMPOS).map(([name, dataType], position) => ({ id: id(), name, fieldKey: 'contact.' + llaveDe(name), dataType, position, model: 'contact', locationId: lugar })), valores: [],
    campoId: (k) => f.campos.find((c) => c.name === CAMPOS[k][0])!.id,
    pon(c, x) { const k = f.contactos.get(c)!; for (const [a, v] of Object.entries(x)) { const i = f.campoId(a as keyof typeof CAMPOS); k.customFields = k.customFields.filter((y: Obj) => y.id !== i); if (v !== null && v !== '') k.customFields.push({ id: i, value: v }) } },
  }
  const si = (cuerpo: unknown, status = 200) => new Response(JSON.stringify(cuerpo), { status, headers: { 'content-type': 'application/json' } })
  const no = (status: number, message: string, mas: Obj = {}) => si({ statusCode: status, message, error: status === 401 ? 'Unauthorized' : 'Bad Request', ...mas }, status)
  const cuenta = (e: Obj) => !['cancelled', 'invalid', 'noshow'].includes(e.appointmentStatus)
  const enLugar = (cal: string, inicia: number) => [...f.citas.values()].filter((e) => e.calendarId === cal && Date.parse(e.startTime) === inicia && cuenta(e)).length
  /** Los horarios abiertos de un calendario, haya o no lugar. */
  function horarios(cal: Obj, desde: number, hasta: number) {
    const r: Date[] = [], cerrados: string[] = cal.cerrados ?? [], DIA = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    // Como en la cuenta de verdad: si el calendario tiene su propio horario, ese manda. Si no, abre a sus horas, pero solo de lunes a viernes.
    const suyos = f.agendas.filter((a) => a.userId === cal.teamMembers?.[0]?.userId && a.calendarIds.includes(cal.id)), a = (x: string) => { const [h, m] = x.split(':').map(Number) as [number, number]; return { h, m } }
    const abiertas: Obj[] = suyos.length ? suyos.flatMap((s) => s.rules.map((x: Obj) => ({ daysOfTheWeek: [DIA.indexOf(x.day)], hours: x.intervals.map((y: Obj) => ({ openHour: a(y.from).h, openMinute: a(y.from).m, closeHour: a(y.to).h, closeMinute: a(y.to).m })) }))) : cal.openHours.map((o: Obj) => ({ ...o, daysOfTheWeek: o.daysOfTheWeek.filter((d: number) => d > 0 && d < 6) }))
    for (let d = fechaDe(new Date(desde)); instante(d, '00:00').getTime() < hasta; d = masDias(d, 1)) {
      if (cerrados.includes(d)) continue
      for (const o of abiertas) if (o.daysOfTheWeek.includes(diaSemana(d) % 7)) for (const h of o.hours as Obj[]) for (let m = h.openHour * 60 + h.openMinute; m + 60 <= h.closeHour * 60 + h.closeMinute; m += 60) {
        const t = instante(d, `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
        if (t.getTime() >= desde && t.getTime() < hasta) r.push(t)
      }
    }
    return r
  }
  const libre = (cal: Obj, t: Date) => t.getTime() > ahora().getTime() && enLugar(cal.id, t.getTime()) < cal.appointmentPerSlot
  const campos = (k: Obj, lista: Obj[] = []) => { for (const c of lista) { const v = c.fieldValue; k.customFields = k.customFields.filter((x: Obj) => x.id !== c.id); if (v !== null && v !== '' && v !== undefined) k.customFields.push({ id: c.id, value: f.campos.find((x) => x.id === c.id)?.dataType === 'NUMERICAL' ? Number(v) : v }) } }
  const repetido = (x: Obj, menos?: string) => [...f.contactos.values()].find((k) => k.id !== menos && ((x.email && k.email === String(x.email).toLowerCase()) || (x.phone && k.phone === x.phone)))
  function cambia(k: Obj, x: Obj) {
    for (const c of ['firstName', 'lastName', 'phone', 'assignedTo', 'source']) if (x[c] !== undefined) { if (x[c] === null) delete k[c]; else k[c] = x[c] }
    if (x.email !== undefined) { if (x.email === null) delete k.email; else k.email = String(x.email).toLowerCase() }
    if (x.tags) k.tags = x.tags.map((t: string) => t.toLowerCase())
    campos(k, x.customFields); k.dateUpdated = ahora().toISOString()
  }
  const cita = (e: Obj) => ({ ...e })

  f.pide = async (url, o) => {
    const u = new URL(url), metodo = o.method ?? 'GET', p = decodeURIComponent(u.pathname), q = u.searchParams, b: Obj = typeof o.body === 'string' ? JSON.parse(o.body) : {}, t = ahora().getTime()
    f.pedidos.push({ metodo, ruta: p })
    const malo = f.falla?.(metodo, p)
    if (malo) return no(malo, malo === 429 ? 'Too Many Requests' : 'Falla de prueba')
    const h = new Headers(o.headers)
    if (!/^Bearer .+/.test(h.get('authorization') ?? '') || h.get('version') !== (p.startsWith('/workflows') ? 'v3' : '2021-07-28')) return no(401, 'Invalid JWT')
    const en = (m: string, r: RegExp) => (metodo === m ? r.exec(p) : null)
    let m: RegExpExecArray | null

    if (en('GET', /^\/contacts\/search\/duplicate$/)) { const k = repetido({ email: q.get('email'), phone: q.get('number') }); return si({ contact: k ?? null }) }
    if (en('POST', /^\/contacts\/search$/)) {
      const pasa = (k: Obj, x: Obj): boolean => x.group ? (x.group === 'OR' ? x.filters.some((y: Obj) => pasa(k, y)) : x.filters.every((y: Obj) => pasa(k, y))) : x.field === 'tags' ? k.tags.includes(x.value) : x.field.startsWith('customFields.') ? k.customFields.some((c: Obj) => c.id === x.field.slice(13) && c.value === x.value) : false
      const todos = [...f.contactos.values()].filter((k) => b.filters.every((x: Obj) => pasa(k, x))), i = b.searchAfter?.length ? todos.findIndex((k) => k.id === b.searchAfter[1]) + 1 : 0
      return si({ contacts: todos.slice(i, i + b.pageLimit).map((k) => ({ ...k, searchAfter: [1, k.id] })), total: todos.length })
    }
    if (en('POST', /^\/contacts\/$/)) {
      const y = repetido(b); if (y) return no(400, 'This location does not allow duplicated contacts.', { meta: { contactId: y.id, matchingField: 'email' } })
      if (b.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return no(422, 'email must be an email')
      const k: Obj = { id: id(), locationId: lugar, dateAdded: ahora().toISOString(), tags: [], customFields: [] }; cambia(k, b); f.contactos.set(k.id, k); return si({ contact: { ...k, deleted: false } }, 201)
    }
    if ((m = en('GET', /^\/contacts\/([\w-]+)\/appointments$/))) {
      if (!f.contactos.has(m[1]!)) return no(400, 'Contact not found')
      // Go High Level manda aquí la hora del estudio, sin zona.
      return si({ events: [...f.citas.values()].filter((e) => e.contactId === m![1]).map((e) => { const l = (x: string) => `${fechaDe(x)} ${horaDe(x)}:00`; return { ...cita(e), startTime: l(e.startTime), endTime: l(e.endTime) } }) })
    }
    if ((m = en('POST', /^\/contacts\/([\w-]+)\/tasks$/))) { const x = { id: id(), contactId: m[1], ...b }; f.tareas.push(x); return si({ task: x }, 201) }
    if ((m = en('POST', /^\/contacts\/([\w-]+)\/notes$/))) { const x = { id: id(), contactId: m[1], ...b, dateAdded: ahora().toISOString() }; f.notas.push(x); return si({ note: x }, 201) }
    if ((m = /^\/contacts\/([\w-]+)\/tags$/.exec(p))) {
      const k = f.contactos.get(m[1]!); if (!k) return no(400, 'Contact not found')
      const l = b.tags.map((x: string) => x.trim().toLowerCase())
      if (metodo === 'POST') { const nuevas = l.filter((x: string) => !k.tags.includes(x)); k.tags = [...k.tags, ...nuevas]; return si({ tags: k.tags, tagsAdded: nuevas }, 201) }
      const fuera = l.filter((x: string) => k.tags.includes(x)); k.tags = k.tags.filter((x: string) => !l.includes(x)); return si({ tags: k.tags, tagsRemoved: fuera })
    }
    if ((m = /^\/contacts\/([\w-]+)$/.exec(p))) {
      const k = f.contactos.get(m[1]!); if (!k) return no(400, 'Contact not found')
      if (metodo === 'GET') return si({ contact: k })
      if (metodo === 'DELETE') { f.contactos.delete(k.id); return si({ succeded: true, succeeded: true }) }
      const y = repetido(b, k.id); if (y) return no(400, 'This location does not allow duplicated contacts.')
      cambia(k, b); return si({ succeded: true, succeeded: true, contact: k })
    }

    if (en('GET', /^\/calendars\/$/)) return si({ calendars: f.calendarios.filter((c) => c.isActive || q.get('showDrafted') === 'true').map(({ cerrados: _, ...c }) => c) })
    if ((m = en('GET', /^\/calendars\/([\w-]+)\/free-slots$/))) {
      const cal = f.calendarios.find((c) => c.id === m![1]); if (!cal) return no(400, 'Calendar not found')
      const r: Obj = {}; for (const x of horarios(cal, Number(q.get('startDate')), Number(q.get('endDate')))) if (libre(cal, x)) (r[fechaDe(x)] ??= { slots: [] }).slots.push(conZona(x))
      return si({ ...r, traceId: 'prueba' })
    }
    if (en('GET', /^\/calendars\/events$/)) { const a = Number(q.get('startTime')), z = Number(q.get('endTime')); return si({ events: [...f.citas.values()].filter((e) => e.calendarId === q.get('calendarId') && Date.parse(e.startTime) >= a && Date.parse(e.startTime) < z).map(cita) }) }
    if (en('POST', /^\/calendars\/events\/appointments$/)) {
      const cal = f.calendarios.find((c) => c.id === b.calendarId), x = new Date(b.startTime); if (!cal) return no(400, 'Calendar not found')
      if (!f.contactos.has(b.contactId)) return no(400, 'Contact not found')
      if (!b.ignoreFreeSlotValidation && !(horarios(cal, x.getTime(), x.getTime() + 1).length && libre(cal, x))) return no(400, 'The slot you have selected is no longer available.')
      const e = { id: id(), title: b.title ?? '', calendarId: cal.id, locationId: lugar, contactId: b.contactId, groupId: '', appointmentStatus: b.appointmentStatus ?? 'confirmed', assignedUserId: cal.teamMembers[0]?.userId ?? '', users: [], startTime: conZona(x), endTime: conZona(new Date(b.endTime ?? x.getTime() + 36e5)), dateAdded: ahora().toISOString(), dateUpdated: ahora().toISOString() }
      f.citas.set(e.id, e); const { groupId: _g, users: _u, ...r } = e; return si(r)
    }
    if ((m = en('PUT', /^\/calendars\/events\/appointments\/([\w-]+)$/))) { const e = f.citas.get(m[1]!); if (!e) return no(400, 'Event not found'); if (b.appointmentStatus) e.appointmentStatus = b.appointmentStatus; e.dateUpdated = new Date(t).toISOString(); const { groupId: _g, users: _u, ...r } = e; return si(r) }
    if (en('POST', /^\/calendars\/$/)) {
      // Así responde la cuenta de verdad, aunque su documentación enseñe varios días juntos.
      const malo = (b.openHours as Obj[] ?? []).findIndex((o) => o.daysOfTheWeek?.length !== 1); if (malo >= 0) return no(422, `openHours.${malo}.must be a valid day of week`)
      if (['class_booking', 'round_robin', 'collective', 'personal'].includes(b.calendarType) && !b.teamMembers?.length) return no(422, 'teamMembers must contain at least 1 elements')
      const c = { id: id(), enableClientPortalBooking: false, ...b }; f.calendarios.push(c); return si({ calendar: c })
    }
    if ((m = en('PUT', /^\/calendars\/([\w-]+)$/))) {
      // También así responde la de verdad: borra openHours si no viene, y si viene le quita al calendario su horario de clases.
      const c = f.calendarios.find((x) => x.id === m![1]); if (!c) return no(400, 'Calendar not found')
      if (b.openHours) for (const a of f.agendas) a.calendarIds = a.calendarIds.filter((x: string) => x !== c.id)
      Object.assign(c, { openHours: [] }, b); return si({ calendar: c })
    }
    if (en('GET', /^\/calendars\/schedules\/search$/)) return si({ schedules: f.agendas.filter((a) => a.userId === q.get('userId')).map((a) => ({ locationId: lugar, timezone: 'America/Mexico_City', deleted: false, dateAdded: ahora().toISOString(), dateUpdated: ahora().toISOString(), ...a })) })
    if (en('POST', /^\/calendars\/schedules$/)) { const x = { id: id(), calendarIds: [], ...b }; f.agendas.push(x); return si({ schedule: { deleted: false, dateAdded: ahora().toISOString(), dateUpdated: ahora().toISOString(), ...x } }, 201) }
    if (en('GET', /^\/users\/$/)) return si({ users: f.usuarios })
    if (en('GET', /^\/products\/$/)) return si({ products: f.productos, total: [{ total: f.productos.length }] })
    if (en('POST', /^\/products\/$/)) { const x = { _id: id(), ...b, createdAt: ahora().toISOString(), updatedAt: ahora().toISOString() }; f.productos.push(x); return si(x, 201) }
    if ((m = en('GET', /^\/products\/([\w-]+)\/price$/))) { const l = f.precios.filter((x) => x.product === m![1]); return si({ prices: l, total: l.length }) }
    if ((m = en('POST', /^\/products\/([\w-]+)\/price$/))) { const x = { _id: id(), product: m[1], ...b }; f.precios.push(x); return si(x, 201) }
    if ((m = en('PUT', /^\/products\/([\w-]+)\/price\/([\w-]+)$/))) { const x = f.precios.find((y) => y.product === m![1] && y._id === m![2]); return x ? si(Object.assign(x, b)) : no(404, 'Price not found') }
    if ((m = en('PUT', /^\/products\/([\w-]+)$/))) { const x = f.productos.find((y) => y._id === m![1]); return x ? si(Object.assign(x, b)) : no(404, 'Product not found') }
    if (en('POST', /^\/workflows\/search$/)) return si({ total: f.flujos.length, count: f.flujos.length, offset: 0, workflows: f.flujos.map(({ id: i, name, status }) => ({ id: i, name, status })) })
    if ((m = en('GET', /^\/users\/([\w-]+)$/))) { const x = f.usuarios.find((y) => y.id === m![1]); return x ? si(x) : no(400, 'User not found') }

    if ((m = /^\/locations\/[\w-]+\/(customFields|customValues|tags)$/.exec(p))) {
      const que = m[1]!, lista = que === 'customFields' ? f.campos : f.valores
      if (b.acceptedFormat?.some((x: string) => !['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png', '.gif', '.csv', '.xlsx', '.xls', 'all'].includes(x))) return no(400, 'acceptedFormat invalid.')
      if (que === 'tags') { if (metodo === 'GET') return si({ tags: f.etiquetas.map((name) => ({ id: 'e' + name, name, locationId: lugar })) }); f.etiquetas.push(b.name); return si({ tag: { id: 'e' + b.name, name: b.name, locationId: lugar } }, 201) }
      if (metodo === 'GET') return si({ [que]: lista })
      const x = que === 'customFields' ? { id: id(), name: b.name, fieldKey: 'contact.' + llaveDe(b.name), dataType: b.dataType, position: lista.length, model: 'contact', locationId: lugar } : { id: id(), name: b.name, fieldKey: `{{ custom_values.${llaveDe(b.name)} }}`, value: b.value ?? '', locationId: lugar }
      lista.push(x); return si({ [que.slice(0, -1)]: x }, 201)
    }
    if (en('GET', /^\/payments\/subscriptions$/)) { const x = f.suscripciones.filter((s) => s.contactId === q.get('contactId')); return si({ data: x, totalCount: x.length }) }
    if (en('GET', /^\/payments\/transactions$/)) { const x = f.transacciones.filter((s) => s.contactId === q.get('contactId')); return si({ data: x, totalCount: x.length }) }
    if (en('POST', /^\/conversations\/messages$/)) { f.correos.push(b); return si({ conversationId: id(), messageId: id(), emailMessageId: id() }, 201) }
    if (en('POST', /^\/forms\/upload-custom-files$/)) {
      const k = f.contactos.get(q.get('contactId')!); if (!k) return no(400, 'Contact not found')
      for (const [nombre, v] of (o.body as FormData).entries()) {
        const [campo, uuid] = [nombre.slice(0, nombre.indexOf('_')), nombre.slice(nombre.indexOf('_') + 1)], blob = v as File, d = id()
        f.archivos.set(d, blob)
        const antes = k.customFields.find((c: Obj) => c.id === campo)?.value ?? {}
        campos(k, [{ id: campo, fieldValue: { ...antes, [uuid]: { meta: { fieldname: campo, originalname: blob.name, encoding: '7bit', mimetype: blob.type, size: blob.size, uuid }, url: `https://services.leadconnectorhq.com/documents/download/${d}`, documentId: d } } }])
      }
      return si({ contact: k })
    }
    if ((m = en('GET', /^\/documents\/download\/([\w-]+)$/))) { const x = f.archivos.get(m[1]!); return x ? new Response(x, { headers: { 'content-type': x.type } }) : no(404, 'Not found') }
    return no(404, `Cannot ${metodo} ${p}`)
  }
  return f
}

const abre = (dias: number[], horas: string[]) => dias.length ? [{ daysOfTheWeek: dias, hours: horas.map((h) => { const [a, b] = h.split(':').map(Number) as [number, number]; return { openHour: a, openMinute: b, closeHour: a + 1, closeMinute: b } }) }] : []
/** El estudio armado: coaches, horario y ajustes, como queda después de «npm run prepara». */
export function conEstudio(f: Falso, lugar = LUGAR) {
  const coach = (id: string, firstName: string) => { f.usuarios.push({ id, name: firstName + ' Coach', firstName, lastName: 'Coach', email: `${id}@example.com` }); return id }
  const gael = coach('coachGael0001', 'Gael'), nadia = coach('coachNadia001', 'Nadia'), entre = [1, 2, 3, 4, 5]
  const cal = (id: string, name: string, quien: string, asientos: number, openHours: Obj[]) => f.calendarios.push({ id, name, locationId: lugar, calendarType: 'class_booking', isActive: true, teamMembers: [{ userId: quien, priority: 0.5, isPrimary: true }], slotDuration: 60, slotDurationUnit: 'mins', slotInterval: 60, slotIntervalUnit: 'mins', appointmentPerSlot: asientos, openHours })
  cal('calMananas0001', 'UBKN 12 · Gael', gael, 16, abre(entre, ['7:00', '8:00']))
  cal('calTardes00001', 'UBKN 12 · Nadia', nadia, 16, [...abre(entre, ['18:00', '19:00', '20:00']), ...abre([6], ['10:00'])])
  cal('calKids0000001', 'UBKN Kids', nadia, 12, abre([1, 2, 3, 4], ['17:00']))
  cal('calCorrer00001', 'Running club', gael, 40, abre([6], ['8:00']))
  const DIA = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], dos = (n: number) => String(n).padStart(2, '0')
  for (const c of f.calendarios) f.agendas.push({ id: f.id(), name: c.name, userId: c.teamMembers[0].userId, calendarIds: [c.id], timezone: 'America/Mexico_City', rules: c.openHours.flatMap((o: Obj) => o.daysOfTheWeek.map((d: number) => ({ type: 'wday', day: DIA[d], intervals: o.hours.map((h: Obj) => ({ from: `${dos(h.openHour)}:${dos(h.openMinute)}`, to: `${dos(h.closeHour)}:${dos(h.closeMinute)}` })) }))) })
  for (const [name, value] of Object.entries({
    'App Código de entrada': 'GUARDIA', 'App WhatsApp': '55 1234 5678', 'App Tienda': 'https://example.com/tienda', 'App Página': 'https://example.com', 'App Cambiar tarjeta': '',
    'App Apertura de cartas': '2027-11-20', 'App Días cerrados': '', 'App Fundador hasta': '2027-01-31', 'App Fundador lugares': '50',
    'App Liga Élite': 'https://example.com/pago/elite', 'App Liga Fundador': 'https://example.com/pago/fundador', 'App Liga Comercial': 'https://example.com/pago/comercial', 'App Liga 2x1': 'https://example.com/pago/2x1', 'App Liga Kids': 'https://example.com/pago/kids',
  })) f.valores.push({ id: f.id(), name, fieldKey: `{{ custom_values.${llaveDe(name)} }}`, value, locationId: lugar })
  return { gael, nadia }
}
