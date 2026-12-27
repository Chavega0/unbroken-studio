// Dibuja los iconos y las pantallas de carga desde icono.svg. Uso: node hace-iconos.mjs   (necesita Playwright)
// Los de 180, 192 y 512 son para abrirla en el navegador. El de 1024 es el que piden las tiendas: cuadrado, sin transparencia y sin orillas redondas.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire('/opt/node24/lib/node_modules/')('playwright'), aqui = (x) => new URL(x, import.meta.url).pathname
const svg = readFileSync(aqui('icono.svg'), 'utf8'), b = await chromium.launch(), p = await b.newPage()
const foto = async (n, a, dentro) => { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<style>*{margin:0}body{background:#161616}svg{display:block;width:${n}px;height:${n}px}</style>${dentro}`); await p.screenshot({ path: aqui(a) }) }
mkdirSync(aqui('../public'), { recursive: true })
copyFileSync(aqui('icono.svg'), aqui('../public/icono.svg'))
for (const [n, a] of [[180, '../public/icono-180.png'], [192, '../public/icono-192.png'], [512, '../public/icono-512.png'], [1024, 'icono-1024.png']]) await foto(n, a, svg)

// ---------- iPhone ----------
const IOS = '../ios/App/App/Assets.xcassets/', [, marca] = /<path fill="#fff" d="([^"]+)"/.exec(svg), [, letras] = /<g fill="none"[^>]*><path d="([^"]+)"/.exec(svg)
copyFileSync(aqui('icono-1024.png'), aqui(IOS + 'AppIcon.appiconset/AppIcon-512@2x.png'))
// La imagen de carga llena la pantalla por lo alto: el logo queda de 170 puntos en un iPhone.
await foto(2732, IOS + 'Splash.imageset/splash-2732x2732.png', svg.replace('viewBox="0 0 512 512"', 'viewBox="-635.05 -636.6 1781.5 1781.5"').replace(/<rect[^>]*>/, ''))
for (const n of [1, 2]) copyFileSync(aqui(IOS + 'Splash.imageset/splash-2732x2732.png'), aqui(IOS + `Splash.imageset/splash-2732x2732-${n}.png`))
await b.close()

// ---------- Android: dibujos que se ven nítidos en cualquier pantalla ----------
const R = '../android/app/src/main/res/', x = (n) => +n.toFixed(4)
const dibujo = (lado, ancho, { d = marca, fino = letras, izq = 73.31, der = 438.09, arr = 201.48, aba = 306.75 } = {}) => {
  const e = ancho / (der - izq), blanco = '#FFFFFFFF'
  return `<?xml version="1.0" encoding="utf-8"?>\n<!-- Lo escribe marca/hace-iconos.mjs -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${lado}dp" android:height="${lado}dp" android:viewportWidth="${lado}" android:viewportHeight="${lado}">\n`
    + `  <group android:scaleX="${x(e)}" android:scaleY="${x(e)}" android:translateX="${x(lado / 2 - ((izq + der) / 2) * e)}" android:translateY="${x(lado / 2 - ((arr + aba) / 2) * e)}">\n`
    + `    <path android:fillColor="${blanco}" android:pathData="${d}" />\n${fino ? `    <path android:strokeColor="${blanco}" android:strokeWidth="1.15" android:strokeMiterLimit="2" android:pathData="${fino}" />\n` : ''}  </group>\n</vector>\n`
}
// La U del logo, sola, para la barra de avisos: ahí Android pide una silueta blanca.
const U = marca.slice(0, marca.indexOf('M172.13'))
writeFileSync(aqui(R + 'drawable/ic_launcher_foreground.xml'), dibujo(108, 56))
writeFileSync(aqui(R + 'drawable/carga.xml'), dibujo(288, 170))
writeFileSync(aqui(R + 'drawable/aviso.xml'), dibujo(24, 14.4, { d: U, fino: '', der: 151.24, aba: 309.2 }))
