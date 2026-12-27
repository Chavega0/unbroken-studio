// Habla con el constructor de Go High Level. La llave la pone la conexión segura; aquí nunca aparece.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
/** El id del proyecto va en proyecto.local, que Git ignora. Se lee con GET /projects. */
export const P = process.env.GHL_PROYECTO ?? readFileSync(new URL('proyecto.local', import.meta.url), 'utf8').trim()
const B = 'https://services.leadconnectorhq.com/ai-builder-api'
export async function api(m, r, cuerpo, mas = {}) {
  for (let i = 0; ; i++) {
    const x = await fetch(B + r, { method: m, headers: { authorization: 'Bearer proxy-injected', version: 'v3', accept: 'application/json', ...(cuerpo ? { 'content-type': 'application/json' } : {}), ...mas }, ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}), signal: AbortSignal.timeout(90000) })
    const t = await x.text(); let d; try { d = JSON.parse(t) } catch { d = { texto: t.slice(0, 500) } }
    if ((x.status === 429 || x.status >= 502) && i < 4) { await new Promise((s) => setTimeout(s, 1500 * (i + 1))); continue }
    return { estado: x.status, d }
  }
}
export const ve = (path, list) => api('POST', `/cli/projects/${P}/sandbox/view`, { path, ...(list ? { list: true } : {}) })
export const busca = (query, paths, maxResults = 40) => api('POST', `/cli/projects/${P}/sandbox/search`, { query, ...(paths ? { paths } : {}), maxResults })
export const pon = (path, content, encoding = 'utf-8') => api('POST', `/cli/projects/${P}/sandbox/edit`, { path, action: 'update', content, encoding })
export const quita = (path) => api('POST', `/cli/projects/${P}/sandbox/edit`, { path, action: 'delete' })
export const guarda = () => api('POST', `/cli/projects/${P}/sandbox/checkpoint`, { reason: 'turn_complete' })
export const corrida = (id) => api('GET', `/projects/${P}/runs/${id}`)
if (process.argv[1]?.endsWith('ghl.mjs')) {
  const [, , que, ...a] = process.argv
  if (que === 'ls') { for (const p of a) { const { estado, d } = await ve(p, true); console.log(`== ${p} ${estado}`); console.log((d.entries ?? []).map((e) => (e.type === 'directory' ? e.name + '/' : `${e.name} (${e.bytes})`)).join('  ') || JSON.stringify(d).slice(0, 400)) } }
  if (que === 'cat') for (const p of a) { const { estado, d } = await ve(p); console.log(`\n== ${p} ${estado} ${d.bytes ?? ''}`); console.log(d.encoding === 'base64' ? '(binario)' : d.content ?? JSON.stringify(d).slice(0, 600)) }
  if (que === 'baja') for (const p of a) { const { estado, d } = await ve(p); const f = 'kernel/' + p; mkdirSync(dirname(f), { recursive: true }); if (d.content !== undefined) writeFileSync(f, d.encoding === 'base64' ? Buffer.from(d.content, 'base64') : d.content); console.log(estado, p, d.bytes ?? '') }
  if (que === 'busca') { const { d } = await busca(a[0], a.slice(1).length ? a.slice(1) : undefined); console.log(JSON.stringify(d, null, 1).slice(0, 7000)) }
  if (que === 'run') { const { d } = await corrida(a[0]); delete d.prompt; console.log(JSON.stringify(d, null, 1).slice(0, 5000)) }
}
