// El login de verdad: pide el código, lo lee del correo y entra. Usa la copia local de Supabase.
import { createClient } from '@supabase/supabase-js'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { crearApi } from '../servidor/api.ts'
import type { Entorno } from '../servidor/entorno.ts'
import { mundo, type Mundo } from './mundo.ts'

try { process.loadEnvFile('.env.local') } catch { /* sin copia local, estas pruebas se saltan */ }
const e = process.env as Entorno, CORREOS = 'http://127.0.0.1:54324/api/v1'
const hay = Boolean(e.VITE_SUPABASE_URL?.includes('127.0.0.1')) && (await fetch(e.VITE_SUPABASE_URL + '/auth/v1/health', { headers: { apikey: e.VITE_SUPABASE_PUBLISHABLE_KEY! } }).then((r) => r.ok, () => false))
const cliente = () => createClient(e.VITE_SUPABASE_URL!, e.VITE_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } })

describe.runIf(hay)('entrar con el código del correo', () => {
  let m: Mundo, api: (r: Request) => Promise<Response>
  const llama = async (token: string | null, accion: string, datos: object = {}) => {
    const r = await api(new Request('http://localhost/api/accion', { method: 'POST', body: JSON.stringify({ accion, datos }), headers: token ? { authorization: 'Bearer ' + token } : {} }))
    return { estado: r.status, dato: await r.json() }
  }
  async function codigoDe(correo: string, desde: number) {
    for (let i = 0; i < 40; i++) {
      const { messages } = await (await fetch(`${CORREOS}/search?query=${encodeURIComponent('to:' + correo)}`)).json() as { messages: { Subject: string; Created: string; ID: string }[] }
      const x = messages.find((y) => Date.parse(y.Created) >= desde - 1500)
      if (x) {
        const codigo = /^\d{6}/.exec(x.Subject)![0], html = (await (await fetch(`${CORREOS}/message/${x.ID}`)).json() as { HTML: string }).HTML
        expect(html).toContain(codigo)
        return codigo
      }
      await new Promise((ok) => setTimeout(ok, 100))
    }
    throw new Error('No llegó el correo')
  }
  async function entra(correo: string) {
    const c = cliente(), desde = Date.now()
    expect((await c.auth.signInWithOtp({ email: correo, options: { shouldCreateUser: true } })).error).toBeNull()
    const { data, error } = await c.auth.verifyOtp({ email: correo, token: await codigoDe(correo, desde), type: 'email' })
    expect(error).toBeNull()
    return data.session!.access_token
  }
  beforeAll(async () => { m = await mundo('postgres'); api = crearApi(e, { base: m.base, ahora: m.ahora }) })
  afterAll(() => m.fin())

  it('una persona nueva crea su login, su cuenta y aparta su clase de prueba', async () => {
    await m.clase({ dia: 2, hora: '19:00' })
    expect(await llama(null, 'miCuenta')).toMatchObject({ estado: 401, dato: { codigo: 'entra' } })
    const token = await entra('paola@prueba.local')
    expect((await llama(token, 'miCuenta')).dato).toMatchObject({ correo: 'paola@prueba.local', equipo: null, personas: [] })
    const { persona } = (await llama(token, 'crearCuenta', { nombre: 'Paola', whatsapp: '55 1234 5678', privacidad: true })).dato
    const ks = (await llama(token, 'clases', { persona })).dato
    expect((await llama(token, 'apartar', { persona, clase: ks[0].id })).dato.estado).toBe('apartada')
    expect(await llama(token, 'apartar', { persona, clase: ks[1].id })).toMatchObject({ estado: 422, dato: { codigo: 'prueba_apartada' } })
    // Otra vez, en otro celular: es la misma cuenta
    const otra = await entra('paola@prueba.local')
    expect((await llama(otra, 'miCuenta')).dato.personas).toMatchObject([{ id: persona, nombre: 'Paola' }])
  })
  it('no sirve un token inventado ni una sesión que no salió del correo', async () => {
    expect((await llama('hola', 'miCuenta')).estado).toBe(401)
    const { data } = await cliente().auth.signUp({ email: 'direccion@prueba.local', password: 'cualquiera123' })
    expect(data.session).toBeNull()
    expect((await llama(e.VITE_SUPABASE_PUBLISHABLE_KEY!, 'miCuenta')).estado).toBe(401)
  })
  it('una contraseña no abre la cuenta: solo lo que llega al correo', async () => {
    const correo = 'ana@prueba.local', c = cliente(), desde = Date.now()
    expect((await c.auth.signUp({ email: correo, password: 'cualquiera123' })).error).toBeNull()
    const { data: a } = await c.auth.verifyOtp({ email: correo, token: await codigoDe(correo, desde), type: 'email' })
    expect((await llama(a.session!.access_token, 'miCuenta')).estado).toBe(200)
    const { data: b } = await c.auth.signInWithPassword({ email: correo, password: 'cualquiera123' })
    expect((await llama(b.session!.access_token, 'miCuenta')).estado).toBe(401)
  })
  it('la llave del navegador no lee ninguna tabla', async () => {
    for (const t of ['personas', 'membresias', 'pagos', 'equipo']) {
      const { data, error } = await cliente().from(t).select('*').limit(1)
      expect([data, Boolean(error)]).toEqual([null, true])
    }
  })
  it('lo que no existe, lo mal escrito y lo demasiado grande se rechaza', async () => {
    expect([(await llama(null, 'toString')).estado, (await llama(null, 'activar')).estado, (await llama(null, 'tareas')).estado]).toEqual([404, 404, 404])
    const pide = async (cuerpo: string) => (await api(new Request('http://localhost/api/accion', { method: 'POST', body: cuerpo }))).status
    expect([await pide('{'), await pide('null'), await pide('x'.repeat(150_001))]).toEqual([400, 404, 413])
    expect((await api(new Request('http://localhost/api/avisos'))).status).toBe(401)
    expect((await api(new Request('http://localhost/api/nada'))).status).toBe(404)
    const v = await api(new Request('http://localhost/api/vitrina'))
    expect([v.status, v.headers.get('access-control-allow-origin'), (await v.json()).planes.length]).toEqual([200, '*', 4])
    expect(await (await api(new Request('http://localhost/api/salud'))).json()).toEqual({ datos: true, entrar: true, cobros: false, go_high_level: false, revision_diaria: false })
  })
})
