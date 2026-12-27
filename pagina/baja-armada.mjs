/**
 * Baja la página tal como la armó Go High Level, para probarla aquí sin publicarla.
 *   node baja-armada.mjs [carpeta]     por defecto, pagina/armada (no se guarda en Git)
 * Después: node vista/real.cjs
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

import { ve } from './ghl.mjs'

const destino = resolve(process.argv[2] ?? join(import.meta.dirname, 'armada'))
const RAIZ = '.output/public'
if (existsSync(destino) && readdirSync(destino).length && !existsSync(join(destino, '_nuxt'))) throw new Error(`${destino} tiene otras cosas: elige una carpeta vacía`)
const archivos = []
async function lista(ruta) {
  const { estado, d } = await ve(ruta, true)
  if (estado !== 200) throw new Error(`No se pudo leer ${ruta} (${estado})`)
  const carpetas = []
  for (const e of d.entries ?? []) (e.type === 'directory' ? carpetas : archivos).push(`${ruta}/${e.name}`)
  for (let i = 0; i < carpetas.length; i += 6) await Promise.all(carpetas.slice(i, i + 6).map(lista))
}
await lista(RAIZ)

const bajados = new Map(), fila = [...archivos]
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let a; (a = fila.shift());) {
    const { estado, d } = await ve(a)
    if (estado !== 200 || d.content === undefined) throw new Error(`No se pudo bajar ${a} (${estado})`)
    bajados.set(a.slice(RAIZ.length + 1), d.encoding === 'base64' ? Buffer.from(d.content, 'base64') : d.content)
  }
}))
// Solo cuando todo bajó bien se cambia la copia anterior.
rmSync(destino, { recursive: true, force: true })
for (const [ruta, contenido] of bajados) {
  mkdirSync(dirname(join(destino, ruta)), { recursive: true })
  writeFileSync(join(destino, ruta), contenido)
}
console.log(`${bajados.size} archivos en ${destino}`)
