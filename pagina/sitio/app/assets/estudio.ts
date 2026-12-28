/**
 * Todo lo que cambia con el tiempo vive aquí: fechas, precios, horario, contacto y ligas de pago.
 * Lo que está en `null` todavía no existe: la página lo esconde y ofrece lo que sí funciona.
 */
export const ESTUDIO = {
  nombre: 'Unbroken Studio',
  /** El nombre legal de la empresa o de la persona responsable. Va en el aviso de privacidad. */
  legal: null as string | null,
  calle: 'Av. División del Norte 3396',
  colonia: 'Xotepingo, Coyoacán',
  ciudad: 'Ciudad de México',
  mapa: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Av. División del Norte 3396, Xotepingo, Coyoacán, Ciudad de México')}`,
  estaciones: ['La Virgen', 'Xotepingo'],
  eslogan: 'Hoy le ganas al de ayer.',
  /** Diez dígitos con lada: '5512345678'. */
  whatsapp: null as string | null,
  correo: null as string | null,
  instagram: null as string | null,
} as const

/**
 * Si ya se puede crear cuenta. Hace falta lo que el aviso de privacidad tiene que decir: quién responde y a qué correo escribirle.
 * Mientras falta uno de los dos, la página no pide ningún dato: enseña precios, horario y cómo llegar.
 */
export const HAY_CUENTAS = Boolean(ESTUDIO.legal && ESTUDIO.correo)

/** Cuándo abre, como se dice mientras no hay una fecha exacta. */
export const APERTURA = 'Abrimos en enero de 2027'
/**
 * Desde qué día se puede apartar, como 'AAAA-MM-DD'. Mientras es `null`, la página dice cuándo abre,
 * enseña el horario de la semana y no ofrece horas.
 */
export const PRIMER_DIA = null as string | null
/** Si ya se puede apartar: hace falta la fecha y que haya cuentas. */
export const HAY_FECHA = HAY_CUENTAS && PRIMER_DIA !== null
/** Los dos botones que más se repiten: el de la clase de prueba y el de la agenda. */
export const BOTON = { prueba: 'Agenda tu primera clase', agenda: HAY_FECHA ? 'Aparta tu lugar' : 'Ver las clases' } as const
/** Días en que no hay clase, como 'AAAA-MM-DD'. */
export const CERRADO: readonly string[] = []
/** Con cuántos días de anticipación se aparta. */
export const ANTICIPACION = 7

export type TipoClase = 'ubkn' | 'kids' | 'running'
export const CLASES: Record<TipoClase, { readonly nombre: string; readonly nota: string }> = {
  ubkn: { nombre: 'UBKN 12', nota: 'Doce HITs, a tu nivel.' },
  kids: { nombre: 'Kids', nota: 'Técnica, juego y disciplina.' },
  running: { nombre: 'Running club', nota: 'Corremos juntos. Salimos del estudio.' },
}

export interface ClaseSemanal {
  /** 1 es lunes y 6 es sábado. */
  readonly dia: number
  /** 'HH:MM', de la Ciudad de México. */
  readonly hora: string
  readonly tipo: TipoClase
  /** Cómo se llama su calendario en Go High Level. */
  readonly calendario: string
}
const ENTRE_SEMANA = [1, 2, 3, 4, 5]
const bloque = (dias: readonly number[], horas: readonly string[], tipo: TipoClase, calendario: string): ClaseSemanal[] =>
  dias.flatMap(dia => horas.map(hora => ({ dia, hora, tipo, calendario })))
export const SEMANA: readonly ClaseSemanal[] = [
  ...bloque(ENTRE_SEMANA, ['07:00', '08:00'], 'ubkn', 'UBKN 12 · Mañanas'),
  ...bloque([1, 2, 3, 4], ['17:00'], 'kids', 'UBKN Kids'),
  ...bloque(ENTRE_SEMANA, ['18:00', '19:00', '20:00'], 'ubkn', 'UBKN 12 · Tardes'),
  ...bloque([6], ['08:00'], 'running', 'Running club'),
  ...bloque([6], ['10:00'], 'ubkn', 'UBKN 12 · Sábado'),
].sort((a, b) => a.dia - b.dia || a.hora.localeCompare(b.hora))

