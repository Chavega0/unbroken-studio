/**
 * Fotografía la página con personas de ejemplo y avisa de errores, textos en inglés y cosas que se salen de la pantalla.
 *   node vista/mira.cjs <carpeta de salida> [filtro]
 * Necesita la copia encendida: npx nuxt dev --port 4123, dentro de la carpeta que armó arma.mjs.
 */
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const [salida = 'fotos', filtro = '', anchos = '390,1440'] = process.argv.slice(2)
const BASE = process.env.VISTA_URL ?? 'http://127.0.0.1:4123'
const ESCALA = Number(process.env.ESCALA ?? 1)
const LETRAS = process.env.LETRAS ?? path.join(__dirname, '../../app/node_modules/@fontsource-variable')
const ANTES = '2026-12-30T17:00:00Z'
const ENERO = '2027-01-20T16:00:00Z'
const CASOS = [
  ['inicio', '/', 'visita', ANTES],
  ['quienes', '/quienes-somos', 'visita', ANTES],
  ['agenda', '/agenda', 'visita', ANTES],
  ['agenda-nueva', '/agenda', 'nueva', ANTES],
  ['agenda-apartada', '/agenda', 'apartada', ANTES],
  ['agenda-tomada', '/agenda', 'tomada', '2027-01-08T16:00:00Z'],
  ['agenda-socio', '/agenda', 'socio', ENERO],
  ['agenda-kids', '/agenda', 'kids', ENERO],
  ['prueba', '/clase-de-prueba', 'visita', ANTES],
  ['prueba-elige', '/clase-de-prueba?clase=2027-01-05T19:00#aparta', 'visita', ANTES],
  ['prueba-nueva', '/clase-de-prueba?clase=2027-01-06T19:00#aparta', 'nueva', ANTES],
  ['prueba-apartada', '/clase-de-prueba', 'apartada', ANTES],
  ['prueba-tomada', '/clase-de-prueba', 'tomada', '2027-01-08T16:00:00Z'],
  ['prueba-nollego', '/clase-de-prueba', 'no_llego', '2027-01-08T16:00:00Z'],
  ['prueba-socio', '/clase-de-prueba', 'socio', ENERO],
  ['prueba-ventana', '/clase-de-prueba', 'nueva', ANTES, 'ventana'],
  ['prueba-cerrado', '/clase-de-prueba', 'nueva', ANTES, 'cerrado'],
  ['prueba-llena', '/clase-de-prueba', 'nueva', ANTES, 'llena'],
  ['kids', '/kids', 'visita', ANTES],
  ['kids-nueva', '/kids', 'nueva', ANTES],
  ['planes', '/planes', 'visita', ANTES],
  ['2x1', '/2x1', 'visita', ANTES],
  ['fundador', '/socio-fundador', 'visita', ANTES],
  ['fundador-cerrado', '/socio-fundador', 'visita', '2027-02-03T16:00:00Z'],
  ['promociones', '/promociones', 'visita', ANTES],
  ['tienda', '/tienda', 'visita', ANTES],
  ['contacto', '/contacto', 'visita', ANTES],
  ['cuenta-visita', '/cuenta', 'visita', ANTES],
  ['cuenta-nueva', '/cuenta', 'nueva', ANTES],
  ['cuenta-socio', '/cuenta', 'socio', ENERO],
  ['cuenta-kids', '/cuenta', 'kids', ENERO],
  ['cuenta-porregistrar', '/cuenta', 'porregistrar', ENERO],
  ['cuenta-error', '/cuenta', 'socio', ENERO, 'error'],
  ['entrar', '/sign-in', 'visita', ANTES],
  ['crear', '/sign-up?redirect=%2Fclase-de-prueba%3Fclase%3D2027-01-05T07%3A00%23aparta', 'visita', ANTES],
  ['olvide', '/forgot-password', 'visita', ANTES],
  ['otra-clave', '/reset-password', 'visita', ANTES],
  ['otra-clave-liga', '/reset-password?userId=x&token=y', 'visita', ANTES],
  ['privacidad', '/legal/privacy-policy', 'visita', ANTES],
  ['terminos', '/legal/terms-of-service', 'visita', ANTES],
  ['soporte', '/soporte', 'visita', ANTES],
  ['borrar', '/borrar-cuenta', 'visita', ANTES],
  ['account', '/account', 'socio', ENERO],
  ['no-existe', '/no-existe', 'visita', ANTES],
]
const INGLES = /\b(loading|sign in|sign up|sign out|password|try again|retry|close|submit|cancel|continue|email|account|settings|something went wrong|page not found|no results|book|undefined|null|NaN|Invalid Date)\b/i

