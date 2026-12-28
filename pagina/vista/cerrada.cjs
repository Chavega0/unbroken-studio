/**
 * Los recorridos de la página mientras no se pueden crear cuentas: no pide ningún dato y nada lleva a registrarse.
 * Los usan recorre.cjs, con la copia local, y real.cjs, con la que arma Go High Level.
 * Cada uno recibe la pestaña, cómo abrir una dirección y cómo esperar un texto.
 */
const ve = (cond, que) => { if (!cond) throw new Error(que) }
const ABIERTAS = ['/', '/quienes-somos', '/agenda', '/clase-de-prueba', '/kids', '/planes', '/2x1', '/socio-fundador', '/promociones', '/tienda', '/contacto', '/legal/privacy-policy']
/** Las que necesitan cuenta y a dónde llevan mientras tanto. */
const CERRADAS = {
  '/cuenta': '/clase-de-prueba', '/account': '/clase-de-prueba', '/sign-in': '/clase-de-prueba', '/sign-in?redirect=%2Fcuenta': '/clase-de-prueba',
  '/sign-up': '/clase-de-prueba', '/sign-up?redirect=%2Fplanes%23comercial': '/clase-de-prueba', '/forgot-password': '/clase-de-prueba',
  '/reset-password': '/clase-de-prueba', '/reset-password?userId=x&token=y': '/clase-de-prueba', '/borrar-cuenta': '/clase-de-prueba',
  '/soporte': '/contacto', '/legal/terms-of-service': '/planes',
}
const OFRECE = /\bEntrar\b|\b[Cc]re(a|ar) (mi|tu|su) cuenta|\bMi cuenta\b|[Cc]ontraseña|\bAparta[r]?\b|\bInscríbete\b|\bComprar\b|Elige (tu|su) día|Quiero mi primera|Conoce tu primera|undefined|null|NaN|Invalid/
const plano = x => x.replace(/\u00a0/g, ' ')

/** Los únicos precios que pueden salir. Cambian junto con los de sitio/app/assets/estudio.ts. */
const PRECIOS = ['$17,999', '$1,799', '$1,299', '$999', '$2,798', '$2,298']
/** La garantía del socio fundador. Cambia junto con DEVUELVE, en ese mismo archivo. */
const GARANTIA = 'Ven ocho veces en tus primeras cuatro semanas. Si el sistema no es para ti, te devolvemos tu primer mes.'

/** Revisa la página que está abierta y devuelve sus ligas. */
async function limpia(p, ruta) {
  await p.locator('main h1').first().waitFor()
  await p.waitForTimeout(400)
  const texto = plano(await p.locator('body').innerText()), malo = OFRECE.exec(texto)
  ve(!malo, `${ruta}: dice «${malo?.[0]}»`)
  const oculto = await p.locator('head meta[name=description], head meta[property="og:description"], script[type="application/ld+json"]').evaluateAll(l => l.map(e => e.content || e.textContent).join(' '))
  const raro = `${texto} ${plano(oculto)}`.match(/\$\d{1,3}(?:,\d{3})*/g)?.find(x => !PRECIOS.includes(x))
  ve(!raro, `${ruta}: dice ${raro}, que no es un precio de hoy`)
  ve(!/devolvemos/i.test(texto.replaceAll(GARANTIA, '')), `${ruta}: promete devolver algo que no es la garantía`)
  const campos = await p.locator('form, input, textarea, select, [contenteditable=true]').count()
  ve(!campos, `${ruta}: tiene ${campos} campos para llenar`)
  ve(texto.includes('Abrimos en enero de 2027'), `${ruta}: no dice cuándo abre`)
  const ligas = await p.locator('a[href]').evaluateAll(a => a.map(e => e.getAttribute('href')))
  const cuenta = ligas.find(h => /sign-|\/cuenta|\/account|password|borrar-cuenta|\/soporte|terms-of-service|clase=|mailto:/.test(h))
  ve(!cuenta, `${ruta}: tiene una liga a ${cuenta}`)
  const fuera = ligas.find(h => /^[a-z]+:/i.test(h) && !h.startsWith('https://www.google.com/maps/'))
  ve(!fuera, `${ruta}: tiene una liga a ${fuera}`)
  return ligas
}

