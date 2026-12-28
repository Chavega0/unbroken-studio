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
- `PLANES`, en `compartido/reglas.ts`, lleva los precios. Fighters va con `invitacion`: la app lo reconoce y no lo ofrece. Fundador y Comercial cobran lo mismo al mes, así que al fundador solo lo distingue el nombre de su liga o de su producto. 
- Garantía del fundador: `GARANTIA`, en `compartido/reglas.ts`, dice qué se le devuelve; en `null` no se ofrece. `garantiaDe()` cuenta las ocho clases de sus primeras cuatro semanas y dice hasta cuándo se pide. Cuando alguien que ya las completó cancela, `devuelve()` le deja al equipo una sola tarea, «Devolver su primer mes a…». La revisión de la madrugada hace lo mismo con quien canceló en Go High Level o completó sus clases después de cancelar.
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

## Subir el servidor a Supabase

Falta hacerlo. Se necesita el visto bueno del estudio para crear el proyecto.

1. Crear un proyecto solo para la app, en una región de Estados Unidos, que son las más cercanas a México.
2. Correr `supabase/migrations/20261227000000_app.sql`. Crea tres tablas cerradas a cualquiera de afuera. No guardan nombres, correos ni teléfonos.
3. En Edge Functions, Secrets, llenar los secretos de la tabla. La llave de Go High Level la escribe ahí una persona del estudio; nunca pasa por el chat ni por este proyecto.
4. Subir `supabase/functions/api/index.js` como la función `api`, con `verify_jwt` apagado: el servidor revisa su propia sesión en cada llamada.
5. Abrir `https://<proyecto>.supabase.co/functions/v1/api/salud`: dice si llega a Go High Level y si falta algún campo.
6. Correr `supabase/reloj.sql` con esa dirección y con la misma llave de `RELOJ_SECRETO`. Diez minutos después, `select * from net._http_response order by created desc limit 5` debe mostrar un 200.
7. Armar la app con `VITE_SERVIDOR=https://<proyecto>.supabase.co/functions/v1/api`.

| Secreto | Qué lleva |
| --- | --- |
| `GHL_TOKEN` | La llave de Go High Level |
| `GHL_LOCATION_ID` | El Location ID de la subcuenta |
| `SECRETO` | Un texto al azar de 32 caracteres o más. Si cambia, todos vuelven a entrar con su código |
| `RELOJ_SECRETO` | Otro texto al azar, para la tarea de cada diez minutos |
| `CORREO_REMITENTE` | El correo que manda los códigos |
| `ORIGENES` | Opcional. Direcciones de la versión en navegador, separadas por comas |
| `REVISION_CORREO` y `REVISION_CODIGO` | La cuenta de prueba para las tiendas. El código son seis números |

## iPhone y Android

Los proyectos están en `app/ios` y `app/android`. Los escribe Capacitor: `npm run app` arma las pantallas y las pasa a los dos. La dirección del servidor se pone al armarla, con `VITE_SERVIDOR=https://… npm run app`; sin ella solo funciona el ejemplo.

- Identificador: `com.unbrokenstudio.app`. No se puede cambiar después de publicar.
- iPhone: vertical, desde iOS 16. Textos de cámara, micrófono y fotos en `Info.plist`; datos que recopila en `PrivacyInfo.xcprivacy`.
- Android: desde Android 8, armada para Android 17. Permisos de cámara, micrófono y avisos. Los recordatorios no piden la hora exacta, así que pueden llegar unos minutos después.
- La sesión no se copia a la nube ni a un celular nuevo: ahí se vuelve a entrar con el código.
- Desde 600 puntos de ancho la app ocupa toda la pantalla; desde 840, el menú se va a la izquierda. Sirve para celulares acostados, plegables y tabletas.
- En iPhone la app deja libre el espacio del teclado con `teclado`, en `src/nativo.ts`. El ajuste automático de Capacitor no funciona con su plantilla actual de iPhone, por eso está apagado en `capacitor.config.ts`.
- En Android el botón de atrás cierra la hoja abierta, regresa al paso anterior o deja la app en segundo plano, en ese orden. Si el navegador interno del celular es anterior a la versión 140, queda una franja negra arriba y abajo, con la hora en blanco.
- `marca/hace-iconos.mjs` dibuja los iconos y las pantallas de carga de los dos desde `marca/icono.svg`.
- La llave para firmar Android nunca se guarda aquí. Se pasa con `ANDROID_LLAVE`, `ANDROID_LLAVE_CLAVE` y `ANDROID_LLAVE_ALIAS`. Sin ella se firma con una de prueba: se puede instalar, pero no subir a la tienda. `APP_NUMERO` es el número de cada versión que se sube.

### El ejemplo en línea

Es la app armada sin servidor, como artefacto de Claude. No cambia sola: después de cambiar la app se arma con `npx vite build` y se vuelve a subir `dist`, sin `manifest.webmanifest` y sin los atributos `crossorigin` de `index.html`.

### Se arma y se prueba en GitHub

`.github/workflows/app.yml` corre cuando cambia algo de los dos proyectos y también a mano, en Actions, «App para iPhone y Android», «Run workflow». Revisa los tipos, corre las pruebas, arma las dos versiones y las abre con `herramientas/celular` en un iPhone y en dos Android simulados: uno con el navegador interno viejo y el más nuevo que haya. En cada corrida quedan las fotos y un archivo para instalar el ejemplo en un Android. Se bajan al final de la página de cada corrida. A mano se puede elegir una sola versión. No sube nada a las tiendas.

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
| `estados.mjs` | Tarjeta que no pasa, pausa, baja, sin carta, garantía completa, cinco corazones, Élite por terminar, quien no llegó a su prueba y Kids con plan |
| `anchas.mjs` | La app acostada, en un plegable abierto y en una tableta |
| `uno.mjs` y `dos.mjs` | Alguien que ya entrena y alguien que llega por primera vez |
