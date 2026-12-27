// Lee de vuelta lo creado para la app (solo lectura, sin datos de clientes).
const L = process.argv[2], R = 'https://services.leadconnectorhq.com'
const g = async (p, v = '2021-07-28') => { const r = await fetch(R + p, { headers: { authorization: 'Bearer proxy-injected', version: v, accept: 'application/json' } }); const t = await r.text(); let j; try { j = JSON.parse(t) } catch { j = t } return { s: r.status, j } }
const [f, v, t, c, p] = await Promise.all([g(`/locations/${L}/customFields?model=contact`), g(`/locations/${L}/customValues`), g(`/locations/${L}/tags`), g(`/calendars/?locationId=${L}`), g(`/products/?locationId=${L}&limit=100`)])
console.log('CAMPOS'); for (const x of f.j.customFields.filter((x) => x.name.startsWith('App '))) console.log(' ', x.name, '|', x.fieldKey, '|', x.dataType, x.placeholder ? '| ' + x.placeholder : '', x.acceptedFormat ? JSON.stringify(x.acceptedFormat) : '', x.isMultipleFile ?? '', x.maxNumberOfFiles ?? x.maxFileLimit ?? '')
console.log('VALORES'); for (const x of v.j.customValues) console.log(' ', x.name, '|', x.fieldKey, '|', JSON.stringify(x.value))
console.log('ETIQUETAS', t.j.tags.map((x) => x.name).join(', '))
console.log('CALENDARIOS'); for (const x of c.j.calendars) { if (x.calendarType !== 'class_booking') continue
  const d = (await g(`/calendars/${x.id}`)).j.calendar, n = await g(`/calendars/${x.id}/notifications?isActive=true`)
  console.log(' ', d.name, d.id, '| activo', d.isActive, '| lugares', d.appointmentPerSlot ?? d.appoinmentPerSlot, '| dura', d.slotDuration, d.slotDurationUnit, '| cada', d.slotInterval, d.slotIntervalUnit, '| abre', d.allowBookingFor, d.allowBookingForUnit, '| título', d.eventTitle, '| confirma', d.autoConfirm, '| asigna', d.shouldAssignContactToTeamMember, '| enlace', d.widgetSlug ?? d.slug)
  console.log('     avisos', n.s, JSON.stringify(n.j).slice(0, 700)) }
console.log('PLANES'); for (const x of p.j.products) { const pr = (await g(`/products/${x._id}/price?locationId=${L}`)).j.prices; console.log(' ', x.name, '|', x.productType, '|', x.description, '|', pr.map((y) => `${y.name}: ${y.amount} ${y.currency} ${y.type} ${JSON.stringify(y.recurring ?? null)} inscripción ${y.setupFee ?? '-'}`).join(' ; ')) }
