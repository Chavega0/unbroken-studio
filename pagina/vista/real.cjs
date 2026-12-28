/**
 * Prueba la página tal como la armó Go High Level, con su código de verdad y un portal de ejemplo que contesta en su lugar.
 *   node baja-armada.mjs                       baja la última versión armada a pagina/armada
 *   node vista/real.cjs [carpeta] [filtro]     recorre las páginas y las reservas
 * Nada sale de esta computadora: ninguna llamada llega a la cuenta real.
 * Ve sola si la página armada tiene cuentas y fecha de apertura, y corre los recorridos que le tocan.
 */
const http = require('http')
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')
const cerrada = require('./cerrada.cjs')

const RAIZ = path.resolve(process.argv[2] || path.join(__dirname, '../armada'))
const FILTRO = process.argv[3] ?? ''
const FOTOS = process.env.FOTOS ?? ''
const ANTES = '2026-12-30T17:00:00Z'
const ENERO = '2027-01-20T16:00:00Z'
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.txt': 'text/plain' }

/** Cada dirección recibe su index.html o, si no existe, el 200.html, igual que en internet. */
const servidor = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0])
  for (const c of [p, path.join(p, 'index.html'), '/200.html']) {
    const f = path.join(RAIZ, c)
    if (f.startsWith(RAIZ) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] ?? 'application/octet-stream' })
      return fs.createReadStream(f).pipe(r)
    }
  }
  r.writeHead(404)
  r.end()
})

const dos = n => String(n).padStart(2, '0')
const local = (dia, h) => `2027-01-${dos(dia)}T${dos(h)}:00:00-06:00`
/** Una cita como la guarda Go High Level. */
const cita = (dia, h, appointmentStatus = 'confirmed', cal = 'cal-t') => ({ id: `ev-${dia}-${h}`, eventId: `ev-${dia}-${h}`, title: 'Clase', calendarId: cal, locationId: 'loc', contactId: 'con', appointmentStatus, startTime: local(dia, h), endTime: local(dia, h + 1) })
const CALENDARIOS = [
  { id: 'cal-m', name: 'UBKN 12 · Mañanas', dias: [1, 2, 3, 4, 5], horas: [7, 8] },
  { id: 'cal-t', name: 'UBKN 12 · Tardes', dias: [1, 2, 3, 4, 5], horas: [18, 19, 20] },
  { id: 'cal-s', name: 'UBKN 12 · Sábado', dias: [6], horas: [10] },
  { id: 'cal-k', name: 'UBKN Kids', dias: [1, 2, 3, 4], horas: [17] },
  { id: 'cal-r', name: 'Running club', dias: [6], horas: [8] },
]
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url')
const llave = `${b64({ alg: 'none' })}.${b64({ exp: Math.floor(Date.UTC(2028, 0, 1) / 1000) })}.x`

const pasos = []
/** `con` dice cuándo le toca: con la fecha de apertura puesta, sin ella, con cuentas, sin cuentas o siempre. */
let con = 'fecha'
const prueba = (nombre, opciones, f) => pasos.push({ nombre, f, con: 'fecha', cuando: ANTES, entro: true, citas: [], nativa: true, falla: 0, lento: 0, ancho: 390, marca: {}, ...opciones })
const ve = (cond, que) => { if (!cond) throw new Error(que) }

