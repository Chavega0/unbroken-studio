# Guía técnica de la app

Está en `app`. Qué hace: [App de clientes](App%20de%20clientes.md).

## Cómo está hecha

- Capacitor 9, React 19, Vite 8 y TypeScript 7. Node 24 o más nuevo.
- Servidor pequeño como función de Supabase (Deno). Se arma en `supabase/functions/api/index.js`.
- Límites de Supabase: 256 MB, 2 segundos de procesador y, en el plan gratis, 150 segundos por llamada. Usa `SUPABASE_DB_URL`, `prepare: false` y `verify_jwt = false`.
- Una tarea cada diez minutos llama a `/reloj` con `pg_cron` y `pg_net`. Falta escribir ese SQL.

| Carpeta | Contiene |
| --- | --- |
| `src` | Pantallas |
| `servidor` | `servicio.ts` (acciones), `ghl.ts` (Go High Level), `entrada.ts`, `almacen.ts` y `postgres.ts` |
| `compartido` | Reglas, tipos, fechas y campos |
| `demo` | Datos de ejemplo y un Go High Level de mentira |
| `pruebas` | Pruebas y el contrato oficial de la API |
| `scripts` | `servidor.ts` y `prepara.ts` |

## El ajuste de pagos

**Ya escrito y con sus pruebas al día**

- `servidor/servicio.ts`: `Cobro` con estados activo, pausado, fallo y terminado; `cobros()` decide con las transacciones; `pagadoDe()` devuelve lo que ve la persona; `cobroKids()` usa el campo «App Cobro» y la clave `paga:<id>`.
- `compartido/reglas.ts`: `Pagado` tiene `detenido`. Quien cancela entra hasta el último día pagado; un plan en pausa después de su fecha queda en pausa sin fecha; una tarjeta que falla cuenta desde el día del cobro.
- `compartido/campos.ts`: campo nuevo «App Cobro». Falta crearlo en Go High Level.

**Lo que falta**

- La acción `pagos` guarda `paga:<id>` unos tres días y el servidor agrega a la liga `firstName`, `lastName`, `email` y `phone` de quien paga. En Kids, los de su tutor.
- Tarjeta que falla: «Tu pago no pasó», con la fecha límite y el botón «Arreglar mi pago». No se muestran los planes.
- Planes que no se renuevan: «Tu plan termina el X» y «Termina el X. No se renueva solo».
- Pausa: «Se recorre tu fecha y tus HITs se conservan». Sin fecha: «Estás en pausa. Escríbenos cuando quieras regresar.»
- Cancelar siempre está disponible.
- No se aparta una clase posterior al fin del plan; al cancelar se sueltan las que queden después, también en la lista de espera.
- `reloj`: cada noche suelta las clases de quien está en pausa, venció o terminó, y da esos lugares a la lista de espera.
- Si alguien canceló y al día siguiente el cobro sigue activo, sale otra tarea, máximo una al día.
- Pruebas nuevas: tarjeta fallida con y sin fecha escrita a mano, cancelado en Go High Level, cobro tardío, 31 de enero, dos Élite seguidos, dos hermanos en Kids, liga con datos puestos y clases que se sueltan.

## Reglas que ya funcionan

- Todo calendario de tipo `class_booking` es una clase. Se muestra el nombre antes de « · ». Con «Kids» es solo para Kids; con «Running» es el running club, que no se ofrece como prueba. Con 100 lugares o más no se muestra el límite.
- La reserva lleva el nombre de la persona. La de prueba dice «Prueba: Nombre».
- La llegada se marca con el código del estudio, desde 40 minutos antes y hasta 75 después del inicio.
- La carta se guarda en Go High Level al terminar; los borradores se quedan en el celular.
- Kids es un contacto sin correo ni teléfono. «App Familia» guarda `Nombre (id)`.
- Borrar la cuenta: sin plan activo se borra el contacto; con plan activo queda una tarea, con 30 días como máximo.
- La revisión nocturna empieza a las 4:00 am, 40 contactos por vuelta.
- Para quien revisa la app en las tiendas: `REVISION_CORREO` y `REVISION_CODIGO`.

## Para las tiendas

- Identificador propuesto: `com.unbrokenstudio.app`. Solo celular, vertical y modo claro.
- iPhone: textos de cámara, micrófono y fotos; `PrivacyInfo.xcprivacy`; `ITSAppUsesNonExemptEncryption = false`; `UIViewControllerBasedStatusBarAppearance = YES`.
- Android: permisos `CAMERA`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS` y `POST_NOTIFICATIONS`; `allowBackup = false`.
- Icono y pantalla de carga salen de `marca/icono.svg`.
- Plan: GitHub Actions arma Android para la prueba interna de Google Play y iPhone para TestFlight.

## Detalles por corregir

- El dibujo del logo empieza en x = 73.31 y su recuadro es `44 185 420 186`: por eso se ve a la derecha. Se ajustan el recuadro y las medidas en `src/entrar.tsx`.
- `index.html` pide `icono.svg`, `icono-180.png` y `manifest.webmanifest`, que faltan en `public`.
- La razón social y el correo de privacidad van en `compartido/privacidad.ts` y están vacíos.

## Revisión visual

En `herramientas/ver`: `recorre.mjs`, `dos.mjs`, `flujos.mjs` (cuatro tamaños de celular) y `estados.mjs` (los estados de pago). Antes, `npx vite build` dentro de `app`. Tienen rutas de la carpeta donde se escribieron: hay que ajustarlas.
