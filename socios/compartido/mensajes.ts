// Los mensajes propuestos para Go High Level. La app solo manda la etiqueta y los datos; el texto se escribe allá.
// La demostración y MENSAJES.md salen de esta misma lista (npm run instructivo).
import type { CAMPOS, EVENTOS } from '../servidor/ghl.ts'

export type Evento = (typeof EVENTOS)[number]
type V = Partial<Record<(typeof CAMPOS)[number], string>>
/** persona: WhatsApp a quien entrena o a su mamá o papá. coach, recepcion, direccion: tarea interna. null: solo actualiza su ficha. */
export type Destino = 'persona' | 'coach' | 'recepcion' | 'direccion' | null
interface Propuesta { nombre: string; a: Destino; texto: (v: V, nombre: string) => string }
const min = (x = '') => x.charAt(0).toLowerCase() + x.slice(1)
/** «tu clase» para quien entrena, «la clase de Nico» para su mamá o papá. */
const de = (v: V, tuyo: string, suyo: string) => (v.Kids === 'Sí' ? `${suyo} de ${v.Para}` : tuyo)
const kid = (v: V, si: string, no: string) => (v.Kids === 'Sí' ? si : no)
// Reglas de Meta para WhatsApp: un texto no puede empezar ni terminar con un dato, ni llevar dos datos juntos, ni datos vacíos.
// pruebas/mensajes.test.ts las revisa.

