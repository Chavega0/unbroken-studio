import re,sys
p='servidor/servicio.ts'; s=open(p).read()
def c(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)

c("""/** «solo»: se cobra solo cada mes. Un pago único, como el año de Élite, no. */
interface Cobro { estado: 'activo' | 'fallo' | 'terminado'; hasta: string | null; plan: string | null; monto: number; creado: string; termina: boolean; solo: boolean }
interface Persona { f: Ficha; kid: boolean; citas: Mia[]; pagado: Pagado; estatus: Estatus; plan: string | null; monto: number | null; desde: string | null; titular: Ficha | null }
""","""/**
 * Algo que se contrató en Go High Level. «solo»: se cobra solo cada mes; un pago único, como el año de Élite, no.
 * «hasta» es el día que cubre y «visto», hasta dónde llegan los pagos que sí pasaron.
 */
interface Cobro { id: string; estado: 'activo' | 'pausado' | 'fallo' | 'terminado'; hasta: string | null; visto: string | null; plan: string | null; monto: number; creado: string; termina: boolean; solo: boolean }
interface Persona { f: Ficha; kid: boolean; citas: Mia[]; cobros: Cobro[]; suyo: Cobro | null; visto: string | null; pagado: Pagado; estatus: Estatus; plan: string | null; monto: number | null; desde: string | null; titular: Ficha | null }
""")
c("""const mayor = (a: string | null | undefined, b: string | null | undefined) => (a && b ? (a > b ? a : b) : a || b || null)
""","""const mayor = (a: string | null | undefined, b: string | null | undefined) => (a && b ? (a > b ? a : b) : a || b || null)
/** Los nombres que usa Go High Level para lo mismo, según con quién se cobra. Nulo: todavía no empieza. */
function situacion(x: unknown): Cobro['estado'] | null {
  const s = String(x ?? '').toLowerCase().replace(/[\\s-]+/g, '_')
  return /^(active|trial|trialing)$/.test(s) ? 'activo' : /^paused?$/.test(s) ? 'pausado' : /^(past_due|overdue|unpaid|incomplete|suspended)$/.test(s) ? 'fallo' : /^(scheduled|pending)$/.test(s) ? null : 'terminado'
}
/** Los días de cobro se cuentan desde que se contrató: el primero que llega a esa fecha y el último que ya pasó. */
function siguienteCobro(creado: string, meses: number, desde: string) { let n = meses; while (masMeses(creado, n) < desde) n += meses; return masMeses(creado, n) }
function ultimoCobro(creado: string, meses: number, h: string) { let n = 0; while (masMeses(creado, n + meses) <= h) n += meses; return n ? masMeses(creado, n) : null }
""")
a=s.index("  function estadoPago(x: TransaccionGhl): Pago['estado'] {"); b=s.index("  async function ficha(id: string)")
s=s[:a]+"""  function estadoPago(x: TransaccionGhl): Pago['estado'] {
    const s = String(x.status ?? '').toLowerCase(), monto = Number(x.amount ?? 0), devuelto = Number(x.amountRefunded ?? 0)
    // Devolver una parte, como la inscripción de la garantía, no quita el mes.
    if (devuelto > 0 && devuelto < monto) return 'pagado'
    return devuelto > 0 || /^refund/.test(s) ? 'devuelto' : /^(succe|paid|complet|partial)/.test(s) ? 'pagado' : /^(fail|declin|cancel|reject|error)/.test(s) ? 'fallido' : 'pendiente'
  }
  const ultimos = new Map<string, Cobro[]>()
  /** Lo que alguien contrató. Lo que vale es lo que sí se cobró: así funciona igual con cualquier forma de cobro conectada en Go High Level. */
  async function cobros(contacto: string): Promise<Cobro[]> {
    try {
      const r = await copia<Cobro[]>('cobros:' + contacto, 300, async () => {
        const [subs, tx] = await Promise.all([ghl.suscripciones(contacto), ghl.transacciones(contacto)]), h = hoy(), ids = new Set(subs.flatMap((s) => [s._id, s.subscriptionId ?? s._id]))
        const hechos = tx.map((t) => ({ sub: t.subscriptionId ?? null, monto: Number(t.amount ?? 0), plan: planDe(t.entitySourceName, Number(t.amount ?? 0)), estado: estadoPago(t), cuando: new Date(t.fulfilledAt ?? t.createdAt).getTime(), id: t._id })).sort((a, b) => a.cuando - b.cuando)
        const mensuales = subs.flatMap((s): Cobro[] => {
          let estado = situacion(s.status)
          if (!estado) return []
          const creado = fechaDe(s.createdAt), monto = Number(s.amount ?? 0), plan = planDe(s.entitySourceName, monto), meses = plan?.meses ?? 1
          const suyos = hechos.filter((x) => (x.sub && ids.has(x.sub) ? x.sub === s._id || x.sub === s.subscriptionId : plan && x.plan?.clave === plan.clave && x.monto >= plan.monto / 2 && fechaDe(new Date(x.cuando)) >= masDias(creado, -1)))
          const pago = suyos.findLast((x) => x.estado === 'pagado'), visto = pago ? siguienteCobro(creado, meses, masDias(fechaDe(new Date(pago.cuando)), 2)) : null
          if (estado === 'activo' && suyos.some((x) => x.estado === 'fallido' && x.cuando > (pago?.cuando ?? 0))) estado = 'fallo'
          const hasta = estado === 'activo' ? (visto && visto >= h ? visto : siguienteCobro(creado, meses, h)) : estado === 'terminado' ? visto : visto ?? ultimoCobro(creado, meses, h)
          return [{ id: s._id, estado, hasta, visto: visto ?? hasta, plan: plan?.nombre ?? null, monto, creado, termina: s.subscriptionSnapshot?.cancel_at_period_end === true, solo: true }]
        })
        // El plan anual es un solo pago: vale doce meses. Si se renueva antes, el año nuevo empieza cuando termina el anterior.
        const anuales: Cobro[] = []
        for (const x of hechos) {
          if (x.sub || x.plan?.meses !== 12 || x.monto < x.plan.monto / 2 || x.estado !== 'pagado') continue
          const creado = fechaDe(new Date(x.cuando)), hasta = masMeses(mayor(anuales.at(-1)?.hasta, creado)!, 12)
          anuales.push({ id: x.id, estado: hasta >= h ? 'activo' : 'terminado', hasta, visto: hasta, plan: x.plan.nombre, monto: x.monto, creado, termina: false, solo: false })
        }
        return [...mensuales, ...anuales]
      })
      ultimos.set(contacto, r)
      return r
    } catch (e) { anota('cobros', e); return ultimos.get(contacto) ?? [] }
  }
  function pagadoDe(f: Ficha, cs: Cobro[]): Pick<Persona, 'suyo' | 'visto' | 'plan' | 'monto' | 'pagado'> {
    const x = f.campos, de = (e: Cobro['estado']) => cs.filter((c) => c.estado === e && c.hasta).sort((a, b) => b.hasta!.localeCompare(a.hasta!))[0]
    const c = de('activo') ?? de('pausado') ?? de('fallo') ?? de('terminado') ?? null, vive = c && c.estado !== 'terminado' ? c : null
    // Lo que el equipo escribe a mano, como un pago en efectivo, vale cuando llega más lejos que el cobro.
    const aMano = Boolean(x.pagado && (!c || x.pagado > c.hasta!))
    // Cancelar vale mientras no se contrate algo nuevo después. Si el cobro ya se quitó en Go High Level, también está cancelado.
    const nuevo = Boolean(vive && x.cancelo && (vive.creado > x.cancelo || (vive.creado === x.cancelo && cs.some((y) => y !== vive && y.creado < x.cancelo!))))
    const cancelado = Boolean(x.cancelo && !nuevo) || Boolean(vive?.termina) || Boolean(c && !vive && c.solo && !aMano)
    // Lo que se está cobrando manda sobre lo escrito en la ficha: así se nota cuando alguien cambia de plan.
    const plan = vive?.plan || planDe(x.plan)?.nombre || x.plan || c?.plan || null
    return {
      suyo: vive, visto: mayor(x.pagado, c?.visto), plan, monto: vive?.monto || null,
      pagado: { plan, hasta: mayor(x.pagado, c?.hasta), pausa: x.pausa ?? null, detenido: c?.estado === 'pausado', cancelado, fallo: c?.estado === 'fallo' && !aMano, automatico: Boolean(vive?.solo) && !cancelado },
    }
  }
  /** La mamá o el papá paga por varios. El cobro es del hijo desde cuya cuenta se abrió la página de pago, y queda escrito en su ficha. */
  async function cobroKids(f: Ficha, titular: Ficha): Promise<Cobro[]> {
    const todos = (await cobros(titular.id)).filter((c) => c.plan === 'Kids' && c.hasta).sort((a, b) => a.creado.localeCompare(b.creado)), mio = todos.find((c) => c.id === f.campos.cobro), libre = (l: Cobro[]) => l.filter((c) => c !== mio && c.estado !== 'terminado')
    if ((mio && mio.estado !== 'terminado') || !libre(todos).length) return mio ? [mio] : []
    const familia = familiaDe(titular.campos.familia), otros = (await Promise.all(familia.filter((x) => x.id !== f.id).map(async (x) => ({ id: x.id, cobro: (await ficha(x.id))?.campos.cobro ?? null, paga: await almacen.lee('paga:' + x.id) }))))
    const sueltos = libre(todos).filter((c) => !otros.some((o) => o.cobro === c.id)), abrio = Boolean(await almacen.lee('paga:' + f.id))
    // Si se pagó sin abrir la app, le toca al primero de la familia que no tenga cobro.
    const turno = familia.find((x) => (x.id === f.id ? !mio : !otros.find((o) => o.id === x.id)?.cobro))?.id === f.id && !otros.some((o) => o.paga)
    const nuevo = abrio ? sueltos.at(-1) : turno || !otros.length ? sueltos[0] : undefined
    return nuevo ? [nuevo] : mio ? [mio] : []
  }
  async function arma(f: Ficha, titular: Ficha | null, eventos: CitaGhl[]): Promise<Persona> {
    const { calendarios } = await comun(), kid = Boolean(f.campos.titular)
    const cs = !kid ? (await cobros(f.id)).filter((c) => c.plan !== 'Kids') : titular ? await cobroKids(f, titular) : []
    const x = pagadoDe(f, cs), citas = misCitas(eventos, calendarios)
    const desde = f.campos.desde ?? (x.pagado.hasta ? cs.filter((c) => c.hasta).map((c) => c.creado).sort()[0] ?? null : null)
    return { f, kid, titular, citas, cobros: cs, ...x, desde, estatus: estatusDe(x.pagado, hoy()) }
  }
"""+s[b:]
c("""      ...(p.plan ? { plan: p.plan } : {}), ...(p.pagado.hasta ? { pagado: p.pagado.hasta } : {}), ...(p.desde ? { desde: p.desde } : {}),
""","""      ...(p.plan ? { plan: p.plan } : {}), ...(p.visto ? { pagado: p.visto } : {}), ...(p.desde ? { desde: p.desde } : {}), ...(p.kid && p.suyo ? { cobro: p.suyo.id } : {}),
""")
open(p,'w').write(s)

