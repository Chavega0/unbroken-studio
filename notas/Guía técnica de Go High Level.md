# Guía técnica de Go High Level

Qué hay y qué falta: [Go High Level](Go%20High%20Level.md).

## Acceso

- API: `https://services.leadconnectorhq.com`, encabezado `Version: 2021-07-28`. Tope de 100 llamadas cada 10 segundos.
- La clave está guardada como secreto de red del entorno de Claude. En los comandos va `proxy-injected`.
- También hay conexión MCP: `search_operations`, `describe_operation` y `execute_operation`. Para escribir pide `idempotencyKey`.
- Desde el entorno de Claude no abren `help.gohighlevel.com`, `www.gohighlevel.com` ni `ideas.gohighlevel.com`: se usa la búsqueda.
- Un navegador abierto desde ese entorno también lleva la clave, así que no sirve para comprobar qué ve un visitante.

## Identificadores

No van en este repositorio. Se leen cuando hacen falta:

| Qué | Dónde |
| --- | --- |
| Location ID | Settings, Business Profile |
| Calendarios, campos, valores, etiquetas y productos | `node herramientas/ghl/lee.mjs <Location ID>` |
| Embudos y etapas | `GET /opportunities/pipelines` |
| Proyecto de la página | `GET /ai-builder-api/projects` |

La zona horaria de la cuenta es `America/Mexico_City`.

## Calendarios

| Calendario | Lugares |
| --- | --- |
| UBKN 12 · Mañanas | 16 |
| UBKN 12 · Tardes | 16 |
| UBKN 12 · Sábado | 16 |
| UBKN Kids | 12 |
| Running club | 100 |

Tipo `class_booking`, 60 minutos, con 14 días de anticipación. El calendario personal que ya existía no se toca.

## Productos

| Producto | Precio |
| --- | --- |
| Élite | $17,999, un solo pago |
| Fundador | $1,799 al mes, sin inscripción |
| Comercial | $1,799 al mes y $999 de inscripción |
| 2x1 | $1,299 al mes y $999 de inscripción |
| Kids | $1,299 al mes y $999 de inscripción |
| Fighters | $1,499 al mes |

## Embudos

- **Ventas:** Lista de espera, Nuevo interesado, Llamada pendiente, Prueba agendada, No asistió, En semana de prueba, Oferta enviada e Inscrito.
- **Miembros:** Nuevo, Activo, En riesgo y Baja.

Borradores del estudio: «01 Lista de espera» y «02 Nuevo interesado».

## Campos y valores

La lista completa está en `app/compartido/campos.ts`. Go High Level quita las letras con acento de las llaves: `contact.app_das_fijos`, `app_das_fijos_desde`, `app_ltima_clase`, `app_cancelacin`, `app_acept_privacidad` y `custom_values.app_cdigo_de_entrada`.

## Crear lo que falte

Desde `app`:

```bash
GHL_TOKEN=proxy-injected GHL_LOCATION_ID=<Location ID> NODE_USE_ENV_PROXY=1 node scripts/prepara.ts
```

Sin opciones solo dice qué falta y si algún precio no cuadra con la app. Con `--crea --coach=ID` lo crea y con `--horarios` incluye los horarios. Solo agrega.

Con `--precios` pone en los productos «Plan …» el precio, la inscripción y la descripción que dice la app, y los lee de regreso. Es lo único que cambia algo que ya existe, y solo en esos productos.

**Por ahora no se corre con `--crea` ni con `--precios`.** El 29 de diciembre de 2026 el estudio ajustó productos a mano, y los dos les pondrían el nombre, el precio y la descripción que trae la app. Primero se pasan los packs de la guía a `app/compartido/reglas.ts` y `app/compartido/campos.ts`.

## La hoja de llegada

`herramientas/entrada/hoja.mjs` lee «App Código de entrada» y hace un PDF tamaño carta para pegar en recepción. Antes de darlo por bueno lo lee con el mismo lector de la app. El PDF lleva el código, así que nunca se guarda en este proyecto. Si cambia el código en Go High Level, se vuelve a sacar la hoja.

## Aprendido

- `openHours`: un día por registro.
- Para apartar desde la página o desde la cuenta de cada persona, el calendario necesita «Client Portal booking». Nace apagado. Está en el calendario, Advanced settings, Booking channels. Por API es `enableClientPortalBooking` en `PUT /calendars/{id}`: la documentación no lo menciona, pero la cuenta lo acepta.
- **`PUT /calendars/{id}` nunca lleva `openHours`.** Si lo lleva, borra el horario ligado al calendario y deja de abrir. `prepara --horarios` lo detecta y `prepara --crea` lo repone.
- Los formatos que acepta un campo de archivo son .pdf, .docx, .doc, .jpg, .jpeg, .png, .gif, .csv, .xlsx, .xls y `all`.
- Un calendario de clase abre según el horario de la persona que va al frente. Si cambia el coach, se vuelve a correr `prepara --crea`.
- Al editar un contacto, `tags` reemplaza todas las etiquetas. Un campo se vacía con `null` o texto vacío.
- La clave necesita 17 permisos: ver y editar calendarios, citas, contactos, campos, valores y etiquetas; escribir mensajes y formularios; ver suscripciones, transacciones y usuarios.

## Automatizaciones por API

- `GET /workflows/step-types`, `POST /workflows/definition/validate` y `POST /workflows/`, que siempre crea un borrador. `GET` y `PUT /workflows/{id}/definition`.
- Cuerpo: `{name, source: {system: 'api'}, triggers, actions, edges, settings: {allowReEntry, stopOnResponse, timezone: 'account', window}, folderName, createFolderIfMissing}`.
- Tope de 10 escrituras cada 10 segundos.
- Mientras el permiso de Labs esté apagado responde 403, `WORKFLOW_API_NOT_ENABLED_FOR_LOCATION`.

## Fuentes

- [Integraciones privadas](https://help.gohighlevel.com/support/solutions/articles/155000003054-private-integrations-everything-you-need-to-know)
- [Automatizaciones por API](https://help.gohighlevel.com/support/solutions/articles/155000009502-workflows-api-create-publish-and-monitor-workflows-by-api) y [el permiso en Labs](https://ideas.gohighlevel.com/announcements/workflows-api-mcp-now-in-labs-turn-it-on-and-let-ai-build-your-workflows)
- [Conexión MCP](https://help.gohighlevel.com/support/solutions/articles/155000005741-how-to-setup-and-use-the-highlevel-mcp-server)
- [Calendarios de clase](https://help.gohighlevel.com/support/solutions/articles/155000003554)
- [Citas en el portal del cliente](https://help.gohighlevel.com/support/solutions/articles/155000008569-client-portal-appointments-book-and-manage-meetings)
- [Estados de una cita](https://help.gohighlevel.com/support/solutions/articles/155000002619)
- [Sacar un dato de un texto con IA](https://help.gohighlevel.com/support/solutions/articles/155000007992-workflow-action-ai-extract-data)
- [Paso con IA en una automatización](https://help.gohighlevel.com/support/solutions/articles/155000000209-workflow-action-gpt-powered-by-openai)
