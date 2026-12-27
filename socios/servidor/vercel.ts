// Entrada para Vercel. scripts/construir.ts la junta en un solo archivo.
import { waitUntil } from '@vercel/functions'
import { crearApi } from './api.ts'
import { entorno } from './entorno.ts'
import { nodo } from './nodo.ts'

let api: ReturnType<typeof crearApi> | undefined
export default nodo((r) => (api ??= crearApi(entorno(process.env), { espera: waitUntil }))(r))
