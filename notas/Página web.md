# Página web

Es lo principal del proyecto y vive dentro de Go High Level, en su constructor de apps para clientes (Client App Builder).

## El diseño que se construye ahora

El estudio ya tiene su propio diseño. Todo está en la [Guía para construir](../documentos/guia/Guía%20para%20construir%20Unbroken.pdf), en «El diseño de la página». Los archivos, en `documentos/diseno`.

- **Portada:** fondo negro, el nombre UNBROKEN con «STRIKING - HITT - MINDSET», foto en blanco y negro de gente entrenando, el logo al centro y abajo una banda con HITTS y PULSOS.
- **Menú:** Home, Quiénes somos, Metodología, Membresías, Tienda, Blog y Tu portal.
- **Botón principal:** «Apartar mi primer pulso». En 12 Kids, «Apartar su primer pulsito».
- **Referencia:** [BXR London](https://www.bxrlondon.com/). De ahí sale el acomodo: fondo negro, fotos de lado a lado y poco texto. No se copian sus fotos, sus textos ni sus colores.
- **Moodboard:** blanco y negro, luz de ventana y un solo gesto. La ropa es de muay thai, sin kimonos. El samurái se queda.
- **Dominio en el diseño:** ubknstudio.com. Falta confirmar que ya es del estudio.

Lo que sigue describe la página que está publicada hoy.

## Cómo está

- **Está publicada desde el 27 de diciembre de 2026:** [0d72ca71-04e2-4364-b1dc-53085c040b01.app.clientclub.net](https://0d72ca71-04e2-4364-b1dc-53085c040b01.app.clientclub.net)
- Enseña planes con precios, horario, ubicación, Kids, promociones y tienda. Dice «Abrimos en enero de 2027».
- Todavía no pide datos: nadie puede crear cuenta, apartar ni pagar desde la página. Eso se abre con el nombre legal y el correo de privacidad.
- Las cuentas y las reservas ya están hechas y probadas con respuestas de ejemplo: crear cuenta, entrar, apartar, cancelar y las fallas posibles.
- Los cinco calendarios de clase ya aceptan reservas desde la cuenta de cada persona.
- En un celular sencillo y con internet lento enseña lo principal en menos de 4 segundos. Con buena conexión, en menos de 2.
- Si Go High Level contesta con error al abrir, la página se ve igual.

## Cómo se ve

- La portada es un costal negro de Unbroken que cuelga y se mueve al tocarlo. Doce golpes son 12 HITs y llenan un corazón.
- Al bajar, un anillo de doce partes llena otro corazón. Siguen las playeras que se ganan, los planes, el horario y cómo llegar.
- Cada página abre en negro, con su propia imagen.
- El botón principal dice «Agenda tu primera clase».
- Mientras carga se ve el logo sobre negro.

## Cómo abrirla en Go High Level

1. En Settings, Labs, se enciende «Client App Builder».
2. En el menú, Memberships y luego Client App Builder. En algunas cuentas está en Client Apps.
3. Se abre «Unbroken Studio».

No está en Sites. El proyecto se creó por medio de la conexión con Claude y puede no aparecer en la lista.

Desde ahí también se retira de internet.

## Qué falta para abrir las cuentas

- El nombre legal de la empresa o de la persona responsable, para el aviso de privacidad.
- Un correo para las solicitudes sobre datos personales.

Los dos quedan a la vista en la página. La fecha de apertura no las detiene: sin ella se puede crear la cuenta, pero no apartar.

## Por confirmar

- Apartar y cancelar una clase de verdad, con una persona que entre con su correo. Si Go High Level no deja apartar dentro de la página, se abre su ventana de reservas.
- Cuánto cuesta publicar con este constructor. Go High Level no lo dice en las páginas de precios revisadas.
- Cómo se ven los enlaces al compartirlos por WhatsApp. La página se arma en el navegador: lo más probable es que el mensaje salga sin título ni imagen.

## Datos que confirma el estudio

El estudio ya definió otros packs, horario, congelamientos y premios: están en [Planes y horarios](Planes%20y%20horarios.md) y falta pasarlos a la página. Esto es lo que hoy dice:

- Abre en enero de 2027.
- La oferta de socio fundador termina el 31 de enero de 2027.
- También en Kids se prestan guantes.
- Cada socio puede pausar dos veces al año y lo pide en recepción.
- Los productos se compran en recepción, de lunes a sábado.
- Quien se va y regresa conserva sus HITs.
- Al borrar una cuenta, sus datos se eliminan en 30 días como máximo.
- El sábado se cierra a las 11:00 am.

## Cómo se abre por partes

| Lugar | Hoy | Con nombre legal y correo | Además, con fecha de apertura |
| --- | --- | --- | --- |
| Clase de prueba | «Abrimos en enero de 2027. En cuanto se pueda apartar, aquí eliges tu día y tu hora» y **Cómo llegar** | «Abrimos en enero de 2027» y **Crear mi cuenta** | Elige su día y su hora |
| Agenda | El horario de la semana | El horario de la semana | Las clases de los próximos siete días, para apartar |
| Entrar y Mi cuenta | No aparecen | «En cuanto se pueda apartar, aquí ves tus clases» | Sus clases y **Aparta tu lugar** |
| Planes y tienda | Precios y qué incluye | Ligas de pago, cuando existan | Ligas de pago, cuando existan |
| Aviso de privacidad | Dice que la página no pide datos | El aviso completo | El aviso completo |

El botón principal siempre dice **Agenda tu primera clase** y lleva a la clase de prueba.

Quien crea su cuenta antes de la apertura deja su nombre y su correo. No recibe avisos mientras las automatizaciones estén apagadas.

## Qué pasa al apartar la clase de prueba

1. La persona elige día y hora, crea su cuenta y deja su WhatsApp y su meta.
2. Ve su confirmación en la página.
3. En Go High Level queda la cita. Su WhatsApp y su meta van en las notas.
4. No recibe mensajes mientras las [automatizaciones](Automatizaciones.md) estén apagadas.

## Página de inicio

| Sección | Contenido |
| --- | --- |
| Encabezado | Logo. Menú: Quiénes somos, Agenda, Planes, Tienda y Promociones. Botón **Agenda tu primera clase** y, con cuentas abiertas, **Entrar** |
| Portada, en negro | «Hoy le ganas al de ayer.» «Box, muay thai y kickboxing en Coyoacán.» El costal y sus 12 HITs. Botón **Agenda tu primera clase** |
| Doce HITs en 60 minutos | El anillo y los corazones de la semana. Entrenas, te acompañan y perteneces |
| Esto se gana entrenando | Playera UBKN con 100 HITs, reconocimiento con 500 y playera negra con 1,000. Botón **Ver la tienda** |
| Tu primera clase es gratis | Guantes colgados, qué llevar y el botón **Agenda tu primera clase** |
| Planes | Élite, que va destacado, Comercial, 2x1 y Kids. Botón **Ver planes** |
| Clases de la semana | El horario completo. Con fecha de apertura, botón **Aparta tu lugar** |
| Te queda de paso | La dirección entre las dos estaciones del Tren Ligero. Botón **Cómo llegar** |
| Pie | «Nadie se hace inquebrantable solo.» Dirección, horario, ligas, «Avalado por peleadores profesionales.» y WhatsApp |

Precios, horarios y premios: [Planes y horarios](Planes%20y%20horarios.md).

## Qué hace cada botón

| Botón | Hace |
| --- | --- |
| Entrar | Abre su cuenta: estatus, pagos, pase, HITs y corazones |
| Agenda tu primera clase | Lleva a la clase de prueba. Con fecha de apertura, ahí crea su cuenta y aparta su única clase |
| Inscríbete | Cobra y abre todas las clases |
| Aparta tu lugar | Reserva desde su cuenta |
| Comprar | Cobra, baja el inventario y avisa a recepción |
| WhatsApp | Abre la plática y anota que llegó por la página |

Mientras no existan las ligas de pago y el WhatsApp, cada botón lleva a algo que sí funciona: la clase de prueba, la cuenta o los datos de contacto.

## Página de la clase de prueba

- «Tu primera clase es gratis»
- «Es una hora, a tu nivel y con un coach que no te suelta.»
- «12 HITs en 60 minutos», «Te prestamos guantes», «El sparring es opcional»
- Botón **Agenda tu primera clase**

Quien ya tomó o apartó una clase no ve otra prueba: ve los planes.

## Páginas de llegada, un botón cada una

| Página | Botón | Cuándo |
| --- | --- | --- |
| Primera clase | Agenda tu primera clase | Siempre |
| Socio fundador | Paga $1,799 | Hasta 50 lugares o el 31 de enero de 2027 |
| Evento de apertura | Aparta tu hora | Antes del evento, en grupos de diez. Se escribe cuando haya fecha |
| 2x1 | Inscríbanse juntos | Siempre |
| Kids | Agenda su primera clase | Cuando haya horario y coach |

## Mapa de páginas

| Para | Páginas |
| --- | --- |
| Conocer | Inicio, quiénes somos, agenda, Kids, contacto |
| Inscribirse | Clase de prueba, planes, promociones, socio fundador, 2x1, tienda |
| Su cuenta | Mi cuenta, entrar, crear cuenta, olvidé mi contraseña, contraseña nueva |
| Avisos y ayuda | Aviso de privacidad, términos, soporte, borrar mi cuenta |

App Store y Google Play piden las cuatro últimas. El blog se agrega cuando haya contenido.

## Textos del plan

**Qué es.** Una hora de box, muay thai, kickboxing y acondicionamiento, avalada por peleadores profesionales y con sparring opcional.

**El sistema**

- **Entrenas.** Doce HITs en 60 minutos: puños, patadas, rodillazos y acondicionamiento. El sparring es opcional.
- **Te acompañan.** Un coach conoce tu meta, te escribe cada dos semanas y nota cada avance.
- **Perteneces.** Running club los sábados, un evento cada trimestre y un grupo que te espera.

**Frases por tipo de persona**

- Una hora que es tuya.
- Una hora. A tu nivel. Cerca.
- Suelta el turno en doce HITs.
- Un sistema avalado por peleadores profesionales.
- Te queda de paso.
- Tu estudio está al lado.
- Disciplina y confianza desde chicos.

**Cómo llegar.** Tren Ligero La Virgen y Xotepingo, a 350 metros.

## Imágenes

- El costal, los guantes, la cadena, el logo en cuero y la pared son imágenes 3D hechas para la página. No son fotos del estudio.
- Las playeras son las fotos de los productos.
- Faltan fotos del estudio, de los coaches y de las clases. En cuanto existan, entran en lugar de las imágenes 3D.

Cómo se hacen y se cambian: `pagina/imagenes/LEEME.md`.
