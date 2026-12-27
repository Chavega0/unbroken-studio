// Guarda la app en el celular para que el pase abra aunque no haya internet. Los datos nunca se guardan aquí.
const CAJA = 'ubkn-v1'
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CAJA).then((c) => c.add('/'))); self.skipWaiting() })
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CAJA).map((k) => caches.delete(k)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return
  if (e.request.mode === 'navigate') {
    // La página siempre se busca primero en internet; si tarda o no hay, se abre la guardada.
    e.respondWith((async () => {
      const c = await caches.open(CAJA)
      try {
        const r = await Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 4000))])
        if (r.ok) await c.put('/', r.clone())
        return r
      } catch { return (await c.match('/')) ?? Response.error() }
    })())
    return
  }
  if (!u.pathname.startsWith('/assets/') && !/\.(png|jpg|woff2|webmanifest)$/.test(u.pathname)) return
  e.respondWith((async () => {
    const c = await caches.open(CAJA), ya = await c.match(e.request)
    if (ya) return ya
    const r = await fetch(e.request)
    if (r.ok) await c.put(e.request, r.clone())
    return r
  })())
})
