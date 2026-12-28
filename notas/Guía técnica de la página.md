# Guía técnica de la página

Contenido y textos: [Página web](Página%20web.md).

## El proyecto

| Dato | Valor |
| --- | --- |
| Nombre | Unbroken Studio |
| Id | No va en este repositorio. Se lee con `GET /projects` y se guarda en `pagina/proyecto.local`, que Git ignora |
| Base | `nuxt_clientportal_vibe_v1`, producto `landing_page`, alojamiento `managed` |
| Estado | Publicada. La dirección está en `pagina/direccion.txt`; la escribe `publica.mjs` |
| Vista previa | La da el mismo proyecto, en `*.app.clientclub.net` |
| API | `https://services.leadconnectorhq.com/ai-builder-api`, encabezado `Version: v3` |

La vista previa y la página publicada no se abren desde el entorno de Claude: ese sitio no está en la lista de los permitidos. La publicada se revisa en GitHub: **Actions**, **Página publicada**. Ahí también se mide su velocidad.

La pantalla de carga es de la base y no se edita. Su aspecto se cambia al final de `sitio/app/assets/css/app.css`, fuera de `@layer base`: dentro de una capa gana el estilo de la base.

Los sitios y embudos clásicos no se pueden crear por API ni por MCP. El respaldo es pegar el HTML a mano en su editor.

## Herramientas

En `pagina`:

- `ghl.mjs`: `ls`, `cat`, `baja`, `busca` y `run`. Exporta `api`, `ve`, `busca`, `pon`, `quita`, `guarda` y `corrida`.
- `bajatodo.mjs <carpetas>`: copia carpetas completas a `pagina/kernel`, que Git no guarda.
- `sitio`: ahí van las páginas propias, con la misma ruta que tienen en el proyecto (`app/...`, `public/...`).
- `sube.mjs`: sube lo que cambió en `sitio`, lo guarda y espera la revisión de Go High Level. No publica. Con `--lista` solo dice qué cambió.
- `vista`: arma una copia local, la fotografía y recorre cada paso. Cómo se usa: `pagina/vista/LEEME.md`.
- `baja-armada.mjs`: baja a `pagina/armada` la página ya armada por Go High Level. Git no la guarda. `vista/real.cjs` la prueba.
- `publica.mjs`: dice qué versión se publicaría. Con `--ya` la publica. Se detiene si hay cambios sin subir o si la última revisión no terminó bien.

Precios, horarios, fechas y ligas están en un solo archivo: `sitio/app/assets/estudio.ts`.

| Dato | Qué hace |
| --- | --- |
| `ESTUDIO.legal` y `ESTUDIO.correo` | El nombre legal y el correo de contacto. Salen en el aviso de privacidad. **Mientras falta uno, `HAY_CUENTAS` es falso:** la página no pide datos y las páginas de cuenta llevan a otra |
| `PRIMER_DIA` | La fecha de apertura, como `'2027-01-18'`. En `null`, la página no ofrece horas |
| `APERTURA` | Lo que dice mientras no hay fecha: «Abrimos en enero de 2027» |
| `BOTON` | El texto de los dos botones que más se repiten, en cada caso |
| `DEVUELVE` | Lo que se le devuelve al socio fundador: `'tu primer mes'`. En `null`, la página no ofrece garantía. Cambia junto con `GARANTIA`, en `vista/cerrada.cjs` y en `app/compartido/reglas.ts` |

Para probar los otros casos sin cambiar ese archivo: `CUENTAS=1 node vista/arma.mjs carpeta` y `PRIMER_DIA=2027-01-04 node vista/arma.mjs carpeta`.

### Cambiar un precio

1. La página: `PLANES` en `estudio.ts`, y los textos de `pages/2x1.vue`, `pages/planes.vue` y `features/estudio/negocio.ts`.
2. La revisión: `PRECIOS` en `vista/cerrada.cjs`. Marca cualquier otro precio que aparezca en una página.
3. La app: `PLANES` en `app/compartido/reglas.ts`.
4. Go High Level: `node scripts/prepara.ts --precios`, desde `app`.
5. [Planes y horarios](Planes%20y%20horarios.md) y [Respuestas para el lanzamiento](Respuestas%20para%20el%20lanzamiento.md), con su PDF y su versión en línea.

