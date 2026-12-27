# Pendientes

Al 27 de diciembre de 2026. Va en orden.

## 1. Página web

Está escrita y subida al borrador de Go High Level, sin publicar. Qué lleva: [Página web](Página%20web.md). Cómo se cambia: [Guía técnica de la página](Guía%20técnica%20de%20la%20página.md).

- [x] Escribir las páginas y pasar al español entrar, crear cuenta y recuperar contraseña.
- [x] Revisarla en celular y computadora.
- [x] Subirla al borrador y corregir lo que marcó la revisión de Go High Level.
- [x] Encender en los cinco calendarios la reserva desde la página.
- [x] Hacer que funcione sin fecha de apertura.
- [ ] Poner el nombre legal y el correo de privacidad: `legal` y `correo`, en `pagina/sitio/app/assets/estudio.ts`.
- [ ] Visto bueno del estudio para publicar la versión sin fecha. Go High Level no dice si publicar tiene costo.
- [ ] Publicarla y conectar el dominio. Ese día se pone la fecha del aviso de privacidad: `FECHA_LEGAL`, en `pagina/sitio/app/assets/legal.ts`.
- [ ] Con la fecha de apertura: escribirla en `PRIMER_DIA`, en `pagina/sitio/app/assets/estudio.ts`, y volver a subir. Ahí se abren las reservas.
- [ ] Con la fecha puesta: apartar y cancelar una clase de verdad. Una persona del estudio entra con su correo.
- [ ] Ya publicada: agregar `sitemap.xml` y revisar cómo se ve el enlace en WhatsApp.

## 2. Pagos en la app

Listo y con sus pruebas. Empieza a funcionar en cuanto estén las cinco ligas de pago. El detalle está en la [Guía técnica de la app](Guía%20técnica%20de%20la%20app.md).

- [x] Decidir quién está al corriente con lo que de verdad se cobró.
- [x] Agregar las pruebas de los casos nuevos de cobro.
- [x] Abrir la liga de pago con los datos de la persona ya puestos.
- [x] Mostrar «Tu pago no pasó» con su fecha límite cuando la tarjeta falla.
- [x] Textos de Élite, de pausa y de cancelación.
- [x] Soltar las clases apartadas de quien está en pausa, venció o ya terminó.
- [x] Crear el campo «App Cobro» en Go High Level.
- [ ] Hacer un pago real de prueba con Mercado Pago ya conectado y revisar que la app lo vea.

## 3. App

- [x] Alinear el logo de la bienvenida.
- [x] Poner en `app/public` el icono y el archivo de instalación para la versión en navegador.
- [x] Probar una cuenta de Kids con plan.
- [x] Probar la app sin internet.
- [x] Armar de nuevo el servidor y probarlo de punta a punta, con un Go High Level de mentira.
- [x] Escribir la tarea que corre sola cada diez minutos.
- [ ] Subir el servidor a Supabase. Falta el visto bueno del estudio para crear ahí el proyecto.
- [x] Preparar la versión de Android y la de iPhone. Se arman en GitHub y pasan el recorrido completo en un iPhone y dos Android simulados.
- [x] Que se vea bien acostada, en plegables y en tabletas.
- [x] Escribir los [textos](Textos%20para%20las%20tiendas.md) y hacer las imágenes para las tiendas.
- [ ] Probarla en un iPhone y en un Android de verdad: cámara, micrófono, avisos y pago.
- [ ] Subirla a la prueba de [App Store y Google Play](App%20Store%20y%20Google%20Play.md). Faltan las cuentas.
- [ ] Borrar en GitHub, en Releases, los borradores «fotos-2» y «fotos-4». Solo tienen fotos de prueba.

## 4. Go High Level

- [ ] Crear las 28 [automatizaciones](Automatizaciones.md) como borrador en cuanto se encienda el permiso.
- [ ] Enseñar a recepción a registrar la asistencia y a copiar el WhatsApp de quien aparta su prueba: [Go High Level](Go%20High%20Level.md).
- [x] Hacer la hoja imprimible con el código para registrar la llegada. No se guarda aquí porque lleva el código; se vuelve a sacar con `herramientas/entrada/hoja.mjs`.

## 5. Documentos

- [ ] Cambiar Stripe por Mercado Pago en la página del sistema y en el wireframe, si el estudio lo pide.

## Lo que hace falta del estudio

- [ ] Encender en Go High Level, Settings, Labs, la opción «Workflows API & MCP». Si no aparece, la enciende alguien con cuenta de administrador de la agencia.
- [ ] Conectar [Mercado Pago](Mercado%20Pago.md) en Go High Level y crear las cinco ligas de pago.
- [ ] Fecha exacta de apertura. Los calendarios ya aceptan reservas desde el lunes 28 de diciembre: con la fecha se cierran los días anteriores. También hay que revisar si la oferta de socio fundador sigue hasta el 31 de enero.
- [ ] Quién da cada clase.
- [ ] WhatsApp del estudio.
- [ ] Dominio de la página.
- [ ] Fotos reales del estudio, los coaches y las clases.
- [ ] Precios y ligas de guantes, shorts y playeras.
- [ ] Fecha del reto anual y del evento de apertura.
- [ ] Razón social y correo de contacto para el aviso de privacidad. El aviso y los términos son un borrador: los revisa alguien de confianza antes de publicar.
- [ ] Confirmar los datos escritos en la página. La lista está en [Página web](Página%20web.md).
- [ ] Cuentas de Apple Developer y Google Play a nombre del estudio.
- [ ] Confirmar el identificador de la app, `com.unbrokenstudio.app`. No se puede cambiar después de publicarla.
