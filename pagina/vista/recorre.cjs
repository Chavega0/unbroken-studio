/**
 * Recorre la página como lo haría una persona: aparta su clase de prueba, crea su cuenta, ve su plan, cancela y usa el menú.
 *   node vista/recorre.cjs
 * Necesita la copia encendida (ver LEEME.md). Nadie real recibe nada: todo pasa con personas de ejemplo.
 * Ve sola si la copia tiene cuentas y fecha de apertura, y corre los recorridos que le tocan.
 */
const { chromium } = require('playwright')
const cerrada = require('./cerrada.cjs')
const BASE = process.env.VISTA_URL ?? 'http://127.0.0.1:4123'
const ANTES = '2026-12-30T17:00:00Z'
const ENERO = '2027-01-20T16:00:00Z'
const pasos = []
const prueba = (nombre, quien, cuando, f, modo = '', ancho = 390) => pasos.push({ nombre, quien, cuando, f, modo, ancho, con: 'fecha' })
/** Recorridos de la página cuando todavía no hay fecha de apertura. */
const sinFecha = (nombre, quien, f, ancho = 390) => pasos.push({ nombre: `Sin fecha: ${nombre}`, quien, cuando: ANTES, f, modo: '', ancho, con: 'sin' })
/** Recorridos de la página mientras no se pueden crear cuentas. */
const sinCuentas = (nombre, quien, f, ancho = 390) => pasos.push({ nombre: `Sin cuentas: ${nombre}`, quien, cuando: ANTES, f: (p, t) => f(p, ruta => p.goto(BASE + ruta), t), modo: '', ancho, con: 'cerrada' })
/** Los que se prueban igual con fecha o sin ella. */
const SIEMPRE = /calendario a la hora|contraseña mala|Ve su plan|Guarda su nombre|Cierra sesión|El menú del celular|Las preguntas|Una liga a la misma/
const SIEMPRE_SIN_CUENTAS = /El menú del celular|Las preguntas|Una liga a la misma/
const ve = (cond, que) => { if (!cond) throw new Error(que) }