prueba('Todas las páginas abren con su título y sin errores', { con: 'siempre', entro: false }, async x => {
  const titulos = new Map()
  const TODAS = ['/', '/quienes-somos', '/agenda', '/clase-de-prueba', '/kids', '/planes', '/2x1', '/socio-fundador', '/promociones', '/tienda', '/contacto', '/cuenta', '/soporte', '/borrar-cuenta', '/sign-in', '/sign-up', '/forgot-password', '/legal/privacy-policy', '/legal/terms-of-service']
  for (const r of [...(con === 'cerrada' ? cerrada.ABIERTAS : TODAS), '/no-existe']) {
    await x.abre(r)
    await x.p.locator('h1').first().waitFor()
    const titulo = await x.p.title()
    ve(/Unbroken Studio|UBKN/.test(titulo), `${r} no tiene título: «${titulo}»`)
    ve((await x.p.locator('html').getAttribute('lang')) === 'es-MX', `${r} no dice que está en español`)
    const otra = [...titulos].find(([, t]) => t === titulo)
    ve(!otra, `${r} y ${otra?.[0]} tienen el mismo título: «${titulo}»`)
    titulos.set(r, titulo)
  }
  // Nuxt anota en la consola toda dirección que no existe: es lo esperado en la última.
  x.fallas.splice(0, x.fallas.length, ...x.fallas.filter(f => !/NUXT_E1005/.test(f)))
})
prueba('El color y el nombre del portal no cambian la página', { con: 'siempre', entro: false, marca: { brandColor1: '#ff00aa', brandColor2: '#00ffaa', portalBannerText: 'OTRO NOMBRE' } }, async x => {
  await x.abre('/planes')
  await x.p.locator('h1').first().waitFor()
  ve(!/OTRO NOMBRE/.test(await x.p.title()), `el título cambió a «${await x.p.title()}»`)
  const colores = await x.p.evaluate(() => [...new Set([...document.querySelectorAll('body *')].flatMap(e => { const s = getComputedStyle(e); return [s.color, s.backgroundColor, s.borderTopColor] }))])
  ve(!colores.some(c => /255, 0, 170|0, 255, 170/.test(c)), 'aparece el color del portal')
})
prueba('De visita a clase apartada, creando su cuenta', { entro: false }, async x => {
  await x.abre('/')
  await x.p.getByRole('link', { name: 'Agenda tu primera clase' }).first().click()
  await x.p.getByRole('button', { name: 'martes 5 de enero' }).click()
  await x.p.getByRole('button', { name: /^6:00/ }).click()
  await x.p.getByRole('button', { name: /Apartar martes 5, 6:00/ }).click()
  await x.p.waitForURL(/sign-up/)
  await x.p.getByLabel('Tu nombre').fill('Leo Ejemplo')
  await x.p.getByLabel('Correo').fill('leo@example.com')
  await x.p.getByLabel('Contraseña').fill('Hoy1gano!')
  await x.p.getByRole('button', { name: 'Continuar' }).click()
  const codigo = x.p.locator('input[autocomplete="one-time-code"], [data-slot=input-otp] input, input[inputmode=numeric]').first()
  await codigo.waitFor()
  await codigo.click()
  await x.p.keyboard.type('111111')
  const manda = x.p.getByRole('button', { name: /Crear mi cuenta|Confirmar|Verificar/ })
  if (await manda.count()) await manda.first().click()
  await x.p.waitForTimeout(700)
  ve(!/Invalid|went wrong/i.test(await x.texto()), 'el código malo sale en inglés')
  await codigo.click()
  for (let i = 0; i < 6; i++) await x.p.keyboard.press('Backspace')
  await x.p.keyboard.type('123456')
  if (await manda.count()) await manda.first().click()
  await x.p.waitForURL(/clase-de-prueba\?clase=/)
  await x.p.getByLabel('Tu WhatsApp').fill('55 1234 5678')
  await x.p.getByRole('button', { name: /Apartar martes 5, 6:00/ }).click()
  await x.t('Tu lugar está apartado')
  ve(x.pidio.find(q => q.ruta.endsWith('/bookings'))?.cuerpo.startTime === local(5, 18), 'apartó otra hora')
})
prueba('Entra con contraseña mala y luego bien', { con: 'cuentas', entro: false }, async x => {
  await x.abre('/sign-in')
  await x.p.getByLabel('Correo').fill('sofia@example.com')
  await x.p.getByLabel('Contraseña').fill('mal')
  await x.p.getByRole('button', { name: 'Entrar' }).click()
  await x.p.waitForTimeout(900)
  ve(!/Invalid|credentials/i.test(await x.texto()), `en inglés: ${(await x.texto()).slice(0, 300)}`)
  await x.p.getByLabel('Contraseña').fill('Hoy1gano!')
  await x.p.getByRole('button', { name: 'Entrar' }).click()
  await x.p.waitForURL(/cuenta/)
  await x.t('Hola, Sofía.')
})
prueba('Cuenta nueva aparta su clase de prueba', {}, async x => {
  await x.abre('/clase-de-prueba?clase=2027-01-06T19:00#aparta')
  await x.p.getByLabel('Tu WhatsApp').fill('55 1234 5678')
  await x.p.getByRole('button', { name: /Apartar miércoles 6/ }).click()
  await x.t('Tu lugar está apartado')
  await x.t('Miércoles 6 de enero, 7:00 pm')
  const r = x.pidio.find(q => q.metodo === 'POST' && q.ruta.endsWith('/bookings'))
  ve(r?.ruta.includes('/cal-t/') && r.cuerpo.startTime === local(6, 19), JSON.stringify(r))
})
prueba('Un doble toque aparta una sola vez', {}, async x => {
  await x.abre('/clase-de-prueba?clase=2027-01-06T19:00#aparta')
  await x.p.getByLabel('Tu WhatsApp').fill('55 1234 5678')
  await x.p.getByRole('button', { name: /Apartar miércoles 6/ }).dblclick()
  await x.t('Tu lugar está apartado')
  ve(x.pidio.filter(q => q.metodo === 'POST' && q.ruta.endsWith('/bookings')).length === 1, 'mandó dos reservas')
})
prueba('Quien ya apartó no puede apartar otra prueba', { citas: [cita(6, 19)] }, async x => {
  await x.abre('/clase-de-prueba?clase=2027-01-07T19:00#aparta')
  await x.t('Tu lugar está apartado')
  ve(!(await x.p.getByRole('button', { name: /^Apartar/ }).count()), 'deja apartar otra')
})
prueba('Socio aparta desde la agenda y ve su lugar', { cuando: ENERO, citas: [cita(18, 19, 'showed'), cita(19, 19, 'showed')] }, async x => {
  await x.abre('/agenda')
  await x.p.getByRole('button', { name: 'jueves 21 de enero' }).click()
  await x.p.getByRole('listitem').filter({ hasText: '6:00' }).getByRole('button', { name: /Apartar/ }).click()
  await x.t('Tu lugar')
  const r = x.pidio.find(q => q.metodo === 'POST' && q.ruta.endsWith('/bookings'))
  ve(r?.cuerpo.startTime === local(21, 18), JSON.stringify(r))
})
prueba('Libera su lugar', { citas: [cita(6, 19)] }, async x => {
  await x.abre('/clase-de-prueba')
  await x.p.getByRole('button', { name: 'Cambiar o cancelar' }).click()
  await x.p.getByRole('button', { name: 'Liberar mi lugar' }).click()
  await x.t('Elige tu día y tu hora')
  ve(x.pidio.some(q => q.ruta.endsWith('/ev-6-19/cancel')), 'no canceló la cita correcta')
})
prueba('Solo cuenta la asistencia que se registró', { con: 'cuentas', cuando: ENERO, citas: [cita(18, 19, 'showed'), cita(19, 19, 'confirmed'), cita(13, 19, 'noshow'), cita(21, 19)] }, async x => {
  await x.abre('/cuenta')
  await x.t('1 de 5 corazones esta semana')
  await x.t('Por registrar')
  ve(/\b12\s*HITs/.test(await x.texto()), 'no dice 12 HITs')
})
prueba('Sin reserva dentro de la página, abre la ventana de Go High Level', { nativa: false }, async x => {
  await x.abre('/clase-de-prueba?clase=2027-01-06T19:00#aparta')
  const [ventana] = await Promise.all([x.c.waitForEvent('page'), x.p.getByRole('button', { name: /Apartar/ }).click()])
  await ventana.waitForURL(/widget\/booking\/cal-t/, { waitUntil: 'commit' })
})
for (const [codigo, dice] of [[409, /se está guardando/], [500, /No se pudo apartar/], [403, /recepción/]]) prueba(`Si Go High Level contesta ${codigo}, lo explica en español`, { falla: codigo }, async x => {
  await x.abre('/clase-de-prueba?clase=2027-01-06T19:00#aparta')
  await x.p.getByLabel('Tu WhatsApp').fill('55 1234 5678')
  await x.p.getByRole('button', { name: /Apartar miércoles 6/ }).click()
  for (let i = 0; i < 40 && !dice.test(await x.texto()); i++) await x.p.waitForTimeout(150)
  ve(dice.test(await x.texto()), (await x.texto()).slice(0, 600))
})