const css = nombre => ['normal'].map(s => `@font-face{font-family:'${nombre}';font-style:${s};font-weight:100 900;font-display:block;src:url(https://fonts.gstatic.com/${nombre.toLowerCase()}.woff2) format('woff2')}`).join('')
const letra = n => fs.readFileSync(path.join(LETRAS, `${n}/files/${n}-latin-wght-normal.woff2`))

;(async () => {
  fs.mkdirSync(salida, { recursive: true })
  const b = await chromium.launch()
  const casos = CASOS.filter(c => !filtro || new RegExp(filtro).test(c[0])).flatMap(c => anchos.split(',').map(a => [...c.slice(0, 4), c[4] ?? '', Number(a)]))
  const avisos = []
  async function foto([nombre, ruta, quien, cuando, modo, ancho]) {
    const c = await b.newContext({ viewport: { width: ancho, height: ancho < 700 ? 844 : 900 }, deviceScaleFactor: ESCALA, locale: 'es-MX', timezoneId: 'America/Mexico_City', reducedMotion: 'reduce', hasTouch: ancho < 700, isMobile: ancho < 700 })
    const p = await c.newPage()
    const di = x => avisos.push(`${nombre}@${ancho}: ${x}`)
    await c.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: css('Inter') + css('Montserrat') }))
    await c.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: letra(r.request().url().includes('montserrat') ? 'montserrat' : 'inter') }))
    p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/Failed to load resource: the server responded with a status of 404/.test(m.text())) di(`[${m.type()}] ${m.text().slice(0, 260)}`) })
    p.on('pageerror', e => di(`[falla] ${e.message.slice(0, 260)}`))
    await p.addInitScript(x => localStorage.setItem('vista', x), JSON.stringify({ quien, modo }))
    await p.clock.setFixedTime(new Date(cuando))
    try {
      await p.goto(BASE + ruta, { waitUntil: 'load', timeout: 60000 })
      await p.waitForSelector('main, h1', { timeout: 30000 })
      await p.waitForTimeout(1300)
      await p.evaluate(() => document.fonts.ready)
      const r = await p.evaluate(() => {
        const w = document.documentElement.clientWidth
        const fuera = [...document.querySelectorAll('body *')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.height && (q.right > w + 1 || q.left < -1) && getComputedStyle(e).position !== 'fixed' && !e.closest('.sr-only,[aria-hidden=true]') }).slice(0, 3).map(e => `${e.tagName}.${String(e.className).slice(0, 60)}`)
        const chicos = [...document.querySelectorAll('main a, main button, header a, header button')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.height < 40 && !e.closest('p') && !e.closest('.sr-only') && getComputedStyle(e).position !== 'absolute' }).slice(0, 4).map(e => `${e.textContent.trim().slice(0, 30)} ${Math.round(e.getBoundingClientRect().height)}px`)
        return { ancho: document.documentElement.scrollWidth, w, fuera, chicos, texto: document.body.innerText, titulo: document.title, h1: document.querySelectorAll('h1').length, enlaces: [...document.querySelectorAll('a[href^="/"]')].map(a => a.getAttribute('href')) }
      })
      if (r.ancho > r.w) di(`se sale de la pantalla: ${r.ancho} de ${r.w}`)
      if (r.fuera.length) di(`elementos fuera: ${r.fuera.join(' | ')}`)
      if (r.chicos.length && ancho < 700) di(`botones chicos: ${r.chicos.join(' | ')}`)
      if (r.h1 !== 1) di(`${r.h1} títulos principales`)
      const ing = r.texto.split('\n').filter(l => INGLES.test(l)).slice(0, 4)
      if (ing.length) di(`en inglés: ${ing.join(' | ')}`)
      if (process.env.ENLACES) for (const e of r.enlaces) avisos.push(`liga ${e.split(/[?#]/)[0]}`)
      await p.screenshot({ path: path.join(salida, `${nombre}-${ancho}.png`), fullPage: true })
    } catch (e) { di(`[no abrió] ${e.message.slice(0, 200)}`) }
    await c.close()
  }
  const fila = [...casos]
  await Promise.all(Array.from({ length: 4 }, async () => { for (let x; (x = fila.shift());) await foto(x) }))
  await b.close()
  console.log([...new Set(avisos)].sort().join('\n') || 'sin avisos')
  console.log(`${casos.length} fotos en ${salida}`)
})()
