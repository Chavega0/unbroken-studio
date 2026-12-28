import { ESTUDIO, HAY_FECHA, PRIMER_DIA, SEMANA } from '@/assets/estudio'

const DIA = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const

/** Los datos del estudio como los lee Google: solo lo que ya es cierto. */
export function datosDelEstudio() {
  const origen = window.location.origin
  const abre = (dia: number) => SEMANA.find(c => c.dia === dia)?.hora
  return {
    '@context': 'https://schema.org',
    '@type': ['SportsActivityLocation', 'LocalBusiness'],
    name: ESTUDIO.nombre,
    url: origen,
    logo: `${origen}/img/icono-512.png`,
    image: `${origen}/img/compartir.jpg`,
    slogan: ESTUDIO.eslogan,
    description: 'Clases de una hora de box, muay thai, kickboxing y acondicionamiento en Coyoacán.',
    address: { '@type': 'PostalAddress', streetAddress: 'Av. División del Norte 3396, Xotepingo', addressLocality: 'Coyoacán', addressRegion: 'Ciudad de México', addressCountry: 'MX' },
    hasMap: ESTUDIO.mapa,
    // Sin fecha de apertura no se dice un horario: Google lo mostraría como abierto.
    ...(HAY_FECHA
      ? {
          openingHoursSpecification: [
            { '@type': 'OpeningHoursSpecification', dayOfWeek: DIA.slice(0, 5), opens: abre(1), closes: '21:00', validFrom: PRIMER_DIA },
            { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: abre(6), closes: '11:00', validFrom: PRIMER_DIA },
          ],
        }
      : {}),
    priceRange: '$1,299 a $1,799 al mes',
    ...(ESTUDIO.whatsapp ? { telephone: `+52${ESTUDIO.whatsapp}` } : {}),
  }
}