module.exports = {
  ABIERTAS,
  async precios(p, abre) {
    const dice = {
      '/planes': [...PRECIOS, 'Sin inscripción', 'Garantía en tus primeras cuatro semanas'], '/promociones': ['$1,799', '$1,299', '$17,999', 'Sin inscripción', 'guantes incluidos y garantía'],
      '/socio-fundador': ['$1,799', 'Sin inscripción', GARANTIA], '/2x1': ['$1,299', '$2,298', '$999'], '/kids': ['$1,299', '$2,298', '$999'],
    }
    for (const [ruta, lista] of Object.entries(dice)) {
      await abre(ruta)
      await limpia(p, ruta)
      const texto = plano(await p.locator('main').innerText()), falta = lista.find(x => !texto.includes(x))
      ve(!falta, `${ruta}: no dice ${falta}`)
    }
    await abre('/planes')
    await p.getByText('¿Cómo funciona la garantía del socio fundador?').click()
    await p.getByText(GARANTIA).waitFor({ timeout: 4000 })
  },
  async noPide(p, abre) {
    for (const ruta of ABIERTAS) { await abre(ruta); await limpia(p, ruta) }
  },
  async llevan(p, abre) {
    for (const [ruta, otra] of Object.entries(CERRADAS)) {
      await abre(ruta)
      await limpia(p, ruta)
      const quedo = new URL(p.url())
      ve(quedo.pathname.replace(/(.)\/$/, '$1') === otra, `${ruta} se quedó en ${quedo.pathname}`)
    }
  },
  async ligas(p, abre) {
    const vistas = new Set(), fila = ['/']
    for (let ruta; (ruta = fila.shift());) {
      if (vistas.has(ruta)) continue
      vistas.add(ruta)
      await abre(ruta)
      for (const h of await limpia(p, ruta)) if (h.startsWith('/')) fila.push(h.split(/[?#]/)[0])
    }
    const faltan = ABIERTAS.filter(r => !vistas.has(r)), sobran = [...vistas].filter(r => !ABIERTAS.includes(r))
    ve(!faltan.length, `nada lleva a ${faltan.join(', ')}`)
    ve(!sobran.length, `hay ligas a ${sobran.join(', ')}`)
  },
  async camino(p, abre, t) {
    await abre('/')
    await t('Abrimos en enero de 2027.')
    await p.getByRole('main').getByRole('link', { name: 'Agenda tu primera clase' }).first().click()
    await p.waitForURL(/clase-de-prueba/)
    await t('Tu primera clase es gratis.')
    await t('En cuanto se pueda apartar, aquí eliges tu día y tu hora.')
    await t('Te esperamos en Av. División del Norte 3396, Xotepingo, Coyoacán.')
    const mapa = p.getByRole('main').getByRole('link', { name: 'Cómo llegar' })
    ve(/División del Norte 3396/.test(decodeURIComponent(await mapa.getAttribute('href'))) && (await mapa.getAttribute('target')) === '_blank', 'el mapa no lleva a la dirección')
    await p.getByRole('main').getByRole('link', { name: 'Ver las clases' }).click()
    await p.waitForURL(/agenda/)
    await t('Clases de la semana')
  },
  async costal(p, abre, t) {
    await abre('/')
    await t('Pégale al costal')
    const costal = p.getByRole('button', { name: 'Pégale al costal' }), caja = await costal.boundingBox()
    // Se le pega donde se ve: en celular el título tapa la parte de abajo. El costal nunca está quieto, así que se le pega por su lugar.
    const x = caja.x + caja.width * 0.6, y = p.viewportSize().height * 0.35
    for (let n = 1; n <= 12; n++) {
      await p.mouse.click(x, y)
      await t(n < 12 ? `HIT ${n}` : '12 HITs, un corazón')
    }
    await t('Eso es una clase')
    // Con teclado también: el que sigue empieza otro corazón.
    await costal.focus()
    await p.keyboard.press('Enter')
    await t('Faltan 11')
  },
  async menu(p, abre) {
    await abre('/')
    await p.getByRole('button', { name: /menú/i }).click()
    const menu = p.getByRole('dialog')
    await menu.getByRole('link', { name: 'Agenda tu primera clase' }).waitFor()
    const malo = OFRECE.exec(plano(await menu.innerText()))
    ve(!malo, `el menú dice «${malo?.[0]}»`)
    await menu.getByRole('link', { name: 'Contacto' }).click()
    await p.waitForURL(/contacto/)
  },
}
