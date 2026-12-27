// Los textos de WhatsApp cumplen lo que pide Meta, y ningún dato llega vacío.
import { describe, expect, it } from 'vitest'
import { MENSAJES, type Evento } from '../compartido/mensajes.ts'
import { estudio } from '../demo/estudio.ts'
import { CAMPOS, EVENTOS } from '../servidor/ghl.ts'

const POR_WHATSAPP = EVENTOS.filter((e) => MENSAJES[e].a === 'persona'), DATO = /\[[^\]]+\]/g
const plantilla = (e: Evento, Kids: string) => MENSAJES[e].texto({ ...Object.fromEntries(CAMPOS.map((c) => [c, `[${c}]`])), Kids }, '[Nombre]')

describe('mensajes de WhatsApp', () => {
  it('no empiezan ni terminan con un dato, no llevan dos juntos y tienen texto suficiente', () => {
    for (const e of POR_WHATSAPP) for (const Kids of ['No', 'Sí']) {
      const t = plantilla(e, Kids), datos = t.match(DATO)!.length, palabras = t.replace(DATO, ' ').match(/[\p{L}\d]+/gu)!.length
      expect(t, e).toMatch(/^\p{L}/u)
      expect(t, e).toMatch(/\p{L}\.$/u)
      expect(t, e).not.toMatch(/\][^\p{L}]*\[/u)
      expect(palabras / datos, `${e}: ${t}`).toBeGreaterThanOrEqual(3)
    }
  })
  it('salen completos en un mes y medio de estudio', async () => {
    const e = estudio(), nada = () => {}, dir = e.cliente(e.equipo('direccion'), nada), de = (k: Parameters<typeof e.ejemplo>[0]) => e.cliente(e.ejemplo(k), nada)
    await e.listo
    const yo = async (c: typeof dir) => (await c.llamar('miCuenta')).personas[0]!.id
    // Paola toma su prueba y se inscribe. Ana llega a su meta y ocupa el lugar que alguien suelta. Diego regresa.
    for (const k of ['paola', 'ana'] as const) await dir.llamar('leerPase', { texto: e.pasesDe(e.ejemplo(k))[0]!.texto })
    const paola = de('paola'), ana = de('ana'), diego = de('diego'), renata = de('renata')
    await e.paga(e.pedido((await paola.llamar('inscribir', { persona: await yo(paola), plan: 'comercial', forma: 'tarjeta' })).url)!)
    const lleno = (await ana.llamar('clases', { persona: await yo(ana) })).find((k) => k.hora === '19:00' && k.libres === 0)!
    await ana.llamar('apartar', { persona: await yo(ana), clase: lleno.id })
    const sale = (await dir.llamar('lista', { clase: lleno.id })).personas.find((p) => p.reserva === 'apartada')!
    await dir.llamar('cancelarReserva', { reserva: sale.reserva_id })
    await diego.llamar('reanudar', { persona: await yo(diego) })
    await renata.llamar('pausar', { persona: await yo(renata) })
    // Alguien nuevo crea su login, aparta y no llega
    const nueva = e.cliente(null, nada), codigo = await nueva.pideCodigo('nueva@ejemplo.mx')
    await nueva.entra('nueva@ejemplo.mx', String(codigo))
    const { persona } = await nueva.llamar('crearCuenta', { nombre: 'Lola', whatsapp: '5599999999', privacidad: true })
    const enDosDias = (await nueva.llamar('clases', { persona })).find((k) => k.fecha === '2027-02-12')!
    await nueva.llamar('apartar', { persona, clase: enDosDias.id })
    const otra = (await dir.llamar('dia', { fecha: '2027-02-15' })).clases.find((k) => k.apartadas > 0)!
    await dir.llamar('cancelarClase', { clase: otra.id, motivo: 'Día feriado' })
    await e.avanza(45 * 24)

    const { lista } = await e.avisos(9999)
    // La tarjeta que no pasa se revisa en conexiones.test.ts
    expect([...new Set(lista.filter((x) => x.a === 'persona').map((x) => x.evento))].sort()).toEqual(POR_WHATSAPP.filter((x) => x !== 'cobro_fallido').sort())
    for (const x of lista) expect(x.texto, x.evento).not.toMatch(/undefined|null|NaN|\s{2}|\s[.,:]|: \.|\$ |\bel (\.|y|para)|^\s|\.\./)
  })
})
