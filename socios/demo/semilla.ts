// Un estudio de ejemplo a cinco semanas de abrir. Todas las personas son inventadas.
import { diaDelMes, diaSemana, fechaDe, instante, masDias, masMeses } from '../compartido/fechas.ts'
import type { Clase, Cosa, Entrega, Equipo, Filas, Forma, Horario, Membresia, Pago, Persona, Plan, Reserva, Tabla, Visita } from '../compartido/tipos.ts'

export const HOY = '2027-02-09', HORA = '18:52'
type Filas2 = { [K in Tabla]: Filas[K][] }

/** Siempre salen los mismos ejemplos. */
function azar(semilla: number) { let x = semilla; return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296 } }
let cuenta = 0
const id = () => { const h = (++cuenta).toString(16).padStart(12, '0'); return `00000000-0000-4000-8000-${h}` }
const hex = (n: number, r: () => number) => Array.from({ length: n }, () => Math.floor(r() * 16).toString(16)).join('')
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

const plan = (clave: string, nombre: string, detalle: string, precio: number, orden: number, x: Partial<Plan> = {}): Plan =>
  ({ clave, nombre, detalle, precio, precio_fundador: null, meses: 1, kids: false, pareja: false, con_inscripcion: true, orden, activo: true, ...x })
const PLANES = [
  plan('elite', 'Élite', 'Un año: pagas 10 meses y entrenas 12. Incluye inscripción, guantes y playera UBKN.', 18000, 1, { meses: 12, con_inscripcion: false }),
  plan('comercial', 'Comercial', 'Clases ilimitadas, mes a mes.', 1800, 2, { precio_fundador: 1799 }),
  plan('dos', '2x1', 'Lo mismo que Comercial, para dos personas que entrenan juntas. Precio por persona.', 1300, 3, { pareja: true }),
  plan('kids', 'Kids', 'Clase en la tarde, con su propio grupo.', 1300, 4, { kids: true }),
]
export type Ejemplo = 'paola' | 'ana' | 'luis' | 'ivan' | 'diego' | 'renata' | 'tomas' | 'marina'
interface Datos {
  nombre: string; correo?: string; meta?: string; talla?: string; plan?: string; desde?: string; pagado?: string; forma?: Forma; auto?: boolean; fundador?: boolean
  dias?: number[]; hora?: string; constancia?: number; hasta?: string; grupo?: string; reserva?: boolean; tutor?: string; fuente?: string; x?: Partial<Membresia>; visitasMax?: number
}

