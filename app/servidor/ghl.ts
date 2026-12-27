// Habla con Go High Level. Todo lo que el estudio sabe de una persona vive allá; aquí solo se lee y se escribe.
import { CAMPOS, llaveDe, type Campo } from '../compartido/campos.ts'
import { instante } from '../compartido/fechas.ts'

export interface ContactoGhl {
  id: string; firstName?: string | null; lastName?: string | null; name?: string | null; email?: string | null; phone?: string | null
  tags?: string[] | null; assignedTo?: string | null; dnd?: boolean | null; dateAdded: string; customFields?: { id: string; value?: unknown }[] | null; searchAfter?: (string | number)[]
}
export interface CalendarioGhl {
  id: string; name: string; description?: string | null; calendarType?: string; isActive?: boolean; teamMembers?: { userId?: string }[]
  slotDuration?: number; slotDurationUnit?: string; appointmentPerSlot?: number; appoinmentPerSlot?: number; enableClientPortalBooking?: boolean
}
export interface CitaGhl { id: string; calendarId: string; contactId?: string; appointmentStatus?: string; status?: string; title?: string; notes?: string | null; startTime: unknown; endTime?: unknown; deleted?: boolean }
export interface SuscripcionGhl { _id: string; subscriptionId?: string; status: unknown; amount?: number | string; entitySourceName?: string; subscriptionSnapshot?: Record<string, unknown> | null; createdAt: string }
export interface TransaccionGhl {
  _id: string; status: unknown; amount?: number | string; amountRefunded?: number; entitySourceName?: string; paymentMethod?: { card?: { brand?: string; last4?: string } } | null
  paymentProviderType?: string; subscriptionId?: string; createdAt: string; fulfilledAt?: string
}
export interface CampoGhl { id: string; name: string; fieldKey?: string; dataType?: string }
export interface ValorGhl { id: string; name: string; value?: string | null; fieldKey?: string }
export interface ArchivoGhl { url: string; tipo: string; nombre: string }

/** Go High Level respondió que no. El estado dice por qué: 401 es la llave, 429 es demasiado rápido, 400 y 422 son un dato. */
export class FalloGhl extends Error {
  estado: number
  constructor(estado: number, mensaje: string) { super(mensaje); this.estado = estado }
}
export type Pide = (url: string, o: RequestInit) => Promise<Response>
export interface OpcionesGhl { token: string; lugar: string; raiz?: string; pide?: Pide; duerme?: (ms: number) => Promise<void>; remitente?: string | undefined }

/** Go High Level manda las horas de tres formas: con zona, sin zona (hora del estudio) y en milisegundos. */
export function momento(x: unknown): Date {
  if (typeof x === 'number') return new Date(x)
  const t = String(x), m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(t)
  return m ? instante(m[1]!, m[2]!) : new Date(/^\d{12,}$/.test(t) ? Number(t) : t)
}
const espera = (ms: number) => new Promise<void>((s) => setTimeout(s, ms))

