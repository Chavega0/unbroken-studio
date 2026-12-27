// Sirve en esta computadora lo mismo que se sube a Vercel, con las mismas reglas. Antes: npm run build
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { extname, normalize, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

try { process.loadEnvFile('.env.local') } catch { /* también se pueden poner a mano */ }
interface Ruta { src?: string; dest?: string; handle?: string; continue?: boolean; headers?: Record<string, string> }
const SALIDA = resolve('.vercel/output'), PAGINA = SALIDA + '/static', PUERTO = Number(process.env.PORT ?? 3000)
const { routes } = JSON.parse(readFileSync(SALIDA + '/config.json', 'utf8')) as { routes: Ruta[] }
const { default: api } = (await import(pathToFileURL(SALIDA + '/functions/api.func/index.mjs').href)) as { default: (a: IncomingMessage, b: ServerResponse) => Promise<void> }
const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
}
const archivo = (x: string) => { const f = normalize(PAGINA + decodeURIComponent(x)); return f.startsWith(PAGINA + '/') && existsSync(f) && statSync(f).isFile() ? f : null }

createServer(async (q, r) => {
  const [camino = '/', busca = ''] = (q.url ?? '/').split('?')
  let va = camino, consulta = busca
  try {
    for (const x of routes) {
      if (x.handle === 'filesystem') { if (archivo(va === '/' ? '/index.html' : va)) break; continue }
      const m = x.src ? new RegExp(`^(?:${x.src})$`).exec(va) : null
      if (!m) continue
      for (const [k, v] of Object.entries(x.headers ?? {})) r.setHeader(k, v)
      if (x.dest) { const [a = '/', b = ''] = x.dest.replace(/\$(\d)/g, (_, i) => m[Number(i)] ?? '').split('?'); va = a; consulta = [b, consulta].filter(Boolean).join('&') }
      if (!x.continue) break
    }
    if (va === '/api') { q.url = '/api?' + consulta; return await api(q, r) }
    const f = archivo(va === '/' ? '/index.html' : va)
    if (!f) { r.writeHead(404).end('No existe.'); return }
    r.writeHead(200, { 'content-type': TIPOS[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f))
  } catch (e) { console.error(e); if (!r.headersSent) r.writeHead(500); r.end() }
}).listen(PUERTO, () => console.log(`http://localhost:${PUERTO}`))
