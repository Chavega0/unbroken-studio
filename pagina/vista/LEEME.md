# Ver la página sin publicarla

Arma una copia de la página con personas de ejemplo en lugar de la cuenta real. Sirve para verla en celular y computadora y para probar cada paso. Nadie recibe mensajes y nada llega a Go High Level.

1. En `pagina`, baja la base una vez: `node bajatodo.mjs`.
2. `node vista/arma.mjs`
3. `cd vista/armado && npm install && npx nuxt prepare && npx nuxt dev --port 4123`
4. Abre `http://127.0.0.1:4123`. Al agregar `?vista=socio` a la dirección se ve como la ve un socio. También hay `visita`, `nueva`, `apartada`, `tomada`, `no_llego`, `porregistrar` y `kids`.

Para verla con fecha de apertura, y así probar las reservas, el paso 2 es `PRIMER_DIA=2027-01-04 node vista/arma.mjs`.

Con la copia encendida, y con Playwright instalado:

| Comando | Hace |
| --- | --- |
| `node vista/mira.cjs fotos` | Fotografía todas las páginas en celular y computadora, y avisa si algo se sale o quedó en inglés |
| `node vista/recorre.cjs` | Recorre la página como una persona: aparta, crea su cuenta, ve su plan y cancela. Ve sola si la copia tiene fecha y corre lo que le toca |

Después de cambiar algo en `sitio`, corre otra vez `node vista/arma.mjs`.

## Probar la versión que arma Go High Level

Después de subir cambios con `node sube.mjs`:

1. `node baja-armada.mjs`
2. `node vista/real.cjs`

Corre los recorridos con el código verdadero de Go High Level y respuestas de ejemplo: unos con fecha de apertura y otros sin ella, según lo que se haya subido. Si algo falla, `FOTOS=carpeta` guarda la pantalla.
