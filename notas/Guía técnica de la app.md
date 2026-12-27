# Guía técnica de la app

Está en `app`. Qué hace: [App de clientes](App%20de%20clientes.md).

## Cómo está hecha

- Capacitor 9, React 19, Vite 8 y TypeScript 7. Node 24 o más nuevo.
- Servidor pequeño como función de Supabase (Deno). Se arma en `supabase/functions/api/index.js`.
- Límites de Supabase: 256 MB, 2 segundos de procesador y, en el plan gratis, 150 segundos por llamada. Usa `SUPABASE_DB_URL`, `prepare: false` y `verify_jwt = false`.
- Una tarea cada diez minutos llama a `/reloj` con `pg_cron` y `pg_net`. Está en `supabase/reloj.sql` y se corre una sola vez, después de subir el servidor.
- `postgres` se queda en la versión 3.4.11: el servidor no acepta piezas publicadas hace menos de un día.

| Carpeta | Contiene |
| --- | --- |
| `src` | Pantallas |
| `servidor` | `servicio.ts` (acciones), `ghl.ts` (Go High Level), `entrada.ts`, `almacen.ts` y `postgres.ts` |
| `compartido` | Reglas, tipos, fechas y campos |
| `demo` | Datos de ejemplo y un Go High Level de mentira |
| `pruebas` | Pruebas y el contrato oficial de la API |
| `scripts` | `servidor.ts` y `prepara.ts` |

## Los pagos

La app no cobra: abre la liga de pago de Go High Level y lee ahí mismo quién pagó.

- `servidor/servicio.ts`: `cobros()` lee suscripciones y transacciones y decide con lo que de verdad se cobró. Con un estado que no conoce, cuentan solo los pagos que sí pasaron. `pagadoDe()` lo junta con lo que el equipo escribe a mano: gana la fecha que llega más lejos.
- `compartido/reglas.ts`: `estatusDe()` dice en qué va la persona y `cubre()`, si su plan alcanza para una clase de cierto día.
- La liga se abre con `firstName`, `lastName`, `email` y `phone` de quien paga. En Kids, los de su mamá o su papá.
- Kids: el cobro llega a nombre de quien paga. Al abrir la liga se guarda `paga:<id>` tres días y el cobro nuevo es de ese hijo. Queda escrito en «App Cobro».
- Tarjeta que falla: «Tu pago no pasó», con cinco días para arreglarlo. Mientras, entrena normal.
- Élite y los pagos en recepción no se renuevan solos: la app avisa desde cinco días antes.
- Pausa: con fecha dice cuándo regresa; sin fecha, que escriba cuando quiera regresar.
- Cancelar está siempre a la mano. Se entrena hasta el último día pagado, las clases de después se sueltan en ese momento y ya no se apartan otras.
- Cada madrugada se sueltan las clases de quien está en pausa, venció o terminó, y esos lugares pasan a la lista de espera. La clase de prueba no se toca. Si esa noche no se pudieron leer los pagos de alguien, no se le quita nada.
- El equipo recibe una tarea cuando alguien canceló y su cobro sigue activo (una al día) y cuando alguien quedó con dos cobros (una sola vez).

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

- La razón social y el correo de privacidad van en `compartido/privacidad.ts` y están vacíos.

## Icono y logo

- `marca/hace-logo.py` dibuja `logo.svg` e `icono.svg` con trazos exactos. El logo se copia a `src/logo.svg`.
- `marca/hace-iconos.mjs` saca de ahí los iconos de `public` y el de 1024 que piden las tiendas.

## Prueba de punta a punta

`herramientas/servidor/prueba.mjs` levanta el servidor ya armado en Deno, con Postgres y un Go High Level de mentira, y recorre la app de verdad en un celular simulado: crea la cuenta con su código, aparta la prueba, paga, aparta como socio, sube su carta, se queda sin internet, inscribe a su hijo, cancela y vuelve a entrar. También revisa que nadie entre sin permiso y que la base no guarde nombres, correos ni teléfonos. Pide `BASE` (una base de prueba de la misma computadora) y `DENO`.

## Revisión visual

Primero, dentro de `app`: `npx vite build` y `npx vite build -c ../herramientas/ver/estados/vite.config.mjs`. Después, desde una carpeta vacía, porque ahí quedan las fotos:

| Archivo de `herramientas/ver` | Qué recorre |
| --- | --- |
| `flujos.mjs` | Todo lo que se puede tocar, en cuatro tamaños de celular, uno con letra grande |
| `estados.mjs` | Tarjeta que no pasa, pausa, baja, sin carta, cinco corazones, Élite por terminar, quien no llegó a su prueba y Kids con plan |
| `uno.mjs` y `dos.mjs` | Alguien que ya entrena y alguien que llega por primera vez |
