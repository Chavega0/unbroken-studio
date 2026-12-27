# Textos para las tiendas

Lo que se copia en App Store Connect y en Google Play Console. Los pasos para publicar están en [App Store y Google Play](App%20Store%20y%20Google%20Play.md).

## Ficha

| Dato | Texto |
| --- | --- |
| Nombre | Unbroken Studio |
| Subtítulo, App Store | Muay thai y box en Coyoacán |
| Descripción corta, Google Play | Aparta tus clases, junta HITs y guarda tu carta. Muay thai y box en Coyoacán. |
| Texto promocional, App Store | Tu primera clase es gratis. Crea tu cuenta, elige tu horario y ven a conocer el sistema inquebrantable. |
| Palabras clave, App Store | kickboxing,boxeo,gimnasio,entrenar,clases,reservar,fitness,acondicionamiento,kids,artes marciales |
| Categoría | Salud y forma física. Segunda, en App Store: Deportes |
| Precio | Gratis, sin anuncios ni compras dentro de la app |
| Idioma | Español de México |
| País | México |
| Soporte | La página del estudio, en `/soporte` |
| Privacidad | La página del estudio, en `/legal/privacy-policy` |
| Borrar cuenta | La página del estudio, en `/borrar-cuenta` |

## Descripción

La misma en las dos tiendas:

```text
La app de Unbroken Studio: muay thai, box y acondicionamiento en Coyoacán, Ciudad de México.

Hoy le ganas al de ayer.

TU PRIMERA CLASE ES GRATIS
Crea tu cuenta con tu correo, elige día y hora, y ven. Hay una por persona.

APARTA TUS CLASES
Mira los horarios y los lugares libres de la semana. Aparta en un toque, libera tu lugar si no vas a llegar y entra a la lista de espera cuando una clase se llena.

JUNTA HITs Y CORAZONES
Cada clase suma 12 HITs y llena un corazón. Son cinco corazones por semana. Con tus HITs ganas premios, como la playera UBKN.

REGISTRA TU LLEGADA
Escanea el código que está en recepción y empieza a entrenar.

ESCRIBE TU CARTA
Una carta para quien vas a ser en un año. La escribes, le tomas foto o la grabas con tu voz. La leen tú y tu coach. Nunca se publica.

TU PLAN, A LA MANO
Consulta tu plan, tu siguiente cobro y tus pagos. Pide una pausa o cancela desde la app.

KIDS
Inscribe a tus hijos y aparta sus clases desde tu misma cuenta.

Las clases son en el estudio: Av. División del Norte 3396, Xotepingo, Coyoacán.
```

Novedades de la versión 1.0.0: «La primera versión de la app.»

## Imágenes

Salen de la app con los datos de ejemplo. Se vuelven a hacer con `herramientas/tiendas/imagenes.mjs`.

| Tienda | Carpeta | Tamaño |
| --- | --- | --- |
| App Store, iPhone mediano. Obligatorio | `app/tiendas/iphone-mediano` | 1206 × 2622 |
| App Store, iPhone grande | `app/tiendas/iphone-grande` | 1320 × 2868 |
| Google Play, celular | `app/tiendas/android` | 1080 × 1920 |
| Google Play, portada | `app/tiendas/android/portada.png` | 1024 × 500 |
| Icono, App Store | Ya va dentro de la app | 1024 × 1024 |
| Icono, Google Play | `app/public/icono-512.png` | 512 × 512 |

Desde abril de 2027, Google Play pide además tres imágenes en un celular plegable, y App Store pide las del iPhone Duo a las apps armadas con iOS 27.1 o más nuevo.

## Para quien revisa la app

Va en inglés, que es como la leen los equipos de revisión.

```text
Unbroken Studio is a physical martial arts and fitness studio in Mexico City. People who train there use the app to book a place in a class, check in at the front desk and see their attendance.

SIGN IN: tap "Ya tengo cuenta", then use the email and the six-digit code in the sign-in fields. No email is sent to this account.

WITHOUT AN ACCOUNT: tap "Ver un ejemplo" on the first screen, then "Sofía, que ya entrena". The full app opens with sample data. To see a check-in, tap "Registrar mi llegada", then "Ver cómo se registra".

PAYMENTS: memberships are for in-person classes at the studio. They are paid outside the app, on a web page (App Review Guideline 3.1.3(e)). The app does not sell or unlock digital content.

CAMERA: reads the QR code at the front desk and takes a photo of a handwritten letter. MICROPHONE: records that letter by voice. Both are optional. The letter is never published: its author and their coach read it.

CHILDREN: accounts belong to adults. A parent or guardian creates and manages the child's profile.

DELETE ACCOUNT: profile icon, then "Eliminar mi cuenta".
```

La cuenta de prueba son `REVISION_CORREO` y `REVISION_CODIGO` en el servidor, con su contacto en Go High Level.

## Privacidad en App Store

No se usa nada para rastrear. Todo queda ligado a la persona y sirve para una sola cosa: que la app funcione.

| Tipo | Qué es |
| --- | --- |
| Name, Email Address, Phone Number | Su cuenta |
| User ID | Su cuenta |
| Purchase History | Su plan y sus pagos |
| Fitness | Sus clases, HITs y corazones |
| Photos or Videos, Audio Data, Other User Content | Su carta |
| Other Data Types | Su meta, su talla y, en Kids, la fecha de nacimiento |

## Seguridad de los datos en Google Play

- Se recopilan datos: sí. Se comparten con terceros: no. Las empresas que los guardan trabajan por cuenta del estudio.
- Viajan cifrados: sí.
- La persona puede pedir que se borren: sí, en la app y en la página.
- Uso: funciones de la app y manejo de la cuenta.

| Tipo | Obligatorio |
| --- | --- |
| Nombre, correo, teléfono e identificador | Sí |
| Otra información personal: meta, talla y, en Kids, fecha de nacimiento | La talla no |
| Historial de compras | Sí, con un plan |
| Información de acondicionamiento físico: clases e HITs | Sí |
| Fotos, grabaciones de voz y texto de la carta | No |

## Preguntas de contenido

| Pregunta | Respuesta |
| --- | --- |
| Violencia, sexo, drogas, apuestas, lenguaje | No |
| Temas de bienestar o entrenamiento | Sí |
| Contenido que ven otras personas o mensajes entre personas | No |
| Acceso libre a internet | No |
| Anuncios | No |
| Público en Google Play | 18 años o más. La cuenta de Kids la maneja su mamá, su papá o quien lo tenga a su cargo |
| Declaración de salud en Google Play | Actividad y condición física |
| Funciones financieras, noticias, gobierno | No |

## Falta para llenar las fichas

- [ ] Dominio de la página: de ahí salen las tres direcciones.
- [ ] Correo y teléfono de soporte.
- [ ] Razón social del estudio.
- [ ] La cuenta de prueba, cuando el servidor esté en internet.

## Fuentes

- [Tamaños de las imágenes en App Store](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
- [Datos de la app en App Store](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/)
- [Seguridad de los datos en Google Play](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
- [Declaración de apps de salud en Google Play](https://support.google.com/googleplay/android-developer/answer/14738291?hl=en)
- [Borrar la cuenta en Google Play](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en)
