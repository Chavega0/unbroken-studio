# Página web

Es lo principal del proyecto y vive dentro de Go High Level, en su constructor de apps para clientes (Client App Builder).

## Cómo está

- Está escrita y subida al proyecto «Unbroken Studio» de Go High Level, como borrador. La revisión de Go High Level no marca nada por corregir.
- Funciona con fecha de apertura y sin ella. Hoy no hay fecha: dice «Abrimos en enero de 2027», enseña precios y horario y deja crear la cuenta. Las reservas se abren al poner la fecha.
- Se revisó en celular y computadora, y con la versión que arma Go High Level se recorrió completa en los dos casos: crear cuenta, entrar, ver las clases, apartar, cancelar y las fallas posibles. Las respuestas del portal fueron de ejemplo.
- Los cinco calendarios de clase ya aceptan reservas desde la cuenta de cada persona.
- **No se publica sin que el estudio la vea antes.**

## Cómo abrirla en Go High Level

1. En Settings, Labs, se enciende «Client App Builder».
2. En el menú, Memberships y luego Client App Builder. En algunas cuentas está en Client Apps.
3. Se abre «Unbroken Studio».

No está en Sites. El proyecto se creó por medio de la conexión con Claude: si no aparece en la lista, se abre con la liga de la vista previa.

## Qué falta para publicarla

- El nombre legal de la empresa o de la persona responsable, para el aviso de privacidad.
- Un correo para las solicitudes sobre datos personales.
- Que el estudio la vea y dé su visto bueno, sabiendo que Go High Level no dice si publicar tiene costo.

La fecha de apertura no la detiene.

## Por confirmar

- Apartar y cancelar una clase de verdad, con una persona que entre con su correo. Si Go High Level no deja apartar dentro de la página, se abre su ventana de reservas.
- Cuánto cuesta publicar con este constructor. Go High Level no lo dice en las páginas de precios revisadas.
- Cómo se ven los enlaces al compartirlos por WhatsApp. La página se arma en el navegador: lo más probable es que el mensaje salga sin título ni imagen.

## Datos que confirma el estudio

Están escritos en la página:

- Abre en enero de 2027.
- La oferta de socio fundador termina el 31 de enero de 2027.
- También en Kids se prestan guantes.
- Cada socio puede pausar dos veces al año y lo pide en recepción.
- Los productos se compran en recepción, de lunes a sábado.
- Quien se va y regresa conserva sus HITs.
- Al borrar una cuenta, sus datos se eliminan en 30 días como máximo.
- El sábado se cierra a las 11:00 am.

## Con fecha y sin fecha de apertura

| Lugar | Sin fecha | Con fecha |
| --- | --- | --- |
| Botón principal | Quiero mi primera clase | Agenda tu primera clase |
| Clase de prueba | «Abrimos en enero de 2027» y **Crear mi cuenta** | Elige su día y su hora |
| Agenda | El horario de la semana | Las clases de los próximos siete días, para apartar |
| Mi cuenta | «En cuanto se pueda apartar, aquí ves tus clases» | Sus clases y **Aparta tu lugar** |

Quien crea su cuenta antes de la apertura deja su nombre y su correo. No recibe avisos mientras las automatizaciones estén apagadas.

## Qué pasa al apartar la clase de prueba

1. La persona elige día y hora, crea su cuenta y deja su WhatsApp y su meta.
2. Ve su confirmación en la página.
3. En Go High Level queda la cita. Su WhatsApp y su meta van en las notas.
4. No recibe mensajes mientras las [automatizaciones](Automatizaciones.md) estén apagadas.

## Página de inicio

Es la que se aprobó en el wireframe.

| Sección | Contenido |
| --- | --- |
| Encabezado | Logo. Menú: Quiénes somos, Agenda, Planes, Tienda y Promociones. Botón **Entrar** |
| Portada, en negro | «Ven y conoce el sistema inquebrantable.» «60 minutos. Tú decides hasta dónde llegas.» Botón **Agenda tu primera clase** |
| Planes | Comercial, 2x1, Kids y Élite, que va destacado. Botón **Inscríbete** |
| Clases de la semana | El horario completo. Botón **Aparta tu lugar** |
| Tienda | Guantes, playera Unbroken y shorts blancos se compran. Playera UBKN y playera negra se ganan con HITs. Botón **Comprar** |
| Pie | «Av. División del Norte 3396, Coyoacán. Avalado por peleadores profesionales.» y WhatsApp |

Precios, horarios y premios: [Planes y horarios](Planes%20y%20horarios.md).

## Qué hace cada botón

| Botón | Hace |
| --- | --- |
| Entrar | Abre su cuenta: estatus, pagos, pase, HITs y corazones |
| Agenda tu primera clase | Crea su cuenta y aparta su única clase de prueba |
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
| Socio fundador | Paga $2,498 | Hasta 50 lugares o el 31 de enero de 2027 |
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

Hay logo, icono y fotos de producto de las tres playeras, en `documentos/sistema` y `documentos/plan`. No hay fotos del estudio, de los coaches ni de las clases.