prueba('Sin fecha: crea su cuenta y sabe cuándo abre', { con: 'sin', entro: false }, async x => {
  await x.abre('/')
  await x.t('Abrimos en enero de 2027.')
  await x.p.getByRole('main').getByRole('link', { name: 'Agenda tu primera clase' }).first().click()
  await x.p.getByRole('link', { name: 'Crear mi cuenta' }).click()
  await x.p.waitForURL(/sign-up/)
  await x.p.getByLabel('Tu nombre').fill('Leo Ejemplo')
  await x.p.getByLabel('Correo').fill('leo@example.com')
  await x.p.getByLabel('Contraseña').fill('Hoy1gano!')
  await x.p.getByRole('button', { name: 'Continuar' }).click()
  const codigo = x.p.locator('input[autocomplete="one-time-code"], [data-slot=input-otp] input, input[inputmode=numeric]').first()
  await codigo.waitFor()
  await codigo.click()
  await x.p.keyboard.type('123456')
  const manda = x.p.getByRole('button', { name: /Crear mi cuenta|Confirmar|Verificar/ })
  if (await manda.count()) await manda.first().click()
  await x.p.waitForURL(/clase-de-prueba/)
  await x.t('Tu cuenta está lista')
  await x.p.getByRole('main').getByRole('link', { name: 'Ver las clases' }).click()
  await x.t('Clases de la semana')
})
for (const entro of [false, true]) for (const ancho of [390, 1440]) prueba(`Sin fecha: ninguna página ofrece horas (${entro ? 'con cuenta' : 'visita'}, ${ancho})`, { con: 'sin', entro, ancho }, async x => {
  for (const ruta of ['/', '/agenda', '/clase-de-prueba', '/kids', '/planes', '/2x1', '/socio-fundador', '/promociones', '/tienda', '/contacto', '/soporte', '/cuenta', '/quienes-somos']) {
    await x.abre(ruta)
    await x.p.locator('main h1').first().waitFor()
    await x.p.waitForTimeout(400)
    const malo = /Aparta tu lugar|(Conoce|Quiero) (tu|mi) primera|Elige (tu|su) día|\bApartar\b|4 de enero|Invalid|undefined|null/.exec(await x.texto())
    ve(!malo && !(await x.p.locator('a[href*="clase="]').count()), `${ruta} ofrece horas: «${malo?.[0] ?? 'una liga'}»`)
  }
})
prueba('Sin fecha: quien ya tiene su lugar lo ve', { con: 'sin', citas: [cita(6, 19)] }, async x => {
  await x.abre('/clase-de-prueba')
  await x.t('Tu lugar está apartado')
  await x.t('Miércoles 6 de enero, 7:00 pm')
})

