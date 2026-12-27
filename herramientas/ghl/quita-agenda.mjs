// Quita solo el horario «Clases UBKN» que esta sesión creó por error hace unos minutos.
const L = process.argv[2], U = process.argv[3], R = 'https://services.leadconnectorhq.com', h = { authorization: 'Bearer proxy-injected', version: '2021-07-28', accept: 'application/json' }
const j = async (p, m = 'GET') => { const r = await fetch(R + p, { method: m, headers: h }); return { s: r.status, j: await r.json().catch(() => null) } }
const cals = (await j(`/calendars/?locationId=${L}`)).j.calendars.filter((c) => c.calendarType === 'class_booking').map((c) => c.id)
const l = (await j(`/calendars/schedules/search?locationId=${L}&userId=${U}`)).j.schedules
console.log('antes', l.map((s) => `${s.name}: ${s.calendarIds.length}`).join(' | '))
const x = l.filter((s) => s.name === 'Clases UBKN' && Date.now() - Date.parse(s.dateAdded) < 60 * 60e3 && s.calendarIds.every((c) => cals.includes(c)))
if (x.length !== 1) { console.log('no es el esperado, no toco nada', x.length); process.exit(1) }
console.log('quitado', (await j(`/calendars/schedules/${x[0].id}`, 'DELETE')).s)
console.log('después', (await j(`/calendars/schedules/search?locationId=${L}&userId=${U}`)).j.schedules.map((s) => `${s.name}: ${s.calendarIds.length} (${JSON.stringify(s.rules.map((r) => r.day.slice(0, 3) + r.intervals.map((i) => i.from + '-' + i.to)))})`).join(' | '))
