/**
 * Mide la página publicada como lo hace Google en un celular sencillo y con internet lento.
 * Corre en GitHub, dentro de Actions > Página publicada. Necesita Lighthouse en la carpeta de LIGHTHOUSE.
 */
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFileSync } = require('child_process')

const BASE = (process.env.DIRECCION || fs.readFileSync(path.join(__dirname, '../direccion.txt'), 'utf8')).trim().replace(/\/$/, '')
const NOTAS = { performance: 'velocidad', accessibility: 'accesibilidad', 'best-practices': 'buenas prácticas', seo: 'buscadores' }
const TIEMPOS = { 'first-contentful-paint': 'primer trazo', 'largest-contentful-paint': 'lo principal', 'total-blocking-time': 'trabado', 'cumulative-layout-shift': 'brincos', 'total-byte-weight': 'peso' }

const dicho = ['/', '/planes', '/clase-de-prueba'].map(ruta => {
  const f = path.join(os.tmpdir(), `mide${ruta.replace(/\W/g, '-')}.json`)
  execFileSync(process.env.LIGHTHOUSE, [BASE + ruta, '--output=json', `--output-path=${f}`, '--quiet', '--locale=es', '--chrome-flags=--headless=new --no-sandbox'], { stdio: 'inherit' })
  const r = JSON.parse(fs.readFileSync(f, 'utf8'))
  const usadas = new Set(Object.values(r.categories).flatMap(c => c.auditRefs.filter(a => a.weight > 0).map(a => a.id)))
  const falla = Object.values(r.audits).filter(a => usadas.has(a.id) && !TIEMPOS[a.id] && a.score !== null && a.score < 0.9).map(a => `${a.id}: ${a.title}${a.displayValue ? ` (${a.displayValue})` : ''}${(a.details?.items ?? []).slice(0, 3).map(i => i.node?.snippet ?? i.url ?? i.source?.url ?? i.description).filter(Boolean).map(x => `\n        ${String(x).slice(0, 170)}`).join('')}`)
  return [`${ruta}: ${Object.entries(NOTAS).map(([k, n]) => `${n} ${Math.round(r.categories[k].score * 100)}`).join(', ')}`, `    ${Object.entries(TIEMPOS).map(([k, n]) => `${n} ${r.audits[k].displayValue}`).join(', ')}`, ...falla.map(x => `    · ${x}`)].join('\n')
}).join('\n')
console.log(dicho)
if (process.env.GITHUB_ACTIONS) console.log(`::notice title=Velocidad en celular::${dicho.slice(0, 4000).replace(/%/g, '%25').replace(/\r/g, '').replace(/\n/g, '%0A')}`)
