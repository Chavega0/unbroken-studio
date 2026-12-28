// Los datos que la app guarda en la ficha de cada contacto de Go High Level y los ajustes que lee de ahí.
// Todos empiezan con «App» para distinguirlos de los que lleva el equipo.
export type TipoCampo = 'TEXT' | 'LARGE_TEXT' | 'NUMERICAL' | 'DATE' | 'FILE_UPLOAD'
export const CAMPOS = {
  meta: ['App Meta', 'TEXT'], freno: ['App Freno', 'TEXT'], talla: ['App Talla', 'TEXT'],
  dias: ['App Días fijos', 'TEXT'], hora: ['App Hora fija', 'TEXT'], diasDesde: ['App Días fijos desde', 'DATE'],
  plan: ['App Plan', 'TEXT'], pagado: ['App Pagado hasta', 'DATE'], pausa: ['App Pausa hasta', 'DATE'], desde: ['App Socio desde', 'DATE'], cancelo: ['App Cancelación', 'DATE'],
  prueba: ['App Clase de prueba', 'TEXT'], hits: ['App HITs', 'NUMERICAL'], extra: ['App HITs extra', 'NUMERICAL'], clases: ['App Clases', 'NUMERICAL'],
  corazones: ['App Corazones', 'NUMERICAL'], ultima: ['App Última clase', 'DATE'], faltas: ['App Faltas seguidas', 'NUMERICAL'], entregados: ['App Premios entregados', 'TEXT'],
  carta: ['App Carta', 'LARGE_TEXT'], respuesta: ['App Carta respuesta', 'LARGE_TEXT'], archivo: ['App Carta archivo', 'FILE_UPLOAD'], cartaFecha: ['App Carta fecha', 'DATE'], frase: ['App Frase de su carta', 'LARGE_TEXT'],
  palabras: ['App Usar mis palabras', 'TEXT'], mandar: ['App Mandar mi carta', 'TEXT'], llamadas: ['App Grabar llamadas', 'TEXT'], fotos: ['App Usar mis fotos', 'TEXT'],
  titular: ['App Cuenta de', 'TEXT'], familia: ['App Familia', 'TEXT'], cobro: ['App Cobro', 'TEXT'], nacimiento: ['App Nacimiento', 'DATE'], privacidad: ['App Aceptó privacidad', 'DATE'],
} as const satisfies Record<string, readonly [string, TipoCampo]>
export type Campo = keyof typeof CAMPOS

export const VALORES = {
  codigo: 'App Código de entrada', whatsapp: 'App WhatsApp', tienda: 'App Tienda', sitio: 'App Página', tarjeta: 'App Cambiar tarjeta',
  abre: 'App Apertura de cartas', cerrados: 'App Días cerrados', fundadorHasta: 'App Fundador hasta', fundadorLugares: 'App Fundador lugares',
  liga_elite: 'App Liga Élite', liga_fundador: 'App Liga Fundador', liga_comercial: 'App Liga Comercial', liga_2x1: 'App Liga 2x1', liga_kids: 'App Liga Kids',
  precio_elite: 'App Precio Élite', precio_fundador: 'App Precio Fundador', precio_comercial: 'App Precio Comercial', precio_2x1: 'App Precio 2x1', precio_kids: 'App Precio Kids',
} as const
export type Valor = keyof typeof VALORES
/** «App Hora fija» → app_hora_fija */
export const llaveDe = (nombre: string) => nombre.trim().replace(/\s+/g, '_').replace(/\W/g, '').toLowerCase()

/** Lo que se lee en gris dentro del campo vacío, en los que a veces escribe el equipo. */
export const PISTAS: Partial<Record<Campo, string>> = {
  plan: 'Élite, Fundador, Comercial, 2x1, Kids o Fighters', dias: 'lunes, miércoles', hora: '7:00 am', extra: 'HITs que se suman a mano', entregados: 'Playera UBKN, Reconocimiento, Playera negra', palabras: 'Sí o No', mandar: 'Sí o No', llamadas: 'Sí o No', fotos: 'Sí o No',
}
/** Etiquetas que arrancan las automatizaciones en Go High Level. */
export const ETIQUETAS = {
  cuenta: 'app-cuenta', nueva: 'app-sin-confirmar', carta: 'app-carta', pausa: 'app-pausa', cancelar: 'app-cancelar', horario: 'app-horario', platicar: 'app-platicar', borrar: 'app-borrar', premio: 'app-premio', kids: 'app-kids', libre: 'app-lugar-libre',
} as const
/** Qué significa cada una, para el equipo. */
export const QUE_ES: Record<(typeof ETIQUETAS)[keyof typeof ETIQUETAS], string> = {
  'app-cuenta': 'Ya creó su cuenta en la app.', 'app-sin-confirmar': 'Puso su correo en la app y todavía no entra.', 'app-carta': 'Guardó su carta en la app.',
  'app-pausa': 'Pidió una pausa desde la app.', 'app-cancelar': 'Canceló desde la app. Hay que quitar su cobro hoy mismo.', 'app-horario': 'Pidió otro horario desde la app.', 'app-platicar': 'Quiere platicar con alguien del equipo.',
  'app-borrar': 'Pidió borrar su cuenta. Hay 30 días como máximo para hacerlo.', 'app-premio': 'Llegó a una meta de HITs. Falta entregarle su premio.', 'app-kids': 'Cuenta de Kids. La maneja su mamá o su papá.', 'app-lugar-libre': 'Se liberó un lugar en la clase que esperaba y ya es suyo.',
}
