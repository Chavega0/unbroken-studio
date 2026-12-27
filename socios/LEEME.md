# Área de socios de Unbroken Studio

La página donde cada persona crea su login, aparta su única clase de prueba, se inscribe, paga, reserva y entra a clase con su pase. El equipo entra en la misma dirección y ve lo que le toca.

| Quién | Qué hace aquí |
| --- | --- |
| Quien viene a probar | Crea su cuenta con su correo y aparta una sola clase de prueba |
| Socio | Ve su estatus, paga con tarjeta, meses sin intereses u OXXO, reserva, muestra su pase, pausa o cancela |
| Coach | Ve sus clases, quién viene, su meta y quién faltó. No ve pagos |
| Recepción | Lee el pase en la puerta, cobra en efectivo o terminal, busca y da de alta |
| Dirección | Todo lo anterior, más números, horario y equipo |

## Cuentas que hacen falta

| Cuenta | Para qué | Para probar | Para abrir |
| --- | --- | --- | --- |
| Supabase | El login y los datos | Gratis | Pro, US$25 al mes, con respaldo diario |
| Vercel | Tener la página en internet | Gratis | Pro, US$20 al mes |
| Correo (Resend u otro) | Mandar los códigos para entrar | No hace falta | Gratis hasta 100 correos al día; después, US$20 al mes |
| Stripe | Cobrar | Modo de prueba, gratis | Comisión por cobro, sin mensualidad |
| Go High Level | WhatsApp, seguimiento y anuncios | Opcional | El plan del estudio |

Ábrelas con un correo del estudio, no con el personal de alguien.

## Primera prueba en internet

1. **Código.** Sube esta carpeta a un repositorio privado de GitHub.
2. **Vercel.** Add New, Project, y elige el repositorio. No cambies nada de la configuración. El primer intento falla porque todavía no hay base de datos: es normal.
3. **Base de datos.** En Vercel, Marketplace, Supabase, Install. Crea la base en la región East US (North Virginia) y conéctala al proyecto. Las llaves llegan solas.
4. **Tablas.** Abre el proyecto en Supabase. En SQL Editor pega completo `supabase/migrations/20261226000000_socios.sql` y presiona Run.
5. **Tu acceso.** En el mismo lugar, corre esto con tu nombre y el correo de tu cuenta de Supabase, en minúsculas:

   ```sql
   insert into equipo (correo, nombre, rol) values ('tu@correo.com', 'Tu nombre', 'direccion');
   ```

6. **Dirección.** En Supabase, Authentication, URL Configuration, escribe en Site URL la dirección que te dio Vercel.
7. **Otra vez.** En Vercel, Deployments, Redeploy.
8. Abre la dirección con `/api/salud` al final. Debe decir `"datos":true` y `"entrar":true`.
9. Entra con tu correo, el mismo del paso 5. En esta etapa llega un enlace en lugar del código: ábrelo en el mismo navegador donde lo pediste. Solo les llega a los correos que son parte de tu cuenta de Supabase, y pocos por hora.

## Antes de abrir

### Correo, para que cualquiera reciba su código

1. En Resend, agrega el dominio del estudio y crea una llave.
2. En Supabase, Authentication, Emails, SMTP Settings: servidor `smtp.resend.com`, puerto `465`, usuario `resend`, contraseña la llave, remitente `hola@` tu dominio. La integración de Resend con Supabase también llena estos datos sola.
3. En Templates abre **Confirm sign up** y **Magic link or OTP**. En los dos: asunto `{{ .Token }} es tu código para entrar` y en el cuerpo, todo `supabase/plantillas/codigo.html`.
4. En Rate Limits sube los correos por hora a 300.

### Stripe, para cobrar

