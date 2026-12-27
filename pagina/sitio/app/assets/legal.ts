/** El aviso de privacidad y los términos. El aviso dice lo mismo que el de la app. */
import { ESTUDIO, HAY_CUENTAS } from './estudio'

const quien = ESTUDIO.legal ? `${ESTUDIO.legal} (${ESTUDIO.nombre})` : ESTUDIO.nombre
const donde = ESTUDIO.correo ? `por correo a ${ESTUDIO.correo}` : 'por escrito en la recepción del estudio'

/** Lo que dice el aviso mientras la página no pide ningún dato. */
const SIN_DATOS = [
  { titulo: 'Esta página no te pide datos personales', parrafos: [
    `Aquí ves los planes, el horario y cómo llegar a ${ESTUDIO.nombre}.`,
    'Si eso cambia, antes vas a leer aquí qué guardamos, para qué lo usamos y cómo pedir que se borre.',
  ] },
] as const

const COMPLETO = [
  { titulo: 'Quién cuida tus datos', parrafos: [`${quien}, con domicilio en Av. División del Norte 3396, Xotepingo, Coyoacán, Ciudad de México, es responsable de tus datos personales.`] },
  { titulo: 'Qué guardamos', parrafos: [
    'Tu nombre, correo, WhatsApp, meta, talla, clases y pagos, y lo que escribas, fotografíes o grabes en tu carta. Si inscribes a un menor, también su nombre y su fecha de nacimiento.',
    'No guardamos el número de tu tarjeta. Lo procesa la empresa que hace el cobro.',
    'Tu carta puede tener datos sensibles, por ejemplo sobre tu salud. Tú decides qué contar.',
  ] },
  { titulo: 'Para qué lo usamos', parrafos: [
    'Para apartar tus clases, contar tus HITs y corazones, cobrar tu plan, avisarte de tus clases y acompañarte en tu entrenamiento.',
    'Solo si tú lo permites: usar frases de tu carta en tus mensajes con ayuda de inteligencia artificial, mandarte tu carta si dejas de venir, grabar llamadas y usar tus fotos en redes. Lo cambias cuando quieras.',
  ] },
  { titulo: 'Quién más lo ve', parrafos: [
    'Tu coach puede leer tu carta para acompañarte. Las personas que administran el estudio pueden abrirla si hace falta. No vendemos tus datos.',
    'Trabajamos con empresas que guardan o procesan información por nosotros: Go High Level (página, clientes, calendario y mensajes), Supabase (servidor de la app) y la empresa que hace los cobros. Pueden estar fuera de México.',
  ] },
  { titulo: 'Tus derechos', parrafos: [
    'En tu cuenta puedes cambiar tus datos. En la app también puedes quitar permisos y eliminar tu cuenta.',
    `Puedes pedir acceso, corrección o eliminación de tus datos, u oponerte a que los usemos, ${donde}. Te contestamos en máximo veinte días hábiles.`,
    'Si eliminas tu cuenta, conservamos solo los comprobantes de pago que pide la ley.',
  ] },
  { titulo: 'Menores de edad', parrafos: ['La cuenta de Kids la crea y la maneja su mamá, su papá o quien lo tenga a su cargo, y esa persona da los permisos.'] },
  { titulo: 'Cambios', parrafos: ['Si este aviso cambia, te lo decimos en la página y en la app antes de usar tus datos de otra forma.'] },
] as const
export const PRIVACIDAD = HAY_CUENTAS ? COMPLETO : SIN_DATOS

export const TERMINOS = [
  { titulo: 'Tu cuenta', parrafos: ['Cada persona tiene su propia cuenta. La de un menor la crea y la maneja su mamá, su papá o quien lo tenga a su cargo.'] },
  { titulo: 'Clase de prueba', parrafos: ['Es gratis y hay una por persona. Si no puedes llegar, cancélala desde tu cuenta y elige otro día.'] },
  { titulo: 'Clases', parrafos: ['Cada clase dura una hora y tiene lugares contados. Se aparta con hasta siete días de anticipación. Si no vas a venir, libera tu lugar para que alguien más lo use.'] },
  { titulo: 'Planes y cobros', parrafos: [
    'Los precios están en pesos mexicanos.',
    'Los planes mensuales se cobran solos cada mes hasta que los cancelas. Élite es un solo pago al año y no se renueva solo.',
    'La inscripción se paga una vez. Si te vas y regresas, no la vuelves a pagar.',
  ] },
  { titulo: 'Pausas y cancelación', parrafos: ['Puedes pausar tu plan dos veces al año. Tu fecha se recorre y tus HITs se conservan. Para cancelar, avísanos en recepción.'] },
  { titulo: 'Garantía del socio fundador', parrafos: ['Ven ocho veces en tus primeras cuatro semanas. Si el sistema no es para ti, te devolvemos la inscripción.'] },
  { titulo: 'HITs y premios', parrafos: ['Cada clase a la que vienes suma 12 HITs. La playera UBKN se entrega en recepción con 100 HITs y la playera negra con 1,000.'] },
] as const
export const FECHA_LEGAL = '1 de enero de 2027'
