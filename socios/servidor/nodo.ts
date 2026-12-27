// Pasa las peticiones de Node a la forma estándar de la web y regresa la respuesta.
import type { IncomingMessage, ServerResponse } from 'node:http'

export const nodo = (f: (r: Request) => Promise<Response>) => async (req: IncomingMessage, res: ServerResponse) => {
  const una = (h: string) => { const v = req.headers[h]; return (Array.isArray(v) ? v[0] : v)?.split(',')[0]?.trim() }
  const trozos: Buffer[] = []
  let largo = 0
  for await (const t of req) { largo += (t as Buffer).length; if (largo > 1_000_000) { res.writeHead(413).end(); return } trozos.push(t as Buffer) }
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) if (v !== undefined && !k.startsWith(':')) headers.set(k, Array.isArray(v) ? v.join(', ') : v)
  const conCuerpo = req.method !== 'GET' && req.method !== 'HEAD'
  const r = await f(new Request(`${una('x-forwarded-proto') ?? 'http'}://${una('x-forwarded-host') ?? una('host') ?? 'localhost'}${req.url ?? '/'}`, { method: req.method ?? 'GET', headers, ...(conCuerpo ? { body: Buffer.concat(trozos) } : {}) }))
  res.writeHead(r.status, Object.fromEntries(r.headers))
  res.end(Buffer.from(await r.arrayBuffer()))
}
