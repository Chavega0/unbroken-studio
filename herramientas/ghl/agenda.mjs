// Solo lectura: horario de la persona que quedó al frente (sin leer títulos ni contactos de sus eventos).
const L = process.argv[2], U = process.argv[3], R = 'https://services.leadconnectorhq.com'
const g = async (p, v = '2021-07-28') => { const r = await fetch(R + p, { headers: { authorization: 'Bearer proxy-injected', version: v, accept: 'application/json' } }); const t = await r.text(); let j; try { j = JSON.parse(t) } catch { j = t } return { s: r.status, j } }
const corta = (x) => JSON.stringify(x).slice(0, 1200), a = Date.now(), b = a + 15 * 864e5
for (const p of [`/calendars/schedules/search?locationId=${L}&userId=${U}`, `/calendars/schedules?locationId=${L}&userId=${U}`]) { const r = await g(p); console.log(p.replace(L, 'L').replace(U, 'U'), r.s, corta(r.j)) }
const bl = await g(`/calendars/blocked-slots?locationId=${L}&userId=${U}&startTime=${a}&endTime=${b}`); console.log('bloqueos', bl.s, Array.isArray(bl.j?.events) ? bl.j.events.map((e) => `${e.startTime} a ${e.endTime}`).join(' | ') || 'ninguno' : corta(bl.j))
const ev = await g(`/calendars/events?locationId=${L}&userId=${U}&startTime=${a}&endTime=${b}`); console.log('eventos', ev.s, Array.isArray(ev.j?.events) ? ev.j.events.length : corta(ev.j))
const us = await g(`/users/${U}`); console.log('persona', us.s, Object.keys(us.j).join(','))
