# Documentos

| Documento | Para leer | En línea | Para editar |
| --- | --- | --- | --- |
| Guía para construir el CRM y la página | [PDF](../documentos/guia/Guía%20para%20construir%20Unbroken.pdf) | [Abrir](https://claude.ai/artifact/BYTPYjK3eWChoRRETmNYwZ) | `documentos/guia/fuente` |
| Plan de marketing 2027 | [PDF](../documentos/plan/Unbroken-Studio-plan-de-marketing-2027.pdf) · [texto](../documentos/plan/Plan%20de%20marketing.md) | [Abrir](https://claude.ai/artifact/1uf3fmkEJZZEsuitmqXfLy) | `documentos/plan/index.html` y `documentos/plan/fuente` |
| Sistema | [texto](../documentos/sistema/Sistema.md) | [Abrir](https://claude.ai/artifact/V6gA9cXWoqbcJ6boxJBw2N) | `documentos/sistema/index.html` y `documentos/sistema/fuente` |
| Respuestas para el lanzamiento | [PDF](../documentos/respuestas/Unbroken%20Studio,%20respuestas%20para%20el%20lanzamiento.pdf) · [texto](Respuestas%20para%20el%20lanzamiento.md) | [Abrir](https://claude.ai/artifact/WfaUmfx1S6o3jQkgXF8mVB) | La nota y `documentos/respuestas/pdf.cjs`, que arma el PDF |
| Wireframe | [PDF](../documentos/wireframe/Wireframe-Unbroken-Studio.pdf) | [Abrir](https://claude.ai/artifact/GCgfq51rRruArBijdULvgV) | `documentos/wireframe` |
| App de clientes, ejemplo | | [Abrir](https://claude.ai/artifact/E7NdjteSeYt6xGtKCCyiuL) | `app` |
| Área de socios, demostración | | [Abrir](https://claude.ai/artifact/6e6RmUAtWg6uisALzyFW22) | `socios/demo` |
| Presentación | | [Abrir](https://claude.ai/artifact/RmAr5XtodtqCzzL2wVH4rv) | No está al día con el plan |

La portada y el video del moodboard, como los hizo el estudio, están en `documentos/diseno`.

El wireframe también está en Vercel: [abrir](https://claude-design-7de4a2ace07c6783665b592ca419bce2-re2frop8h.vercel.app). Solo entra quien tiene acceso a esa cuenta de Vercel.

## Cómo se arma la guía

Los datos están en `documentos/guia/fuente/datos.py` y cada parte en `partes`. Las 70 respuestas salen solas de su [nota](Respuestas%20para%20el%20lanzamiento.md). Desde `documentos/guia/fuente`:

| Comando | Hace |
| --- | --- |
| `python3 armar.py` | Arma `index.html` y revisa que existan sus ligas e imágenes |
| `node pdf.cjs` | Saca el PDF, con su índice numerado. Necesita Playwright, `pypdf` y las dependencias de `app` instaladas |

## Cómo se arma el plan

Se edita en `documentos/plan/fuente`. Desde `documentos/plan`:

| Comando | Hace |
| --- | --- |
| `python3 fuente/build.py` | Arma `index.html` |
| `python3 fuente/texto.py` | Revisa las cuentas, los precios y las palabras |
| `node fuente/check.js` | Revisa que nada se salga en celular ni en computadora |
| `node fuente/pdf.js crudo.pdf .8` y `python3 fuente/sello.py crudo.pdf final.pdf` | Saca el PDF y numera sus páginas |
| `python3 fuente/md.py` | Saca la versión de texto |

La comparativa de estudios, las rentas y los ingresos de la zona están en `s1.py`. Son precios anunciados en diciembre de 2026: se confirman en persona.

## Qué revisar

- El sistema y el wireframe todavía dicen Stripe. Los pagos van con [Mercado Pago](Mercado%20Pago.md).
- El plan de marketing lleva otros nombres de planes, horario, lugares por clase y meses sin intereses. Se cambia si el estudio lo pide.
- El sistema, el wireframe y la demostración del área de socios llevan otros precios. Los que valen están en [Planes y horarios](Planes%20y%20horarios.md).
- El sistema describe el área de socios sobre Supabase. Hoy la información de cada persona vive en [Go High Level](Go%20High%20Level.md).

Dónde dice Stripe:

| Archivo | Veces |
| --- | --- |
| `documentos/sistema/index.html` | 30 |
| `documentos/wireframe/orden.py` | 10 |
| `documentos/wireframe/tableros.py` | 2 |
| `documentos/wireframe/etapas.py` | 1 |
