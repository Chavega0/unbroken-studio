// Los datos del estudio que van dentro de la app.
export const ESTUDIO = {
  nombre: 'Unbroken Studio',
  direccion: 'Av. División del Norte 3396',
  colonia: 'Xotepingo, Coyoacán',
  mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Av. División del Norte 3396, Xotepingo, Coyoacán, Ciudad de México'),
  frase: 'Hoy le ganas al de ayer',
}
/** La dirección del servidor se pone al construir la app: VITE_SERVIDOR=https://… npm run app */
export const SERVIDOR = (import.meta.env.VITE_SERVIDOR as string | undefined)?.trim() || null
