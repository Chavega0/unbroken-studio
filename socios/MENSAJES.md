# Mensajes de Go High Level

La app avisa a Go High Level cada vez que pasa algo. Actualiza los datos del contacto y le pone una etiqueta. Esa etiqueta arranca el mensaje.

## Cómo se arma cada mensaje

1. **Plantilla.** Si el mensaje va por WhatsApp, créala en **Settings**, **WhatsApp**, **Templates**. Cada dato entre corchetes es una variable, en orden: {{1}}, {{2}}, {{3}}. Categoría **Utility**; para `ubkn cuenta` y `ubkn prueba no llego`, **Marketing**, porque invitan a venir. Meta la revisa antes de dejarla usar.
2. **Workflow.** En **Automation**, **Workflows**, crea uno por etiqueta. Trigger: **Contact Tag**, etiqueta agregada.
3. **Acción.** **WhatsApp** con su plantilla si es para la persona. **Add Task** o **Send Internal Notification** si es para el equipo.
4. **Datos.** Liga cada variable con su campo, buscándolo en el selector: `[Fecha]` es **UBKN Fecha** y `[Nombre]` es **First Name**, el primer nombre del contacto.
5. **Repetir.** En **Settings** del workflow, enciende **Allow Re-entry**. Sin eso, el segundo pago o la segunda pausa de una persona ya no manda nada.
6. **Kids.** Si la tabla trae un texto de Kids, crea las dos plantillas y agrega un **If / Else**: UBKN Kids es "Sí".

Meta no acepta un texto que empieza o termina con un dato, ni dos datos juntos. Estos ya cumplen; si cambias alguno, cuida eso.

Las etiquetas y los campos se crean solos con el primer aviso. Si todavía no aparece una etiqueta, créala en **Settings**, **Tags**, escrita igual que en la tabla. La app deja una sola etiqueta "ubkn" a la vez: al llegar la nueva, quita la anterior.

## Datos disponibles

| Campo | Qué trae |
| --- | --- |
| UBKN Para | Nombre de quien entrena |
| UBKN Estatus | Al corriente, Por vencer, Vencido, En pausa, De prueba o Baja |
| UBKN Plan | Su plan |
| UBKN Monto | Lo que toca pagar o lo que pagó |
| UBKN Fecha | La fecha de la que habla el mensaje |
| UBKN Clase | Día y hora de la clase |
| UBKN HITs | Cuántos lleva |
| UBKN Detalle | El premio, el motivo o cómo se paga |
| UBKN Meta | Lo que quiere lograr |
| UBKN Ultima visita | Cuándo vino por última vez |
| UBKN Llego por | De qué anuncio o red llegó |
| UBKN Kids | Sí, cuando el contacto es la mamá o el papá |

## Clase de prueba

| Etiqueta | Cuándo | A quién | Texto |
| --- | --- | --- | --- |
| `ubkn cuenta` | Creó su cuenta | WhatsApp a la persona | Hola, [Nombre]. Tu cuenta ya está lista. Aparta tu clase de prueba cuando quieras: es gratis y hay una por persona. |
| `ubkn prueba apartada` | Apartó su clase de prueba | WhatsApp a la persona | Hola, [Nombre]. Tu clase de prueba es el [Clase]. Llega diez minutos antes: platicamos la meta y prestamos guantes.<br><br>Kids: Hola, [Nombre]. La clase de prueba de [Para] es el [Clase]. Llega diez minutos antes: platicamos la meta y prestamos guantes. |
| `ubkn prueba manana` | Su prueba es mañana | WhatsApp a la persona | Hola, [Nombre]. Tu clase de prueba es mañana: [Clase]. Si no puedes, cámbiala en tu cuenta para no perderla.<br><br>Kids: Hola, [Nombre]. La clase de prueba de [Para] es mañana: [Clase]. Si no puedes, cámbiala en tu cuenta para no perderla. |
| `ubkn prueba hoy` | Su prueba es hoy | WhatsApp a la persona | Hola, [Nombre]. Tu clase de prueba es hoy: [Clase], en Av. División del Norte 3396. Trae ropa cómoda y agua.<br><br>Kids: Hola, [Nombre]. La clase de prueba de [Para] es hoy: [Clase], en Av. División del Norte 3396. Trae ropa cómoda y agua. |
| `ubkn prueba tomada` | Tomó su clase de prueba | Tarea para recepción | [Para] ya tomó su clase de prueba. Su meta: [Meta]. Haz la plática de inscripción hoy. |
| `ubkn prueba no llego` | No llegó a su prueba | WhatsApp a la persona | Hola, [Nombre]. Vimos que no llegaste a tu clase de prueba. Dinos qué día te queda y la reactivamos.<br><br>Kids: Hola, [Nombre]. Vimos que [Para] no llegó a su clase de prueba. Dinos qué día te queda y la reactivamos. |

## Clases

