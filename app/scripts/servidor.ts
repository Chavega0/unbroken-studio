// Junta el servidor en un solo archivo, listo para Supabase: supabase/functions/api/index.js
import { build } from 'esbuild'

await build({
  stdin: {
    contents: `import { crearEntrada } from './servidor/entrada.ts'
import { enPostgres } from './servidor/postgres.ts'
const v = (n) => Deno.env.get(n)
const atiende = crearEntrada({
  GHL_TOKEN: v('GHL_TOKEN'), GHL_LOCATION_ID: v('GHL_LOCATION_ID'), SECRETO: v('SECRETO'), RELOJ_SECRETO: v('RELOJ_SECRETO'), ORIGENES: v('ORIGENES'),
  CORREO_REMITENTE: v('CORREO_REMITENTE'), REVISION_CORREO: v('REVISION_CORREO'), REVISION_CODIGO: v('REVISION_CODIGO'),
}, { almacen: enPostgres(v('SUPABASE_DB_URL')) })
Deno.serve({ port: Number(v('PORT') ?? 8000) }, atiende)`,
    resolveDir: process.cwd(), loader: 'ts',
  },
  bundle: true, format: 'esm', platform: 'neutral', target: 'es2022', outfile: 'supabase/functions/api/index.js',
  plugins: [{ name: 'npm', setup(b) { b.onResolve({ filter: /^postgres$/ }, () => ({ path: 'npm:postgres@3.4.12', external: true })) } }],
  banner: { js: '// Se genera con «npm run servidor». El código que se edita está en la carpeta servidor.' },
})
console.log('Listo: supabase/functions/api/index.js')
