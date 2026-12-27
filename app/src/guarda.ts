// Lo que se queda guardado en el celular. Si no se puede guardar, la app sigue sin eso.
const memoria = new Map<string, string>()
const disco = () => { try { return globalThis.localStorage as Storage | undefined } catch { return undefined } }
export const guarda = {
  lee(k: string): string | null { try { return disco()?.getItem(k) ?? memoria.get(k) ?? null } catch { return memoria.get(k) ?? null } },
  pon(k: string, v: string) { try { const d = disco(); if (!d) throw 0; d.setItem(k, v); memoria.delete(k) } catch { memoria.set(k, v) } },
  borra(k: string) { memoria.delete(k); try { disco()?.removeItem(k) } catch { /* no había nada */ } },
  json<T>(k: string): T | null { try { return JSON.parse(this.lee(k) ?? 'null') as T | null } catch { return null } },
  /** Borra todo lo que empiece con eso. */
  olvida(prefijo: string) { for (const k of memoria.keys()) if (k.startsWith(prefijo)) memoria.delete(k); try { const d = disco(); if (d) for (const k of Object.keys(d)) if (k.startsWith(prefijo)) d.removeItem(k) } catch { /* no había nada */ } },
}