prueba('Mientras carga se ve el logo sobre negro', { con: 'siempre', entro: false, lento: 1500 }, async x => {
  await x.p.goto('about:blank')
  const cargo = x.abre('/')
  cargo.catch(() => {})
  const carga = x.p.locator('.kernel-loading-surface')
  await carga.waitFor()
  await x.p.waitForTimeout(400)
  const e = await carga.evaluate(n => { const s = getComputedStyle(n), c = getComputedStyle(n.querySelector('#kernel-loading')); return { fondo: s.backgroundColor, logo: s.backgroundImage.startsWith('url("data:image/svg+xml'), circulo: c.borderTopColor } })
  ve(e.fondo === 'rgb(22, 22, 22)' && e.logo && e.circulo === 'rgb(255, 255, 255)', `la pantalla de carga es ${JSON.stringify(e)}`)
  await cargo
  await x.p.locator('main h1').first().waitFor()
  await carga.waitFor({ state: 'detached' })
})

/** Mientras no hay cuentas, la página solo lee: no manda nada de quien la visita. */
const sinCuentas = (nombre, f, opciones = {}) => prueba(`Sin cuentas: ${nombre}`, { con: 'cerrada', entro: false, ...opciones }, async x => {
  await f(x.p, x.abre, x.t)
  const mando = x.pidio.find(q => q.metodo !== 'GET')
  ve(!mando, `mandó ${mando?.metodo} ${mando?.ruta}`)
})
for (const entro of [false, true]) for (const ancho of [390, 1440]) sinCuentas(`ninguna página pide datos (${entro ? 'con sesión' : 'visita'}, ${ancho})`, cerrada.noPide, { entro, ancho })
sinCuentas('los precios son los de hoy', cerrada.precios)
sinCuentas('las páginas de cuenta llevan a otra', cerrada.llevan)
sinCuentas('toda liga abre una página que existe', cerrada.ligas, { ancho: 1440 })
sinCuentas('de la portada a cómo llegar', cerrada.camino)
sinCuentas('el menú del celular no lleva a cuentas', cerrada.menu)
for (const ancho of [390, 1440]) sinCuentas(`doce golpes al costal llenan un corazón (${ancho})`, cerrada.costal, { ancho })

