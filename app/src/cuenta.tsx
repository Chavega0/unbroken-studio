// Mi cuenta: datos, días fijos, permisos, Kids y lo demás.
import { useEffect, useState } from 'react'
import { DIAS, diaSemana, textoHora } from '../compartido/fechas.ts'
import { FRENOS, METAS, primerNombre, TALLAS, TALLAS_KIDS } from '../compartido/reglas.ts'
import type { Panel } from '../compartido/tipos.ts'
import { Fallo } from './cliente.ts'
import { ESTUDIO } from './estudio.ts'
import { abre, bien, comparte, nativo, permiteAvisos, quiereAvisos, reprograma, sale, whatsapp } from './nativo.ts'
import { AvisoPrivacidad } from './privacidad.tsx'
import { elDia, junta, mayus, nombreDias, saluda } from './textos.ts'
import { Boton, Campo, CampoLargo, Elige, Espera, Forma, Hoja, Opcion, Pantalla, Renglon, SinRed, useApp, useHaz, usePermisos, usePide } from './ui.tsx'

export function Cuenta() {
  const { ruta } = useApp(), { dato: p, error, recarga } = usePide('panel'), paso = ruta.split('/')[1]
  if (!p) return <Pantalla titulo="Mi cuenta" regresa><Espera error={error} recarga={recarga} /></Pantalla>
  if (paso === 'datos') return <Datos p={p} />
  if (paso === 'dias') return <Dias p={p} />
  if (paso === 'permisos') return <Permisos p={p} />
  if (paso === 'familia') return <Familia />
  if (paso === 'borrar') return <Borrar p={p} />
  return <Todo p={p} error={error} />
}

function Todo({ p, error }: { p: Panel; error: Fallo | undefined }) {
  const { cli, cuenta, ir, avisa, sal } = useApp(), [lee, setLee] = useState(false), [avisos, setAvisos] = useState(quiereAvisos() === true), { kid } = p.persona, a = cuenta!.ajustes, hijos = cuenta!.personas.filter((x) => x.kid)
  const fuera = (f: () => unknown) => () => (cli.ejemplo ? avisa('En el ejemplo esto no se abre.') : f())
  return (
    <Pantalla titulo={kid ? primerNombre(p.persona.nombre) : 'Mi cuenta'} nota={kid ? 'Su cuenta de Kids' : <span className="corta">{p.persona.correo}</span>} regresa>
      <SinRed error={error} />
      <div className="lista">
        <Renglon titulo={kid ? 'Sus datos' : 'Tus datos'} nota={kid ? 'Nombre y talla' : 'Nombre, WhatsApp, meta y talla'} hace={() => ir('cuenta/datos')} />
        {p.estatus.entra && <Renglon titulo={kid ? 'Sus días' : 'Tus dos días'} nota={p.persona.dias.length ? `${mayus(nombreDias(p.persona.dias))}${p.persona.hora ? `, ${textoHora(p.persona.hora)}` : ''}` : 'Todavía no los eliges'} hace={() => ir('cuenta/dias')} />}
        <Renglon titulo={kid ? 'Sus permisos' : 'Tus permisos'} nota={kid ? 'Los da la mamá o el papá' : 'Los cambias cuando quieras'} hace={() => ir('cuenta/permisos')} />
        {!kid && <Renglon titulo="Kids" nota={hijos.length ? junta(hijos.map((x) => primerNombre(x.nombre))) : 'Inscribe a tus hijos'} hace={() => ir('cuenta/familia')} />}
      </div>
      {nativo && !cli.ejemplo && <Opcion tipo="varias" nombre="avisos" marcada={avisos} titulo="Recordarme mis clases" cambia={async (si) => { setAvisos(si); const r = await permiteAvisos(si); setAvisos(r); if (si && !r) avisa('Enciende los avisos de Unbroken en los Ajustes de tu celular.'); await reprograma(cli.ahora()) }}>La tarde anterior y dos horas antes</Opcion>}
      {!kid && <section className="tarjeta gris"><h2>Entrenen juntos</h2><p>Invita a alguien y paguen $1,299 al mes cada quien.</p><Boton tipo="chico" className="negro" hace={fuera(() => comparte(`Entreno en ${ESTUDIO.nombre}, en ${ESTUDIO.colonia}. Ven a tu clase de prueba, es gratis, y si nos inscribimos los dos pagamos $1,299 al mes cada quien.`, a.sitio))}>Invitar a alguien</Boton></section>}
      <div className="lista">
        {a.tienda && <Renglon titulo="Tienda" nota="Paga aquí y recógelo en recepción" hace={fuera(() => abre(a.tienda!))} />}
        {a.whatsapp && <Renglon titulo="Escribir al estudio" nota="Por WhatsApp" hace={fuera(() => sale(whatsapp(a.whatsapp, saluda(p))))} />}
        <Renglon titulo="Cómo llegar" nota={ESTUDIO.direccion} hace={() => sale(ESTUDIO.mapa)} />
        <Renglon titulo="Aviso de privacidad" hace={() => setLee(true)} />
      </div>
      {!kid && <div className="acciones"><Boton tipo="linea" hace={sal}>{cli.ejemplo ? 'Salir del ejemplo' : 'Cerrar sesión'}</Boton><Boton tipo="liga" hace={() => ir('cuenta/borrar')}>Eliminar mi cuenta</Boton></div>}
      {lee && <AvisoPrivacidad cierra={() => setLee(false)} />}
    </Pantalla>
  )
}

