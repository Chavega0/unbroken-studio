// Lo poco que guarda el servidor: códigos para entrar, sesiones, cuentas de intentos, copias de unos segundos y la lista de espera.
export interface EnEspera { contacto: string; clase: string; inicia: string }
export interface Almacen {
  lee<T>(llave: string): Promise<T | null>
  pon(llave: string, valor: unknown, segundos: number): Promise<void>
  borra(llave: string): Promise<void>
  /** Suma uno y dice cuántos van. Vuelve a cero cuando pasan esos segundos. */
  suma(llave: string, segundos: number): Promise<number>
  /** Aparta la llave. Falso si alguien más la tiene. */
  candado(llave: string, segundos: number): Promise<boolean>
  sesion: {
    crea(huella: string, contacto: string): Promise<void>
    /** De quién es la sesión. Nulo si no existe o si pasaron seis meses sin usarse. */
    lee(huella: string): Promise<string | null>
    borra(huella: string): Promise<void>
    borraTodas(contacto: string): Promise<void>
    mueve(de: string, a: string): Promise<void>
  }
  espera: {
    pon(x: EnEspera): Promise<void>
    quita(contacto: string, clase?: string): Promise<void>
    de(contacto: string): Promise<EnEspera[]>
    /** En el orden en que se apuntaron. */
    enClase(clase: string): Promise<EnEspera[]>
    clases(): Promise<string[]>
  }
  /** Tira lo que ya caducó. */
  limpia(): Promise<void>
}
export const MESES_SESION = 180 * 86400e3

/** En memoria: para las pruebas y para el ejemplo que corre dentro del celular. */
export function enMemoria(ahora: () => Date = () => new Date()): Almacen {
  const datos = new Map<string, { v: string; vence: number }>(), sesiones = new Map<string, { contacto: string; usada: number }>(), cola: EnEspera[] = [], t = () => ahora().getTime()
  const vivo = (k: string) => { const x = datos.get(k); return x && x.vence > t() ? x : null }
  return {
    async lee(k) { const x = vivo(k); return x ? JSON.parse(x.v) : null },
    async pon(k, v, s) { datos.set(k, { v: JSON.stringify(v), vence: t() + s * 1000 }) },
    async borra(k) { datos.delete(k) },
    async suma(k, s) { const x = vivo(k), n = x ? Number(x.v) + 1 : 1; datos.set(k, { v: String(n), vence: x?.vence ?? t() + s * 1000 }); return n },
    async candado(k, s) { if (vivo(k)) return false; datos.set(k, { v: '1', vence: t() + s * 1000 }); return true },
    sesion: {
      async crea(h, contacto) { sesiones.set(h, { contacto, usada: t() }) },
      async lee(h) { const s = sesiones.get(h); if (!s || t() - s.usada > MESES_SESION) return null; s.usada = t(); return s.contacto },
      async borra(h) { sesiones.delete(h) },
      async borraTodas(c) { for (const [h, s] of sesiones) if (s.contacto === c) sesiones.delete(h) },
      async mueve(de, a) { for (const s of sesiones.values()) if (s.contacto === de) s.contacto = a },
    },
    espera: {
      async pon(x) { if (!cola.some((y) => y.contacto === x.contacto && y.clase === x.clase)) cola.push({ ...x }) },
      async quita(c, clase) { for (let i = cola.length - 1; i >= 0; i--) if (cola[i]!.contacto === c && (!clase || cola[i]!.clase === clase)) cola.splice(i, 1) },
      async de(c) { return cola.filter((x) => x.contacto === c && Date.parse(x.inicia) > t()) },
      async enClase(clase) { return cola.filter((x) => x.clase === clase) },
      async clases() { return [...new Set(cola.filter((x) => Date.parse(x.inicia) > t()).map((x) => x.clase))] },
    },
    async limpia() { for (const k of datos.keys()) if (!vivo(k)) datos.delete(k); for (let i = cola.length - 1; i >= 0; i--) if (Date.parse(cola[i]!.inicia) <= t()) cola.splice(i, 1) },
  }
}
