# Pendientes

Al 28 de diciembre de 2026. Va en orden.

## 1. Página web

Está publicada, sin crear cuentas todavía. Dirección y qué lleva: [Página web](Página%20web.md). Cómo se cambia: [Guía técnica de la página](Guía%20técnica%20de%20la%20página.md).

- [x] Escribir las páginas y pasar al español entrar, crear cuenta y recuperar contraseña.
- [x] Revisarla en celular y computadora.
- [x] Subirla al borrador y corregir lo que marcó la revisión de Go High Level.
- [x] Encender en los cinco calendarios la reserva desde la página.
- [x] Hacer que funcione sin fecha de apertura.
- [x] Publicarla con planes, horario y ubicación, sin crear cuentas.
- [x] Revisarla ya publicada en Chrome y en el navegador de Safari, en celular y computadora.
- [x] Rediseñarla con imagen y movimiento: el costal, los doce HITs y una imagen en cada página.
- [x] Poner «Agenda tu primera clase» en el botón principal.
- [x] Poner los precios terminados en 99 y al socio fundador sin inscripción, en lo publicado y en el diseño nuevo.
- [ ] Publicar el diseño nuevo, con la pantalla de carga con el logo. Está en el borrador y probado; falta el visto bueno del estudio.
- [ ] Abrir las cuentas: `legal` y `correo`, en `pagina/sitio/app/assets/estudio.ts`, y la fecha de ese día en `FECHA_LEGAL`, en `pagina/sitio/app/assets/legal.ts`. También van en la app, en `app/compartido/privacidad.ts`. El estudio ya aprobó publicarla así en cuanto dé los dos datos.
- [ ] Conectar el dominio.
- [ ] Cambiar «Abrimos en enero de 2027», `APERTURA` en `estudio.ts`, si la apertura se mueve de mes.
- [ ] Con la fecha de apertura: escribirla en `PRIMER_DIA`, en `pagina/sitio/app/assets/estudio.ts`, y volver a subir. Ahí se abren las reservas.
- [ ] Con la fecha puesta: apartar y cancelar una clase de verdad. Una persona del estudio entra con su correo.
- [ ] Con el dominio puesto: agregar `sitemap.xml`. En WhatsApp el enlace sale sin título ni imagen, por un límite de Go High Level.

## 2. Pagos en la app

Listo y con sus pruebas. Empieza a funcionar en cuanto estén las ligas de pago. El detalle está en la [Guía técnica de la app](Guía%20técnica%20de%20la%20app.md).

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

- [x] Responder las 70 preguntas del lanzamiento: [Respuestas para el lanzamiento](Respuestas%20para%20el%20lanzamiento.md).
- [ ] Pasar a la página, a la app y a Go High Level lo que se apruebe o cambie en esas respuestas.
- [ ] Cambiar Stripe por Mercado Pago en la página del sistema y en el wireframe, si el estudio lo pide.

## Lo que hace falta del estudio

- [ ] Encender en Go High Level, Settings, Labs, la opción «Workflows API & MCP». Si no aparece, la enciende alguien con cuenta de administrador de la agencia.
- [ ] Conectar [Mercado Pago](Mercado%20Pago.md) en Go High Level y crear las seis ligas de pago.
- [ ] Decidir si el socio fundador lleva garantía. Entra sin inscripción, así que la propuesta es devolver el primer mes. Con la respuesta se escribe `DEVUELVE`, en `pagina/sitio/app/assets/estudio.ts`, y `GARANTIA`, en `app/compartido/reglas.ts`.
- [ ] Fighters: inscripción, clases, beneficios y el horario del equipo de pelea.
- [ ] Completar las 29 [respuestas](Respuestas%20para%20el%20lanzamiento.md) que tienen algo pendiente y aprobar las propuestas. Al final de la nota está quién contesta cada una.
- [ ] Fecha exacta de apertura. Se habla del 15 de enero de 2027 y falta confirmarla. Los calendarios ya aceptan reservas desde el lunes 28 de diciembre: con la fecha se cierran los días anteriores. También hay que revisar si la oferta de socio fundador sigue hasta el 31 de enero.
- [ ] Quién da cada clase.
- [ ] WhatsApp del estudio.
- [ ] Dominio de la página.
- [ ] Fotos reales del estudio, los coaches y las clases.
- [ ] Precios y ligas de guantes, shorts y playeras.
- [ ] Fecha del reto anual y del evento de apertura.
- [ ] **Nombre legal y correo de contacto.** Con eso se abren las cuentas en la página. El aviso y los términos completos son un borrador: los revisa alguien de confianza antes de abrirlas.
- [ ] Confirmar los datos escritos en la página. La lista está en [Página web](Página%20web.md).
- [ ] Cuentas de Apple Developer y Google Play a nombre del estudio.
- [ ] Confirmar el identificador de la app, `com.unbrokenstudio.app`. No se puede cambiar después de publicarla.
