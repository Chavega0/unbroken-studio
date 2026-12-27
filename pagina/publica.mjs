// Publica en internet la última versión que Go High Level revisó. Solo con el visto bueno del estudio.
//   node publica.mjs        dice qué se publicaría
//   node publica.mjs --ya   la publica y espera a que termine
// Antes: node sube.mjs, node baja-armada.mjs y node vista/real.cjs. Después: Actions > Página publicada, en GitHub.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { api, P } from './ghl.mjs'

const aqui = import.meta.dirname
const alto = que => { console.log(`No se publica: ${que}`); process.exit(1) }

const pendiente = execFileSync(process.execPath, [join(aqui, 'sube.mjs'), '--lista'], { encoding: 'utf8' }).split('\n')[0]
if (!/^0 por subir, 0 por quitar/.test(pendiente)) alto(`hay cambios sin subir (${pendiente}). Corre node sube.mjs`)
const memoria = join(aqui, 'revision.local.json')
if (!existsSync(memoria)) alto('falta la revisión. Corre node sube.mjs --revisa')
const revision = JSON.parse(readFileSync(memoria, 'utf8')), id = revision.id ?? revision.runId
if ((revision.status ?? revision.state) !== 'ready' || revision.checkProblems?.length) alto('la última revisión no terminó bien')

const puede = await api('GET', `/projects/${P}/publishability?sourceRunId=${id}`)
if (puede.estado !== 200 || !puede.d.publishable) alto(JSON.stringify(puede.d).slice(0, 400))
if (puede.d.sourceRunId !== id) alto(`Go High Level publicaría otra versión (${puede.d.sourceRunId})`)
console.log(`Lista para publicar: la versión revisada ${revision.updatedAt ?? revision.createdAt ?? ''}`)
if (!process.argv.includes('--ya')) process.exit(0)

const sale = await api('POST', `/projects/${P}/infra/promote-to-production`, { sourceRunId: id, idempotencyKey: `publica-${id}` })
if (sale.estado >= 300) alto(`${sale.estado} ${JSON.stringify(sale.d).slice(0, 600)}`)
let ultimo = ''
for (let i = 0; i < 100; i++) {
  const { d } = await api('GET', `/projects/${P}/infra/publish-jobs/${sale.d.jobId}`)
  if (d.status !== ultimo) console.log(`publicación: ${d.status}`)
  ultimo = d.status
  if (d.status === 'succeeded') {
    writeFileSync(join(aqui, 'publicado.local.json'), JSON.stringify({ ...d, sourceRunId: id }, null, 1))
    writeFileSync(join(aqui, 'direccion.txt'), `${d.publishedUrl}\n`)
    console.log(`Publicada en ${d.publishedUrl}`)
    if (d.aliases?.length) console.log(`También en ${d.aliases.join(', ')}`)
    process.exit(0)
  }
  if (d.status === 'failed') alto(typeof d.error === 'string' ? d.error : JSON.stringify(d.error))
  await new Promise(s => setTimeout(s, 4000))
}
console.log('Sigue publicándose: vuelve a correr node publica.mjs --ya')
