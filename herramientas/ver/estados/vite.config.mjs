import react from '../../../app/node_modules/@vitejs/plugin-react/dist/index.js'
const ruta = (x) => new URL(x, import.meta.url).pathname
export default {
  root: ruta('../../../app/'), base: './',
  plugins: [react(), { name: 'estados', enforce: 'pre', transform(c, id) { if (id.endsWith('/demo/ejemplo.ts')) return c.replace("instante('2027-02-09', '18:20').getTime()", "(globalThis.__hoy ?? instante('2027-02-09', '18:20').getTime())").replace("  const huella = await s.huella('ejemplo')", "  await globalThis.__cambia?.({ f, sofia, cita, instante, persona, almacen, gael })\n  const huella = await s.huella('ejemplo')") } }],
  build: { outDir: ruta('./dist/'), emptyOutDir: true, target: 'es2022' },
}