| Etiqueta | Cuándo | A quién | Texto |
| --- | --- | --- | --- |
| `ubkn lugar libre` | Se liberó un lugar | WhatsApp a la persona | Hola, [Nombre]. Se liberó un lugar el [Clase], y ya es tuyo. Si no puedes venir, cancela en tu cuenta.<br><br>Kids: Hola, [Nombre]. Se liberó un lugar el [Clase], y ya es de [Para]. Si no puede venir, cancela en tu cuenta. |
| `ubkn clase cancelada` | Se canceló su clase | WhatsApp a la persona | Hola, [Nombre]. Se canceló la clase del [Clase]. Motivo: [Detalle]. Elige otra en tu cuenta. |
| `ubkn visita` | Vino a clase | Nadie, solo actualiza su ficha | Se actualizan su última visita y sus HITs: lleva [HITs]. |
| `ubkn visita quitada` | Se quitó una visita | Nadie, solo actualiza su ficha | Sus HITs quedan en [HITs]. |
| `ubkn premio` | Llegó a una meta | WhatsApp a la persona | Hola, [Nombre]. Llegaste a [HITs] HITs. Te espera en recepción: [Detalle]. Hoy le ganas al de ayer.<br><br>Kids: Hola, [Nombre]. Con esta clase, [Para] llegó a [HITs] HITs. Te espera en recepción: [Detalle]. Hoy le gana al de ayer. |
| `ubkn falta` | No ha venido esta semana | Tarea para su coach | [Para] no ha venido esta semana. Escríbele con un lugar ya apartado. |

## Inscripción y pagos

| Etiqueta | Cuándo | A quién | Texto |
| --- | --- | --- | --- |
| `ubkn inscrito` | Se inscribió | WhatsApp a la persona | Hola, [Nombre]. Tu plan [Plan] ya está activo en Unbroken Studio. [Detalle]. Aparta las clases de la semana en tu cuenta.<br><br>Kids: Hola, [Nombre]. El plan de [Para] ya está activo en Unbroken Studio. [Detalle]. Aparta las clases de la semana en tu cuenta. |
| `ubkn por vencer` | Se acerca su cobro | WhatsApp a la persona | Hola, [Nombre]. El [Fecha] toca el pago de [Monto] por tu plan. Cómo se paga: [Detalle]. Si algo cambió, contesta este mensaje.<br><br>Kids: Hola, [Nombre]. El [Fecha] toca el pago de [Monto] por el plan de [Para]. Cómo se paga: [Detalle]. Si algo cambió, contesta este mensaje. |
| `ubkn pago` | Pagó | WhatsApp a la persona | Hola, [Nombre]. Recibimos tu pago de [Monto]. Tu plan cubre hasta el [Fecha]. Ya se ve en tu cuenta.<br><br>Kids: Hola, [Nombre]. Recibimos tu pago de [Monto]. El plan de [Para] cubre hasta el [Fecha]. Ya se ve en tu cuenta. |
| `ubkn cobro fallido` | Su tarjeta no pasó | WhatsApp a la persona | Hola, [Nombre]. Tu tarjeta no pasó. Tienes hasta el [Fecha] para pagar [Monto] con otra tarjeta o en OXXO, desde tu cuenta. |
| `ubkn vencido` | Venció | Tarea para recepción | El plan de [Para] venció. Llámale hoy: debe [Monto]. |
| `ubkn renovacion` | Su año está por terminar | Tarea para recepción | El año de [Para] termina el [Fecha]. Llámale para renovar. |
| `ubkn fin fundador` | Termina su precio de fundador | Tarea para recepción | A [Para] le queda un mes con precio de fundador: termina el [Fecha]. Ofrécele Élite. |
| `ubkn pareja sola` | Su 2x1 tiene una sola persona | Tarea para recepción | El 2x1 de [Para] tiene una sola persona. Escríbele para que invite a alguien. |

## Pausas, regresos y cancelaciones

| Etiqueta | Cuándo | A quién | Texto |
| --- | --- | --- | --- |
| `ubkn pausa` | Pausó | WhatsApp a la persona | Hola, [Nombre]. Tu plan está en pausa hasta el [Fecha]. No se cobra y los HITs se conservan.<br><br>Kids: Hola, [Nombre]. El plan de [Para] está en pausa hasta el [Fecha]. No se cobra y los HITs se conservan. |
| `ubkn regresa pronto` | Regresa pronto | Tarea para su coach | [Para] regresa el [Fecha]. Apártale lugar en su horario. |
| `ubkn regreso` | Regresó de su pausa | WhatsApp a la persona | Hola, [Nombre]. Qué gusto que regreses. El próximo pago es el [Fecha] y ya puedes apartar clases en tu cuenta.<br><br>Kids: Hola, [Nombre]. Qué gusto que [Para] regrese. El próximo pago es el [Fecha] y ya puedes apartar clases en tu cuenta. |
| `ubkn cancelacion` | Canceló | Aviso a dirección | [Para] canceló. Motivo: [Detalle]. Entrena hasta el [Fecha]. |
| `ubkn sigue` | Decidió continuar | Nadie, solo actualiza su ficha | Su plan continúa. Se detienen los mensajes de despedida. |
| `ubkn baja` | Terminó su plan | Tarea para recepción | El plan de [Para] terminó. Escríbele en 30 días: conserva sus [HITs] HITs y regresa sin inscripción. |
