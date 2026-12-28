// La app de punta a punta: la pantalla, el servidor ya armado corriendo en Deno, Postgres y un Go High Level de mentira por la red.
// Uso, desde una carpeta vacía: BASE=postgres://postgres@127.0.0.1:55432/postgres DENO=/ruta/a/deno node prueba.mjs
// Borra y vuelve a crear el esquema «app» de esa base: que sea una de prueba.
import { execFileSync, spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { conEstudio, ghlFalso } from '../../app/demo/ghl-falso.ts'
import { fechaDe, instante, masDias } from '../../app/compartido/fechas.ts'

const aqui = (x) => new URL(x, import.meta.url).pathname, pide = createRequire(aqui('../../app/package.json'))
const { chromium } = createRequire('/opt/node24/lib/node_modules/')('playwright'), postgres = pide('postgres'), { build } = pide('vite')
const BASE = process.env.BASE, DENO = process.env.DENO ?? 'deno', RELOJ = 'r'.repeat(40), LUGAR = 'LUGARdePRUEBA0000001', PUERTO = 8010, malas = [], pasos = []
if (!BASE || !['127.0.0.1', 'localhost'].includes(new URL(BASE).hostname)) throw new Error('Pon en BASE una base de prueba de esta computadora')
const paso = (x) => { pasos.push(x); console.log('✓', x) }
const igual = (a, b, que) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${que}: salió ${JSON.stringify(a)} y se esperaba ${JSON.stringify(b)}`) }

// ---------- Go High Level de mentira ----------
const f = ghlFalso(() => new Date(), LUGAR); conEstudio(f, LUGAR)
let llaves = 0
const ghl = createServer(async (q, r) => {
  const partes = []; for await (const x of q) partes.push(x)
  const crudo = Buffer.concat(partes), tipo = q.headers['content-type'] ?? '', body = tipo.startsWith('multipart/') ? await new Response(crudo, { headers: { 'content-type': tipo } }).formData() : crudo.length ? crudo.toString() : undefined
  if (q.headers.authorization === 'Bearer llave-de-prueba') llaves++; else malas.push('sin llave: ' + q.url)
  const x = await f.pide('https://services.leadconnectorhq.com' + q.url, { method: q.method, headers: q.headers, body })
  r.writeHead(x.status, Object.fromEntries(x.headers)); r.end(Buffer.from(await x.arrayBuffer()))
}).listen(0, '127.0.0.1')
await new Promise((s) => ghl.once('listening', s))

// ---------- La base y el servidor ----------
const sql = postgres(BASE, { onnotice: () => {} })
await sql.unsafe('drop schema if exists app cascade; ' + readFileSync(aqui('../../app/supabase/migrations/20261227000000_app.sql'), 'utf8'))
const SITIO = 4310, origen = `http://localhost:${SITIO}`, api = `http://127.0.0.1:${PUERTO}`
const deno = spawn(DENO, ['run', '--allow-net', '--allow-env', aqui('arranca.js')], { env: { ...process.env, NO_PROXY: '127.0.0.1,localhost', FALSO: `http://127.0.0.1:${ghl.address().port}`, GHL_TOKEN: 'llave-de-prueba', GHL_LOCATION_ID: LUGAR, SECRETO: 's'.repeat(40), RELOJ_SECRETO: RELOJ, ORIGENES: origen, SUPABASE_DB_URL: BASE, PORT: String(PUERTO) }, stdio: ['ignore', 'pipe', 'pipe'] })
let dicho = ''; for (const x of [deno.stdout, deno.stderr]) x.on('data', (y) => { dicho += y })
const fin = async (codigo) => { deno.kill(); ghl.close(); sitio?.close(); await sql.end(); await b?.close(); process.exit(codigo) }
let sitio, b
try {
  for (let i = 0; ; i++) { try { if ((await fetch(api + '/salud')).ok) break } catch { /* todavía no arranca */ } if (i > 100) throw new Error('el servidor no arrancó: ' + dicho.slice(-800)); await new Promise((s) => setTimeout(s, 200)) }
  const salud = await (await fetch(api + '/salud')).json()
  igual([salud.datos, salud.gohighlevel, salud.clases, salud.codigo_de_entrada, salud.ligas_de_pago?.length], [true, true, 4, true, 5], 'salud'); paso('el servidor arranca y ve la base y Go High Level')

  // ---------- La puerta ----------
  const manda = (ruta, o = {}) => fetch(`${api}/${ruta}`, { method: 'POST', ...o, headers: { 'content-type': 'application/json', ...o.headers } })
  igual([(await manda('panel', { headers: { origin: 'https://otro.example.com' } })).status, (await manda('panel')).status, (await manda('panel', { headers: { authorization: 'Bearer ' + 'x'.repeat(43) } })).status, (await manda('constructor')).status, (await manda('reloj')).status, (await manda('pideCodigo', { body: '{' })).status], [403, 401, 401, 404, 401, 422], 'puerta')
  const reloj = await manda('reloj', { headers: { authorization: 'Bearer ' + RELOJ } }); igual(reloj.status, 200, 'reloj'); paso('no entra nadie sin permiso y la tarea de cada noche corre solo con su llave')

  // ---------- La app construida para hablar con ese servidor ----------
  process.env.VITE_SERVIDOR = api
  await build({ root: aqui('../../app/'), logLevel: 'error', configFile: aqui('../../app/vite.config.ts'), build: { outDir: process.cwd() + '/armada', emptyOutDir: true } })
  const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' }
  sitio = createServer((q, r) => { const p = q.url.split('?')[0]; try { const x = readFileSync('armada' + (p === '/' ? '/index.html' : p)); r.writeHead(200, { 'content-type': T[p === '/' ? 'html' : p.split('.').at(-1)] ?? 'application/octet-stream' }); r.end(x) } catch { r.writeHead(404); r.end() } }).listen(SITIO, 'localhost')
  b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'es-MX', timezoneId: 'America/Mexico_City', permissions: ['camera', 'microphone'] }), p = await c.newPage()
  let sinRed = false
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => malas.push('pantalla: ' + e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !sinRed && !/status of 4(01|22)/.test(m.text())) malas.push('consola: ' + m.text()) })
  const boton = (t, exacto = false) => p.getByRole('button', { name: t, exact: exacto }).first(), menu = (t) => p.locator('.menu').getByText(t, { exact: true }).click(), dice = (t, timeout = 8000) => p.getByText(t).first().waitFor({ timeout }), foto = (n) => p.screenshot({ path: `n-${n}.png`, animations: 'disabled' })
  const codigo = async (antes) => { for (let i = 0; i < 40 && f.correos.length <= antes; i++) await new Promise((s) => setTimeout(s, 100)); return /\d{6}/.exec(f.correos.at(-1).subject)[0] }

  await p.goto(origen); await dice('Crear mi cuenta')
  await boton('Crear mi cuenta').click(); await p.getByLabel('Tu nombre').fill('Mariana Torres'); await p.getByLabel('Tu WhatsApp').fill('55 8765 4321'); await p.getByLabel('Tu correo').fill('mariana@example.com'); await p.getByLabel('¿Qué quieres lograr?').selectOption({ index: 2 }); await p.getByLabel('Leí el aviso').check()
  let antes = f.correos.length; const pedido = Date.now(); await boton('Mandarme mi código').click(); await dice('Escribe tu código')
  await p.getByLabel('Código de seis números').pressSequentially('000000'); await dice('Ese código no es'); await foto('01-codigo')
  await p.getByLabel('Código de seis números').fill(''); await p.getByLabel('Código de seis números').pressSequentially(await codigo(antes)); await dice('Aparta tu clase de prueba')
  const k = [...f.contactos.values()].find((x) => x.email === 'mariana@example.com'), campo = (n) => k.customFields.find((x) => x.id === f.campoId(n))?.value ?? null
  igual([k.firstName, k.lastName, k.phone, k.tags.includes('app-cuenta')], ['Mariana', 'Torres', '+525587654321', true], 'ficha'); paso('crea su cuenta con su código')

  await p.locator('.opcion').first().waitFor(); await p.locator('.opcion').first().click(); await boton('Apartar mi lugar').click(); await dice('Tu clase es'); await foto('02-prueba')
  const cita = [...f.citas.values()].find((x) => x.contactId === k.id); igual([cita.title, cita.appointmentStatus], ['Prueba: Mariana Torres', 'confirmed'], 'cita'); paso('aparta su clase de prueba')
  // Ya la tomó: recepción la registró ayer.
  const ayer = instante(masDias(fechaDe(new Date()), -1), '07:00'); Object.assign(cita, { appointmentStatus: 'showed', startTime: ayer.toISOString(), endTime: new Date(ayer.getTime() + 36e5).toISOString() })
  await p.reload(); await boton('Ver los planes').click(); await dice('Se cobra solo cada mes'); await foto('03-planes')
  const abierta = c.waitForEvent('page'); await c.route('https://example.com/**', (r) => r.fulfill({ body: 'Página de pago', contentType: 'text/html' })); await boton('Ir a pagar').click()
  const pago = await abierta; await pago.waitForLoadState(); igual(Object.fromEntries(new URL(pago.url()).searchParams), { firstName: 'Mariana', lastName: 'Torres', email: 'mariana@example.com', phone: '+525587654321' }, 'liga'); await pago.close()
  await dice('Si ya pagaste') // el cobro llega un poco después
  const t = new Date().toISOString(), base = { altId: LUGAR, altType: 'location', contactId: k.id, currency: 'MXN', entitySourceType: 'payment_link', entitySourceName: 'Fundador', createdAt: t, updatedAt: t }
  f.transacciones.push({ ...base, _id: 'pago1', amount: 1799, status: 'succeeded', fulfilledAt: t, subscriptionId: 'sus1', paymentMethod: { card: { brand: 'visa', last4: '4242' } } }); f.suscripciones.push({ ...base, _id: 'sus1', amount: 1799, status: 'active' })
  await dice('Ya puedes apartar tus clases', 20_000); await dice('Se cobra solo el'); await foto('04-pagado'); paso('paga con la liga y la app lo ve')

  await menu('Clases'); await dice('Aparta tus clases'); await p.getByRole('button', { name: /^Apartar, / }).first().waitFor(); await p.getByRole('button', { name: /^Apartar, / }).first().click(); await dice(/^Listo\./); await p.getByRole('button', { name: /^Apartada, / }).first().waitFor(); await foto('05-clases'); paso('aparta una clase como socio')

  const jpg = 'hoja.jpg', q = await b.newPage({ viewport: { width: 1200, height: 1600 } }); await q.setContent('<h1 style="font:80px serif;padding:60px">Hoy empiezo.</h1>'); await q.screenshot({ path: jpg, type: 'jpeg' }); await q.close()
  await menu('Carta'); await p.getByText(/foto/i).first().waitFor(); await foto('06-carta'); await p.getByRole('button', { name: /foto/i }).first().click(); await p.locator('input[type=file]').last().setInputFiles([jpg]); await dice(/Tu hoja|Tus hojas/); await boton('Siguiente').click(); await boton('Guardar mi carta').click(); await p.locator('.adjuntos img').waitFor(); await foto('07-carta')
  igual([f.archivos.size, Object.keys(campo('archivo') ?? {}).length], [1, 1], 'hojas'); igual(await p.locator('.adjuntos img').first().evaluate((x) => x.complete && x.naturalWidth > 100), true, 'la foto se ve'); paso('sube una hoja de su carta y la vuelve a ver')

  // ---------- Sin internet ----------
  sinRed = true; await c.route(api + '/**', (r) => r.abort()); await p.reload(); await dice('No hay internet. Esto es lo último que vimos.'); await foto('08-sin-internet')
  await menu('Clases'); await dice('Aparta tus clases'); await p.getByRole('button', { name: /^Apartada, / }).first().waitFor(); await p.getByRole('button', { name: /^Apartar, / }).first().click(); await dice('No hay internet. Revisa tu conexión'); await foto('09-sin-internet')
  await c.unroute(api + '/**'); await p.reload(); await dice('Hola, Mariana'); igual(await p.locator('.sinred').count(), 0, 'aviso de sin internet'); await menu('Clases'); await p.getByRole('button', { name: /^Apartada, / }).first().waitFor(); sinRed = false; paso('sin internet enseña lo último y lo dice; al volver, sigue')

  await menu('Inicio'); await boton('Mi cuenta').click(); await boton('Kids').click(); await p.getByLabel('Su nombre').fill('Leo Torres'); await p.getByLabel('Su fecha de nacimiento').fill('2017-05-03'); await p.getByLabel(/Soy su mamá/).check(); await boton('Crear su cuenta').click(); await dice('Aparta la clase de Leo'); await p.locator('.opcion').first().click(); await boton('Apartar su lugar').click(); await dice('La clase de Leo es'); await foto('10-kids'); paso('inscribe a su hijo y le aparta su prueba')
  await p.locator('.familia').getByText('Mariana').click(); await menu('Pagos'); await boton(/^Cancelar/).click(); await dice('Cancelar tu plan'); await boton('Cancelar mi plan', true).click(); await dice(/Puedes entrenar hasta el/); await dice('Ya no quiero cancelar'); igual([Boolean(campo('cancelo')), k.tags.includes('app-cancelar'), f.tareas.at(-1).title], [true, true, 'Cancelar hoy el cobro de Mariana Torres'], 'cancelar'); await foto('11-cancelado'); paso('cancela su plan y el equipo recibe la tarea')

  // ---------- La base no guarda datos de nadie ----------
  const todo = JSON.stringify([await sql`select * from app.datos`, await sql`select * from app.sesiones`, await sql`select * from app.espera`]); for (const x of ['mariana@example.com', 'Mariana', '8765', 'Leo']) if (todo.includes(x)) malas.push('la base guarda «' + x + '»: ' + todo.slice(Math.max(0, todo.indexOf(x) - 160), todo.indexOf(x) + 40)); paso('la base no guarda nombres, correos ni teléfonos')

  await menu('Inicio'); await boton('Mi cuenta').click(); await boton('Cerrar sesión').click().catch(async () => { await boton('Salir').click() }); await dice('Crear mi cuenta'); igual((await sql`select count(*)::int n from app.sesiones`)[0].n, 0, 'sesión cerrada')
  await new Promise((s) => setTimeout(s, Math.max(0, pedido + 31_000 - Date.now()))) // entre un código y otro pasa medio minuto
  antes = f.correos.length; await boton('Ya tengo cuenta').click(); await p.getByLabel('Tu correo').fill('MARIANA@example.com '); await boton('Mandarme mi código').click(); await dice('Escribe tu código'); await p.getByLabel('Código de seis números').pressSequentially(await codigo(antes)); await dice('Hola, Mariana'); paso('sale y vuelve a entrar')
  console.log(malas.length ? '\nRevisar:\n' + malas.join('\n') : `\ntodo bien: ${pasos.length} pasos, ${llaves} llamadas a Go High Level`)
  await fin(malas.length ? 1 : 0)
} catch (e) { console.log('SE ATORÓ después de «' + pasos.at(-1) + '»:', e.message.split('\n').slice(0, 6).join('\n')); console.log(malas.join('\n')); console.log(dicho.slice(-1500)); const p = b?.contexts()[0]?.pages().at(-1); await p?.screenshot({ path: 'n-zz.png' }).catch(() => null); await fin(1) }