export function crearGhl({ token, lugar, raiz = 'https://services.leadconnectorhq.com', pide = (u, o) => fetch(u, o), duerme = espera, remitente }: OpcionesGhl) {
  type Extra = { query?: Record<string, unknown>; cuerpo?: unknown; forma?: FormData; version?: string }
  async function manda(metodo: string, ruta: string, { query, cuerpo, forma, version = '2021-07-28' }: Extra = {}): Promise<Response> {
    const u = new URL(raiz + ruta)
    for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined && v !== null) u.searchParams.set(k, String(v))
    for (let vez = 0; ; vez++) {
      let r: Response | null = null, falla: unknown = null
      try {
        r = await pide(u.href, {
          method: metodo, signal: AbortSignal.timeout(forma ? 45_000 : 12_000), ...(forma ? { body: forma } : cuerpo !== undefined ? { body: JSON.stringify(cuerpo) } : {}),
          headers: { authorization: `Bearer ${token}`, version, accept: 'application/json', ...(cuerpo !== undefined ? { 'content-type': 'application/json' } : {}) },
        })
      } catch (e) { falla = e }
      if (r?.ok) return r
      // Un 429 nunca se procesó: se repite siempre. Lo demás se repite solo si hacerlo dos veces no duplica nada.
      const otra = vez < 3 && (r?.status === 429 || (metodo !== 'POST' && (!r || r.status >= 500)))
      if (!otra) {
        if (!r) throw new FalloGhl(0, `Go High Level no contestó en ${metodo} ${sinIds(ruta)}: ${falla instanceof Error ? falla.message : String(falla)}`)
        throw new FalloGhl(r.status, `Go High Level respondió ${r.status} en ${metodo} ${sinIds(ruta)}: ${(await r.text()).slice(0, 200)}`)
      }
      await r?.body?.cancel()
      await duerme([500, 1500, 3500][vez]! + Math.random() * 300)
    }
  }
  const sinIds = (ruta: string) => ruta.replace(/\/[A-Za-z0-9_-]{12,}/g, '/…')
  const json = async <T>(metodo: string, ruta: string, x?: Extra) => (await (await manda(metodo, ruta, x)).json()) as T
  const de = { altId: lugar, altType: 'location' }

  return {
    lugar,
    /** Para lo que solo usa scripts/prepara.ts. */
    llama: json,
    /** Nulo cuando ya no existe: lo borraron o lo unieron con otro. */
    async contacto(id: string): Promise<ContactoGhl | null> {
      try { return (await json<{ contact: ContactoGhl | null }>('GET', `/contacts/${encodeURIComponent(id)}`)).contact }
      catch (e) { if (e instanceof FalloGhl && [400, 404, 422].includes(e.estado)) return null; throw e }
    },
    async repetido(x: { email: string } | { number: string }): Promise<ContactoGhl | null> {
      return (await json<{ contact: ContactoGhl | null }>('GET', '/contacts/search/duplicate', { query: { locationId: lugar, ...x } })).contact ?? null
    },
    creaContacto: async (x: Record<string, unknown>) => (await json<{ contact: ContactoGhl }>('POST', '/contacts/', { cuerpo: { locationId: lugar, ...x } })).contact,
    cambiaContacto: async (id: string, x: Record<string, unknown>) => { await manda('PUT', `/contacts/${id}`, { cuerpo: x }) },
    borraContacto: async (id: string) => { await manda('DELETE', `/contacts/${id}`) },
    ponEtiquetas: async (id: string, tags: string[]) => { await manda('POST', `/contacts/${id}/tags`, { cuerpo: { tags } }) },
    quitaEtiquetas: async (id: string, tags: string[]) => { await manda('DELETE', `/contacts/${id}/tags`, { cuerpo: { tags } }) },
    busca: (filters: unknown[], pageLimit: number, searchAfter?: (string | number)[]) =>
      json<{ contacts?: ContactoGhl[]; total?: number }>('POST', '/contacts/search', { cuerpo: { locationId: lugar, pageLimit, filters, ...(searchAfter ? { searchAfter } : {}) } }),
    citasDe: async (id: string) => (await json<{ events?: CitaGhl[] }>('GET', `/contacts/${id}/appointments`)).events ?? [],
    tarea: async (id: string, x: { title: string; body: string; dueDate: string; assignedTo?: string | undefined }) => { await manda('POST', `/contacts/${id}/tasks`, { cuerpo: { ...x, completed: false } }) },
    nota: async (id: string, body: string) => { await manda('POST', `/contacts/${id}/notes`, { cuerpo: { body } }) },

    calendarios: async () => (await json<{ calendars?: CalendarioGhl[] }>('GET', '/calendars/', { query: { locationId: lugar, showDrafted: true } })).calendars ?? [],
    async libres(calendario: string, desde: Date, hasta: Date): Promise<string[]> {
      const r = await json<Record<string, { slots?: string[] } | string>>('GET', `/calendars/${calendario}/free-slots`, { query: { startDate: desde.getTime(), endDate: hasta.getTime(), timezone: 'America/Mexico_City' } })
      return Object.entries(r).flatMap(([k, v]) => (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'object' ? v.slots ?? [] : []))
    },
    eventos: async (calendarId: string, desde: Date, hasta: Date) => (await json<{ events?: CitaGhl[] }>('GET', '/calendars/events', { query: { locationId: lugar, calendarId, startTime: desde.getTime(), endTime: hasta.getTime() } })).events ?? [],
    creaCita: (x: { calendarId: string; contactId: string; startTime: string; endTime: string; title: string; appointmentStatus: 'confirmed' | 'showed'; ignoreDateRange?: boolean; ignoreFreeSlotValidation?: boolean }) =>
      json<CitaGhl>('POST', '/calendars/events/appointments', { cuerpo: { locationId: lugar, toNotify: true, ...x } }),
    estadoCita: async (id: string, appointmentStatus: 'cancelled' | 'showed') => { await manda('PUT', `/calendars/events/appointments/${id}`, { cuerpo: { appointmentStatus, toNotify: true } }) },
    persona: async (id: string) => json<{ id?: string; name?: string; firstName?: string; roles?: { role?: string } }>('GET', `/users/${id}`),

    campos: async () => (await json<{ customFields?: CampoGhl[] }>('GET', `/locations/${lugar}/customFields`, { query: { model: 'contact' } })).customFields ?? [],
    valores: async () => (await json<{ customValues?: ValorGhl[] }>('GET', `/locations/${lugar}/customValues`)).customValues ?? [],

    suscripciones: async (contactId: string) => (await json<{ data?: SuscripcionGhl[] }>('GET', '/payments/subscriptions', { query: { ...de, contactId, limit: 20 } })).data ?? [],
    transacciones: async (contactId: string) => (await json<{ data?: TransaccionGhl[] }>('GET', '/payments/transactions', { query: { ...de, contactId, limit: 30 } })).data ?? [],
    correo: async (contactId: string, emailTo: string, subject: string, html: string) => {
      await manda('POST', '/conversations/messages', { cuerpo: { type: 'Email', contactId, emailTo, subject, html, ...(remitente ? { emailFrom: remitente } : {}) } })
    },
    async subeArchivo(contactId: string, campo: string, id: string, archivo: Blob, nombre: string) {
      const forma = new FormData()
      forma.append(`${campo}_${id}`, archivo, nombre)
      await manda('POST', '/forms/upload-custom-files', { query: { contactId, locationId: lugar }, forma })
    },
    async bajaArchivo(url: string): Promise<Response> {
      const u = new URL(url), dentro = u.origin === new URL(raiz).origin
      const r = await pide(u.href, { signal: AbortSignal.timeout(30_000), headers: dentro ? { authorization: `Bearer ${token}`, version: '2021-07-28' } : {} })
      if (!r.ok) throw new FalloGhl(r.status, `No se pudo abrir un archivo de la carta: ${r.status}`)
      return r
    },
  }
}
export type Ghl = ReturnType<typeof crearGhl>

