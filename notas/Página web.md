# Página web

Es lo principal del proyecto y vive dentro de Go High Level, en su constructor de apps para clientes (Client App Builder).

## Cómo está

- El proyecto «Unbroken Studio» existe en la cuenta del estudio, como borrador y sin publicar.
- La base trae cuentas con nombre, correo y código, y las piezas para apartar y cancelar clases.
- Todavía no hay páginas escritas.
- **No se publica sin que el estudio la vea antes.**

## Por confirmar

- Apartar clases dentro de la página con los calendarios de clase del estudio. La documentación de Go High Level lo describe; falta probarlo. Si no se puede, se abre la ventana de reservas de Go High Level.
- Ver los horarios libres sin iniciar sesión.
- Cuánto cuesta publicar con este constructor. Go High Level no lo dice en las páginas de precios revisadas.
- Cómo se ven los enlaces al compartirlos por WhatsApp. La página se arma en el navegador, así que el título y la imagen pueden ser los mismos en todas.

## Página de inicio

Es la que se aprobó en el wireframe.

| Sección | Contenido |
| --- | --- |
| Encabezado | Logo. Menú: Quiénes somos, Agenda, Planes, Tienda, Promociones, Blog. Botón **Entrar** |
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
| Evento de apertura | Aparta tu hora | Antes del evento, en grupos de diez. Falta la fecha |
| 2x1 | Inscríbanse juntos | Siempre |
| Kids | Agenda su primera clase | Cuando haya horario y coach |

## Mapa de páginas

Inicio, quiénes somos y el sistema, clases y horario, planes, socio fundador, 2x1, Kids, clase de prueba, tienda, contacto, mi cuenta (clases y plan), aviso de privacidad, términos, soporte y borrar cuenta. App Store y Google Play piden las tres últimas y el aviso de privacidad. El blog se agrega cuando haya contenido.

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