prueba('De visita a clase apartada, con cuenta nueva', 'visita', ANTES, async (p, t) => {
  await p.goto(`${BASE}/`)
  await p.getByRole('link', { name: 'Agenda tu primera clase' }).first().click()
  await p.waitForURL(/clase-de-prueba/)
  await p.getByRole('button', { name: 'martes 5 de enero' }).click()
  await p.getByRole('button', { name: /^6:00/ }).click()
  await p.getByRole('button', { name: /Apartar martes 5, 6:00/ }).click()
  await p.waitForURL(/sign-up/)
  await t('Para apartar tu lugar del martes 5, 6:00 pm.')
  await p.getByLabel('Tu nombre').fill('Leo Ejemplo')
  await p.getByLabel('Correo').fill('leo@ejemplo.mx')
  await p.getByLabel('Contraseña').fill('corta')
  await p.getByRole('button', { name: 'Continuar' }).click()
  ve((await p.locator('[role=alert], [data-slot=form-message], .text-destructive').allInnerTexts()).join(' ').length > 5, 'no avisa de la contraseña corta')
  await p.getByLabel('Contraseña').fill('Hoy1gano!')
  await p.getByRole('button', { name: 'Continuar' }).click()
  await p.locator('input[autocomplete="one-time-code"], [data-slot=input-otp] input, input[inputmode=numeric]').first().waitFor()
  const codigo = p.locator('input[autocomplete="one-time-code"], [data-slot=input-otp] input, input[inputmode=numeric]').first()
  await codigo.click()
  await p.keyboard.type('000000')
  const manda = p.getByRole('button', { name: /Crear mi cuenta|Confirmar|Continuar|Verificar/ })
  if (await manda.count()) await manda.first().click()
  await p.waitForTimeout(700)
  const malo = await p.locator('body').innerText()
  ve(!/Invalid/i.test(malo), 'el código malo sale en inglés')
  await codigo.click()
  for (let i = 0; i < 6; i++) await p.keyboard.press('Backspace')
  await p.keyboard.type('123456')
  if (await manda.count()) await manda.first().click()
  await p.waitForURL(/clase-de-prueba\?clase=/)
  await p.getByRole('button', { name: /Apartar martes 5, 6:00/ }).waitFor()
  await p.getByLabel('Tu WhatsApp').fill('55 12')
  await p.getByRole('button', { name: /Apartar martes 5, 6:00/ }).click()
  await t('Escribe tus diez dígitos.')
  await p.getByLabel('Tu WhatsApp').fill('55 1234 5678')
  await p.getByText('Mejorar mi condición').click()
  await p.getByRole('button', { name: /Apartar martes 5, 6:00/ }).click()
  await t('Tu lugar está apartado')
  await t('Martes 5 de enero, 6:00 pm')
  const r = await p.evaluate(() => window.__reserva)
  ve(r.calendarId === 'cal-2' && r.startTime === '2027-01-05T18:00:00-06:00', `apartó otra clase: ${JSON.stringify(r)}`)
  ve(/condición/i.test(JSON.stringify(r.options)), 'no guardó la meta')
  await p.getByRole('button', { name: /Guardar en mi calendario/ }).or(p.getByRole('link', { name: /Guardar en mi calendario/ })).first().waitFor()
})
prueba('La clase se guarda en el calendario a la hora correcta', 'apartada', ANTES, async p => {
  await p.goto(`${BASE}/clase-de-prueba`)
  const u = new URL(await p.getByRole('link', { name: 'Guardar en mi calendario' }).getAttribute('href'))
  ve(u.searchParams.get('dates') === '20270106T010000Z/20270106T020000Z', u.searchParams.get('dates'))
  ve(/División del Norte 3396/.test(u.searchParams.get('location')), 'sin dirección')
})
prueba('Cambiar la clase de prueba', 'apartada', ANTES, async (p, t) => {
  await p.goto(`${BASE}/clase-de-prueba`)
  await p.getByRole('button', { name: 'Cambiar o cancelar' }).click()
  await t('¿Liberamos tu lugar?')
  await p.getByRole('button', { name: 'Liberar mi lugar' }).click()
  await t('Elige tu día y tu hora')
})
prueba('Entrar con contraseña mala y luego bien', 'visita', ANTES, async (p, t) => {
  await p.goto(`${BASE}/sign-in`)
  await p.getByLabel('Correo').fill('sofia@ejemplo.mx')
  await p.getByLabel('Contraseña').fill('mal')
  await p.getByRole('button', { name: 'Entrar' }).click()
  await p.waitForTimeout(600)
  const x = await p.locator('body').innerText()
  ve(!/Invalid|credentials/i.test(x) && /correo|contraseña/i.test(x), x.slice(0, 300))
  await p.getByLabel('Contraseña').fill('Hoy1gano!')
  await p.getByRole('button', { name: 'Entrar' }).click()
  await p.waitForURL(/cuenta/)
  await t('Hola, Sofía.')
})
prueba('Aparta una clase desde la agenda', 'socio', ENERO, async (p, t) => {
  await p.goto(`${BASE}/agenda`)
  await p.getByRole('button', { name: 'jueves 21 de enero' }).click()
  await p.getByRole('listitem').filter({ hasText: '6:00' }).getByRole('button', { name: /Apartar/ }).click()
  await t('Tu lugar')
  const r = await p.evaluate(() => window.__reserva)
  ve(r?.startTime === '2027-01-21T18:00:00-06:00', JSON.stringify(r))
})
prueba('Ve su plan con código y lo cancela', 'socio', ENERO, async (p, t) => {
  await p.goto(`${BASE}/cuenta`)
  await p.getByRole('button', { name: 'Mandar código' }).click()
  const c = p.locator('input[autocomplete="one-time-code"], [data-slot=input-otp] input, input[inputmode=numeric]').first()
  await c.waitFor()
  await c.click()
  await p.keyboard.type('123456')
  const b = p.getByRole('button', { name: 'Confirmar' })
  if (await b.count()) await b.first().click()
  await t('Plan Comercial')
  const x = await p.locator('main').innerText()
  ve(x.includes('1,799'), 'no dice el precio')
  await p.screenshot({ path: `${process.env.FOTOS ?? '.'}/plan-abierto.png`, fullPage: true })
  await p.getByRole('button', { name: 'Cancelar mi plan' }).click()
  await p.getByRole('alertdialog').getByRole('button', { name: 'Cancelar mi plan' }).click()
  await t('Cancelamos tu plan.')
  await t('Cancelado')
})
prueba('Guarda su nombre y su WhatsApp', 'socio', ENERO, async (p, t) => {
  await p.goto(`${BASE}/cuenta`)
  await p.getByLabel('Nombre').fill('Sofía de Prueba')
  await p.getByLabel('WhatsApp').fill('5512345678')
  await p.getByRole('button', { name: 'Guardar' }).click()
  await t('Hola, Sofía.')
  await p.waitForTimeout(700)
  ve(/guard/i.test(await p.locator('body').innerText()), 'no confirma que guardó')
})
prueba('Cierra sesión', 'socio', ENERO, async (p, t) => {
  await p.goto(`${BASE}/cuenta`)
  await p.getByRole('button', { name: 'Cerrar sesión' }).click()
  await p.getByRole('link', { name: 'Entrar' }).first().waitFor()
})
prueba('El menú del celular abre y lleva a cada página', 'visita', ANTES, async (p, t) => {
  await p.goto(`${BASE}/`)
  await p.getByRole('button', { name: /menú/i }).click()
  await p.waitForTimeout(400)
  await p.screenshot({ path: `${process.env.FOTOS ?? '.'}/menu.png` })
  await p.getByRole('dialog').getByRole('link', { name: 'Planes' }).click()
  await p.waitForURL(/planes/)
  await p.waitForTimeout(500)
  ve(!(await p.getByRole('dialog').count()), 'el menú se queda abierto')
})
prueba('Si apartar falla, lo dice y deja intentar', 'nueva', ANTES, async (p, t) => {
  await p.goto(`${BASE}/clase-de-prueba?clase=2027-01-06T19:00#aparta`)
  await p.getByLabel('Tu WhatsApp').fill('5512345678')
  await p.getByRole('button', { name: /Apartar miércoles 6/ }).click()
  await p.waitForTimeout(700)
  const x = await p.locator('body').innerText()
  ve(!/Something went wrong/.test(x) && /intent|otra|recepción/i.test(x), x.slice(0, 500))
}, 'falla')
prueba('Sin reserva propia, abre la ventana de Go High Level', 'nueva', ANTES, async (p, t) => {
  await p.goto(`${BASE}/clase-de-prueba?clase=2027-01-06T19:00#aparta`)
  await p.evaluate(() => addEventListener('vista-abre', e => { window.__abre = e.detail }))
  await p.getByRole('button', { name: /Apartar/ }).click()
  await p.waitForTimeout(500)
  ve((await p.evaluate(() => window.__abre)) === 'reserva cal-2', 'no abrió la ventana correcta')
}, 'ventana')
prueba('Las preguntas abren y cierran con teclado', 'visita', ANTES, async (p, t) => {
  await p.goto(`${BASE}/planes`)
  const b = p.getByRole('button', { name: '¿Cómo se cobra?' })
  await b.focus()
  await p.keyboard.press('Enter')
  ve((await b.getAttribute('aria-expanded')) === 'true', 'no abre')
})
prueba('Una liga a la misma página sube hasta arriba', 'visita', ANTES, async p => {
  // Con el reloj detenido, Vue descarta el segundo aviso de un mismo toque. Aquí el tiempo corre.
  await p.clock.setSystemTime(new Date(ANTES))
  for (const [ruta, liga] of [['/planes', 'Planes'], ['/agenda', 'Agenda'], ['/clase-de-prueba', /primera clase/]]) {
    await p.goto(BASE + ruta)
    const a = p.locator('footer').getByRole('link', { name: liga, exact: true }).first()
    await a.scrollIntoViewIfNeeded()
    ve((await p.evaluate(() => scrollY)) > 100, `${ruta}: no bajó`)
    await a.click()
    // Sube con un movimiento suave: en una página larga tarda casi un segundo.
    for (let i = 0; i < 30 && (await p.evaluate(() => scrollY)); i++) await p.waitForTimeout(100)
    ve((await p.evaluate(() => scrollY)) === 0, `${ruta}: la liga del pie no hace nada`)
  }
})
prueba('Los horarios de la semana llevan a su clase', 'visita', ANTES, async p => {
  await p.goto(`${BASE}/`)
  await p.getByRole('row', { name: /7:00\s*pm/ }).getByRole('link').first().click()
  await p.waitForURL(/clase=2027-01-04T19:00/)
}, '', 1440)

