import { createRoot } from 'react-dom/client'
import { App } from './app.tsx'
import './estilo.css'
import { llegada, nube } from './nube.ts'

const cli = nube(), motivo = llegada()
// Después de pagar, la cuenta se vuelve a pedir varias veces mientras Stripe avisa.
if (motivo === 'pago' || motivo === 'oxxo') for (const s of [2, 5, 9, 15, 25]) setTimeout(() => window.dispatchEvent(new Event('online')), s * 1000)
if (motivo === 'inscribirme' && !location.hash) location.hash = '/pagos'
createRoot(document.getElementById('raiz')!).render(<App cli={cli} motivo={motivo} conHash />)
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => {})