/** Los números de México se ven como la gente los dicta. */
const bonito = (x: string | null) => (x ?? '').replace(/^\+52(\d{2})(\d{4})(\d{4})$/, '$1 $2 $3')
function Datos({ p }: { p: Panel }) {
  const { atras, avisa } = useApp(), haz = useHaz(), y = p.persona, [x, setX] = useState({ nombre: y.nombre, whatsapp: bonito(y.whatsapp), meta: y.meta ?? '', freno: y.freno ?? '', talla: y.talla ?? '' }), pon = (z: Partial<typeof x>) => setX((v) => ({ ...v, ...z }))
  // Si en Go High Level hay otra respuesta escrita a mano, se conserva como opción.
  const con = (l: readonly string[], v: string | null) => (v && !l.includes(v) ? [v, ...l] : l)
  return (
    <Pantalla titulo={y.kid ? 'Sus datos' : 'Tus datos'} regresa>
      <Forma boton="Guardar" manda={async () => { const { whatsapp: w, ...z } = x; await haz('cambia', y.kid ? { nombre: z.nombre, talla: z.talla } : { ...z, ...(w !== bonito(y.whatsapp) ? { whatsapp: w } : {}) }); avisa('Guardado.'); atras() }}>
        <Campo etiqueta="Nombre" autoComplete={y.kid ? 'off' : 'name'} autoCapitalize="words" value={x.nombre} onChange={(e) => pon({ nombre: e.target.value })} />
        {!y.kid && <>
          <Campo etiqueta="WhatsApp" type="tel" inputMode="tel" autoComplete="tel" value={x.whatsapp} onChange={(e) => pon({ whatsapp: e.target.value })} />
          <Elige etiqueta="¿Qué quieres lograr?" vacio="Elige una" valor={x.meta} cambia={(meta) => pon({ meta })} opciones={con(METAS, y.meta)} />
          <Elige etiqueta="¿Qué te ha frenado?" vacio="Elige una" valor={x.freno} cambia={(freno) => pon({ freno })} opciones={con(FRENOS, y.freno)} />
        </>}
        <Elige etiqueta="Talla de playera" vacio="Elige una" valor={x.talla} cambia={(talla) => pon({ talla })} opciones={con(y.kid ? TALLAS_KIDS : TALLAS, y.talla)} />
        {!y.kid && <p className="nota">Tu correo es tu llave para entrar. Si cambió, escríbenos.</p>}
      </Forma>
    </Pantalla>
  )
}

