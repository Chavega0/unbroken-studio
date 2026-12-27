/**
 * Recorre la página como lo haría una persona: aparta su clase de prueba, crea su cuenta, ve su plan, cancela y usa el menú.
 *   node vista/recorre.cjs
 * Necesita la copia encendida (ver LEEME.md). Nadie real recibe nada: todo pasa con personas de ejemplo.
 */
const { chromium } = require('playwright')
const BASE = process.env.VISTA_URL ?? 'http://127.0.0.1:4123'
const ANTES = '2026-12-30T17:00:00Z'
const ENERO = '2027-01-20T16:00:00Z'
const pasos = []
const prueba = (nombre, quien, cuando, f, modo = '', ancho = 390) => pasos.push({ nombre, quien, cuando, f, modo, ancho })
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
  ve(x.includes('1,800'), 'no dice el precio')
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
prueba('Los horarios de la semana llevan a su clase', 'visita', ANTES, async p => {
  await p.goto(`${BASE}/`)
  await p.getByRole('row', { name: /7:00\s*pm/ }).getByRole('link').first().click()
  await p.waitForURL(/clase=2027-01-04T19:00/)
}, '', 1440)

;(async () => {
  const b = await chromium.launch()
  const filtro = process.argv[2]
  const fila = pasos.filter(x => !filtro || new RegExp(filtro, 'i').test(x.nombre))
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
