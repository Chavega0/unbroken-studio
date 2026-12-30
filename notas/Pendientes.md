# Pendientes

Al 30 de diciembre de 2026. Va en orden.

## Para quien construye el CRM y la página

Todo está en la [Guía para construir](../documentos/guia/Guía%20para%20construir%20Unbroken.pdf), con su plan de trabajo, sus pruebas y lo que falta decidir.

- [x] Hacer la guía con el diseño del estudio, BXR London como referencia, el moodboard y las 70 respuestas.
- [ ] Compartirla. Lo hace el estudio, con el botón Share de la página o con el PDF.
- [ ] Dar a esa persona su propio usuario en Go High Level: Settings, My Staff.
- [ ] Pasarle los archivos originales del diseño: el nombre UNBROKEN, los íconos de pixeles y la foto de la portada.
- [ ] Confirmar que ubknstudio.com ya es del estudio.
- [ ] Confirmar que la foto de la portada se puede usar al publicar, o cambiarla por una del estudio.
- [ ] Confirmar dónde sale el samurái. La guía propone una escena en Quiénes somos y otra al cerrar Home.
- [ ] Decidir si se escribe HITTS en todo. El diseño y la guía dicen HITTS; la app, el plan y Go High Level dicen HITS.

## 1. Página web

Hay una publicada, sin crear cuentas todavía. La nueva se construye con el diseño de la guía. Dirección y qué lleva la de hoy: [Página web](Página%20web.md). Cómo se cambia: [Guía técnica de la página](Guía%20técnica%20de%20la%20página.md).

- [x] Escribir las páginas y pasar al español entrar, crear cuenta y recuperar contraseña.
- [x] Revisarla en celular y computadora.
- [x] Subirla al borrador y corregir lo que marcó la revisión de Go High Level.
- [x] Encender en los cinco calendarios la reserva desde la página.
- [x] Hacer que funcione sin fecha de apertura.
- [x] Publicarla con planes, horario y ubicación, sin crear cuentas.
- [x] Revisarla ya publicada en Chrome y en el navegador de Safari, en celular y computadora.
- [x] Rediseñarla con imagen y movimiento: el costal, los doce HITs y una imagen en cada página.
- [x] Poner «Agenda tu primera clase» en el botón principal.
- [x] Poner los precios terminados en 99 y al socio fundador sin inscripción.
- [x] Poner la garantía del socio fundador, que devuelve el primer mes.
- [x] Publicar el diseño con el costal y la pantalla de carga con el logo.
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

- [ ] Crear como borrador las 32 [automatizaciones](Automatizaciones.md) de la guía en cuanto se encienda el permiso.
- [ ] Enseñar a recepción a registrar la asistencia y a copiar el WhatsApp de quien aparta su prueba: [Go High Level](Go%20High%20Level.md).
- [x] Hacer la hoja imprimible con el código para registrar la llegada. No se guarda aquí porque lleva el código; se vuelve a sacar con `herramientas/entrada/hoja.mjs`.

## 5. Documentos

- [x] Poner en el documento lo que contestó el estudio a las 70 preguntas: [Respuestas para el lanzamiento](Respuestas%20para%20el%20lanzamiento.md).
- [x] Comparar a Unbroken en el plan con Commando, Síclo, HYROX y los estudios de la zona, con rentas e ingresos.
- [x] Poner en el plan los precios de hoy, al socio fundador sin inscripción y su garantía.
- [ ] Confirmar en persona lo que se publicó de los otros estudios: precio de Commando Coyoacán, los dos precios de Sports Hub, los paquetes de Be Studio y si Síclo Altavista sigue abierto.
- [ ] Cambiar Stripe por Mercado Pago en la página del sistema y en el wireframe, si el estudio lo pide.

## 6. Pasar las respuestas del estudio

Todo está en [Planes y horarios](Planes%20y%20horarios.md). La guía ya lo lleva: la página nueva y el CRM se construyen así desde el principio. Falta el visto bueno del estudio para cambiar lo que ya existe.

- [ ] **Página:** packs, inscripción con su kit, horario, una clase de muestra por pack, puntos con el ranking del mes, y la tienda de ropa con sus precios. Quiénes somos va desde la portada, con el cliente como protagonista.
- [ ] **App:** lo mismo, más diez lugares por clase, reservar hasta cinco días hábiles antes, dos clases al día como máximo (12 Kids, una), sin días de tolerancia y sin las dos pausas al año.
- [ ] **Go High Level:** calendarios de 12 HITS, Fighters y 12 Kids, lugares, productos y los datos para puntos y ranking.
- [ ] **Automatizaciones:** aviso de una a dos semanas sin asistir para el Director de Marketing, «No te des por vencido», cobros sin días de tolerancia, y los premios del podio.
- [ ] **Indicadores:** calificación de los coaches, horarios más frecuentados, proyección de ventas y presupuesto.
- [ ] **Plan de marketing:** nombres de los packs, horario, diez lugares por clase, sin meses sin intereses y la reinscripción.

## Lo que hace falta del estudio

- [ ] Encender en Go High Level, Settings, Labs, la opción «Workflows API & MCP». Si no aparece, la enciende alguien con cuenta de administrador de la agencia.
- [ ] Conectar [Mercado Pago](Mercado%20Pago.md) en Go High Level y crear las trece ligas de pago de la guía.
- [ ] Confirmar la garantía del socio fundador y hasta cuándo se pide. La app dice que antes del segundo cobro.
- [ ] Completar las 22 [respuestas](Respuestas%20para%20el%20lanzamiento.md) que tienen algo pendiente y aprobar las propuestas. Al final de la nota está la lista de lo que falta.
- [ ] Fecha exacta de apertura. Se habla del 15 de enero de 2027 y falta confirmarla. Los calendarios ya aceptan reservas desde el lunes 28 de diciembre: con la fecha se cierran los días anteriores. También hay que revisar si la oferta de socio fundador sigue hasta el 31 de enero.
- [ ] Metros y renta del local. Con eso sale cuántos socios lo pagan: el plan calcula que la renta no pase de 20% del ingreso.
- [ ] Decidir cuándo sube el precio de lista, si hay clase en domingo, y cómo se ve y suena la sala. Las propuestas están en el plan, en «Decisiones pendientes».
- [ ] Decidir si el estudio entra a Wellhub y a TotalPass.
- [ ] La tabla de horario con el coach de cada clase.
- [ ] WhatsApp del estudio.
- [ ] Dominio de la página. En el diseño aparece ubknstudio.com.
- [ ] Fotos reales del estudio, los coaches y las clases.
- [ ] Fotos, descripciones, piezas y ligas de compra de la ropa. También el precio del top de mujer y si los shorts blancos se venden al abrir.
- [ ] Fecha del reto anual y del evento de apertura.
- [ ] **Nombre legal y correo de contacto.** Con eso se abren las cuentas en la página. El aviso y los términos completos son un borrador: los revisa alguien de confianza antes de abrirlas.
- [ ] Confirmar los datos escritos en la página. La lista está en [Página web](Página%20web.md).
- [ ] Cuentas de Apple Developer y Google Play a nombre del estudio.
- [ ] Confirmar el identificador de la app, `com.unbrokenstudio.app`. No se puede cambiar después de publicarla.