/** Los días fijos salen de las clases que hay en Go High Level: solo se ofrecen horas que existen todos los días elegidos. */
function Dias({ p }: { p: Panel }) {
  const { atras, avisa, hoy } = useApp(), haz = useHaz(), { dato: l, error, recarga } = usePide('clases'), [dias, setDias] = useState<number[]>(p.persona.dias), [hora, setHora] = useState(p.persona.hora ?? ''), [aparta, setAparta] = useState(true), [otro, setOtro] = useState<string | null>(null), titulo = p.persona.kid ? 'Sus días' : 'Tus dos días'
  if (!l) return <Pantalla titulo={titulo} regresa><Espera error={error} recarga={recarga} /></Pantalla>
  const por = new Map<number, Set<string>>()
  for (const c of l) if (!c.corre) { const d = diaSemana(c.fecha); por.set(d, (por.get(d) ?? new Set()).add(c.hora)) }
  // El sábado hay una sola clase, a su hora: no limita la de los demás días.
  const suelto = (d: number) => d === 6 && (por.get(6)?.size ?? 0) === 1, entre = dias.filter((d) => !suelto(d)), horas = [...(por.get(entre[0] ?? dias[0] ?? 0) ?? [])].filter((h) => entre.every((d) => por.get(d)?.has(h))).sort(), elegida = horas.includes(hora) ? hora : horas.length === 1 ? horas[0]! : ''
  return (
    <Pantalla titulo={titulo} nota={p.persona.kid ? 'Los que casi siempre puede venir.' : 'Los que casi siempre puedes venir. Los demás días también son tuyos.'} regresa>
      <Forma boton="Guardar" manda={async () => {
        if (dias.length < 2) throw new Fallo('Elige por lo menos dos días.')
        if (!elegida) throw new Fallo('Elige la hora.')
        const r = await haz('dias', { dias, hora: elegida, aparta: aparta && p.estatus.entra }), cuales = (x: readonly { fecha: string }[]) => junta(x.map((c) => elDia(c.fecha, hoy)))
        bien(); avisa(['Guardamos tus días.', r.apartadas.length && `Apartamos ${cuales(r.apartadas)}.`, r.llenas.length && `Sin lugar: ${cuales(r.llenas)}.`].filter(Boolean).join(' ')); atras()
      }} pie={<Boton tipo="liga" hace={() => setOtro('')}>Ninguno me queda</Boton>}>
        <div className="siete" role="group" aria-label="Días">{[1, 2, 3, 4, 5, 6].map((d) => <Opcion key={d} tipo="varias" nombre={`d${d}`} marcada={dias.includes(d)} disabled={!por.has(d) && !dias.includes(d)} cambia={(si) => setDias((v) => (si ? [...v, d] : v.filter((y) => y !== d)).sort())} titulo={<><span aria-hidden="true">{mayus(DIAS[d - 1]!.slice(0, 3))}</span><span className="oculto">{DIAS[d - 1]}</span></>} />)}</div>
        {dias.length > 0 && <fieldset className="opciones"><legend>A qué hora</legend>
          {horas.length ? <div className="horas" role="radiogroup" aria-label="Hora">{horas.map((h) => <Opcion key={h} tipo="una" nombre="hora" marcada={h === elegida} cambia={() => setHora(h)} titulo={textoHora(h)} />)}</div> : <p>Esos días no comparten horario. Prueba con otros.</p>}
          {dias.includes(6) && suelto(6) && entre.length > 0 && <p className="nota">El sábado la clase es a las {textoHora([...por.get(6)!][0]!)}.</p>}
        </fieldset>}
        {p.estatus.entra && <Opcion tipo="varias" nombre="aparta" marcada={aparta} cambia={setAparta} titulo="Apartar también esta semana">Las clases de esos días que tengan lugar</Opcion>}
      </Forma>
      {otro !== null && <Hoja titulo="¿Qué horario te queda?" cierra={() => setOtro(null)}><CampoLargo etiqueta="Días y horas" placeholder="Martes y jueves, después de las 8:30 pm" rows={2} maxLength={600} value={otro} onChange={(e) => setOtro(e.target.value)} /><Boton hace={async () => { if (!otro.trim()) return avisa('Escribe qué días y horas te quedan.'); await haz('pide', { que: 'horario', detalle: otro }); avisa('Listo. Te escribimos hoy y lo vemos contigo.'); setOtro(null) }}>Mandar</Boton></Hoja>}
    </Pantalla>
  )
}

function Permisos({ p }: { p: Panel }) {
  const { x, cambia } = usePermisos(p), { kid } = p.persona
  return (
    <Pantalla titulo={kid ? 'Sus permisos' : 'Tus permisos'} nota={kid ? 'Los da la mamá o el papá. Son opcionales y los cambias cuando quieras.' : 'Son opcionales y los cambias cuando quieras.'} regresa>
      <div className="opciones">
        {!kid && <Opcion tipo="varias" nombre="llamadas" marcada={x.llamadas} cambia={(llamadas) => cambia({ llamadas })} titulo="Grabar mis llamadas">Para darte mejor seguimiento.</Opcion>}
        <Opcion tipo="varias" nombre="palabras" marcada={x.palabras} cambia={(palabras) => cambia({ palabras })} titulo={kid ? 'Usar su carta con IA' : 'Usar mi carta con IA'}>{kid ? 'Para que sus avisos hablen de su meta con sus palabras.' : 'Para que tus avisos hablen de tu meta con tus palabras.'}</Opcion>
        <Opcion tipo="varias" nombre="mandar" marcada={x.mandar} cambia={(mandar) => cambia({ mandar })} titulo={kid ? 'Mandarme su carta si deja de venir' : 'Mandarme mi carta si dejo de venir'}>Te llega a las cuatro faltas seguidas.</Opcion>
        <Opcion tipo="varias" nombre="fotos" marcada={x.fotos} cambia={(fotos) => cambia({ fotos })} titulo={kid ? 'Usar sus fotos' : 'Usar mis fotos'}>En redes, y siempre te preguntamos antes.</Opcion>
      </div>
      <p className="nota">Se guardan al tocarlos.</p>
    </Pantalla>
  )
}

