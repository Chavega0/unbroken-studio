# Ver la página sin publicarla

Arma una copia de la página con personas de ejemplo en lugar de la cuenta real. Sirve para verla en celular y computadora y para probar cada paso. Nadie recibe mensajes y nada llega a Go High Level.

1. En `pagina`, baja la base una vez: `node bajatodo.mjs`.
2. `node vista/arma.mjs`
3. `cd vista/armado && npm install && npx nuxt prepare && npx nuxt dev --port 4123`
4. Abre `http://127.0.0.1:4123`. Al agregar `?vista=socio` a la dirección se ve como la ve un socio. También hay `visita`, `nueva`, `apartada`, `tomada`, `no_llego`, `porregistrar` y `kids`.

La página cambia según los datos que ya tenga. Para probar cada caso, el paso 2 lleva datos de mentira, que solo se escriben en la copia:

| Paso 2 | Arma |
| --- | --- |
| `node vista/arma.mjs` | La página como está hoy |
| `CUENTAS=1 node vista/arma.mjs` | Con nombre legal y correo: se puede crear cuenta |
| `PRIMER_DIA=2027-01-04 node vista/arma.mjs` | Con eso y con fecha de apertura: se puede apartar |

Con la copia encendida, y con Playwright instalado:

| Comando | Hace |
| --- | --- |
| `node vista/mira.cjs fotos` | Fotografía todas las páginas en celular y computadora, y avisa si algo se sale o quedó en inglés |
| `node vista/recorre.cjs` | Recorre la página como una persona: aparta, crea su cuenta, ve su plan y cancela. Si la copia no tiene cuentas, revisa que ninguna página pida datos, que los precios sean los de hoy (`PRECIOS`, en `cerrada.cjs`) y le pega doce veces al costal para ver que llene el corazón. Ve sola en qué caso está y corre lo que le toca |

Después de cambiar algo en `sitio`, corre otra vez `node vista/arma.mjs`.

## Probar la versión que arma Go High Level

Después de subir cambios con `node sube.mjs`:

1. `node baja-armada.mjs`
2. `node vista/real.cjs`

Corre los recorridos con el código verdadero de Go High Level y respuestas de ejemplo, según lo que se haya subido: sin cuentas, con cuentas o con fecha de apertura. Si algo falla, `FOTOS=carpeta` guarda la pantalla.

## La página publicada

`vista/vivo.cjs` abre la dirección verdadera, la de `pagina/direccion.txt`, sin nada de ejemplo: revisa que cada página cargue con su título, sus letras y sus imágenes, y no llena ni manda nada. Corre en GitHub con Chrome y con el navegador de Safari: **Actions**, **Página publicada**, **Run workflow**. Las fotos quedan ahí mismo, en **Artifacts**.

En la misma corrida, `vista/mide.cjs` mide con Lighthouse la velocidad de la portada, los planes y la clase de prueba en un celular sencillo con internet lento.
