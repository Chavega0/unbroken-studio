// Recorre todos los flujos en un tamaño de celular y revisa que nada se salga ni quede chico.
import { writeFileSync } from 'node:fs'
import { abre, lanza, sirve } from './recorre.mjs'
const TAM = { chico: { ancho: 320, alto: 568 }, normal: { ancho: 390, alto: 844 }, grande: { ancho: 430, alto: 932 }, letra: { ancho: 360, alto: 740, letra: 25.6 } }
const cuales = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TAM), { s, url } = await sirve(), b = await lanza()
const jpg = 'pantalla.jpg'
{ const p = await b.newPage({ viewport: { width: 1700, height: 2200 } }); await p.setContent('<h1 style="font:90px serif;padding:80px">Hoy empiezo porque quiero aprender la técnica.</h1>'); await p.screenshot({ path: jpg, type: 'jpeg' }); await p.close() }
async function corre(nombre) {
  const { p, fallas } = await abre(b, url, TAM[nombre]), malas = []
  let ultima = ''
  p.setDefaultTimeout(5000)
  const revisa = async (donde) => {
    ultima = donde
    await p.waitForTimeout(180)
    const x = await p.evaluate(() => {
      const r = [], W = innerWidth, ve = (e) => { const s = getComputedStyle(e), q = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && q.width > 0 && q.height > 0 }
      if (document.scrollingElement.scrollWidth > W) r.push('la página se sale: ' + document.scrollingElement.scrollWidth)
      const raiz = document.querySelector('.velo') ?? document.querySelector('.marco')
      for (const e of raiz.querySelectorAll('*')) {
        if (e.closest('.dias, .familia, .oculto, svg') || !ve(e)) continue
        const q = e.getBoundingClientRect(), t = (e.textContent ?? '').trim().slice(0, 40)
        if (q.right > W + 1 || q.left < -1) r.push(`se sale ${e.tagName}.${e.className} «${t}» ${Math.round(q.left)}–${Math.round(q.right)}`)
        if (e.children.length === 0 && t && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') r.push(`cortado ${e.tagName}.${e.className} «${t}» ${e.scrollWidth}>${e.clientWidth}`)
      }
      for (const e of raiz.querySelectorAll('button, a, select, input:not([type=checkbox]):not([type=radio]):not(.oculto), textarea, .opcion, label.b')) if (ve(e) && !e.closest('.banda')) { const q = e.getBoundingClientRect(); if (q.height < 39.5 || q.width < 39.5) r.push(`chico ${e.tagName}.${e.className} «${(e.textContent ?? '').slice(0, 30)}» ${Math.round(q.width)}x${Math.round(q.height)}`) }
      const m = document.querySelector('.velo') ? null : document.querySelector('main'); if (m && !m.querySelector('h1')?.textContent) r.push('sin título')
      return [...new Set(r)]
    })
    for (const y of x) malas.push(`[${nombre}] ${donde}: ${y}`)
  }
  const boton = (t, exacto = false) => p.getByRole('button', { name: t, exact: exacto }).first(), menu = (t) => p.locator('.menu').getByText(t, { exact: true }).click(), foto = (n) => p.screenshot({ path: `g-${nombre}-${n}.png`, animations: 'disabled' }), dice = (t) => p.getByText(t).first().waitFor({ timeout: 5000 })
  try {
    await dice('Hola, Sofía'); await revisa('inicio'); await foto('01')
    await menu('Clases'); await dice('Tus días'); await revisa('clases')
    await boton('Apartar mis días').click(); await dice('Apartamos el lunes 15'); await revisa('aparté mis días'); await foto('02')
    await boton('Mañana').click(); await revisa('clases de mañana'); await foto('03')
    await boton(/^Apartada, 7:00 am/).click(); await dice('¿Cancelas tu clase?'); await revisa('cancelar clase'); await boton('Cancelar mi clase', true).click(); await dice('Soltamos tu lugar')
    await boton(/^Lista de espera, 7:00 pm/).click(); await dice('Estás en la lista de espera'); await revisa('lista de espera'); await boton(/^En lista, 7:00 pm/).click(); await dice('Saliste de la lista'); await boton(/^Apartar, 8:00 pm/).click(); await dice(/Listo\. Mañana, 8:00 pm/)
    await menu('HITs'); await dice('Tus semanas'); await revisa('hits'); await foto('04')
    await menu('Carta'); await dice('Lo que me contesta'); await revisa('carta guardada'); await foto('05')
    await boton('Agregar una hoja').click(); await dice('Una foto de tu carta'); await revisa('foto vacía'); await foto('06')
    await p.locator('input[type=file]').last().setInputFiles([jpg, jpg]); await dice('Tus hojas'); await p.locator('.hojas li').nth(1).waitFor(); await revisa('dos hojas'); await foto('07')
    await boton('Quitar la hoja 2').click(); await boton('Siguiente').click(); await dice('Antes de guardarla'); await revisa('antes de guardar'); await foto('08')
    await boton('Guardar mi carta').click(); await dice('Guardamos tu carta'); await p.locator('.adjuntos img').waitFor(); await revisa('carta con foto'); await foto('09')
    await boton('Agregar mi voz').click(); await dice('Graba tu carta'); await revisa('voz'); await foto('10'); await boton('Empezar a grabar').click(); await p.waitForTimeout(1600); await foto('11'); await boton('Terminar').click(); await dice('Escúchala'); await revisa('voz grabada'); await boton('Siguiente').click(); await boton('Guardar mi carta').click(); await p.locator('.adjuntos audio').waitFor(); await revisa('carta con voz')
    await boton('Quitar las hojas y la voz').click(); await dice('¿Quitamos las hojas'); await revisa('quitar hojas'); await boton('Quitarlas').click(); await dice('Se quedó solo el texto')
    await boton('Cambiar mi carta').click(); await dice('Cambia tu carta'); await p.getByLabel('Lo que me contesta').fill('Claro que era para ti. Hoy ya le enseñas la guardia a quien va llegando.'); await revisa('escribir'); await foto('12'); await boton('Seguir después').click(); await dice('Tienes cambios sin guardar'); await revisa('cambios sin guardar'); await boton('Guardarlos').click(); await p.getByLabel(/Mándamela si/).uncheck(); await boton('Guardar mi carta').click(); await dice('Hoy ya le enseñas la guardia')
    await menu('Pagos'); await dice('¿Qué necesitas?'); await revisa('pagos')
    await boton('Una pausa de un mes').click(); await dice('Pedir mi pausa'); await revisa('pausa'); await foto('13'); await boton('Pedir mi pausa').click(); await dice('te confirmamos tu pausa')
    await boton('Platicar con alguien').click(); await revisa('platicar'); await boton('Pedir que me escriban').click(); await dice('Te escribimos hoy')
    await boton(/^Cancelar/).click(); await dice('Cancelar tu plan'); await revisa('cancelar plan'); await foto('14'); await boton('No me da tiempo').click(); await boton('Cancelar mi plan', true).click(); await dice(/entrenar hasta el 6 de marzo/); await dice('Ya no quiero cancelar'); await revisa('cancelado'); await foto('15')
    await boton('Ya no quiero cancelar').click(); await dice('Tu plan sigue'); await dice('Se cobra solo')
    await menu('Inicio'); await boton('Mi cuenta').click(); await dice('Tus permisos'); await revisa('cuenta')
    await boton('Tus datos').click(); await p.getByLabel('Talla de playera').selectOption('L'); await revisa('datos'); await boton('Guardar', true).click(); await dice('Guardado')
    await boton('Tus dos días').click(); await dice('A qué hora'); await revisa('días'); await p.getByLabel('sábado').check(); await revisa('días con sábado'); await foto('16'); await boton('Ninguno me queda').click(); await dice('¿Qué horario te queda?'); await revisa('otro horario'); await boton('Cerrar').click(); await boton('Guardar', true).click(); await dice('Guardamos tus días')
    await boton('Tus permisos').click(); await p.getByLabel(/Usar mis fotos/).check(); await revisa('permisos'); await boton('Regresar').click()
    await boton('Kids').click(); await p.getByLabel('Su nombre').fill('Leo Ramírez'); await p.getByLabel('Su fecha de nacimiento').fill('2017-05-03'); await p.getByLabel(/Soy su mamá/).check(); await revisa('alta de kids'); await boton('Crear su cuenta').click(); await dice('Aparta la clase de Leo'); await p.waitForTimeout(400); await revisa('kids: apartar'); await foto('17')
    await p.locator('.opcion').first().click(); await boton('Apartar mi lugar').click(); await dice('La clase de Leo es'); await revisa('kids: apartada'); await foto('18')
    await boton('Mi cuenta').click(); await dice('Su cuenta de Kids'); await revisa('kids: cuenta'); await boton('Regresar').click(); await p.locator('.familia').getByText('Sofía').click(); await dice('Hola, Sofía'); await revisa('inicio con familia'); await foto('19')
    await boton('Registrar mi llegada').click(); await revisa('llegar'); await boton('Ver cómo se registra').click(); await dice('Ya llegaste'); await p.waitForTimeout(1500); await revisa('llegó'); await foto('20'); await boton('Listo').click(); await dice('Qué bueno verte')
    await boton('Mi cuenta').click(); await boton('Eliminar mi cuenta').click(); await dice('No se puede deshacer'); await revisa('eliminar'); await foto('21'); await boton('Eliminar mi cuenta').click(); await dice('¿La eliminamos?'); await revisa('eliminar, segura'); await boton('Sí, eliminarla').click(); await dice('Crear mi cuenta'); await p.waitForTimeout(300); await revisa('bienvenida'); await foto('22')
  } catch (e) { malas.push(`[${nombre}] SE ATORÓ después de «${ultima}»: ${e.message.split('\n').slice(0, 3).join(' ')}`); await foto('zz-atorado') }
  return [...malas, ...fallas.map((f) => `[${nombre}] ${f}`)]
}
const r = await Promise.all(cuales.map(corre))
console.log(r.flat().join('\n') || 'todo bien'); await b.close(); s.close()
