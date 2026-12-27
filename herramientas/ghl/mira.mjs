// Solo lectura: qué contesta cada parte de la cuenta con la llave guardada. No imprime datos de clientes.
const lugar = process.argv[2], raiz = 'https://services.leadconnectorhq.com'
const v = '2021-07-28', de = `altId=${lugar}&altType=location`
const l = [
  ['campos', `/locations/${lugar}/customFields?model=contact`, v, (x) => x.customFields?.length],
  ['valores', `/locations/${lugar}/customValues`, v, (x) => x.customValues?.length],
  ['etiquetas', `/locations/${lugar}/tags`, v, (x) => x.tags?.length],
  ['calendarios', `/calendars/?locationId=${lugar}`, v, (x) => x.calendars?.length],
  ['equipo', `/users/?locationId=${lugar}`, v, (x) => x.users?.length],
  ['productos', `/products/?locationId=${lugar}&limit=100`, v, (x) => x.products?.length],
  ['suscripciones', `/payments/subscriptions?${de}&limit=1`, v, (x) => x.totalCount],
  ['transacciones', `/payments/transactions?${de}&limit=1`, v, (x) => x.totalCount],
  ['pasos de automatización', `/workflows/step-types?locationId=${lugar}&limit=1`, 'v3', (x) => x.total],
]
await Promise.all(l.map(async ([n, ruta, version, cuenta]) => {
  const r = await fetch(raiz + ruta, { headers: { authorization: 'Bearer proxy-injected', version, accept: 'application/json' }, signal: AbortSignal.timeout(30000) }).catch((e) => ({ status: 0, text: async () => String(e) }))
  const t = await r.text(); let x = null; try { x = JSON.parse(t) } catch {}
  console.log(`${n}: ${r.status} ${r.status === 200 ? 'hay ' + cuenta(x) : String(x?.message ?? t).slice(0, 200)}`)
}))
