// El pase es un QR que cambia cada 30 segundos. Se firma en el celular con el secreto de cada persona,
// así que funciona sin internet y una captura de pantalla deja de servir.
import { hmac } from '@noble/hashes/hmac.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js'

export const PASO = 30_000
const TOLERANCIA = 3 // turnos hacia cada lado: minuto y medio, por relojes desajustados

const firma = (secreto: string, codigo: string, turno: number) =>
  bytesToHex(hmac(sha256, hexToBytes(secreto), utf8ToBytes(`${codigo}.${turno}`))).slice(0, 16)

export const turnoDe = (t: number) => Math.floor(t / PASO)
export const textoPase = (p: { codigo: string; secreto: string }, t: number) =>
  `UBKN1.${p.codigo}.${turnoDe(t)}.${firma(p.secreto, p.codigo, turnoDe(t))}`

export function partesPase(texto: string) {
  const m = /^UBKN1\.([A-Z0-9]{8})\.(\d{1,12})\.([0-9a-f]{16})$/.exec(texto.trim())
  return m ? { codigo: m[1]!, turno: Number(m[2]), firma: m[3]! } : null
}

export function revisaPase(p: { turno: number; firma: string; codigo: string }, secreto: string, t: number): 'ok' | 'viejo' | 'falso' {
  const buena = firma(secreto, p.codigo, p.turno)
  let distinto = 0
  for (let i = 0; i < buena.length; i++) distinto |= buena.charCodeAt(i) ^ p.firma.charCodeAt(i)
  if (distinto) return 'falso'
  return Math.abs(turnoDe(t) - p.turno) <= TOLERANCIA ? 'ok' : 'viejo'
}

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const alAzar = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => LETRAS[b % LETRAS.length]).join('')
export const secretoNuevo = () => bytesToHex(crypto.getRandomValues(new Uint8Array(20)))
