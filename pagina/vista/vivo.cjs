/**
 * Abre la página publicada en su dirección verdadera, como cualquier visita. Aquí nada es de ejemplo y nada se llena ni se manda.
 *   node vista/vivo.cjs                      recorre la página y dice qué encontró
 *   node vista/vivo.cjs foto /planes 390     toma una foto
 * Usa la dirección de pagina/direccion.txt, o la que se ponga en DIRECCION.
 * Corre en GitHub: Actions > Página publicada > Run workflow.
 */
const fs = require('fs')
const path = require('path')
const { NAVEGADOR = 'chromium', CANAL, GITHUB_ACTIONS, FOTOS_EN_AVISOS } = process.env
const pw = require(GITHUB_ACTIONS ? 'playwright-core' : 'playwright')
const cerrada = require('./cerrada.cjs')

const BASE = (process.env.DIRECCION || fs.readFileSync(path.join(__dirname, '../direccion.txt'), 'utf8')).trim().replace(/\/$/, '')
const SALIDA = path.join(process.cwd(), 'salida')
const CON_CUENTAS = ['/', '/quienes-somos', '/agenda', '/clase-de-prueba', '/kids', '/planes', '/2x1', '/socio-fundador', '/promociones', '/tienda', '/contacto', '/soporte', '/borrar-cuenta', '/sign-in', '/sign-up', '/legal/privacy-policy', '/legal/terms-of-service']
const ve = (cond, que) => { if (!cond) throw new Error(que) }
/** Los avisos de GitHub son públicos: ahí no va ningún identificador de la cuenta. */
const tapa = x => String(x).replace(/[0-9a-f]{8}-[0-9a-f-]{20,}|[A-Za-z0-9]{18,}/g, '…')
const aviso = (tipo, titulo, texto) => GITHUB_ACTIONS && console.log(`::${tipo} title=${titulo}::${texto.replace(/%/g, '%25').replace(/\r/g, '').replace(/\n/g, '%0A')}`)
const una = (b, ancho, escala = 1) => b.newContext({ viewport: { width: ancho, height: ancho < 700 ? 844 : 900 }, deviceScaleFactor: escala, locale: 'es-MX', timezoneId: 'America/Mexico_City', hasTouch: ancho < 700, isMobile: ancho < 700 })

async function lista(p) {
  await p.locator('main h1').first().waitFor()
  await p.waitForLoadState('networkidle').catch(() => {})
  await p.evaluate(() => document.fonts.ready.then(() => {}))
}

/** Renglones más claros que lo de arriba y lo de abajo, de lado a lado, entre dos partes negras: son huecos que no deberían verse. Los separadores que lleva el diseño no cuentan. */
async function lineas(p, hoja) {
  const png = (await p.screenshot({ fullPage: true, animations: 'disabled', style: '* { border-color: transparent !important }' })).toString('base64')
  return hoja.evaluate(async d => {
    const i = new Image()
    i.src = `data:image/png;base64,${d}`
    await i.decode()
    const m = document.createElement('canvas')
    m.width = i.width
    m.height = i.height
    const x = m.getContext('2d', { willReadFrequently: true })
    x.drawImage(i, 0, 0)
    const { data } = x.getImageData(0, 0, m.width, m.height), renglon = []
    for (let y = 0; y < m.height; y++) {
      let lo = 255, hi = 0
      for (let k = 1; k < m.width - 1; k += 7) { const v = data[(y * m.width + k) * 4]; lo = Math.min(lo, v); hi = Math.max(hi, v) }
      renglon.push([lo, hi])
    }
    const negro = r => r && r[1] < 60 && r[1] - r[0] < 10
    return renglon.flatMap(([lo], y) => { const a = renglon[y - 3], b = renglon[y + 3]; return negro(a) && negro(b) && lo - Math.max(a[1], b[1]) > 8 ? [y] : [] })
  }, png)
}

/** Toma la foto. Si se pide en GitHub, la manda también como texto en los avisos. */
async function foto(b, ruta, ancho) {
  const c = await una(b, ancho, 2), p = await c.newPage(), nombre = `${ruta.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'inicio'}-${ancho}-${NAVEGADOR}`
  await p.goto(BASE + ruta)
  await lista(p)
  fs.mkdirSync(SALIDA, { recursive: true })
  await p.screenshot({ path: path.join(SALIDA, `${nombre}.png`) })
  console.log(`foto en salida/${nombre}.png`)
  if (FOTOS_EN_AVISOS !== 'true') return
  const png = (await p.screenshot({ scale: 'css' })).toString('base64')
  const hoja = await (await b.newContext()).newPage()
  const chica = await hoja.evaluate(async d => {
    const i = new Image()
    i.src = `data:image/png;base64,${d}`
    await i.decode()
    const m = document.createElement('canvas'), k = Math.min(1, 720 / i.width)
    m.width = i.width * k
    m.height = i.height * k
    m.getContext('2d').drawImage(i, 0, 0, m.width, m.height)
    let u = ''
    for (let q = 0.6; q > 0.05; q -= 0.1) { u = m.toDataURL('image/webp', q); if (!u.startsWith('data:image/webp')) u = m.toDataURL('image/jpeg', q); if (u.length < 35000) break }
    return u
  }, png)
  const partes = chica.match(/[^]{1,3800}/g)
  partes.slice(0, 10).forEach((x, i) => aviso('notice', `foto ${nombre} ${i + 1}/${partes.length}`, x))
}