export type ClavePlan = 'elite' | 'fundador' | 'comercial' | '2x1' | 'kids'
export interface Plan {
  readonly clave: ClavePlan
  readonly nombre: string
  readonly precio: string
  readonly cada: string
  /** Una línea: qué lo distingue. */
  readonly resumen: string
  /** Lo que se paga al entrar. */
  readonly alEntrar: string
  readonly incluye: readonly string[]
  readonly boton: string
  /** La liga de pago de Go High Level. */
  readonly liga: string | null
}
const SIEMPRE = ['Clases ilimitadas de UBKN 12', 'Un coach que conoce tu meta', 'Tu carta para dentro de un año', 'Running club y eventos'] as const
/** Qué se le devuelve al socio fundador que vino ocho veces y no quiere seguir, como 'tu primer mes'. Mientras es `null`, no se ofrece garantía. */
const DEVUELVE = 'tu primer mes' as string | null
export const GARANTIA = DEVUELVE ? `Ven ocho veces en tus primeras cuatro semanas. Si el sistema no es para ti, te devolvemos ${DEVUELVE}.` : null
export const PLANES: Record<ClavePlan, Plan> = {
  elite: {
    clave: 'elite', nombre: 'Élite', precio: '$17,999', cada: 'al año', resumen: 'Pagas diez meses y entrenas doce.',
    alEntrar: 'Un solo pago. No se renueva solo.',
    incluye: [...SIEMPRE, 'Inscripción incluida', 'Guantes y playera incluidos'], boton: 'Inscríbete', liga: null,
  },
  fundador: {
    clave: 'fundador', nombre: 'Socio fundador', precio: '$1,799', cada: 'al mes', resumen: 'El mismo precio por doce meses.',
    alEntrar: 'Al entrar pagas $1,799, tu primer mes.',
    incluye: [...SIEMPRE, 'Sin inscripción', 'Guantes incluidos', ...(GARANTIA ? ['Garantía en tus primeras cuatro semanas'] : [])], boton: 'Paga $1,799', liga: null,
  },
  comercial: {
    clave: 'comercial', nombre: 'Comercial', precio: '$1,799', cada: 'al mes', resumen: 'Todo el sistema, mes a mes.',
    alEntrar: 'Al entrar pagas $2,798: $999 de inscripción y tu primer mes.',
    incluye: [...SIEMPRE, 'Guantes incluidos'], boton: 'Inscríbete', liga: null,
  },
  '2x1': {
    clave: '2x1', nombre: '2x1', precio: '$1,299', cada: 'al mes por persona', resumen: 'Para dos personas que se inscriben juntas.',
    alEntrar: 'Al entrar, cada quien paga $2,298: $999 de inscripción y su primer mes.',
    incluye: [...SIEMPRE], boton: 'Inscríbanse juntos', liga: null,
  },
  kids: {
    clave: 'kids', nombre: 'Kids', precio: '$1,299', cada: 'al mes', resumen: 'De lunes a jueves, 5:00 pm, con su propio grupo.',
    alEntrar: 'Al entrar pagas $2,298: $999 de inscripción y su primer mes.',
    incluye: ['Hasta cuatro clases por semana', 'Su propio grupo, de doce lugares', 'Un coach que conoce su avance'], boton: 'Inscribir a Kids', liga: null,
  },
}
/** Hasta cuándo se ofrece el lugar de socio fundador, o hasta que se acaben los 50. */
export const FUNDADOR = { hasta: '2027-01-31', lugares: 50, agotado: false } as const

export const HITS_POR_CLASE = 12
export const CORAZONES = { ubkn: 5, kids: 4 } as const
export const PREMIOS = [
  { hits: 100, nombre: 'Playera UBKN', nota: 'Se entrega en recepción.' },
  { hits: 500, nombre: 'Reconocimiento', nota: 'Frente al grupo.' },
  { hits: 1000, nombre: 'Playera negra', nota: 'No se vende.' },
] as const

export interface Producto {
  readonly nombre: string
  readonly foto: string | null
  /** Cómo se consigue. */
  readonly como: string
  readonly seGana: boolean
  readonly precio: string | null
  readonly liga: string | null
}
export const TIENDA: readonly Producto[] = [
  { nombre: 'Playera negra', foto: '/img/playera-negra.jpg', como: 'Se gana con 1,000 HITs. No se vende.', seGana: true, precio: null, liga: null },
  { nombre: 'Playera UBKN', foto: '/img/playera-ubkn.jpg', como: 'Se gana con 100 HITs.', seGana: true, precio: null, liga: null },
  { nombre: 'Playera Unbroken', foto: '/img/playera-unbroken.jpg', como: 'Se compra.', seGana: false, precio: null, liga: null },
  { nombre: 'Guantes', foto: null, como: 'Se compran.', seGana: false, precio: null, liga: null },
  { nombre: 'Shorts blancos', foto: null, como: 'Se compran.', seGana: false, precio: null, liga: null },
]

export const METAS = ['Aprender la técnica', 'Mejorar mi condición', 'Soltar el estrés', 'Ponerme fuerte', 'Conocer gente'] as const

export const MENU = [
  { texto: 'Quiénes somos', ruta: '/quienes-somos' },
  { texto: 'Agenda', ruta: '/agenda' },
  { texto: 'Planes', ruta: '/planes' },
  { texto: 'Tienda', ruta: '/tienda' },
  { texto: 'Promociones', ruta: '/promociones' },
] as const

/** Abre WhatsApp con el mensaje escrito, cuando ya hay número. */
export const whatsapp = (texto: string): string | null => (ESTUDIO.whatsapp ? `https://wa.me/52${ESTUDIO.whatsapp}?text=${encodeURIComponent(texto)}` : null)