sinFecha('crea su cuenta y sabe cuándo abre', 'visita', async (p, t) => {
  await p.goto(`${BASE}/`)
  await t('Abrimos en enero de 2027.')
  await p.getByRole('main').getByRole('link', { name: 'Agenda tu primera clase' }).first().click()
  await p.waitForURL(/clase-de-prueba/)
  await t('En cuanto se pueda apartar, aquí eliges tu día y tu hora.')
  await p.getByRole('link', { name: 'Crear mi cuenta' }).click()
  await p.waitForURL(/sign-up/)
  await p.getByLabel('Tu nombre').fill('Leo Ejemplo')
  await p.getByLabel('Correo').fill('leo@ejemplo.mx')
  await p.getByLabel('Contraseña').fill('Hoy1gano!')
  await p.getByRole('button', { name: 'Continuar' }).click()
  const codigo = p.locator('input[autocomplete="one-time-code"], [data-slot=input-otp] input, input[inputmode=numeric]').first()
  await codigo.waitFor()
  await codigo.click()
  await p.keyboard.type('123456')
  const manda = p.getByRole('button', { name: /Crear mi cuenta|Confirmar|Continuar|Verificar/ })
  if (await manda.count()) await manda.first().click()
  await p.waitForURL(/clase-de-prueba/)
  await t('Tu cuenta está lista')
  await p.getByRole('main').getByRole('link', { name: 'Ver las clases' }).click()
  await p.waitForURL(/agenda/)
  await t('Clases de la semana')
})
for (const quien of ['visita', 'nueva', 'socio']) for (const ancho of [390, 1440]) sinFecha(`ninguna página ofrece horas (${quien}, ${ancho})`, quien, async p => {
  for (const ruta of ['/', '/agenda', '/clase-de-prueba', '/kids', '/planes', '/2x1', '/socio-fundador', '/promociones', '/tienda', '/contacto', '/soporte', '/cuenta', '/quienes-somos']) {
    await p.goto(BASE + ruta)
    await p.locator('main h1').first().waitFor()
    await p.waitForTimeout(500)
    const x = (await p.locator('body').innerText()).replace(/\u00a0/g, ' '), h = await p.locator('a[href*="clase="]').count()
    const malo = /Aparta tu lugar|(Conoce|Quiero) (tu|mi) primera|Elige (tu|su) día|\bApartar\b|4 de enero|Invalid|undefined|null/.exec(x)
    ve(!malo && !h, `${ruta}: «${malo?.[0] ?? `${h} ligas a una hora`}»`)
  }
}, ancho)

