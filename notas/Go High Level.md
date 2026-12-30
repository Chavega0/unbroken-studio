# Go High Level

Es donde trabaja el equipo y donde vive la información de cada persona. La cuenta del estudio es la subcuenta «Unbroken Studio», en Ciudad de México, en español.

## Lo que ya está creado

Todo se leyó de regreso después de crearlo.

| Qué | Cuánto | Detalle |
| --- | --- | --- |
| Campos de contacto | 33 | Empiezan con «App»: meta, plan, cobro, HITs, corazones, carta, permisos, Kids y más |
| Valores personalizados | 14 | Empiezan con «App»: código de entrada, fundador, ligas de pago, WhatsApp, página |
| Etiquetas | 11 | Empiezan con `app-` y sirven para arrancar automatizaciones |
| Calendarios de clase | 5 | UBKN 12 Mañanas, Tardes y Sábado; UBKN Kids; Running club. Se pueden apartar desde la página |
| Horarios de atención | 5 | Uno por calendario |
| Productos con precio | 6 | Plan Élite, Plan Fundador, Plan 12 HITS, Plan 2x1, Plan 12 Kids y Plan Fighters. El 29 de diciembre el estudio ajustó tres a mano |
| Proyecto de la página | 1 | Publicada, sin crear cuentas todavía |

Qué se ajusta y qué se crea para los packs, el horario y los puntos de hoy: [Guía para construir](../documentos/guia/Guía%20para%20construir%20Unbroken.pdf).

Cómo leerlo desde fuera: [Guía técnica de Go High Level](Guía%20técnica%20de%20Go%20High%20Level.md).

## Lo que ya tenía el estudio

Seis campos (Meta, Horario preferido, Experiencia previa, Origen, Camino y Plan), doce etiquetas, el calendario personal, los borradores «01 Lista de espera» y «02 Nuevo interesado», y los embudos «Marketing Pipeline», «Ventas» y «Miembros». No se cambian ni se borran. Las automatizaciones nuevas los usan y no los repiten.

## Lo que falta

- [ ] **Permiso para las automatizaciones.** Settings, Labs, «Workflows API & MCP». Sin eso, las 32 [automatizaciones](Automatizaciones.md) se arman a mano.
- [ ] **Mercado Pago** y las trece ligas de pago de la guía: [cómo se hace](Mercado%20Pago.md).
- [ ] Valores por llenar: App WhatsApp, App Tienda, App Página, App Cambiar tarjeta, App Apertura de cartas, App Días cerrados y las cinco App Liga.
- [ ] Coach de cada clase. Se ve en la app si la descripción del calendario dice «Coach: Nombre».

Los calendarios aceptan reservas desde el lunes 28 de diciembre de 2026. Con la fecha de apertura se llena «App Días cerrados».

## Lo que hace recepción

- **Registrar la asistencia.** En el calendario, abre la cita y cámbiala a «Showed». De ahí salen los HITs y los corazones. Una clase que pasó sin registrarse sale como «Por registrar» en la cuenta de la persona. Cuando la app esté publicada, se registra sola al leer el código QR de la entrada.
- **Pegar la hoja de llegada.** Es una hoja tamaño carta con el código que se escanea con la app. El código está en Settings, Custom Values, «App Código de entrada».
- **Copiar el WhatsApp de quien aparta su prueba.** Llega en las notas de la cita. Se copia al teléfono del contacto hasta que lo haga la automatización; sin él no le llegan mensajes.

## Lo que se hace a mano

No se puede crear desde fuera de Go High Level: ligas de pago, plantillas de WhatsApp y SMS, listas inteligentes, tableros, carpetas de campos, ni cancelar o pausar una suscripción.
