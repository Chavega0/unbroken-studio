// El aviso de privacidad. Se lee dentro de la app y es el mismo que va en la página web (npm run tiendas).
// Falta escribir quién es el responsable: la persona o empresa que aparece en los recibos, y un correo para atender solicitudes.
export const RESPONSABLE: string | null = null
export const CORREO_PRIVACIDAD: string | null = null

const quien = RESPONSABLE ? `${RESPONSABLE}, que opera Unbroken Studio,` : 'Unbroken Studio,', donde = CORREO_PRIVACIDAD ? `por correo a ${CORREO_PRIVACIDAD}` : 'por escrito en la recepción del estudio'
export const PRIVACIDAD: readonly { titulo: string; parrafos: readonly string[] }[] = [
  { titulo: 'Quién cuida tus datos', parrafos: [`${quien} con domicilio en Av. División del Norte 3396, Xotepingo, Coyoacán, Ciudad de México, es responsable de tus datos personales.`] },
  { titulo: 'Qué guardamos', parrafos: [
    'Tu nombre, correo, WhatsApp, meta, talla, clases y pagos, y lo que escribas, fotografíes o grabes en tu carta. Si inscribes a un menor, también su nombre y su fecha de nacimiento.',
    'No guardamos el número de tu tarjeta. Lo procesa la empresa que hace el cobro.',
    'Tu carta puede tener datos sensibles, por ejemplo sobre tu salud. Tú decides qué contar.',
  ] },
  { titulo: 'Para qué lo usamos', parrafos: [
    'Para apartar tus clases, contar tus HITs y corazones, cobrar tu plan, avisarte de tus clases y acompañarte en tu entrenamiento.',
    'Solo si tú lo permites: usar frases de tu carta en tus mensajes con ayuda de inteligencia artificial, mandarte tu carta si dejas de venir, grabar llamadas y usar tus fotos en redes. Lo cambias cuando quieras en Mi cuenta.',
  ] },
  { titulo: 'Quién más lo ve', parrafos: [
    'Tu coach puede leer tu carta para acompañarte. Las personas que administran el estudio pueden abrirla si hace falta. No vendemos tus datos.',
    'Trabajamos con empresas que guardan o procesan información por nosotros: Go High Level (clientes, calendario y mensajes), Supabase (servidor de la app) y la empresa que hace los cobros. Pueden estar fuera de México.',
  ] },
  { titulo: 'Tus derechos', parrafos: [
    'En Mi cuenta puedes cambiar tus datos, quitar permisos y eliminar tu cuenta.',
    `También puedes pedir acceso, corrección o eliminación de tus datos, u oponerte a que los usemos, ${donde}. Te contestamos en máximo veinte días hábiles.`,
    'Si eliminas tu cuenta, conservamos solo los comprobantes de pago que pide la ley.',
  ] },
  { titulo: 'Menores de edad', parrafos: ['La cuenta de Kids la crea y la maneja su mamá, su papá o quien lo tenga a su cargo, y esa persona da los permisos.'] },
  { titulo: 'Cambios', parrafos: ['Si este aviso cambia, te lo decimos en la app antes de usar tus datos de otra forma.'] },
]
export const PRIVACIDAD_FECHA = '2027-01-01'