// ---------- La ficha de una persona, ya con nombres claros ----------
export type IdsCampos = Record<Campo, string>
/** Qué identificador tiene cada campo de la app. Lanza un error que dice cuáles faltan. */
export function idsDe(campos: CampoGhl[]): { ids: IdsCampos; faltan: string[] } {
  const hay = new Map(campos.flatMap((c) => [[llaveDe(c.name), c.id], ...(c.fieldKey ? [[c.fieldKey.replace(/^contact\./, ''), c.id]] : [])] as [string, string][]))
  const ids = {} as IdsCampos, faltan: string[] = []
  for (const [k, [nombre]] of Object.entries(CAMPOS) as [Campo, readonly [string, string]][]) { const id = hay.get(llaveDe(nombre)); if (id) ids[k] = id; else faltan.push(nombre) }
  return { ids, faltan }
}
export interface Ficha { id: string; nombre: string; correo: string | null; whatsapp: string | null; coachId: string | null; etiquetas: string[]; creada: Date; campos: Partial<Record<Campo, string>>; archivos: ArchivoGhl[] }
export function fichaDe(c: ContactoGhl, ids: IdsCampos): Ficha {
  const por = new Map((c.customFields ?? []).map((x) => [x.id, x.value])), campos: Ficha['campos'] = {}
  for (const k of Object.keys(CAMPOS) as Campo[]) {
    const v = por.get(ids[k])
    if (v === undefined || v === null || v === '' || CAMPOS[k][1] === 'FILE_UPLOAD') continue
    campos[k] = CAMPOS[k][1] === 'DATE' ? dia(v) : typeof v === 'string' ? v : String(v)
  }
  const a = por.get(ids.archivo), nombre = [c.firstName, c.lastName].filter(Boolean).join(' ').trim() || (c.name ?? '').trim()
  return { id: c.id, nombre, correo: c.email?.toLowerCase() || null, whatsapp: c.phone || null, coachId: c.assignedTo || null, etiquetas: c.tags ?? [], creada: new Date(c.dateAdded), campos, archivos: a && typeof a === 'object' ? archivosDe(a as Record<string, unknown>) : [] }
}
const dia = (v: unknown) => (typeof v === 'number' || /^\d{12,}$/.test(String(v)) ? new Date(Number(v)).toISOString() : String(v)).slice(0, 10)
function archivosDe(a: Record<string, unknown>): ArchivoGhl[] {
  return Object.values(a).flatMap((x) => {
    const y = x as { url?: string; meta?: { mimetype?: string; originalname?: string } } | null
    return y?.url ? [{ url: y.url, tipo: y.meta?.mimetype ?? '', nombre: y.meta?.originalname ?? '' }] : []
  })
}
/** Lo que se manda para cambiar campos. Vacío borra el dato. */
export const paraCampos = (ids: IdsCampos, x: Partial<Record<Campo, string | number | null>>) =>
  Object.entries(x).filter(([, v]) => v !== undefined).map(([k, v]) => ({ id: ids[k as Campo], fieldValue: v ?? '' }))