async function corre(b, puerto, { nombre, f, cuando, entro, citas, nativa, falla, lento, ancho, marca, callado }) {
  const base = `http://127.0.0.1:${puerto}`
  const c = await b.newContext({ viewport: { width: ancho, height: 844 }, locale: 'es-MX', timezoneId: 'America/Mexico_City', hasTouch: ancho < 700, isMobile: ancho < 700 })
  if (entro) await c.addCookies([{ name: 'catv2', value: Buffer.from(JSON.stringify({ token: llave, refreshToken: llave, userId: 'usr', contactId: 'con', locationId: 'loc' })).toString('base64'), url: base }])
  const pidio = [], fallas = [], nuevas = []
  let suyas = [...citas]
  await c.routeWebSocket(/.*/, w => w.close())
  await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, async r => {
    if (lento) await new Promise(listo => setTimeout(listo, lento))
    const q = r.request(), u = new URL(q.url())
    const cab = { 'access-control-allow-origin': base, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': q.headers()['access-control-request-headers'] ?? '*', 'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE' }
    const da = (x, status = 200) => r.fulfill({ status, headers: cab, contentType: 'application/json', body: JSON.stringify(x) })
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cab })
    if (!/leadconnectorhq|msgsndr/.test(u.host)) return r.abort()
    const ruta = u.pathname.replace('/clientportal-middleware', '')
    let cuerpo = null
    try { cuerpo = q.postDataJSON() } catch { /* sin cuerpo */ }
    pidio.push({ metodo: q.method(), ruta, busca: u.search, cuerpo })
    if (ruta.endsWith('/bootstrap')) return da({ portalSettings: { locationId: 'loc', currencyCode: 'MXN', currencySymbol: '$', subDomain: '', customDomain: '', languagePreferenceBuilder: 'es', authV2Enabled: true, branding: marca, portalBannerText: marca.portalBannerText, locationPermissions: { appointmentsEnabled: true } }, publishedExperience: null })
    if (/\/users\/(usr|con)$/.test(ruta)) return da({ _id: 'usr', contactId: 'con', email: 'sofia@example.com', fullName: 'Sofía Ejemplo', timeZone: 'America/Mexico_City', languagePreference: 'es' })
    if (ruta.endsWith('/calendars')) return da({ calendars: CALENDARIOS.map(({ id, name }) => ({ id, name, description: '' })) })
    if (ruta.endsWith('/free-slots')) {
      if (!nativa) return da({ message: 'Not found' }, 404)
      const cal = CALENDARIOS.find(k => ruta.includes(`/${k.id}/`)), slots = {}
      for (let t = Number(u.searchParams.get('startDate')); t < Number(u.searchParams.get('endDate')); t += 864e5) {
        const d = new Date(t - 216e5), dia = d.getUTCDay()
        if (cal.dias.includes(dia)) slots[d.toISOString().slice(0, 10)] = cal.horas.map(h => `${d.toISOString().slice(0, 10)}T${dos(h)}:00:00-06:00`)
      }
      return da({ slots })
    }
    if (ruta.endsWith('/appointments') && q.method() === 'POST') return da({ appointments: suyas, total: suyas.length })
    if (ruta.endsWith('/bookings') && q.method() === 'POST') {
      if (falla) return da(falla === 403 ? { code: 'ACCESS_REQUIRED' } : { message: 'x' }, falla)
      const id = `nueva-${suyas.length}`
      suyas.push({ ...cita(1, 1), id, eventId: id, calendarId: CALENDARIOS.find(k => ruta.includes(`/${k.id}/`)).id, startTime: cuerpo.startTime, endTime: new Date(new Date(cuerpo.startTime).getTime() + 36e5).toISOString() })
      return da({ appointmentId: id, calendarId: '', startTime: cuerpo.startTime, status: 'confirmed' })
    }
    if (/\/appointments\/[^/]+\/cancel$/.test(ruta)) {
      const id = ruta.split('/').at(-2)
      suyas = suyas.map(x => (x.id === id ? { ...x, appointmentStatus: 'cancelled' } : x))
      return da({ appointmentId: id, status: 'cancelled' })
    }
    if (ruta.includes('/statuses/')) return da({ statuses: [] })
    const adentro = { token: llave, refreshToken: llave, userId: 'usr', contactId: 'con', locationId: 'loc', email: cuerpo?.email ?? '' }
    if (ruta.endsWith('/otps/loc/send')) return da({ otpToken: 'ficha', isNewUser: true })
    if (ruta.endsWith('/auth/signup')) return cuerpo.otp === 123456 ? da(adentro) : da({ message: 'Invalid OTP' }, 400)
    if (ruta.endsWith('/auth/login/email')) return cuerpo.password === 'Hoy1gano!' ? da(adentro) : da({ message: 'Invalid credentials' }, 401)
    nuevas.push(`${q.method()} ${ruta}${u.search}`)
    return da({})
  })
  const p = await c.newPage()
  p.setDefaultTimeout(9000)
  p.on('pageerror', e => fallas.push(e.message))
  p.on('console', m => { if (m.type() === 'error' && !/WebSocket|\[Sockets\]|Failed to load resource|Login failed/.test(m.text())) fallas.push(m.text()) })
  await p.clock.setFixedTime(new Date(cuando))
  const texto = async () => (await p.locator('body').innerText()).replace(/\u00a0/g, ' ')
  const t = async que => {
    for (let i = 0; i < 40; i++) { if ((await texto()).includes(que)) return; await p.waitForTimeout(150) }
    throw new Error(`no aparece «${que}»: ${(await texto()).slice(0, 400)}`)
  }
  try {
    await f({ p, c, pidio, fallas, t, texto, abre: ruta => p.goto(base + ruta) })
    ve(!fallas.length, `errores: ${fallas.slice(0, 2).join(' | ').slice(0, 400)}`)
    if (callado) return 0
    console.log(`bien  ${nombre}`)
    if (process.env.LLAMADAS) console.log(pidio.filter(q => q.metodo !== 'GET').map(q => `      ${q.metodo} ${q.ruta} ${JSON.stringify(q.cuerpo).slice(0, 260)}`).join('\n'))
    if (process.env.LLAMADAS) console.log([...new Set(nuevas)].map(n => `      sin respuesta de ejemplo: ${n}`).join('\n'))
    return 0
  } catch (e) {
    console.log(`MAL   ${nombre}\n      ${String(e.message).slice(0, 700)}`)
    if (FOTOS) await p.screenshot({ path: path.join(FOTOS, `real-mal-${pasos.findIndex(x => x.nombre === nombre)}.png`) }).catch(() => {})
    return 1
  } finally {
    await c.close()
  }
}

