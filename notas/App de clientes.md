# App de clientes

Para iPhone y Android, solo para clientes. El equipo trabaja en [Go High Level](Go%20High%20Level.md). La misma app abre como página en el navegador, así que se puede usar antes de que las tiendas la aprueben.

## Qué hace

| Pantalla | Para qué |
| --- | --- |
| Entrar | Nombre, correo y un código que llega por correo |
| Clase de prueba | Aparta su única clase gratis, la mueve o la cancela |
| Inicio | Estatus, próxima clase, corazones de la semana y lo que sigue |
| Clases | Horario, lugares libres, apartar, cancelar y lista de espera |
| Llegada | Lee el código del estudio al entrar y suma sus HITs |
| HITs | Total, corazones por semana y premios |
| Carta | La escribe, la graba o la sube. La lee su coach |
| Pagos | Su plan, su próximo cobro, pausa y cancelación |
| Cuenta | Datos, permisos, Kids, privacidad y borrar la cuenta |

## Cómo está

- Las pantallas y el servidor están hechos, con datos de ejemplo.
- El 27 de diciembre de 2026 pasan las 66 pruebas y la revisión de tipos sale sin errores.
- Las pantallas se revisaron en cuatro tamaños de celular, uno de ellos con letra grande.
- El servidor ya armado pasó una prueba de punta a punta, desde crear la cuenta hasta cancelar, con un Go High Level de mentira.
- Las versiones de iPhone y Android se arman en GitHub y ahí mismo se recorren solas en un iPhone 17 y en dos Android simulados: registro, inicio, clases, HITs, carta y pagos.
- Hay un [ejemplo que se puede tocar](https://claude.ai/artifact/E7NdjteSeYt6xGtKCCyiuL), con datos inventados. Solo lo abre quien tenga permiso.
- No se ha probado con cuentas reales ni en un celular real. El servidor todavía no está en internet.

## Límites

- Un cobro no se cancela desde la app: queda una tarea para que una persona lo haga el mismo día. Si el socio fundador ya cumplió su garantía, queda otra para devolverle su primer mes.
- Un pago puede tardar en verse. La app lo revisa sola durante tres minutos y después con un botón.
- La primera versión manda recordatorios del propio celular. Los demás mensajes salen por WhatsApp desde Go High Level.
- Cualquier usuario de Go High Level con acceso al contacto puede leer la carta.
- La versión de iPhone se arma en una Mac. GitHub presta una sin costo mientras el proyecto sea público.

## Reglas de pago

- El aviso de cobro sale cinco días antes.
- Si la tarjeta falla, hay cinco días para arreglarlo.
- Quien cancela entrena hasta el último día que pagó.
- Antes de pagar se muestra el texto que pide la ley: «Se cobra solo cada mes hasta que canceles. Cancelas aquí mismo, cuando quieras.» En Élite: «Es un solo pago. No se renueva solo.»

## Para seguir

- [Guía técnica de la app](Guía%20técnica%20de%20la%20app.md)
- [App Store y Google Play](App%20Store%20y%20Google%20Play.md)
- [Mercado Pago](Mercado%20Pago.md)
