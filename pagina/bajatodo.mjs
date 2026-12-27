// Copia carpetas completas del espacio de trabajo de la página a kernel/ para poder leerlas y dibujarlas aquí.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { ve } from './ghl.mjs'

const raices = process.argv.slice(2)
const archivos = []
async function lista(ruta) {
  const { estado, d } = await ve(ruta, true)
  if (estado !== 200) return console.log('no se pudo listar', ruta, estado)
  const carpetas = []
  for (const e of d.entries ?? []) {
    const p = `${ruta}/${e.name}`
    if (e.type === 'directory') carpetas.push(p)
    else if (!p.endsWith('.spec.ts')) archivos.push(p)
  }
  for (let i = 0; i < carpetas.length; i += 6) await Promise.all(carpetas.slice(i, i + 6).map(lista))
}
for (const r of raices) await lista(r)
let bien = 0
const mal = []
async function baja(p) {
  const { estado, d } = await ve(p)
  if (estado !== 200 || d.content === undefined) return mal.push(`${p} ${estado}`)
  const f = 'kernel/' + p
  mkdirSync(dirname(f), { recursive: true })
  writeFileSync(f, d.encoding === 'base64' ? Buffer.from(d.content, 'base64') : d.content)
  bien++
}
for (let i = 0; i < archivos.length; i += 8) await Promise.all(archivos.slice(i, i + 8).map(baja))
console.log(`${bien} de ${archivos.length} archivos`, mal.length ? mal : '')
