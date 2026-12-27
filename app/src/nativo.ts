// Lo que es del celular: la llave de la sesión, las vibraciones, los recordatorios, compartir y abrir páginas.
import { SecureStorage } from '@aparajita/capacitor-secure-storage'
import { App } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { Keyboard } from '@capacitor/keyboard'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Share } from '@capacitor/share'
import { SplashScreen } from '@capacitor/splash-screen'
import type { Reserva } from '../compartido/tipos.ts'
import { DIAS, diaSemana, instante, masDias, textoHora } from '../compartido/fechas.ts'
import { guarda } from './guarda.ts'

export const nativo = Capacitor.isNativePlatform(), iphone = Capacitor.getPlatform() === 'ios'
const calla = <T>(p: Promise<T>) => p.catch(() => undefined)

/** En el celular va en el llavero del sistema. En la página web, en el navegador. */
export const llavero = {
  lee: async (k: string) => (nativo ? ((await calla(SecureStorage.get(k))) as string | null) ?? null : guarda.lee(k)),
  pon: async (k: string, v: string) => { if (nativo) await SecureStorage.set(k, v); else guarda.pon(k, v) },
  borra: async (k: string) => { if (nativo) await calla(SecureStorage.remove(k)); else guarda.borra(k) },
}
export const toque = () => { if (nativo) void calla(Haptics.impact({ style: ImpactStyle.Light })) }
export const bien = () => { if (nativo) void calla(Haptics.notification({ type: NotificationType.Success })) }
/** En un Android con el navegador interno sin actualizar queda una franja negra arriba y abajo. Ahí la hora y la batería van siempre en blanco. */
const franja = nativo && !iphone && Number(/Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] ?? 140) < 140
/** La hora y la batería se ven en blanco sobre las pantallas negras. */
export const barras = (oscuro: boolean) => { if (nativo) void calla(SystemBars.setStyle({ style: oscuro || franja ? SystemBarsStyle.Dark : SystemBarsStyle.Light })) }
export const listo = () => { if (nativo) void calla(SplashScreen.hide({ fadeOutDuration: 200 })) }

/** En iPhone la letra crece con el tamaño que la persona eligió en Ajustes. Android ya lo hace solo. */
export function tamanoDeLetra() {
  if (!iphone) return
  const x = document.createElement('span')
  x.style.cssText = 'font:-apple-system-body;position:absolute;visibility:hidden'
  document.body.append(x)
  const n = parseFloat(getComputedStyle(x).fontSize) / 17
  x.remove()
  document.documentElement.style.fontSize = `${16 * Math.min(1.6, Math.max(0.9, n || 1))}px`
}

/** En iPhone el teclado tapa la pantalla. La app deja libre ese espacio, para que el campo y su botón queden a la vista. Android ya lo hace solo. */
export function teclado() {
  if (!iphone) return
  const e = document.documentElement.style, deja = (alto: number) => {
    if (alto) { e.setProperty('--teclado', `${alto}px`); e.setProperty('--abajo', '0px') } else { e.removeProperty('--teclado'); e.removeProperty('--abajo') }
    requestAnimationFrame(() => { window.scrollTo(0, 0); if (alto) document.activeElement?.scrollIntoView({ block: 'nearest' }) })
  }
  void Keyboard.addListener('keyboardWillShow', (x) => deja(x.keyboardHeight))
  void Keyboard.addListener('keyboardWillHide', () => deja(0))
}

/** Abre una página encima de la app y espera a que la cierren. */
export async function abre(url: string): Promise<void> {
  if (!nativo) { window.open(url, '_blank', 'noopener'); return }
  let cierra = () => {}
  const cerrada = new Promise<void>((s) => { cierra = s }), oye = await Browser.addListener('browserFinished', () => cierra())
  try { await Browser.open({ url, toolbarColor: '#161616' }); await cerrada } finally { await oye.remove() }
}
/** WhatsApp se abre en su propia app. */
export const whatsapp = (numero: string | null, texto: string) => `https://wa.me/${(numero ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`
/** Sale de la app: WhatsApp, mapas. */
export function sale(url: string) { if (nativo) window.open(url, '_system'); else window.open(url, '_blank', 'noopener') }
export async function comparte(text: string, url: string | null) {
  try { if (nativo || typeof navigator.share === 'function') { await Share.share({ text, ...(url ? { url } : {}), dialogTitle: 'Invitar' }); return } } catch { return } // cerró sin compartir
  sale(whatsapp(null, text + (url ? ' ' + url : '')))
}

