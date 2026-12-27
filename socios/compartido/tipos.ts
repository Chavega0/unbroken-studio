// Las filas de la base de datos, tal como las crea supabase/migrations.
export interface Ajustes {
  id: boolean; dias_aviso: number; dias_margen: number; hits_por_clase: number; lugares_prueba: number; dias_reserva: number
  minutos_antes: number; minutos_despues: number; inscripcion: number; inscripcion_fundador: number; lugares_fundador: number
  fundador_hasta: string; pausas_al_ano: number
}
export interface Plan {
  clave: string; nombre: string; detalle: string; precio: number; precio_fundador: number | null; meses: number
  kids: boolean; pareja: boolean; con_inscripcion: boolean; orden: number; activo: boolean
}
export type Rol = 'coach' | 'recepcion' | 'direccion'
export interface Equipo { id: string; correo: string; nombre: string; rol: Rol; activo: boolean; user_id: string | null; creado: string }
export interface Persona {
  id: string; user_id: string | null; tutor_id: string | null; nombre: string; correo: string | null; whatsapp: string | null
  busca: string; nacimiento: string | null; meta: string | null; talla: string | null; foto: string | null; codigo: string; secreto: string
  pruebas: number; hits: number; visitas: number; ultima_visita: string | null; coach_id: string | null; notas: string | null
  fuente: string | null; privacidad_en: string | null; permiso_fotos: boolean; stripe_customer_id: string | null
  ghl_contact_id: string | null; creada: string
}
export type Forma = 'tarjeta' | 'oxxo' | 'efectivo' | 'transferencia'
export interface Membresia {
  id: string; persona_id: string; plan: string; fundador: boolean; precio: number; forma: Forma; desde: string; dia: number
  pagado_hasta: string; cobro_fallido: string | null; pausa_desde: string | null; pausa_hasta: string | null
  cancelada: string | null; motivo: string | null; grupo: string | null; stripe_subscription_id: string | null; creada: string
}
export interface Pausa { id: string; persona_id: string; desde: string; hasta: string; creada: string }
export interface Pago {
  id: string; persona_id: string; concepto: string; monto: number; forma: Forma; estado: 'pagado' | 'pendiente' | 'vencido' | 'devuelto'
  fecha: string; hasta: string | null; referencia: string | null; recibo: string | null; anotado_por: string | null
}
export type TipoClase = 'adultos' | 'kids' | 'evento'
export interface Horario {
  id: string; nombre: string; tipo: TipoClase; dia: number; hora: string; minutos: number; cupo: number | null
  coach_id: string | null; activo: boolean
}
export interface Clase {
  id: string; horario_id: string | null; nombre: string; tipo: TipoClase; inicia: string; minutos: number; cupo: number | null
  coach_id: string | null; cancelada: boolean; motivo: string | null
}
export interface Reserva {
  id: string; clase_id: string; persona_id: string; estado: 'apartada' | 'espera' | 'cancelada'; prueba: boolean
  creada: string; cancelada_en: string | null
}
export interface Visita {
  id: string; persona_id: string; clase_id: string; hits: number; prueba: boolean; origen: 'pase' | 'recepcion' | 'coach'
  anotada_por: string | null; creada: string
}
export type Cosa = 'guantes' | 'playera_ubkn' | 'reconocimiento' | 'playera_negra'
export interface Entrega { id: string; persona_id: string; cosa: Cosa; creada: string; entregada: string | null; entregada_por: string | null }
export interface Envio {
  id: string; clave: string | null; evento: string; persona_id: string; datos: Record<string, unknown>; creado: string
  tomado: string | null; enviado: string | null; intentos: number; error: string | null
}
export interface StripeEvento { id: string; tipo: string; recibido: string }

export interface Filas {
  ajustes: Ajustes; planes: Plan; equipo: Equipo; personas: Persona; membresias: Membresia; pausas: Pausa; pagos: Pago
  horario: Horario; clases: Clase; reservas: Reserva; visitas: Visita; entregas: Entrega; envios: Envio; stripe_eventos: StripeEvento
}
export type Tabla = keyof Filas

// Cómo se piden y se guardan las filas. Hay dos: Postgres (servidor/postgres.ts) y memoria (compartido/memoria.ts).
export type Cond<V> = V | null | { en: readonly V[] } | { no: V | null } | { desde?: V; despues?: V; hasta?: V; antes?: V } | { tiene: string }
export type Donde<F> = { [K in keyof F]?: Cond<F[K]> }
export interface Orden<F> { orden?: keyof F & string; desc?: boolean; limite?: number }
export interface Tx {
  lista<K extends Tabla>(tabla: K, donde?: Donde<Filas[K]>, o?: Orden<Filas[K]>): Promise<Filas[K][]>
  una<K extends Tabla>(tabla: K, donde: Donde<Filas[K]>): Promise<Filas[K] | null>
  crea<K extends Tabla>(tabla: K, fila: Filas[K]): Promise<Filas[K]>
  cambia<K extends Tabla>(tabla: K, donde: Donde<Filas[K]>, cambios: Partial<Filas[K]>): Promise<Filas[K][]>
  borra<K extends Tabla>(tabla: K, donde: Donde<Filas[K]>): Promise<number>
  candado(clave: string): Promise<void>
}
export interface Base { tx<T>(f: (t: Tx) => Promise<T>): Promise<T> }