### Lo publicado y el borrador

`sitio` es el diseño nuevo, el que está en el borrador. Lo publicado es `pagina/sitio` del cambio `0e9afd4` con `pagina/publicada.patch` encima. Para cambiar solo lo publicado:

1. `git worktree add <carpeta> 0e9afd4` y, adentro, `git apply` con `publicada.patch`.
2. Copiar ahí `proyecto.local` y `subido.local.json`, hacer el cambio y correr `sube.mjs`, `baja-armada.mjs`, `vista/real.cjs` y `publica.mjs --ya`.
3. Traer de regreso `subido.local.json` y `publicado.local.json`, y volver a correr `sube.mjs` en `pagina` para que el diseño nuevo regrese al borrador.

Al publicar el diseño nuevo se borran `publicada.patch` y este apartado.

Una página que necesita cuenta lleva `definePageMeta({ middleware: conCuentas() })`, de `features/estudio/pagina.ts`.

Se corren desde `pagina` con `NODE_USE_ENV_PROXY=1`.

Para volver a tener la base completa:

```bash
node bajatodo.mjs app/design-system app/features app/assets app/layouts app/lib app/pages app/plugins scripts .ai-builder/design-system
```

Además hacen falta `.ai-builder/elements` (`INDEX.md`, `skills/*.md`, `types`), `app/app.vue`, `app/error.vue`, `package.json`, `nuxt.config.ts`, `tsconfig.json`, `components.json` y `AGENTS.md`.

## Cómo se sube un cambio

`node sube.mjs` hace los pasos 1 a 4.

1. Escribir archivos: `POST /cli/projects/{P}/sandbox/edit` con `{path, action, content, encoding}`. `action` es `update`, `delete` o `patch`.
2. Guardar: `POST /cli/projects/{P}/sandbox/checkpoint` con `{reason: 'turn_complete'}`.
3. Correr la revisión: `POST /projects/{P}/runs` con `{prompt, externalAgent: true, productTarget: 'landing_page', summary: {title, outcomes}}` y encabezado `Idempotency-Key`. `outcomes` admite seis.
4. Leer `GET /projects/{P}/runs/{id}` hasta `ready` o `failed`, y corregir `checkProblems`.
5. Bajarla con `baja-armada.mjs` y recorrerla con `vista/real.cjs`.
6. **Solo con el visto bueno del estudio:** `publica.mjs --ya`. Pregunta a `GET /projects/{P}/publishability`, manda `POST /projects/{P}/infra/promote-to-production` con `{sourceRunId, idempotencyKey}` y lee `/infra/publish-jobs/{id}`. La API no tiene cómo retirarla: eso se hace en el constructor.
7. Dominio: `POST /projects/{P}/changes/plan` con `{kind: 'domain', change: {host, trafficType}}` y después `/changes/apply` con `{planId}`. Devuelve los registros DNS.

Otros tipos de cambio: `records`, `modules`, `appearance`, `mobile` y `assets`. `modules` cambia el portal de toda la cuenta: no se usa sin permiso.

## Reglas de la base