1. Activa la cuenta con los datos fiscales del estudio.
2. En Settings, Payment methods: enciende tarjetas, OXXO y meses sin intereses (3 y 6).
3. En Billing, Revenue recovery, Retries: cambia Smart Retries por un calendario propio con dos reintentos, el primero a los 3 días y el segundo 2 días después. Al terminar, deja la suscripción vencida (past due).
4. En Developers, Webhooks, agrega la dirección de la página con `/api/stripe` al final y estos eventos: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`, `customer.subscription.deleted`, `charge.refunded`.
5. En Vercel, Settings, Environment Variables, guarda `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET`. Prueba primero con las de modo de prueba y después cámbialas por las reales.

Mientras no esté Stripe, la página funciona y se cobra en recepción. OXXO acepta hasta $10,000 por pago, así que Élite se paga con tarjeta o en recepción.

### Go High Level, para los mensajes

1. En la subcuenta del estudio, Settings, Private Integrations, crea una llave con permiso de ver y editar contactos y campos personalizados (`contacts.readonly`, `contacts.write`, `locations/customFields.readonly`, `locations/customFields.write`).
2. En Vercel guarda `GHL_TOKEN` con la llave y `GHL_LOCATION_ID` con el Location ID.
3. Crea los mensajes con la tabla de `MENSAJES.md`.

### Lo demás

- **Dominio.** En Vercel, Settings, Domains, agrega el tuyo, por ejemplo `socios.` más el dominio del estudio. Cámbialo también en Site URL y en el webhook de Stripe.
- **Avisos diarios.** En Vercel guarda `CRON_SECRET`, una frase inventada de 32 letras o más. Con el plan Pro guarda también `AVISOS_CADA` con el valor `hora`.
- **Lo que ve la persona.** `VITE_WHATSAPP`, `VITE_TIENDA` y `VITE_PRIVACIDAD`. El aviso de privacidad es obligatorio: se guardan nombre, correo, WhatsApp, meta y, en Kids, datos de menores.
- **Planes de pago** de Supabase y Vercel.
- **Horario y equipo.** Entra como dirección y cárgalos en Horario y Equipo.
- **Quien ya pagó.** En Puerta, Registrar a alguien. Al entrar con ese mismo correo, encuentra su cuenta lista.
- Después de cambiar cualquier dato en Vercel, haz Redeploy.
- `/api/salud` debe responder `true` en los cinco.

**Ensayo con cuentas reales:** una persona crea su login, aparta su clase de prueba, llega, recepción lee su pase con la tableta, se inscribe con tarjeta y recibe su WhatsApp. Otra paga en OXXO. Hazlo unos días antes de abrir.

## Enlaces para anuncios, redes y página web

| Enlace | Abre |
| --- | --- |
| `/?prueba` | Apartar la clase de prueba |
| `/?inscribirme` | Planes y pago |
| `/api/vitrina` | Horario, precios y lugares de fundador, para mostrarlos en la página principal |

Agrega `&utm_source=instagram&utm_campaign=nombre` a cada enlace. La cuenta guarda de dónde llegó cada persona y se lo pasa a Go High Level.

## Cambiar precios y reglas

En Supabase, Table Editor:

- `planes`: nombre, precio y si se muestra. Quien ya está inscrito conserva su precio.
- `ajustes`: días de aviso antes del cobro (5), días que entra a clase si su pago no pasa (5), lugares por clase guardados para pruebas (2), con cuántos días se reserva (7), HITs por clase (12), pausas al año (2), inscripción ($1,000) y fundador ($699, 50 lugares, hasta el 31 de enero de 2027).

## Si algo falla

| Pasa esto | Revisa |
| --- | --- |
| No llega el código | Spam. Después, Supabase, Authentication, Rate Limits y Logs |
| Pagó y no se ve | Stripe, Developers, Webhooks: abre el evento y presiona Resend |
| No sale un WhatsApp | Que el contacto tenga su etiqueta "ubkn", que el workflow esté publicado y la plantilla aprobada. Los errores quedan en la tabla `envios` |
| La cámara no abre | El permiso de cámara del navegador. Mientras, busca a la persona por su nombre y presiona Llegó |
| Cualquier otra cosa | `/api/salud` y Vercel, Logs |

## Probarla en una computadora

Necesita Node 22.18 o más nuevo y Docker.

```bash
npm install
npx supabase start          # base de datos y correo de prueba
cp .env.example .env.local  # con los datos que imprime el paso anterior
npm run build && npm run local
```

Abre http://localhost:3000. Los correos de prueba se leen en http://127.0.0.1:54324.

| Comando | Hace |
| --- | --- |
| `npm run prueba` | Corre las pruebas. Borra los datos de la base local |
| `npm run revisa` | Revisa el código |
| `npm run demo` | Arma la demostración en `demo/salida/index.html` |
| `npm run instructivo` | Escribe `MENSAJES.md` |

## Dónde está cada cosa

| Carpeta | Contiene |
| --- | --- |
| `compartido` | Las reglas del estudio: estatus, clase de prueba, pagos, reservas, pase y mensajes |
| `servidor` | La única puerta a los datos, Stripe y Go High Level |
| `src` | Las pantallas |
| `supabase` | Las tablas y el correo del código |
| `pruebas` | Las pruebas de cada regla |
| `demo` | La demostración, con personas de ejemplo |
