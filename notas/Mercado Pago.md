# Mercado Pago

Se conecta dentro de [Go High Level](Go%20High%20Level.md). La página y la app no guardan ninguna clave de pago: abren la liga de cada plan y leen en Go High Level quién pagó.

## Conectarlo

1. Pide a soporte de Mercado Pago que active los cobros sin CVV en la cuenta del estudio. Sin eso, las mensualidades automáticas pueden no funcionar.
2. En Mercado Pago, en la sección de desarrolladores, copia la **Public Key** y el **Access Token** de producción.
3. En Go High Level abre **Payments**, **Integrations**, **Mercado Pago**, **Connect**. Pega las dos claves, elige México y escribe una clave secreta para los avisos.
4. En Mercado Pago, en los avisos (webhooks), pon la dirección que da el artículo de Go High Level, la misma clave secreta y el evento de **pagos**.
5. De regreso en Go High Level, en la configuración del proveedor, pasa a modo real y elige dónde se usa.

Las claves se pegan solo en Go High Level.

## Crear las ligas

**Con los packs de hoy son trece.** Su nombre, su monto y el valor donde se pega están en la [Guía para construir](../documentos/guia/Guía%20para%20construir%20Unbroken.pdf), en «Packs, ligas y cobros». Los pasos son estos:

1. En **Payments**, **Payment Links**, crea una liga con cada producto: Élite, Fundador, Comercial, 2x1, Kids y Fighters. **Cada liga lleva el nombre de su plan:** Fundador y Comercial cobran lo mismo al mes y la app los distingue por el nombre.
2. En **Settings**, **Custom Values**, pega cada una en su valor: App Liga Élite, App Liga Fundador, App Liga Comercial, App Liga 2x1 y App Liga Kids. La de Fighters no lleva valor: el estudio se la manda a quien invita al equipo.

La liga acepta los datos de la persona ya puestos: `firstName`, `lastName`, `email`, `phone` y `redirectUrl`.

## Qué tener en cuenta

- Mercado Pago pide un monto mínimo por cobro. La moneda es el peso mexicano.
- Un cobro que falla se puede reintentar a mano desde Go High Level.
- La liga para cambiar de tarjeta no menciona a Mercado Pago: en la app, ese botón lleva a escribirle al estudio.
- Pausar o cancelar una suscripción lo hace una persona en Go High Level.
- Comisión usada en el plan: 3.49% más $4, y 7.69% adicional a seis meses, más IVA.
- El estudio no ofrece meses sin intereses.

## Fuentes

- [Conectar Mercado Pago](https://help.gohighlevel.com/support/solutions/articles/155000007562-how-to-integrate-with-mercado-pago-for-accepting-payments-)
- [Mercado Pago en Go High Level](https://www.gohighlevel.com/post/mercado-pago-is-now-live-on-highlevel)
- [Ligas de pago](https://help.gohighlevel.com/support/solutions/articles/155000002177-payment-links)
- [Reintentar un cobro](https://ideas.gohighlevel.com/changelog/manually-retry-failed-subscription-payments)
- [Pausar y reanudar suscripciones](https://help.gohighlevel.com/support/solutions/articles/155000004138-pause-and-resume-subscriptions)
