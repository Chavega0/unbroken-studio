# Unbroken Studio

Estudio de muay thai, box y acondicionamiento en Coyoacán, Ciudad de México. Abre en los primeros días de enero de 2027.

Antes de trabajar lee, en este orden:

1. `notas/Inicio.md`: cómo va cada parte.
2. `notas/Pendientes.md`: qué sigue.
3. `notas/Reglas de marca y textos.md`: obligatoria antes de escribir cualquier texto del proyecto.

La guía para quien construye el CRM y la página está en `documentos/guia`. Si una nota dice algo distinto, vale la guía.

Las guías técnicas son `notas/Guía técnica de la página.md`, `notas/Guía técnica de la app.md` y `notas/Guía técnica de Go High Level.md`.

## Cómo se trabaja

- Respuestas en español de México, cortas, claras y sin tecnicismos. Todo texto del proyecto va en español.
- La página web es lo principal y se construye dentro de Go High Level. La app es el apoyo.
- La página ya está publicada. Se pregunta antes de publicar un cambio que el estudio no haya pedido, encender automatizaciones, mandar mensajes a personas, cambiar o borrar algo que ya existía en Go High Level, crear usuarios o gastar dinero.
- Ninguna clave se escribe en el código, en las notas ni en el chat. La de Go High Level está guardada como secreto de red del entorno de Claude para `services.leadconnectorhq.com`; en los comandos va el texto `proxy-injected`.
- La app y la página no se conectan con Mercado Pago. Esa conexión vive en Go High Level.
- Este repositorio es público. No se guardan aquí claves, datos de clientes ni identificadores de cuentas.
- El plan, la página del sistema y el wireframe no se cambian sin que el estudio lo pida.
- Junta los comandos en pocos pasos para pedir pocas confirmaciones.

## Comandos

Node 24 o más nuevo.

| Dónde | Comando | Hace |
| --- | --- | --- |
| `app` | `npm install` y `npm run dev` | Abre la app con datos de ejemplo |
| `app` | `npm run revisa` | Revisa los tipos |
| `app` | `npm run prueba` | Corre las pruebas |
| `app` | `npm run servidor` | Arma el servidor en `supabase/functions/api/index.js` |
| `app` | `npm run prepara` | Dice qué falta en Go High Level; con `--crea`, lo crea |
| `pagina` | `node bajatodo.mjs <carpetas>` | Baja la base de la página a `pagina/kernel` |

## Al terminar

Actualiza `notas/Inicio.md` y `notas/Pendientes.md`, y guarda los cambios en Git.
