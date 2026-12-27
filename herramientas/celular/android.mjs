// Recorre la app instalada en un Android encendido, como la vería una persona, y guarda fotos en salida/. Lo llama android.sh.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const APP = 'com.unbrokenstudio.app', adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'pipe'] }), sh = (x) => adb('shell', x)
const duerme = (ms) => new Promise((s) => setTimeout(s, ms)), vistos = []
let n = 0
const foto = (q) => writeFileSync(`salida/android-${String(++n).padStart(2, '0')}-${q}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }))
/** Lo que hay en la pantalla, con su lugar. */
function mira() {
  try { sh('uiautomator dump /sdcard/x.xml') } catch { return [] }
  const x = adb('exec-out', 'cat', '/sdcard/x.xml'), saca = (t, k) => (new RegExp(` ${k}="([^"]*)"`).exec(t)?.[1] ?? '').replace(/&#10;/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  return [...x.matchAll(/<node [^>]*>/g)].map(([t]) => ({ t: saca(t, 'text') || saca(t, 'content-desc'), de: saca(t, 'package'), l: (saca(t, 'bounds').match(/\d+/g) ?? []).map(Number) })).filter((y) => y.t && y.l.length === 4)
}
async function espera(que, seg = 40) {
  for (let i = 0; i < seg; i++) { const x = mira().filter((y) => (que instanceof RegExp ? que.test(y.t) : y.t === que)); if (x.length) { vistos.push(x[0].t); return x.at(-1) } await duerme(800) }
  foto('atorada'); throw new Error(`No apareció «${que}». En pantalla: ${mira().map((y) => y.t).slice(0, 30).join(' | ')}`)
}
async function toca(que) { const { l } = await espera(que); sh(`input tap ${(l[0] + l[2]) >> 1} ${(l[1] + l[3]) >> 1}`); await duerme(900) }
/** ¿Se distingue la hora de su fondo? Compara lo más claro y lo más oscuro de la esquina de arriba. */
function horaVisible(donde) {
  const b = execFileSync('adb', ['exec-out', 'screencap'], { maxBuffer: 1e8 }), w = b.readUInt32LE(0), h = b.readUInt32LE(4), cab = b.length - w * h * 4, m = [255, 0]
  for (let y = 40; y < 110; y++) for (let x = 40; x < 260; x++) { const i = cab + (y * w + x) * 4, l = (b[i] * 3 + b[i + 1] * 6 + b[i + 2]) / 10; m[0] = Math.min(m[0], l); m[1] = Math.max(m[1], l) }
  if (m[1] - m[0] < 110) { foto('sin-hora'); throw new Error(`La hora no se distingue en «${donde}»: de ${m[0] | 0} a ${m[1] | 0}`) }
  return `${donde} de ${m[0] | 0} a ${m[1] | 0}`
}
const vive = () => { if (!sh(`pidof ${APP} || true`).trim()) throw new Error('La app se cerró') }

adb('install', '-r', 'salida/unbroken-ejemplo.apk'); adb('logcat', '-c'); sh('settings put secure show_ime_with_hard_keyboard 1')
sh(`monkey -p ${APP} -c android.intent.category.LAUNCHER 1`)
await espera('Crear mi cuenta', 90); await duerme(1500); foto('inicio'); const hora = [horaVisible('bienvenida')]
// Escribir un correo con el teclado abierto: el campo tiene que seguir a la vista.
await toca('Ya tengo cuenta'); await espera(/Tu correo/); await duerme(800); foto('correo'); hora.push(horaVisible('registro'))
const banda = mira().find((y) => /Estás viendo un ejemplo/.test(y.t))?.l
const campo = mira().filter((y) => /Tu correo/.test(y.t)).at(-1).l; sh(`input tap ${(campo[0] + campo[2]) >> 1} ${campo[3] + 60}`); await duerme(2500); foto('teclado')
const teclado = /mInputShown=true/.test(sh('dumpsys input_method'))
// El botón de atrás: la primera vez cierra el teclado y la segunda regresa a la bienvenida, sin salir de la app.
sh('input keyevent 4'); await duerme(1500); await espera(/Tu correo/); sh('input keyevent 4'); await espera('Crear mi cuenta')
await toca('Salir'); await toca('Ver un ejemplo'); await toca(/^Sofía, que ya entrena$/); await espera(/Hola, Sofía/); await duerme(800); foto('sofia'); hora.push(horaVisible('inicio'))
for (const [m, t] of [['Clases', 'Aparta tus clases'], ['HITs', 'Tus HITs'], ['Carta', 'Tu carta'], ['Pagos', 'Tu plan']]) { await toca(m); await espera(t); foto(m.toLowerCase()) }
// Acostado y en un plegable abierto. Lo que estaba en pantalla tiene que seguir ahí.
sh('settings put system accelerometer_rotation 0'); sh('settings put system user_rotation 1'); await duerme(3000); await espera('Tu plan'); foto('acostado')
sh('settings put system user_rotation 0'); sh('wm size 1812x2176'); sh('wm density 420'); await duerme(4000); await espera('Tu plan'); foto('plegable'); sh('wm size reset'); sh('wm density reset'); await duerme(3000)
await toca('Inicio'); await toca(/Registrar mi llegada/); await duerme(2500); foto('llegada'); sh('input keyevent 4'); await espera(/Hola, Sofía/)
vive()
sh('input keyevent 3'); await duerme(1500); sh('input swipe 540 1900 540 500 300'); await duerme(2500); foto('icono')
const fallas = adb('logcat', '-d', '-s', 'AndroidRuntime:E', 'Capacitor/Console:E').split('\n').filter((x) => / E /.test(x)).slice(0, 12)
const v = /versionName=(\S+)/.exec(sh(`dumpsys package ${APP}`))?.[1], web = /versionName=(\S+)/.exec(sh('dumpsys package com.google.android.webview'))?.[1], permisos = [...new Set(sh(`dumpsys package ${APP}`).match(/android\.permission\.\w+/g))].map((x) => x.split('.').at(-1)).join(', ')
console.log(`::notice title=Android::${process.env.CEL ?? ''}. Versión ${v}, WebView ${web}. ${n} fotos. Teclado: ${teclado ? 'abre' : 'no abrió'}. Hora: ${hora.join(', ')}. La banda de arriba empieza en ${banda?.[1]}. Vio: ${vistos.join(' | ')}. Permisos: ${permisos}. Fallas: ${fallas.join(' / ') || 'ninguna'}`)
