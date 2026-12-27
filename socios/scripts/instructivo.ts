// Escribe MENSAJES.md con la misma lista que usan la app y la demostración.
import { writeFileSync } from 'node:fs'
import { MENSAJES, type Destino, type Evento } from '../compartido/mensajes.ts'
import { CAMPOS, etiqueta, EVENTOS } from '../servidor/ghl.ts'

const GRUPOS: [string, Evento[]][] = [
  ['Clase de prueba', ['cuenta', 'prueba_apartada', 'prueba_manana', 'prueba_hoy', 'prueba_tomada', 'prueba_no_llego']],
  ['Clases', ['lugar_libre', 'clase_cancelada', 'visita', 'visita_quitada', 'premio', 'falta']],
  ['Inscripción y pagos', ['inscrito', 'por_vencer', 'pago', 'cobro_fallido', 'vencido', 'renovacion', 'fin_fundador', 'pareja_sola']],
  ['Pausas, regresos y cancelaciones', ['pausa', 'regresa_pronto', 'regreso', 'cancelacion', 'sigue', 'baja']],
]
const QUE: Record<(typeof CAMPOS)[number], string> = {
  Para: 'Nombre de quien entrena', Estatus: 'Al corriente, Por vencer, Vencido, En pausa, De prueba o Baja', Plan: 'Su plan', Monto: 'Lo que toca pagar o lo que pagó', Fecha: 'La fecha de la que habla el mensaje',
  Clase: 'Día y hora de la clase', HITs: 'Cuántos lleva', Detalle: 'El premio, el motivo o cómo se paga', Meta: 'Lo que quiere lograr', 'Ultima visita': 'Cuándo vino por última vez', 'Llego por': 'De qué anuncio o red llegó',
  Kids: 'Sí, cuando el contacto es la mamá o el papá',
}
const QUIEN: Record<Exclude<Destino, null>, string> = { persona: 'WhatsApp a la persona', coach: 'Tarea para su coach', recepcion: 'Tarea para recepción', direccion: 'Aviso a dirección' }
const puestos = GRUPOS.flatMap(([, xs]) => xs), faltan = EVENTOS.filter((e) => !puestos.includes(e))
if (faltan.length || puestos.length !== EVENTOS.length) throw new Error('Revisa los grupos: ' + faltan.join(', '))

const valores = Object.fromEntries(CAMPOS.map((c) => [c, `[${c}]`])), texto = (e: Evento, Kids: string) => MENSAJES[e].texto({ ...valores, Kids }, '[Nombre]')
const fila = (e: Evento) => {
  const m = MENSAJES[e], uno = texto(e, 'No'), kids = texto(e, 'Sí')
  return `| \`${etiqueta(e)}\` | ${m.nombre} | ${m.a ? QUIEN[m.a] : 'Nadie, solo actualiza su ficha'} | ${uno}${kids === uno ? '' : `<br><br>Kids: ${kids}`} |`
}
writeFileSync('MENSAJES.md', `# Mensajes de Go High Level

La app avisa a Go High Level cada vez que pasa algo. Actualiza los datos del contacto y le pone una etiqueta. Esa etiqueta arranca el mensaje.

## Cómo se arma cada mensaje

1. **Plantilla.** Si el mensaje va por WhatsApp, créala en **Settings**, **WhatsApp**, **Templates**. Cada dato entre corchetes es una variable, en orden: {{1}}, {{2}}, {{3}}. Categoría **Utility**; para \`ubkn cuenta\` y \`ubkn prueba no llego\`, **Marketing**, porque invitan a venir. Meta la revisa antes de dejarla usar.
2. **Workflow.** En **Automation**, **Workflows**, crea uno por etiqueta. Trigger: **Contact Tag**, etiqueta agregada.
3. **Acción.** **WhatsApp** con su plantilla si es para la persona. **Add Task** o **Send Internal Notification** si es para el equipo.
4. **Datos.** Liga cada variable con su campo, buscándolo en el selector: \`[Fecha]\` es **UBKN Fecha** y \`[Nombre]\` es **First Name**, el primer nombre del contacto.
5. **Repetir.** En **Settings** del workflow, enciende **Allow Re-entry**. Sin eso, el segundo pago o la segunda pausa de una persona ya no manda nada.
6. **Kids.** Si la tabla trae un texto de Kids, crea las dos plantillas y agrega un **If / Else**: UBKN Kids es "Sí".

Meta no acepta un texto que empieza o termina con un dato, ni dos datos juntos. Estos ya cumplen; si cambias alguno, cuida eso.

Las etiquetas y los campos se crean solos con el primer aviso. Si todavía no aparece una etiqueta, créala en **Settings**, **Tags**, escrita igual que en la tabla. La app deja una sola etiqueta "ubkn" a la vez: al llegar la nueva, quita la anterior.

## Datos disponibles

| Campo | Qué trae |
| --- | --- |
${CAMPOS.map((c) => `| UBKN ${c} | ${QUE[c]} |`).join('\n')}

${GRUPOS.map(([t, xs]) => `## ${t}\n\n| Etiqueta | Cuándo | A quién | Texto |\n| --- | --- | --- | --- |\n${xs.map(fila).join('\n')}`).join('\n\n')}
`)
console.log(`Listo: MENSAJES.md, con ${EVENTOS.length} avisos.`)
