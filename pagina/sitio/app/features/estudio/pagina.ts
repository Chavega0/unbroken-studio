import { navigateTo, useHead, useRoute } from '#imports'

import { HAY_CUENTAS } from '@/assets/estudio'

/** Para las páginas que solo sirven con cuenta: mientras no se pueden crear, llevan a otra. */
export const conCuentas = (otra = '/clase-de-prueba') => () => (HAY_CUENTAS ? undefined : navigateTo(otra, { replace: true }))

/** El título, la descripción y la imagen con que se comparte cada página. */
export function pagina({ titulo, descripcion, oculta = false }: { titulo: string; descripcion: string; oculta?: boolean }) {
  const origen = window.location.origin
  const url = origen + useRoute().path
  useHead({
    title: titulo,
    htmlAttrs: { lang: 'es-MX' },
    meta: [
      { name: 'description', content: descripcion },
      { name: 'theme-color', content: 'rgb(22, 22, 22)' },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'es_MX' },
      { property: 'og:site_name', content: 'Unbroken Studio' },
      { property: 'og:title', content: titulo },
      { property: 'og:description', content: descripcion },
      { property: 'og:url', content: url },
      { property: 'og:image', content: `${origen}/img/compartir.jpg` },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(oculta ? [{ name: 'robots', content: 'noindex' }] : []),
    ],
    link: [
      { rel: 'canonical', href: url },
      { rel: 'icon', type: 'image/svg+xml', href: '/img/icono.svg' },
      { rel: 'apple-touch-icon', href: '/img/icono-180.png' },
    ],
  })
}
