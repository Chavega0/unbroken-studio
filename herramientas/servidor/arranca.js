// Corre el servidor ya armado, igual que en Supabase, pero hablando con el Go High Level de mentira.
const real = globalThis.fetch, falso = Deno.env.get('FALSO')
globalThis.fetch = (u, o) => real(String(u).replace('https://services.leadconnectorhq.com', falso), o)
await import('../../app/supabase/functions/api/index.js')