for (const quien of ['visita', 'socio']) for (const ancho of [390, 1440]) sinCuentas(`ninguna página pide datos (${quien}, ${ancho})`, quien, cerrada.noPide, ancho)
sinCuentas('los precios son los de hoy', 'visita', cerrada.precios)
sinCuentas('las páginas de cuenta llevan a otra', 'visita', cerrada.llevan)
sinCuentas('las páginas de cuenta llevan a otra, aunque ya haya entrado', 'socio', cerrada.llevan)
sinCuentas('toda liga abre una página que existe', 'visita', cerrada.ligas, 1440)
sinCuentas('de la portada a cómo llegar', 'visita', cerrada.camino)
sinCuentas('el menú del celular no lleva a cuentas', 'visita', cerrada.menu)
for (const ancho of [390, 1440]) sinCuentas(`doce golpes al costal llenan un corazón (${ancho})`, 'visita', cerrada.costal, ancho)

;(async () => {
  const b = await chromium.launch()
  const filtro = process.argv[2]
  const q = await b.newPage()
  await q.goto(`${BASE}/agenda`)
  await q.locator('main h1').first().waitFor({ timeout: 60000 })
  const con = !/Clases de la semana/.test(await q.locator('main h1').first().innerText()) ? 'fecha' : (await q.getByRole('link', { name: 'Entrar' }).count()) ? 'sin' : 'cerrada'
  await q.close()
  console.log({ fecha: 'La copia tiene fecha de apertura.', sin: 'La copia no tiene fecha de apertura.', cerrada: 'La copia no tiene cuentas.' }[con])
  const iguales = con === 'cerrada' ? SIEMPRE_SIN_CUENTAS : SIEMPRE
  const fila = pasos.filter(x => (x.con === con || iguales.test(x.nombre)) && (!filtro || new RegExp(filtro, 'i').test(x.nombre)))
  const total = fila.length
  let mal = 0
  async function uno({ nombre, quien, cuando, f, modo, ancho }) {
    const c = await b.newContext({ viewport: { width: ancho, height: 844 }, locale: 'es-MX', timezoneId: 'America/Mexico_City', acceptDownloads: true, hasTouch: ancho < 700, isMobile: ancho < 700 })
    const p = await c.newPage()
    p.setDefaultTimeout(9000)
    const fallas = []
    p.on('pageerror', e => fallas.push(e.message))
    p.on('console', m => { if (m.type() === 'error') fallas.push(m.text()) })
    await c.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort())
    await p.addInitScript(x => { if (!localStorage.getItem('vista')) localStorage.setItem('vista', x) }, JSON.stringify({ quien, modo }))
    await p.clock.setFixedTime(new Date(cuando))
    const plano = x => x.replace(/\u00a0/g, ' ')
    const t = async que => {
      for (let i = 0; i < 40; i++) { if (plano(await p.locator('body').innerText()).includes(que)) return; await p.waitForTimeout(150) }
      throw new Error(`no aparece «${que}»`)
    }
    try {
      await f(p, t)
      const raras = fallas.filter(x => !/Failed to load resource|ERR_FAILED/.test(x))
      ve(!raras.length, `errores: ${raras.slice(0, 2).join(' | ').slice(0, 300)}`)
      console.log(`bien  ${nombre}`)
    } catch (e) {
      mal++
      console.log(`MAL   ${nombre}\n      ${String(e.message).slice(0, 600)}`)
      await p.screenshot({ path: `${process.env.FOTOS ?? '.'}/mal-${mal}.png` }).catch(() => {})
    }
    await c.close()
  }
  await Promise.all(Array.from({ length: 4 }, async () => { for (let x; (x = fila.shift());) await uno(x) }))
  await b.close()
  console.log(`${total - mal} de ${total} bien`)
  process.exitCode = mal ? 1 : 0
})()
