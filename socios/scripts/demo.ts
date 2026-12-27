// Junta la demostración en una sola página que se abre sin servidor.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const r = await build({
  entryPoints: ['demo/main.tsx'], bundle: true, minify: true, write: false, outdir: 'demo/salida', format: 'iife', target: 'es2022', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
  loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.woff2': 'dataurl' }, legalComments: 'none', charset: 'utf8',
  plugins: [{ name: 'sin-camara', setup(b) { b.onResolve({ filter: /^jsqr$/ }, () => ({ path: 'jsqr', namespace: 'vacio' })); b.onLoad({ filter: /.*/, namespace: 'vacio' }, () => ({ contents: 'export default () => null' })) } }],
})
const de = (fin: string) => r.outputFiles.find((f) => f.path.endsWith(fin))!.text
const html = readFileSync('demo/index.html', 'utf8')
  .replace('  </head>', () => `    <style>${de('.css').replaceAll('</style', '<\\/style')}</style>\n  </head>`)
  .replace('    <script type="module" src="./main.tsx"></script>', () => `    <script>${de('.js').replaceAll('</script', '<\\/script')}</script>`)
mkdirSync('demo/salida', { recursive: true })
writeFileSync('demo/salida/index.html', html)
console.log(`demo/salida/index.html, ${Math.round(html.length / 1024)} KB`)