- Nuxt 4 que se arma en el navegador (`ssr: false`). No tiene servidor propio.
- Todo se importa a mano: Vue de `vue`; `definePageMeta`, `useHead`, `navigateTo` y `useRoute` de `#imports`; los componentes por su ruta `@/design-system/...`; los iconos de `@lucide/vue` con `Icon`.
- **Se puede editar:** `app/pages`, `app/layouts`, `app/features`, `app/design-system/{primitives,atoms,molecules,organisms,templates}`, `app/assets`, `app/error.vue`, `app/theme.json` y `public`.
- **No se toca:** `nuxt.config.ts`, `package.json`, `app/app.vue`, `app/lib`, `app/plugins`, los tokens, `scripts`, `app/pages/_kernel` y `.ai-builder/elements`.
- La revisión rechaza, fuera del sistema de diseño: colores fijos, `text-white`, `bg-black`, colores de la paleta de Tailwind, clases de color en `Button` y `Badge`, flechas en botones, `bg-clip-text` y tipografías propias.
- También rechaza que falten `/sign-in` o `/reset-password`, que una función importe otra función, página o plantilla, y que se importe la raíz de `@ghl/clientportal-elements`. Se usan sus entradas `/appointments`, `/clientportal`, `/billing` y `/records`.
- Sin `localStorage`, `sessionStorage` ni IndexedDB. Sin `<button>` directo. Sin emojis como iconos. Solo modo claro.
- `pages/index.vue` se reemplaza completa. `<Toaster rich-colors />` se queda en las plantillas `default` y `bare`.
- Cada botón hace algo real.
- La revisión completa es `pnpm verify`: tipos, capas y tema. Las capas se revisan con `node scripts/check-layers.mjs`.

## La marca

- Colores en `app/assets/css/app.css`, en `:root`: `--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--band`, `--highlight`, entre otros.
- Tipografías en `app/assets/fonts.ts`: exporta `fonts`, una lista con la liga de Google Fonts de Montserrat e Inter.
- Los valores están en [Reglas de marca y textos](Reglas%20de%20marca%20y%20textos.md). El rojo es un color aparte y solo va en los corazones.

## Imágenes y movimiento

- `design-system/organisms/Costal.vue`: el costal de la portada. Cuelga como péndulo y responde al mouse, al dedo y al teclado. Si la persona pidió menos movimiento en su aparato, se queda quieto.
- `design-system/molecules/`: `Quiebre.vue` es el título que se parte y se cierra con cada golpe; `Doce.vue`, la tira de 12 HITs; `Reloj.vue`, el anillo que se llena al bajar; `Foto.vue`, una imagen en AVIF con WebP de respaldo.
- `features/estudio/Encabezado.vue`: así abre cada página. `imagen` dice qué cuelga arriba.
- La pared es un fondo de `app.css`: `.muro` en la portada y `.muro-lado` en las demás. La pantalla de carga pinta la misma pared en el mismo lugar, para que ya esté puesta cuando la página abre.
- En `Heading`, la clase del tamaño va antes que la de `leading`. Al revés, la base borra el `leading`. Los tamaños de los títulos están en `design-system/atoms/scale.ts`.
- Las imágenes salen de `pagina/imagenes`. Cómo se hacen: `pagina/imagenes/LEEME.md`.

En un celular sencillo simulado, con internet lento y desde una copia local, la portada nueva saca 76 de 100 en velocidad y enseña lo principal a los 4.5 segundos. En accesibilidad y en búsqueda saca 100. La medición de la página publicada se hace en GitHub y no se compara con esta.

## Componentes

| Componente | Opciones |
| --- | --- |
| `Section` | `space` sm, md, lg; `tone` default, card, muted, band, primary |
| `Container` | `width` sm, md, lg, full |
| `Heading` | `level` 1 a 4, `as` |
| `Text` | `size` xs a xl; `tone` default, muted, destructive |
| `Stack`, `Inline`, `Grid` | `gap`; en `Grid`, `minItemWidth` |
| `Button` | default, outline, secondary, ghost, link, destructive, band, band-outline, band-ghost, highlight, on-primary. Mide 36 px de alto: para los 50 px, `class="h-12 px-5 text-base"`. Con `as-child` envuelve un `NuxtLink` |
| `TopNavShell` | `brand`, `nav`, `bottomNav`, `overlay`, `menuLabel`; espacios default, actions, footer |
| `SiteFooter` | `brand`, `tagline`, `columns`, `note` |
| `AuthShell` | `brand`, espacio aside |
| `AsyncView` | `status`, `error`, títulos y textos, `@retry` |
| `FormField` | `label`, `description`, `error` |

`BrandMark` pone el logo y el nombre juntos. El logo ya trae el nombre, así que hace falta una pieza propia.

