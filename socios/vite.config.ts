import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  build: { outDir: '.vercel/output/static', emptyOutDir: true, target: 'es2022' },
  // Varias pruebas usan la misma base de datos: van una por una.
  test: { include: ['pruebas/**/*.test.ts'], fileParallelism: false },
})