// ---------- Recordatorios de clase: los pone el propio celular ----------
const CANAL = 'clases', RESERVAS = 'reservas'
/** Lo que la persona eligió. Sin elegir todavía, es nulo. */
export const quiereAvisos = () => { const x = guarda.lee('avisos'); return x === null ? null : x === 'si' }
export async function permiteAvisos(si: boolean): Promise<boolean> {
  if (si && nativo) { const p = await LocalNotifications.requestPermissions(); if (p.display !== 'granted') { guarda.pon('avisos', 'no'); return false } }
  guarda.pon('avisos', si ? 'si' : 'no')
  return si
}
export type Agenda = Record<string, { nombre: string | null; reservas: Reserva[] }>
/** Qué recordatorios tocan: la tarde anterior y dos horas antes. El nombre solo va cuando la clase es de un hijo. */
export function recordatorios(agenda: Agenda, ahora: Date) {
  return Object.values(agenda).flatMap(({ nombre, reservas }, n) => reservas.flatMap((r) => {
    const i = Date.parse(r.inicia), que = `${r.nombre}${r.coach ? ' con ' + r.coach : ''}`, id = (Math.floor(i / 60000) % 50_000_000) * 40 + (n % 20) * 2
    return [
      { id, title: nombre ? `${nombre} entrena mañana` : 'Mañana entrenas', body: `${que}, ${DIAS[diaSemana(r.fecha) - 1]} a las ${textoHora(r.hora)}.`, at: instante(masDias(r.fecha, -1), '20:00') },
      { id: id + 1, title: nombre ? `La clase de ${nombre} es hoy` : 'Tu clase es hoy', body: `${que} a las ${textoHora(r.hora)}.${nombre ? '' : ' Hoy le ganas al de ayer.'}`, at: new Date(i - 2 * 3600e3) },
    ].filter((x) => x.at > ahora)
  })).sort((a, b) => a.at.getTime() - b.at.getTime())
}
async function programa(ahora: Date) {
  if (!nativo) return
  await calla((async () => {
    const { notifications } = await LocalNotifications.getPending()
    if (notifications.length) await LocalNotifications.cancel({ notifications: notifications.map(({ id }) => ({ id })) })
    if (quiereAvisos() !== true || (await LocalNotifications.checkPermissions()).display !== 'granted') return
    if (!iphone) await LocalNotifications.createChannel({ id: CANAL, name: 'Tus clases', importance: 4 })
    const l = recordatorios(guarda.json<Agenda>(RESERVAS) ?? {}, ahora).slice(0, 40) // el iPhone guarda 64 como máximo
    if (l.length) await LocalNotifications.schedule({ notifications: l.map(({ at, ...x }) => ({ ...x, channelId: CANAL, schedule: { at, allowWhileIdle: true } })) })
  })())
}
/** Se llama cada vez que llegan las clases de alguien de la familia. */
export async function ponRecordatorios(persona: string, nombre: string | null, reservas: Reserva[], ahora: Date) {
  const antes = guarda.lee(RESERVAS), agenda = { ...guarda.json<Agenda>(RESERVAS), [persona]: { nombre, reservas } }, nueva = JSON.stringify(agenda)
  if (nueva === antes) return
  guarda.pon(RESERVAS, nueva)
  await programa(ahora)
}
export const reprograma = programa
export async function quitaRecordatorios() { guarda.borra(RESERVAS); await programa(new Date()) }

/** El botón de atrás de Android y el regreso a la app. */
export function oyeCelular(atras: () => boolean, regresa: () => void) {
  if (!nativo) { const v = () => { if (document.visibilityState === 'visible') regresa() }; document.addEventListener('visibilitychange', v); return () => document.removeEventListener('visibilitychange', v) }
  const l = [App.addListener('backButton', () => { if (!atras()) void App.minimizeApp() }), App.addListener('resume', regresa)]
  return () => { for (const x of l) void x.then((y) => y.remove()) }
}
