// Sube las páginas de sitio/ al borrador en Go High Level y pide su revisión. No publica nada.
//   node sube.mjs --lista   dice qué cambió
//   node sube.mjs           sube lo que cambió, lo guarda y espera la revisión
//   node sube.mjs --revisa  solo pide la revisión
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { api, corrida, guarda, P, pon, quita } from './ghl.mjs'

const aqui = fileURLToPath(new URL('.', import.meta.url))
const memoria = join(aqui, 'subido.local.json')
const antes = existsSync(memoria) ? JSON.parse(readFileSync(memoria, 'utf8')) : {}
const TEXTO = new Set(['.vue', '.ts', '.css', '.svg', '.txt', '.xml', '.json'])
const huella = b => createHash('sha256').update(b).digest('hex').slice(0, 16)

const ahora = {}
const camina = ruta => {
  for (const e of readdirSync(join(aqui, 'sitio', ruta), { withFileTypes: true })) {
    const r = ruta ? `${ruta}/${e.name}` : e.name
    if (e.isDirectory()) camina(r)
    else if (!e.name.startsWith('.')) ahora[r] = huella(readFileSync(join(aqui, 'sitio', r)))
  }
}
camina('')
const cambia = Object.keys(ahora).filter(r => antes[r] !== ahora[r])
const sobra = Object.keys(antes).filter(r => !ahora[r])
console.log(`${cambia.length} por subir, ${sobra.length} por quitar, ${Object.keys(ahora).length} en total`)
if (process.argv.includes('--lista')) {
  console.log([...cambia, ...sobra.map(r => `quitar ${r}`)].join('\n'))
  process.exit(0)
}

const solo = process.argv.includes('--revisa')
const mal = []
async function sube(r) {
  const b = readFileSync(join(aqui, 'sitio', r))
  const { estado, d } = TEXTO.has(extname(r)) ? await pon(r, b.toString('utf8')) : await pon(r, b.toString('base64'), 'base64')
  if (estado >= 300) return mal.push(`${r} ${estado} ${JSON.stringify(d).slice(0, 300)}`)
  antes[r] = ahora[r]
}
async function borra(r) {
  const { estado, d } = await quita(r)
  if (estado >= 300 && estado !== 404) return mal.push(`quitar ${r} ${estado} ${JSON.stringify(d).slice(0, 300)}`)
  delete antes[r]
}
if (!solo) {
  const uno = process.argv.find(x => x.startsWith('--solo='))?.slice(7)
  const fila = [...cambia.filter(r => !uno || r.startsWith(uno)).map(r => () => sube(r)), ...(uno ? [] : sobra.map(r => () => borra(r)))]
  await Promise.all(Array.from({ length: 5 }, async () => { for (let f; (f = fila.shift());) await f() }))
  writeFileSync(memoria, JSON.stringify(antes, null, 1))
  if (mal.length) {
    console.log(`No subieron:\n${mal.join('\n')}`)
    process.exit(1)
  }
  const g = await guarda()
  console.log(`subido y guardado (${g.estado})`)
  if (g.estado >= 300) console.log(JSON.stringify(g.d).slice(0, 500))
  if (uno) process.exit(0)
}

const titulo = 'Página de Unbroken Studio'
const r = await api('POST', `/projects/${P}/runs`, {
  prompt: 'Revisa las páginas de la página web de Unbroken Studio que ya están escritas en el espacio de trabajo.',
  externalAgent: true,
  productTarget: 'landing_page',
  summary: { title: titulo, outcomes: ['Páginas de inicio, planes, agenda, tienda y promociones', 'Clase de prueba con cuenta', 'Cuenta con clases, HITs, corazones y plan', 'Aviso de privacidad, términos y soporte'] },
}, { 'Idempotency-Key': randomUUID() })
if (r.estado >= 300) {
  console.log(`no arrancó la revisión: ${r.estado} ${JSON.stringify(r.d).slice(0, 800)}`)
  process.exit(1)
}
const id = r.d.id ?? r.d.runId ?? r.d.run?.id
let ultimo = ''
for (let i = 0; i < 100; i++) {
  const { d } = await corrida(id)
  const x = d.run ?? d
  const e = x.status ?? x.state
  if (e !== ultimo) console.log(`revisión: ${e}`)
  ultimo = e
  if (['ready', 'failed', 'cancelled', 'canceled', 'completed', 'succeeded'].includes(e)) {
    delete x.prompt
    writeFileSync(join(aqui, 'revision.local.json'), JSON.stringify(x, null, 1))
    console.log(x.checkProblems?.length ? `por corregir:\n${JSON.stringify(x.checkProblems, null, 1).slice(0, 6000)}` : 'sin nada por corregir')
    process.exit(e === 'failed' ? 1 : 0)
  }
  await new Promise(s => setTimeout(s, 4000))
}
console.log('la revisión sigue; léela después con: node ghl.mjs run <id>')