p='compartido/reglas.ts'; s=open(p).read()
c("""export interface Pagado { plan: string | null; hasta: string | null; pausa: string | null; cancelado: boolean; fallo: boolean; automatico: boolean }
""","""/** «detenido»: el cobro está en pausa. «fallo»: el último cobro no pasó. */
export interface Pagado { plan: string | null; hasta: string | null; pausa: string | null; detenido: boolean; cancelado: boolean; fallo: boolean; automatico: boolean }
""")
c("""  if (m.cancelado) return { ...base, clave: hoy < m.hasta ? 'corriente' : 'baja', entra: hoy < m.hasta, termina: m.hasta, automatico: false }
  if (m.pausa && hoy < m.pausa) return { ...base, clave: 'pausa', entra: false, pausa: m.pausa }
  if (m.fallo) return hoy <= base.limite ? { ...base, clave: 'pendiente', entra: true } : { ...base, clave: 'vencido', entra: false }
  if (hoy < masDias(m.hasta, -AVISO)) return { ...base, clave: 'corriente', entra: true }
  if (hoy <= m.hasta) return { ...base, clave: 'por_vencer', entra: true }
""","""  if (m.cancelado) return { ...base, clave: hoy <= m.hasta ? 'corriente' : 'baja', entra: hoy <= m.hasta, termina: m.hasta, automatico: false }
  if (m.pausa && hoy < m.pausa) return { ...base, clave: 'pausa', entra: false, pausa: m.pausa }
  if (m.detenido && hoy > m.hasta) return { ...base, clave: 'pausa', entra: false }
  if (hoy < masDias(m.hasta, -AVISO)) return { ...base, clave: 'corriente', entra: true }
  // Si el cobro ya no pasó, el aviso sale desde ese mismo día.
  if (hoy < m.hasta || (hoy === m.hasta && !m.fallo)) return { ...base, clave: 'por_vencer', entra: true }
""")
c("  pausa: string | null      // cuándo regresa\n","  pausa: string | null      // cuándo regresa, si ya se sabe\n")
open(p,'w').write(s)

p='compartido/campos.ts'; s=open(p).read()
c("""  titular: ['App Cuenta de', 'TEXT'], familia: ['App Familia', 'TEXT'],""","""  titular: ['App Cuenta de', 'TEXT'], familia: ['App Familia', 'TEXT'], cobro: ['App Cobro', 'TEXT'],""")
open(p,'w').write(s)