export const MENSAJES: Record<Evento, Propuesta> = {
  cuenta: { nombre: 'Creó su cuenta', a: 'persona', texto: (_, n) => `Hola, ${n}. Tu cuenta ya está lista. Aparta tu clase de prueba cuando quieras: es gratis y hay una por persona.` },
  prueba_apartada: { nombre: 'Apartó su clase de prueba', a: 'persona', texto: (v, n) => `Hola, ${n}. ${de(v, 'Tu clase de prueba', 'La clase de prueba')} es el ${v.Clase}. Llega diez minutos antes: platicamos la meta y prestamos guantes.` },
  prueba_manana: { nombre: 'Su prueba es mañana', a: 'persona', texto: (v, n) => `Hola, ${n}. ${de(v, 'Tu clase de prueba', 'La clase de prueba')} es mañana: ${v.Clase}. Si no puedes, cámbiala en tu cuenta para no perderla.` },
  prueba_hoy: { nombre: 'Su prueba es hoy', a: 'persona', texto: (v, n) => `Hola, ${n}. ${de(v, 'Tu clase de prueba', 'La clase de prueba')} es hoy: ${v.Clase}, en Av. División del Norte 3396. Trae ropa cómoda y agua.` },
  prueba_tomada: { nombre: 'Tomó su clase de prueba', a: 'recepcion', texto: (v) => `${v.Para} ya tomó su clase de prueba. Su meta: ${min(v.Meta)}. Haz la plática de inscripción hoy.` },
  prueba_no_llego: { nombre: 'No llegó a su prueba', a: 'persona', texto: (v, n) => `Hola, ${n}. Vimos que ${kid(v, `${v.Para} no llegó a su`, 'no llegaste a tu')} clase de prueba. Dinos qué día te queda y la reactivamos.` },
  lugar_libre: { nombre: 'Se liberó un lugar', a: 'persona', texto: (v, n) => `Hola, ${n}. Se liberó un lugar el ${v.Clase}, y ya es ${kid(v, `de ${v.Para}`, 'tuyo')}. Si no ${kid(v, 'puede', 'puedes')} venir, cancela en tu cuenta.` },
  clase_cancelada: { nombre: 'Se canceló su clase', a: 'persona', texto: (v, n) => `Hola, ${n}. Se canceló la clase del ${v.Clase}. Motivo: ${min(v.Detalle)}. Elige otra en tu cuenta.` },
  visita: { nombre: 'Vino a clase', a: null, texto: (v) => `Se actualizan su última visita y sus HITs: lleva ${v.HITs}.` },
  visita_quitada: { nombre: 'Se quitó una visita', a: null, texto: (v) => `Sus HITs quedan en ${v.HITs}.` },
  premio: { nombre: 'Llegó a una meta', a: 'persona', texto: (v, n) => `Hola, ${n}. ${kid(v, `Con esta clase, ${v.Para} llegó`, 'Llegaste')} a ${v.HITs} HITs. Te espera en recepción: ${min(v.Detalle)}. Hoy le ${kid(v, 'gana', 'ganas')} al de ayer.` },
  falta: { nombre: 'No ha venido esta semana', a: 'coach', texto: (v) => `${v.Para} no ha venido esta semana. Escríbele con un lugar ya apartado.` },
  inscrito: { nombre: 'Se inscribió', a: 'persona', texto: (v, n) => `Hola, ${n}. ${kid(v, `El plan de ${v.Para}`, `Tu plan ${v.Plan}`)} ya está activo en Unbroken Studio. ${v.Detalle}. Aparta las clases de la semana en tu cuenta.` },
  por_vencer: { nombre: 'Se acerca su cobro', a: 'persona', texto: (v, n) => `Hola, ${n}. El ${v.Fecha} toca el pago de ${v.Monto} por ${de(v, 'tu plan', 'el plan')}. Cómo se paga: ${min(v.Detalle)}. Si algo cambió, contesta este mensaje.` },
  pago: { nombre: 'Pagó', a: 'persona', texto: (v, n) => `Hola, ${n}. Recibimos tu pago de ${v.Monto}. ${de(v, 'Tu plan', 'El plan')} cubre hasta el ${v.Fecha}. Ya se ve en tu cuenta.` },
  cobro_fallido: { nombre: 'Su tarjeta no pasó', a: 'persona', texto: (v, n) => `Hola, ${n}. Tu tarjeta no pasó. Tienes hasta el ${v.Fecha} para pagar ${v.Monto} con otra tarjeta o en OXXO, desde tu cuenta.` },
  vencido: { nombre: 'Venció', a: 'recepcion', texto: (v) => `El plan de ${v.Para} venció. Llámale hoy: debe ${v.Monto}.` },
  renovacion: { nombre: 'Su año está por terminar', a: 'recepcion', texto: (v) => `El año de ${v.Para} termina el ${v.Fecha}. Llámale para renovar.` },
  fin_fundador: { nombre: 'Termina su precio de fundador', a: 'recepcion', texto: (v) => `A ${v.Para} le queda un mes con precio de fundador: termina el ${v.Fecha}. Ofrécele Élite.` },
  pareja_sola: { nombre: 'Su 2x1 tiene una sola persona', a: 'recepcion', texto: (v) => `El 2x1 de ${v.Para} tiene una sola persona. Escríbele para que invite a alguien.` },
  pausa: { nombre: 'Pausó', a: 'persona', texto: (v, n) => `Hola, ${n}. ${de(v, 'Tu plan', 'El plan')} está en pausa hasta el ${v.Fecha}. No se cobra y los HITs se conservan.` },
  regresa_pronto: { nombre: 'Regresa pronto', a: 'coach', texto: (v) => `${v.Para} regresa el ${v.Fecha}. Apártale lugar en su horario.` },
  regreso: { nombre: 'Regresó de su pausa', a: 'persona', texto: (v, n) => `Hola, ${n}. Qué gusto que ${kid(v, `${v.Para} regrese`, 'regreses')}. El próximo pago es el ${v.Fecha} y ya puedes apartar clases en tu cuenta.` },
  cancelacion: { nombre: 'Canceló', a: 'direccion', texto: (v) => `${v.Para} canceló. Motivo: ${min(v.Detalle)}. Entrena hasta el ${v.Fecha}.` },
  sigue: { nombre: 'Decidió continuar', a: null, texto: () => 'Su plan continúa. Se detienen los mensajes de despedida.' },
  baja: { nombre: 'Terminó su plan', a: 'recepcion', texto: (v) => `El plan de ${v.Para} terminó. Escríbele en 30 días: conserva sus ${v.HITs} HITs y regresa sin inscripción.` },
}
