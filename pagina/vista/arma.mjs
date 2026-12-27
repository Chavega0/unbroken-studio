/**
 * Arma una copia de la página para verla aquí, con personas de ejemplo en lugar de la cuenta real.
 *   node vista/arma.mjs [carpeta]
 *   CUENTAS=1 node vista/arma.mjs [carpeta]               con un nombre legal y un correo de mentira, para probar las cuentas
 *   PRIMER_DIA=2027-01-04 node vista/arma.mjs [carpeta]   además, con una fecha de apertura de mentira, para probar las reservas
 * La primera vez, dentro de la carpeta: npm install. Después: npx nuxt dev
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const vista = dirname(fileURLToPath(import.meta.url))
const pagina = dirname(vista)
const destino = resolve(process.argv[2] ?? join(vista, 'armado'))
if (!existsSync(join(pagina, 'kernel/app'))) throw new Error('Falta la base. Bájala con: node bajatodo.mjs')
mkdirSync(destino, { recursive: true })
for (const x of ['app', 'public', 'scripts']) rmSync(join(destino, x), { recursive: true, force: true })
const pasa = (de, a = '') => cpSync(join(pagina, de), join(destino, a), { recursive: true, force: true })
for (const x of ['app', 'scripts', 'nuxt.config.ts', 'tsconfig.json', 'components.json']) pasa(`kernel/${x}`, x)
for (const x of ['app', 'public']) if (existsSync(join(pagina, 'sitio', x))) pasa(`sitio/${x}`, x)
/** Datos de mentira, solo en la copia. */
function pon(forma, linea) {
  const datos = join(destino, 'app/assets/estudio.ts'), antes = readFileSync(datos, 'utf8')
  if (!forma.test(antes)) throw new Error(`No encontré ${forma} en estudio.ts`)
  writeFileSync(datos, antes.replace(forma, linea))
}
const { CUENTAS, PRIMER_DIA } = process.env
if (CUENTAS || PRIMER_DIA) {
  pon(/^  legal: .*$/m, "  legal: 'Persona de Ejemplo' as string | null,")
  pon(/^  correo: .*$/m, "  correo: 'hola@ejemplo.mx' as string | null,")
}
if (PRIMER_DIA) pon(/^export const PRIMER_DIA = .*$/m, `export const PRIMER_DIA = '${PRIMER_DIA}' as string | null`)
if (!existsSync(join(destino, 'package.json'))) cpSync(join(vista, 'package.json'), join(destino, 'package.json'))
// Las piezas de ejemplo ocupan el lugar de las de Go High Level y usan sus mismos tipos.
const ghl = join(destino, 'node_modules/@ghl')
rmSync(ghl, { recursive: true, force: true })
cpSync(join(vista, 'piezas'), ghl, { recursive: true })
const piezas = join(ghl, 'clientportal-elements')
cpSync(join(pagina, 'kernel/.ai-builder/elements/types'), join(piezas, 'types'), { recursive: true })
const comun = join(piezas, 'types/layers/common')
mkdirSync(join(comun, 'core-layer/headless'), { recursive: true })
mkdirSync(join(comun, 'media-layer/utils'), { recursive: true })
writeFileSync(join(comun, 'core-layer/headless/types.d.ts'), "export type ElementsStatus = 'loading' | 'error' | 'empty' | 'ready'\n")
writeFileSync(join(comun, 'core-layer/headless/status.d.ts'), 'export declare const errorMessage: (e: unknown) => string\nexport declare const statusOf: (e: unknown) => string\n')
writeFileSync(join(comun, 'media-layer/utils/image.utils.d.ts'), 'export declare const generateDRMImageUrl: (x: string) => string\nexport declare const optimisedAvatarUrl: (x: string) => string\n')
console.log(`Lista en ${destino}`)
