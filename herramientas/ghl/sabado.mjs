// Solo lectura: por qué no abre el sábado.
const L = process.argv[2], R = 'https://services.leadconnectorhq.com'
const g = async (p) => { const r = await fetch(R + p, { headers: { authorization: 'Bearer proxy-injected', version: '2021-07-28', accept: 'application/json' } }); const t = await r.text(); let j; try { j = JSON.parse(t) } catch { j = t } return { s: r.status, j } }
const c = (await g(`/calendars/?locationId=${L}`)).j.calendars.filter((x) => x.calendarType === 'class_booking')
const de = Date.now(), dia = 864e5
for (const x of c) {
  const d = (await g(`/calendars/${x.id}`)).j.calendar
  console.log(d.name, '\n  horas', JSON.stringify(d.openHours), '\n  tipo', d.availabilityType, JSON.stringify(d.availabilities ?? null).slice(0, 200), 'antes', d.allowBookingAfter, d.allowBookingAfterUnit, 'hasta', d.allowBookingFor, d.allowBookingForUnit)
  for (const [n, q] of [['8 días', `startDate=${de}&endDate=${de + 8 * dia}`], ['8 días con zona', `startDate=${de}&endDate=${de + 8 * dia}&timezone=America/Mexico_City`], ['20 días', `startDate=${de}&endDate=${de + 20 * dia}&timezone=America/Mexico_City`]]) {
    const r = await g(`/calendars/${x.id}/free-slots?${q}`), k = Object.entries(r.j).filter(([a]) => /^\d{4}/.test(a)).map(([a, b]) => `${a}: ${b.slots.map((s) => s.slice(11, 16)).join(' ')}`)
    console.log('  ' + n, r.s, k.join(' | ') || JSON.stringify(r.j).slice(0, 200))
  }
}