;(async () => {
  const b = await pw[NAVEGADOR].launch({ channel: CANAL || undefined })
  if (process.argv[2] === 'foto') { await foto(b, process.argv[3] ?? '/', Number(process.argv[4] ?? 390)); return b.close() }

  const lugares = new Map(), malas = new Map(), errores = new Map(), mando = new Map(), dicho = []
  const suma = (m, k) => m.set(k, (m.get(k) ?? 0) + 1)
  const corto = u => { const d = new URL(u); return tapa(`${d.host}${d.pathname}`).slice(0, 160) }

  async function corre(nombre, ancho, f, escala = 1) {
    const c = await una(b, ancho, escala), p = await c.newPage(), antes = Date.now()
    p.setDefaultTimeout(20000)
    p.on('request', q => { if (!/^https?:/.test(q.url())) return; suma(lugares, new URL(q.url()).host.replace(/^[0-9a-f-]{36}/, '…')); if (!['GET', 'OPTIONS', 'HEAD'].includes(q.method())) suma(mando, `${q.method()} ${corto(q.url())} ${(q.postData() ?? '').slice(0, 200)}`) })
    p.on('response', r => { if (r.status() >= 400) suma(malas, `${r.status()} ${corto(r.url())}`) })
    p.on('requestfailed', q => { if (!/ERR_ABORTED|cancelled|NS_BINDING_ABORTED/i.test(q.failure()?.errorText ?? '')) suma(malas, `${tapa(q.failure()?.errorText ?? '')} ${corto(q.url())}`) })
    p.on('pageerror', e => suma(errores, tapa(e.message).slice(0, 200)))
    const t = que => p.waitForFunction(q => document.body.innerText.replace(/\u00a0/g, ' ').includes(q), que).catch(() => { throw new Error(`no aparece «${que}»`) })
    try {
      const mas = await f({ p, t, abre: ruta => p.goto(BASE + ruta) })
      dicho.push(`bien  ${nombre} (${((Date.now() - antes) / 1000).toFixed(0)} s)${mas ? `\n      ${mas}` : ''}`)
    } catch (e) {
      dicho.push(`MAL   ${nombre}\n      ${tapa(e.message).slice(0, 500)}`)
      aviso('error', nombre, tapa(e.message).slice(0, 1500))
      process.exitCode = 1
      fs.mkdirSync(SALIDA, { recursive: true })
      await p.screenshot({ path: path.join(SALIDA, `mal-${NAVEGADOR}-${dicho.length}.png`) }).catch(() => {})
    }
    console.log(dicho.at(-1))
    await c.close()
  }

  let con = '', costal = false
  await corre('La página abre', 390, async ({ p, abre }) => {
    const r = await abre('/')
    await p.locator('main h1').first().waitFor()
    const tardo = await p.evaluate(() => Math.round(performance.now()))
    costal = await p.getByText('Pégale al costal').first().waitFor({ timeout: 8000 }).then(() => true, () => false)
    const luego = Date.now()
    await abre('/agenda')
    await p.locator('main h1').first().waitFor()
    con = !/Clases de la semana/.test(await p.locator('main h1').first().innerText()) ? 'fecha' : (await p.getByRole('link', { name: 'Entrar' }).count()) ? 'sin' : 'cerrada'
    return `contesta ${r.status()}, se ve en ${(tardo / 1000).toFixed(1)} s · ${{ fecha: 'con fecha de apertura', sin: 'con cuentas y sin fecha', cerrada: 'sin cuentas' }[con]} · portada ${costal ? 'con costal' : 'sin costal'} · espera ${Date.now() - luego} ms`
  })

  const generales = ancho => async ({ p, abre }) => {
    const titulos = new Map(), estados = []
    let espera = [0, '']
    for (const ruta of [...(con === 'cerrada' ? cerrada.ABIERTAS : CON_CUENTAS), '/no-existe']) {
      const r = await abre(ruta)
      estados.push(`${ruta} ${r.status()}`)
      await p.locator('h1').first().waitFor()
      if (ruta === '/no-existe') continue
      await lista(p)
      const titulo = await p.title()
      ve(/Unbroken Studio|UBKN/.test(titulo), `${ruta} no tiene título: «${titulo}»`)
      ve(!titulos.has(titulo), `${ruta} y ${titulos.get(titulo)} tienen el mismo título`)
      titulos.set(titulo, ruta)
      const x = await p.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise(s => setTimeout(s, 60)) }
        // Las fotos se piden al acercarse a ellas: aquí se espera a que lleguen, y se anota cuánto tardaron. Las que no se ven en este ancho no se piden.
        const desde = performance.now(), faltan = () => [...document.images].filter(i => i.getBoundingClientRect().width && (!i.complete || !i.naturalWidth))
        while (faltan().length && performance.now() - desde < 15000) await new Promise(s => setTimeout(s, 50))
        return {
          fotos: Math.round(performance.now() - desde),
          rotas: faltan().map(i => i.getAttribute('src')),
          letra: [['Montserrat', '800 32px Montserrat'], ['Inter', '400 16px Inter']].filter(([n, f]) => ![...document.fonts].some(k => k.family.replace(/["']/g, '') === n && k.status === 'loaded') || !document.fonts.check(f)).map(([n]) => n),
          seSale: document.documentElement.scrollWidth - innerWidth,
        }
      })
      if (x.fotos > espera[0]) espera = [x.fotos, ruta]
      ve(!x.rotas.length, `${ruta}: no cargan ${x.rotas.slice(0, 3).join(', ')}`)
      ve(!x.letra.length, `${ruta}: no cargó la letra ${x.letra.join(' ni ')}`)
      ve(x.seSale <= 1, `${ruta}: se sale ${x.seSale} px a los lados`)
    }
    return `la foto más lenta tardó ${(espera[0] / 1000).toFixed(1)} s en ${espera[1] || 'ninguna'}${ancho === 390 ? ` · ${estados.join(', ')}` : ''}`
  }
  const seguidas = async ({ p, abre }) => {
    const rayas = [], c = await b.newContext(), hoja = await c.newPage()
    for (const ruta of con === 'cerrada' ? cerrada.ABIERTAS : CON_CUENTAS) {
      await abre(ruta)
      await lista(p)
      const claras = await lineas(p, hoja)
      if (claras.length) rayas.push(`${ruta} (${claras.slice(0, 4).join(', ')})`)
    }
    await c.close()
    ve(!rayas.length, `se ve una línea clara entre dos partes negras en ${rayas.join(', ')}`)
  }
  const fila = [390, 1440].map(a => [`Cada página abre con su título, sus letras y sus imágenes (${a})`, a, generales(a)])
  if (costal) for (const [ancho, escala] of [[390, 1], [390, 2], [390, 3], [1440, 1], [1440, 2]]) fila.push([`Sin líneas entre las partes negras (${ancho}, pantalla de ${escala}x)`, ancho, seguidas, escala])
  if (con === 'cerrada') fila.push(
    ['Ninguna página pide datos (celular)', 390, x => cerrada.noPide(x.p, x.abre)],
    ['Ninguna página pide datos (computadora)', 1440, x => cerrada.noPide(x.p, x.abre)],
    ['Los precios son los de hoy', 390, x => cerrada.precios(x.p, x.abre)],
    ['Las páginas de cuenta llevan a otra', 390, x => cerrada.llevan(x.p, x.abre)],
    ['Toda liga abre una página que existe', 1440, x => cerrada.ligas(x.p, x.abre)],
    ['De la portada a cómo llegar', 390, x => cerrada.camino(x.p, x.abre, x.t)],
    ['El menú del celular no lleva a cuentas', 390, x => cerrada.menu(x.p, x.abre)],
    ...(costal ? [390, 1440].map(a => [`Doce golpes al costal llenan un corazón (${a})`, a, x => cerrada.costal(x.p, x.abre, x.t)]) : []),
  )
  if (con) await Promise.all(Array.from({ length: 3 }, async () => { for (let x; (x = fila.shift());) await corre(...x) }))
  await b.close()

  const di = (titulo, m) => `${titulo}: ${m.size ? [...m].map(([k, n]) => `${k} (${n})`).join(' · ') : 'nada'}`
  const informe = [`${dicho.filter(x => x.startsWith('bien')).length} de ${dicho.length} bien en ${NAVEGADOR}`, ...dicho, di('Errores de la página', errores), di('Respuestas malas', malas), di('Lo que mandó', mando), di('Con quién habla', lugares)].join('\n')
  console.log(`\n${informe}`)
  aviso('notice', `Página publicada en ${NAVEGADOR}`, informe.slice(0, 4000))
})().catch(e => { const que = tapa(e.stack ?? e).slice(0, 2000); console.log(que); aviso('error', 'Se atoró', que); process.exit(1) })
