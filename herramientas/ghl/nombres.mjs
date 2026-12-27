// Solo lectura: nombres de lo que ya existe. Nada de clientes.
const lugar = process.argv[2], raiz = 'https://services.leadconnectorhq.com'
const pide = async (ruta) => { const r = await fetch(raiz + ruta, { headers: { authorization: 'Bearer proxy-injected', version: '2021-07-28', accept: 'application/json' }, signal: AbortSignal.timeout(30000) }); return r.ok ? r.json() : { error: r.status, m: (await r.text()).slice(0, 200) } }
const [c, t, k, u] = await Promise.all([pide(`/locations/${lugar}/customFields`), pide(`/locations/${lugar}/tags`), pide(`/calendars/?locationId=${lugar}`), pide(`/users/?locationId=${lugar}`)])
console.log('CAMPOS', (c.customFields ?? [c]).map((x) => [x.name, x.dataType, x.fieldKey, x.model]))
console.log('ETIQUETAS', (t.tags ?? [t]).map((x) => x.name))
console.log('CALENDARIOS', (k.calendars ?? [k]).map((x) => ({ id: x.id, name: x.name, tipo: x.calendarType, activo: x.isActive, dura: [x.slotDuration, x.slotDurationUnit], cupo: x.appointmentPerSlot ?? x.appoinmentPerSlot, equipo: x.teamMembers?.length, widget: x.widgetSlug })))
console.log('EQUIPO', (u.users ?? [u]).map((x) => ({ id: x.id, rol: x.roles?.role, tipo: x.roles?.type, nombre: x.firstName ?? x.name })))
