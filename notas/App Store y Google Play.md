# App Store y Google Play

Las cuentas van a nombre del estudio. Sin ellas no se puede publicar.

## Cuentas

| | App Store | Google Play |
| --- | --- | --- |
| Costo | US$99 al año | US$25, una vez |
| A nombre de una empresa | Pide número D-U-N-S, razón social y página web pública | Pide número D-U-N-S, que puede tardar hasta 30 días |
| A nombre de una persona | Se puede; aparece su nombre como vendedor | Pide una prueba con 12 personas durante 14 días antes de publicar |

La página web tiene que estar publicada antes de pedir la cuenta de Apple como empresa.

## Lo que revisan

- La cuenta se puede borrar desde la app y también desde la página.
- El aviso de privacidad y el soporte están en la página web.
- Una membresía de gimnasio se cobra fuera de la tienda: es un servicio en persona.
- La app hace algo más que mostrar una página web.
- Hace falta una cuenta de prueba para quien revisa.
- Hoy Apple pide armarla con Xcode 26 o más nuevo.
- En el iPhone plegable, la pantalla interior no respeta que una app sea vertical. La app se acomoda al ancho; falta verla en uno.
- Google Play pide, desde abril de 2027, que la app llene la pantalla en plegables y tabletas; y desde agosto de 2027, Android 17. La app ya cumple las dos.

## Lo que hay que preparar

- [x] Nombre, descripción, palabras clave e imágenes: [Textos para las tiendas](Textos%20para%20las%20tiendas.md).
- [x] Respuestas de privacidad, seguridad de datos y contenido. Están en la misma nota.
- [x] Los proyectos de Android y de iPhone. Se arman en un servidor de GitHub, sin costo porque el proyecto es público.
- [ ] Publicar en la página las direcciones de privacidad, soporte y borrar cuenta. Ya están escritas.
- [ ] Cuentas de Apple y de Google a nombre del estudio.
- [ ] Servidor de la app en internet y cuenta de prueba para quien revisa.
- [ ] Probarla en un iPhone y en un Android de verdad: cámara, micrófono, avisos y pago.

## Cuando estén las cuentas

1. Se armará la app con la dirección del servidor.
2. Android: se crea la llave de la app, se guarda como secreto en GitHub y se sube a la prueba interna de Google Play. Si la cuenta es personal, siguen los 14 días con 12 personas.
3. iPhone: con una llave de App Store Connect guardada como secreto en GitHub, se sube a TestFlight y de ahí a revisión.
4. Las llaves nunca se escriben en este proyecto, que es público.

La app no va a estar en las tiendas para la apertura. La versión en navegador sí puede usarse desde el primer día.

## La alternativa

Go High Level vende una app con la marca del cliente, de unos US$49 al mes por subcuenta; una de sus páginas dice US$97. No trae corazones, HITs ni carta.

## Fuentes

- [Inscripción a Apple Developer](https://developer.apple.com/support/enrollment/)
- [Reglas de revisión de App Store](https://developer.apple.com/app-store/review/guidelines/)
- [Borrar la cuenta desde la app](https://developer.apple.com/support/offering-account-deletion-in-your-app)
- [Costo de Google Play](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en)
- [Número D-U-N-S en Google Play](https://support.google.com/googleplay/android-developer/answer/13628312)
- [Prueba con 12 personas](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Pagos fuera de Google Play](https://support.google.com/googleplay/android-developer/answer/10281818?hl=en)
- [Pantallas grandes en Google Play](https://developer.android.com/blog/posts/google-play-adaptive-quality-standards)
- [Lo próximo que pide Apple](https://developer.apple.com/news/upcoming-requirements/)
- [Apps verticales en el iPhone plegable](https://developer.apple.com/forums/thread/848598)
- [Costo de los servidores de GitHub](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [App con marca de Go High Level](https://help.gohighlevel.com/support/solutions/articles/155000002617) y [su precio](https://ideas.gohighlevel.com/changelog/client-portal-branded-mobile-app-with-agency-reselling)
- [Reforma sobre cobros recurrentes en México](https://gaceta.diputados.gob.mx/PDF/66/2025/sep/DOF12DIC2025-Art76BisLeyFedProtConsumidor.pdf)