Los textos en inglés por traducir están en `app/features/auth`, en las páginas de entrar, crear cuenta y recuperar contraseña, y en `AsyncView`, `ErrorState`, `TopNavShell` y `error.vue`.

## Cuentas

- Toda página está abierta, salvo que un grupo de acceso la cierre.
- `signInPath(route.fullPath)` y `signUpPath(...)` están en `@/lib/clientportal`. Al entrar regresa a `?redirect=`.
- Entrar y crear cuenta se pasan ese `?redirect=` entre sí, para que quien venía a apartar termine de hacerlo. Sin ese dato, la persona llega a `/cuenta`.
- `useMember()` da `signedIn`, `member`, `status` y `signOut`.

## Clases

De `@ghl/clientportal-elements/appointments`:

- `useAppointmentSlots(calendarId, {from, to, timezone})`: hasta 31 días.
- `useBookAppointment().book(calendarId, startTime, {notes})`. Errores: `ACCESS_REQUIRED`, `UNAVAILABLE`, `IN_PROGRESS`, `FAILED`.
- `useCancelAppointment().cancel(id)`.
- `useAppointments()`: próximas, de hoy y pasadas. Sirve para ver si ya usó su clase de prueba.
- **Una clase `completed` no es una clase tomada:** es cualquier cita confirmada que ya pasó. Solo `showed` cuenta como asistencia y suma HITs.
- `useAppointmentCalendars().openBooking`: abre la ventana de reservas de Go High Level.

Los calendarios se buscan por su nombre, porque sus identificadores no van en este repositorio. Solo salen los que tienen encendido «Client Portal booking»: [Guía técnica de Go High Level](Guía%20técnica%20de%20Go%20High%20Level.md).

La guía dice que los calendarios colectivos y de servicio siguen usando la ventana de reservas. De los de clase no dice nada: falta apartar una de verdad.

El WhatsApp y la meta de la clase de prueba van en `notes` al apartar. El teléfono también se guarda en el perfil del portal, que no es el teléfono del contacto.

## Pagos y plan

- De `/billing`: la persona confirma con un código y ve sus suscripciones, con `cancel(id)` y `openUpdatePayment(id)` cuando están disponibles. Falta comprobar si funcionan con Mercado Pago.
- Para saber si alguien ya es socio, `useJourneyProgress(pipelineId)` de `/opportunities` muestra en qué etapa va dentro de un embudo publicado. Falta ver si se puede publicar «Miembros» desde fuera del constructor.
- Las ligas de pago van en un solo archivo de datos. Mientras estén vacías, los botones llevan a la clase de prueba.

## Verla antes de subirla

Los pasos están en `pagina/vista/LEEME.md`. Los paquetes `@ghl/*` son privados y no se guardan en este repositorio: la copia local usa sustitutos y la prueba con la página armada usa los verdaderos, bajados en el momento.

## Límites de este constructor

- La página se arma en el navegador. El archivo que recibe un buscador o WhatsApp no trae el título ni la imagen de cada página; se agregan al abrirla. El encabezado de ese archivo está protegido.
- Los colores y el nombre configurados en el portal no cambian la página: mandan los de `app.css`.

## Fuentes

- [Cómo empezar con Client App Builder](https://help.gohighlevel.com/support/solutions/articles/155000009532-getting-started-with-client-app-builder-build-custom-web-and-mobile-apps-with-ai)
- [Qué es Client App Builder](https://help.gohighlevel.com/support/solutions/articles/155000009218-client-app-builder-build-branded-client-portal-apps-for-web-and-mobile)
- [AI Studio, la alternativa con servidor propio](https://help.gohighlevel.com/support/solutions/articles/155000007587-ai-studio-in-highlevel) y [su conexión con GitHub](https://help.gohighlevel.com/support/solutions/articles/155000009214-how-to-use-git-sync-in-ai-studio)
- [Precios de los productos con IA](https://help.gohighlevel.com/support/solutions/articles/155000006652-ai-product-pricing), donde no aparece Client App Builder
- [Los sitios no se pueden crear por API](https://ideas.gohighlevel.com/website/p/mcp-support-for-building-sites-funnels-ai-studio-websites)