;(async () => {
  await new Promise(listo => servidor.listen(0, '127.0.0.1', listo))
  const b = await chromium.launch()
  prueba('Ver si tiene cuentas y fecha de apertura', { con: 'nunca', entro: false, callado: true }, async x => {
    await x.abre('/agenda')
    await x.p.locator('main h1').first().waitFor()
    if (/Clases de la semana/.test(await x.p.locator('main h1').first().innerText())) con = (await x.p.getByRole('link', { name: 'Entrar' }).count()) ? 'sin' : 'cerrada'
  })
  if (await corre(b, servidor.address().port, pasos.at(-1))) process.exit(1)
  console.log({ fecha: 'La página armada tiene fecha de apertura.', sin: 'La página armada no tiene fecha de apertura.', cerrada: 'La página armada no tiene cuentas.' }[con])
  const fila = pasos.filter(x => ['siempre', con, con === 'cerrada' ? '' : 'cuentas'].includes(x.con) && (!FILTRO || new RegExp(FILTRO, 'i').test(x.nombre))), total = fila.length
  let mal = 0
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let x; (x = fila.shift());) {
      const fallo = await corre(b, servidor.address().port, x)
      mal += fallo
    }
  }))
  await b.close()
  servidor.close()
  console.log(`${total - mal} de ${total} bien`)
  process.exitCode = mal ? 1 : 0
})()