export function semilla() {
  cuenta = 0
  const r = azar(7), ahora = instante(HOY, HORA).getTime(), t: Filas2 = {
    ajustes: [{ id: true, dias_aviso: 5, dias_margen: 5, hits_por_clase: 12, lugares_prueba: 2, dias_reserva: 7, minutos_antes: 60, minutos_despues: 30, inscripcion: 1000, inscripcion_fundador: 699, lugares_fundador: 50, fundador_hasta: '2027-01-31', pausas_al_ano: 2 }],
    planes: PLANES, equipo: [], personas: [], membresias: [], pausas: [], pagos: [], horario: [], clases: [], reservas: [], visitas: [], entregas: [], envios: [], stripe_eventos: [],
  }
  const abre = '2027-01-05', gente = (nombre: string, correo: string, rol: Equipo['rol']) => { const e: Equipo = { id: id(), nombre, correo, rol, activo: true, user_id: id(), creado: instante(abre, '09:00').toISOString() }; t.equipo.push(e); return e }
  const charly = gente('Charly', 'charly@ejemplo.mx', 'recepcion'), nadia = gente('Nadia', 'nadia@ejemplo.mx', 'coach'), gael = gente('Gael', 'gael@ejemplo.mx', 'coach'), direccion = gente('Raúl', 'raul@ejemplo.mx', 'direccion')

  // Horario de la semana y las clases que ya pasaron
  const h = (dia: number, hora: string, nombre: string, x: Partial<Horario> = {}) => { t.horario.push({ id: id(), nombre, tipo: 'adultos', dia, hora, minutos: 60, cupo: 16, coach_id: hora < '12:00' ? gael.id : nadia.id, activo: true, ...x }) }
  for (const d of [1, 2, 3, 4, 5]) for (const hora of ['07:00', '08:00', '18:00', '19:00', '20:00']) h(d, hora, 'UBKN 12')
  for (const d of [1, 2, 3, 4]) h(d, '17:00', 'Kids', { tipo: 'kids', cupo: 12, coach_id: gael.id })
  h(6, '08:00', 'Running club', { tipo: 'evento', cupo: null, coach_id: gael.id }); h(6, '10:00', 'UBKN 12')
  const clase = new Map<string, Clase>()
  for (let f = abre; f <= masDias(HOY, 7); f = masDias(f, 1))
    for (const x of t.horario) if (x.dia === diaSemana(f)) { const k: Clase = { id: id(), horario_id: x.id, nombre: x.nombre, tipo: x.tipo, inicia: instante(f, x.hora).toISOString(), minutos: 60, cupo: x.cupo, coach_id: x.coach_id, cancelada: false, motivo: null }; t.clases.push(k); clase.set(f + x.hora, k) }

  const apartados = new Map<string, number>()
  function agrega(d: Datos): Persona {
    const alta = d.desde ?? '2027-02-02', tutor = d.tutor ?? null
    const correo = tutor ? null : d.correo ?? `${d.nombre.normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase()}@ejemplo.mx`, whatsapp = tutor ? null : `+525500000${String(t.personas.length + 100).padStart(3, '0')}`
    const p: Persona = {
      id: id(), user_id: tutor ? null : id(), tutor_id: tutor, nombre: d.nombre, correo, whatsapp, busca: [d.nombre, correo, whatsapp].filter(Boolean).join(' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(),
      nacimiento: null, meta: d.meta ?? null, talla: d.talla ?? null, foto: null, codigo: Array.from({ length: 8 }, () => LETRAS[Math.floor(r() * LETRAS.length)]).join(''), secreto: hex(40, r), pruebas: 1, hits: 0, visitas: 0, ultima_visita: null,
      coach_id: null, notas: null, fuente: d.fuente ?? ['Instagram / apertura', 'Google', 'Facebook / apertura', 'recepción', null][Math.floor(r() * 5)]!, privacidad_en: instante(alta, '12:00').toISOString(), permiso_fotos: r() < .6, stripe_customer_id: null, ghl_contact_id: null, creada: instante(alta, '12:00').toISOString(),
    }
    t.personas.push(p)
    if (d.plan) {
      const pl = PLANES.find((x) => x.clave === d.plan)!, fundador = d.fundador ?? (pl.precio_fundador !== null), precio = fundador ? pl.precio_fundador! : pl.precio, inscripcion = pl.con_inscripcion ? (fundador ? 699 : 1000) : 0, forma = d.forma ?? 'tarjeta', auto = d.auto ?? (forma === 'tarjeta' && pl.meses === 1)
      let hasta = masMeses(alta, pl.meses), n = 1
      const pago = (f: string, concepto: string, monto: number, h2: string) => { const x: Pago = { id: id(), persona_id: p.id, concepto, monto, forma, estado: 'pagado', fecha: instante(f, '12:20').toISOString(), hasta: h2, referencia: 'ej_' + id(), recibo: forma === 'tarjeta' ? 'https://ejemplo.mx/recibo' : null, anotado_por: forma === 'efectivo' || forma === 'transferencia' ? charly.id : null }; t.pagos.push(x) }
      pago(alta, pl.meses === 12 ? `${pl.nombre}, un año` : `Inscripción y primer mes, ${pl.nombre}`, precio + inscripcion, hasta)
      while (hasta <= HOY && !d.pagado) { const f = hasta; hasta = masMeses(alta, ++n); pago(f, `Mensualidad, ${pl.nombre}`, precio, hasta) }
      if (d.pagado) hasta = d.pagado
      t.membresias.push({ id: id(), persona_id: p.id, plan: pl.clave, fundador, precio, forma, desde: alta, dia: diaDelMes(hasta), pagado_hasta: hasta, cobro_fallido: null, pausa_desde: null, pausa_hasta: null, cancelada: null, motivo: null, grupo: d.grupo ?? null, stripe_subscription_id: auto ? 'sub_ej_' + p.codigo : null, creada: p.creada, ...d.x })
      if (auto) p.stripe_customer_id = 'cus_ej_' + p.codigo
      const cosas: Cosa[] = ['guantes', ...(pl.clave === 'elite' ? ['playera_ubkn' as const] : [])]
      for (const cosa of cosas) { const e: Entrega = { id: id(), persona_id: p.id, cosa, creada: p.creada, entregada: instante(alta, '13:00').toISOString(), entregada_por: charly.id }; t.entregas.push(e) }
    }
    // Lo que ya entrenó
    const fin = d.hasta ?? HOY
    for (let f = alta; f <= fin; f = masDias(f, 1)) {
      if (!d.dias?.includes(diaSemana(f)) || p.visitas >= (d.visitasMax ?? 99)) continue
      const k = clase.get(f + (diaSemana(f) === 6 ? '08:00' : d.hora ?? '19:00'))
      if (!k || Date.parse(k.inicia) > ahora || r() > (d.constancia ?? .86)) continue
      const creada = new Date(Date.parse(k.inicia) - 6 * 60e3).toISOString()
      const v: Visita = { id: id(), persona_id: p.id, clase_id: k.id, hits: 12, prueba: !d.plan || (p.visitas === 0 && d.nombre !== 'Ana' && t.personas.length % 4 !== 0), origen: 'pase', anotada_por: charly.id, creada }
      t.visitas.push(v); aparta(p, k, !d.plan, masDias(f, -2))
      p.hits += 12; p.visitas++; p.ultima_visita = k.inicia; p.coach_id ??= k.coach_id
    }
    if (p.hits >= 100 && !t.entregas.some((e) => e.persona_id === p.id && e.cosa === 'playera_ubkn')) t.entregas.push({ id: id(), persona_id: p.id, cosa: 'playera_ubkn', creada: p.ultima_visita!, entregada: r() < .72 ? p.ultima_visita : null, entregada_por: charly.id })
    // Lo que tiene apartado
    if (d.plan && d.reserva !== false && d.dias) for (let f = HOY; f <= masDias(HOY, 6); f = masDias(f, 1)) {
      const k = d.dias.includes(diaSemana(f)) ? clase.get(f + (diaSemana(f) === 6 ? '08:00' : d.hora ?? '19:00')) : undefined
      if (k && Date.parse(k.inicia) > ahora && r() < (f === HOY ? .95 : .7)) aparta(p, k, false, masDias(HOY, -1))
    }
    return p
  }
  function aparta(p: Persona, k: Clase, prueba: boolean, cuando: string) {
    const van = apartados.get(k.id) ?? 0
    if (k.cupo !== null && van >= k.cupo - 2 && !prueba) return
    apartados.set(k.id, van + 1)
    const x: Reserva = { id: id(), clase_id: k.id, persona_id: p.id, estado: 'apartada', prueba, creada: instante(cuando, '10:00').toISOString(), cancelada_en: null }
    t.reservas.push(x)
  }

  const sinLugar = new Set(['Carmen', 'Isabel', 'Javier', 'Julia'])
  const ej = {} as Record<Ejemplo, Persona>, jueves = clase.get(masDias(HOY, 2) + '19:00')!
  ej.paola = agrega({ nombre: 'Paola', desde: '2027-02-07', meta: 'Soltar el estrés', fuente: 'Instagram / clase de prueba' })
  aparta(ej.paola, clase.get(HOY + '19:00')!, true, '2027-02-07')
  // Ocho clases exactas: hoy llega a 108 HITs y gana su playera
  ej.ana = agrega({ nombre: 'Ana', plan: 'comercial', desde: '2027-01-16', dias: [2, 4, 6], constancia: 1, meta: 'Aprender la técnica', talla: 'M', visitasMax: 8, hasta: '2027-02-04', reserva: false })
  aparta(ej.ana, clase.get(HOY + '19:00')!, false, '2027-02-08')
  ej.luis = agrega({ nombre: 'Luis', plan: 'comercial', desde: '2027-01-08', pagado: '2027-02-08', dias: [1, 3], constancia: .8, meta: 'Ponerme fuerte', talla: 'L', reserva: false, x: { cobro_fallido: instante('2027-02-08', '12:00').toISOString() } })
  aparta(ej.luis, clase.get(HOY + '19:00')!, false, '2027-02-08')
  ej.ivan = agrega({ nombre: 'Iván', plan: 'comercial', forma: 'efectivo', desde: '2027-01-02' < abre ? abre : '2027-01-05', pagado: '2027-02-02', dias: [2, 4], constancia: .8, hasta: '2027-02-02', reserva: false, talla: 'M' })
  ej.diego = agrega({ nombre: 'Diego', plan: 'comercial', desde: '2027-01-11', pagado: '2027-03-11', dias: [1, 3, 5], hasta: '2027-01-29', reserva: false, talla: 'L', x: { pausa_desde: '2027-02-01', pausa_hasta: '2027-03-01' } })
  t.pausas.push({ id: id(), persona_id: ej.diego.id, desde: '2027-02-01', hasta: '2027-03-01', creada: instante('2027-02-01', '09:30').toISOString() })
  ej.renata = agrega({ nombre: 'Renata', plan: 'dos', desde: '2027-01-12', dias: [2, 4, 6], grupo: 'K7MPQX', talla: 'S', meta: 'Mejorar mi condición' })
  agrega({ nombre: 'Bruno', plan: 'dos', desde: '2027-01-12', dias: [2, 4], grupo: 'K7MPQX', talla: 'L' })
  ej.tomas = agrega({ nombre: 'Tomás', plan: 'elite', desde: '2027-01-08', dias: [1, 2, 3, 4], hora: '07:00', constancia: .9, talla: 'XL', meta: 'Ponerme fuerte' })
  ej.marina = agrega({ nombre: 'Marina', desde: '2027-01-14' })
  agrega({ nombre: 'Emilia', tutor: ej.marina.id, plan: 'kids', desde: '2027-01-14', dias: [1, 3], hora: '17:00', talla: '10' })
  agrega({ nombre: 'Nico', tutor: ej.marina.id, desde: '2027-02-08' })
  agrega({ nombre: 'Carmen', plan: 'comercial', desde: '2027-01-12', dias: [1, 3], hasta: '2027-01-28', reserva: false, meta: 'Mejorar mi condición', talla: 'S' })
  agrega({ nombre: 'Óscar', plan: 'comercial', desde: abre, pagado: '2027-02-05', dias: [2], hasta: '2027-01-27', reserva: false, x: { cancelada: instante('2027-01-28', '11:00').toISOString(), motivo: 'Me mudo', stripe_subscription_id: null } })
  agrega({ nombre: 'Sara', desde: '2027-02-05', dias: [1], hora: '19:00', constancia: 1, meta: 'Conocer gente' })
  const jorge = agrega({ nombre: 'Jorge', desde: '2027-02-04', meta: 'Mejorar mi condición' }); aparta(jorge, clase.get('2027-02-08' + '18:00')!, true, '2027-02-04')

  for (const [nombre, desde, dias] of [['Memo', '2027-01-20', [3]], ['Itzel', '2027-01-27', [3]], ['Alan', '2027-01-29', [5]], ['Miriam', '2027-02-02', [2]], ['Gina', '2027-01-15', [5]]] as const) agrega({ nombre, desde, dias: [...dias], visitasMax: 1, constancia: 1, meta: 'Mejorar mi condición' })

  // El resto del grupo, para que las listas se vean como un martes normal
  const NOMBRES = ['Valeria', 'Rodrigo', 'Fernanda', 'Hugo', 'Lucía', 'Emiliano', 'Jimena', 'Pablo', 'Sofía', 'Mauricio', 'Daniela', 'Andrés', 'Regina', 'Javier', 'Camila', 'Ernesto', 'Isabel', 'Ricardo', 'Alejandra', 'Óliver', 'Natalia', 'Sergio', 'Mónica', 'Iker', 'Gabriela', 'Raquel', 'Esteban', 'Julia']
  const HORAS = ['19:00', '19:00', '18:00', '20:00', '19:00', '07:00', '18:00', '08:00'], METAS = ['Soltar el estrés', 'Ponerme fuerte', 'Mejorar mi condición', 'Aprender la técnica', 'Conocer gente'], TALLAS = ['S', 'M', 'L', 'M', 'XL']
  NOMBRES.forEach((nombre, i) => agrega({
    nombre, plan: i % 6 === 5 ? 'elite' : 'comercial', forma: i % 9 === 4 ? 'transferencia' : 'tarjeta', desde: masDias('2027-01-06', Math.floor(r() * 22)), dias: [[2, 4], [1, 3], [2, 4, 6], [1, 3, 5]][i % 4]!, hora: HORAS[i % HORAS.length]!,
    constancia: .72 + r() * .25, meta: METAS[i % 5]!, talla: TALLAS[i % 5]!, ...(sinLugar.has(nombre) ? { hasta: '2027-02-03', reserva: false } : {}),
  }))
  // El jueves a las 7:00 pm está lleno, para enseñar la lista de espera
  for (const p of t.personas) { if ((apartados.get(jueves.id) ?? 0) >= 14) break; const m = t.membresias.find((x) => x.persona_id === p.id); if (m && m.plan !== 'kids' && !m.pausa_desde && !m.cancelada && p !== ej.ana && p !== ej.ivan && p !== ej.luis && !sinLugar.has(p.nombre) && !t.reservas.some((x) => x.persona_id === p.id && x.clase_id === jueves.id)) aparta(p, jueves, false, masDias(HOY, -1)) }
  return { tablas: t, ejemplos: ej, equipo: { recepcion: charly, coach: nadia, direccion }, abrio: abre, fecha: fechaDe(new Date(ahora)) }
}
