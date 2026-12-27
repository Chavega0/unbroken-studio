import react from '/home/user/unbroken-app/node_modules/@vitejs/plugin-react/dist/index.js'
export default {
  root: '/home/user/unbroken-app', base: './',
  plugins: [react(), { name: 'estados', enforce: 'pre', transform(c, id) { if (id.endsWith('/demo/ejemplo.ts')) return c.replace("  const huella = await s.huella('ejemplo')", "  await globalThis.__cambia?.({ f, sofia, cita, instante, persona, almacen, gael })\n  const huella = await s.huella('ejemplo')") } }],
  build: { outDir: '/tmp/claude-0/s/640385910151/scratchpad/ver/estados/dist', emptyOutDir: true, target: 'es2022' },
}
