// Arma todo lo que Vercel necesita en .vercel/output: la página, el servidor y las reglas de seguridad.
import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import { build as junta } from 'esbuild'
import { build as pagina, loadEnv } from 'vite'
import { entorno } from '../servidor/entorno.ts'

const env = loadEnv('production', process.cwd(), ''), { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: llave } = entorno(env)
if (!url || !llave) { console.error('Falta conectar Supabase: VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. LEEME.md dice cómo.'); process.exit(1) }
// La página las lleva escritas adentro. No son secretas.
Object.assign(process.env, { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: llave })

const SALIDA = '.vercel/output', FUNCION = SALIDA + '/functions/api.func'
await pagina({ logLevel: 'warn' })
await junta({
  entryPoints: ['servidor/vercel.ts'], outfile: FUNCION + '/index.mjs', bundle: true, platform: 'node', target: 'node24', format: 'esm', minifySyntax: true, legalComments: 'none',
  // Algunas librerías todavía piden sus piezas con require.
  banner: { js: "import { createRequire as crea } from 'node:module'; const require = crea(import.meta.url);" },
})

const politica = [
  "default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'", `connect-src 'self' ${new URL(url).origin}`,
  "manifest-src 'self'", "worker-src 'self'", "media-src 'self' blob:", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ')
const deja = (ruta: string, x: unknown) => writeFileSync(ruta, JSON.stringify(x, null, 2) + '\n')
mkdirSync(FUNCION, { recursive: true })
deja(FUNCION + '/.vc-config.json', { runtime: 'nodejs24.x', handler: 'index.mjs', launcherType: 'Nodejs', maxDuration: 60, shouldAddHelpers: false })
deja(SALIDA + '/config.json', {
  version: 3,
  routes: [
    {
      src: '/(.*)', continue: true,
      headers: {
        'content-security-policy': politica, 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY',
        'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'camera=(self), microphone=(), geolocation=(), payment=()',
      },
    },
    { src: '/assets/(.*)', continue: true, headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    { src: '/api/(.*)', dest: '/api?ruta=$1' },
    { handle: 'filesystem' },
    // Cualquier otra dirección abre la app; las piezas que ya no existen responden 404.
    { src: '/(?!assets/)[^.]*', dest: '/index.html' },
  ],
  // La revisión de avisos: una vez al día (9:05 am) o cada hora con AVISOS_CADA=hora, que pide el plan Pro de Vercel.
  crons: [{ path: '/api/avisos', schedule: env.AVISOS_CADA === 'hora' ? '5 14-23,0-3 * * *' : '5 15 * * *' }],
})
console.log(`Listo: ${SALIDA}. El servidor pesa ${Math.round(statSync(FUNCION + '/index.mjs').size / 1024)} KB.`)