function Familia() {
  const { cuenta, elige, ir, avisa, cli } = useApp(), hijos = cuenta!.personas.filter((x) => x.kid), [alta, setAlta] = useState(!hijos.length), [x, setX] = useState({ nombre: '', nacimiento: '', talla: '', tutor: false }), pon = (y: Partial<typeof x>) => setX((v) => ({ ...v, ...y })), ve = (id: string) => { elige(id); ir('inicio') }, [creada, setCreada] = useState('')
  // Se pasa a su cuenta en cuanto aparece en la familia.
  const lista = Boolean(creada) && hijos.some((h) => h.id === creada)
  useEffect(() => { if (lista) ve(creada) }, [lista]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Pantalla titulo="Kids" nota="De lunes a jueves, 5:00 pm. Su primera clase es de prueba." regresa>
      {hijos.length > 0 && <div className="lista">{hijos.map((h) => <Renglon key={h.id} titulo={h.nombre} nota="Ver su cuenta" hace={() => ve(h.id)} />)}</div>}
      {!alta ? <Boton tipo="linea" icono="mas" hace={() => setAlta(true)}>Inscribir a alguien más</Boton> : (
        <Forma boton="Crear su cuenta" manda={async () => {
          if (x.nombre.trim().length < 2) throw new Fallo('Escribe su nombre.')
          if (!x.nacimiento) throw new Fallo('Falta su fecha de nacimiento.')
          if (!x.tutor) throw new Fallo('Falta confirmar que lo tienes a tu cargo.')
          const { id } = await cli.llama('hijo', { nombre: x.nombre, nacimiento: x.nacimiento, talla: x.talla })
          bien(); avisa(`Listo. Aparta la clase de ${primerNombre(x.nombre)}.`); setCreada(id)
        }}>
          <Campo etiqueta="Su nombre" autoComplete="off" autoCapitalize="words" value={x.nombre} onChange={(e) => pon({ nombre: e.target.value })} />
          <Campo etiqueta="Su fecha de nacimiento" type="date" value={x.nacimiento} onChange={(e) => pon({ nacimiento: e.target.value })} />
          <Elige etiqueta="Talla de playera" vacio="Elige una" valor={x.talla} cambia={(talla) => pon({ talla })} opciones={TALLAS_KIDS} />
          <div className="acepto"><label><input type="checkbox" checked={x.tutor} onChange={(e) => pon({ tutor: e.target.checked })} /><span>Soy su mamá, su papá o quien lo tiene a su cargo, y acepto el aviso de privacidad por su cuenta</span></label></div>
        </Forma>
      )}
    </Pantalla>
  )
}

function Borrar({ p }: { p: Panel }) {
  const { cli, sal, avisa, atras } = useApp(), [seguro, setSeguro] = useState(false), activo = !p.estatus.termina && (p.estatus.entra || p.estatus.automatico)
  return (
    <Pantalla titulo="Eliminar mi cuenta" regresa>
      <p>Se borran tu nombre, tu correo, tu WhatsApp, tu carta, tus clases y tus HITs. No se puede deshacer.</p>
      <ul className="puntos">{activo && <li>Cancelamos tu plan hoy y ya no se vuelve a cobrar.</li>}<li>Tus clases apartadas se cancelan.</li><li>Las cuentas de Kids que manejas también se eliminan.</li><li>Conservamos solo los comprobantes de pago que pide la ley.</li></ul>
      <div className="pie"><Boton hace={() => setSeguro(true)}>Eliminar mi cuenta</Boton><Boton tipo="linea" hace={atras}>Conservarla</Boton></div>
      {seguro && <Hoja titulo="¿La eliminamos?" cierra={() => setSeguro(false)}><p>Pierdes tus HITs y tu carta para siempre.</p><Boton hace={async () => { const { pendiente } = await cli.llama('borraCuenta'); await sal(); avisa(pendiente ? 'Hoy cancelamos tu cobro. Tus datos se borran en máximo 30 días.' : 'Tu cuenta quedó eliminada.') }}>Sí, eliminarla</Boton><Boton tipo="linea" hace={() => setSeguro(false)}>No, conservarla</Boton></Hoja>}
    </Pantalla>
  )
}
