from piezas import *
import datos as D

def cuenta():
    filas = [(a, n, Html(est(e)), d) for a, n, e, d in D.YA]
    return seccion('cuenta', 'Lo que ya está en la cuenta', 'Es la subcuenta «Unbroken Studio», en hora de Ciudad de México y en pesos mexicanos. No empieces de cero: ajusta lo que hay.',
        tabla(['Qué', 'Cuánto', 'Estado', 'Detalle'], filas), h3('Dónde se hace cada cosa'), tabla(['Qué', 'Dónde'], D.MENU_GHL, 'compacta'))

EXTRA = [('Socio fundador', '$0'), ('Con inscripción', '$999'), ('Al volver', '$499')]
def productos():
    filas = [('**Élite**', '$17,999, un solo pago', 'Incluida', '`App Liga Élite`', Html(est('L')))]
    for pack, precio, ligas, ests in D.PRECIOS:
        for (cual, extra), liga, e in zip(EXTRA, ligas, ests): filas.append((f'**{pack}**, {cual[0].lower() + cual[1:]}', precio + ' al mes', extra, f'`{liga}`', Html(est(e))))
    assert len(filas) == 13
    paso = lambda a, b: f'<li><b>{t(a)}</b><span>{t(b)}</span></li>'
    flujo = ''.join([paso('Toca «Inscríbete»', 'La página abre la liga de su pack, con sus datos ya puestos.'), paso('Paga', 'Mercado Pago cobra y guarda su tarjeta.'), paso('Queda registrado', 'Go High Level crea la suscripción en su contacto.'), paso('Se activa', 'La automatización 8 abre sus reservas y avisa a recepción.')])
    return seccion('productos', 'Packs, ligas y cobros', 'Se cobra con Mercado Pago, conectado dentro de Go High Level. La página y la app solo abren la liga de pago.',
        figura(f'<ol class="flujo">{flujo}</ol>', 'Del botón al pack activo'),
        h3('Conectar Mercado Pago'), p('La cuenta del estudio es empresarial, está activa y verificada.'), num(D.MERCADO), p('Las claves se pegan solo en Go High Level.'),
        h3('Los trece precios'), p('Crea un producto por pack y ponle sus precios. La mensualidad se cobra sola; la inscripción va como cargo inicial. Cada precio tiene su liga y cada liga se pega en su valor de la cuenta.'),
        tabla(['Pack y precio', 'Se cobra', 'Cargo inicial', 'Valor de la liga', 'Producto'], filas, 'cifras'),
        h3('Lo que hay que saber'), lista([
            'Cada liga lleva el nombre de su pack. Así se distingue quién pagó qué.',
            'La liga acepta los datos de la persona: `firstName`, `lastName`, `email`, `phone` y `redirectUrl`.',
            'Pausar, cancelar o reintentar un cobro se hace a mano, en **Payments › Subscriptions**.',
            'Si alguien paga en efectivo o por transferencia, recepción lo registra en el contacto y llena App Plan y App Pagado hasta.',
            'Los 50 lugares de socio fundador se cuentan juntos, con la etiqueta `fundador`. Al llegar a 50, la página cambia a las ligas con inscripción.',
            'La comisión que usa el plan de marketing es de 3.49% más $4 por cobro, más IVA.',
            'La ley pide avisar al menos cinco días antes de una renovación y cancelar de inmediato a quien lo pida.']))

def calendarios():
    filas = [(f'**{a}**', b, c, d, e, Html(est(f))) for a, b, c, d, e, f in D.CALENDARIOS]
    return seccion('calendarios', 'Calendarios y asistencia', 'Hay un calendario por tipo de clase y horario. De aquí salen las reservas, la asistencia y los puntos.',
        tabla(['Calendario', 'Hoy se llama', 'Días', 'Empieza', 'Dura', 'Estado'], filas), h3('Así se configura cada uno'), tabla(['Ajuste', 'Valor'], D.AJUSTES),
        nota('Un calendario de clases abre según el horario de su usuario principal. Si no salen horas, revisa ahí primero.'),
        h3('Registrar quién llegó'), p('Lo hacen recepción y el coach en turno, el mismo día. Es lo más importante de la operación: de ahí salen corazones, HITTS, puntos y avisos.'),
        num(['Abre la clase en **Calendars** o en la app de Go High Level, en el celular.', 'En la lista de asistentes, abre los tres puntos de cada persona.', 'Elige **Showed** si llegó o **No-show** si reservó y no llegó.', 'Al cerrar el día, revisa que no quede nadie en Confirmed.']),
        p('Cuando la app de socios esté en internet, cada quien registra su llegada con el código de la entrada.'))

def contacto():
    f = lambda a, b: f'<div><dt>{t(a)}</dt><dd>{b if isinstance(b, Html) else t(b)}</dd></div>'
    g = lambda n, xs: f'<div class="fg"><p class="fila-t">{t(n)}</p><dl>{"".join(f(a, b) for a, b in xs)}</dl></div>'
    return '<div class="contacto"><div class="cn"><b>Sofía E.</b><span>12 HITTS, al corriente</span></div><div class="cg">' + g('Se llena solo', [('Última clase', '19 de enero, 7:00 am'), ('Corazones', Html(corazones(2))), ('Puntos del mes', '24'), ('HITTS', '132'), ('Siguiente cobro', '4 de febrero'), ('Origen', 'Instagram')]) + g('Lo anota el equipo', [('Meta', 'Aprender la técnica'), ('Freno', 'Pensar que no era para ella'), ('Días fijos', 'Lunes y miércoles, 7:00 pm'), ('Coach', 'Nadia'), ('Frase aprobada', '«Quiero terminar algo que me importa»'), ('Ranking', 'Sí, con nombre e inicial')]) + '</div></div>'

def datos():
    nuevos = [(f'`{a}`', b, c, d) for a, b, c, d in D.NUEVOS]
    grupos = ''.join(detalle(f'{g}: {len(xs)} campos', tabla(['Campo', 'Tipo', 'Qué guarda'], [(f'`{a}`', b, c) for a, b, c in xs], 'compacta')) for g, xs in D.CAMPOS)
    assert sum(len(x[1]) for x in D.CAMPOS) == 39
    et = [(f'`{a}`', b, {'App': 'La app', 'Estudio': 'El estudio', 'Nueva': 'Por crear'}[c]) for a, b, c in D.ETIQUETAS]
    va = [(f'`{a}`' if a.startswith('App') and ' y ' not in a and ',' not in a else a, Html(est(b)), c) for a, b, c in D.VALORES]
    fo = [(a, Html(est(b)), c, d) for a, b, c, d in D.FORMAS]
    return seccion('datos', 'Lo que se guarda de cada persona', 'Cada persona es un solo contacto. Una mitad se llena sola y la otra la anota el equipo.',
        figura(contacto(), 'Así se lee un contacto', 'Persona de ejemplo.'),
        h3('Campos por crear'), tabla(['Campo', 'Tipo', 'Qué guarda', 'Quién lo llena'], nuevos), h3('Campos que ya existen'), grupos,
        h3('Etiquetas, valores y formularios'),
        detalle(f'Etiquetas: {sum(e[2] != "Nueva" for e in D.ETIQUETAS)} que ya se usan y {sum(e[2] == "Nueva" for e in D.ETIQUETAS)} por crear', tabla(['Etiqueta', 'Qué quiere decir', 'De quién es'], et, 'compacta') + p('Hay cinco más que no se usan aquí y se quedan como están: follow-up, high priority, interes-nutricion, interes-psicologia y warm lead.')),
        detalle('Valores de la cuenta', tabla(['Valor', 'Estado', 'Qué lleva'], va, 'compacta')), detalle('Formularios', tabla(['Formulario', 'Estado', 'Para qué', 'Qué pide'], fo)))

def embudos():
    b = ''
    for nombre, linea, xs in D.EMBUDOS:
        c = ''.join(f'<li><b>{t(a)}</b><p>{t(q)}</p><span class="mueve">{t(m)}</span></li>' for a, q, m in xs)
        b += f'<div class="embudo"><p class="fila-t">«{nombre}»: {linea[0].lower() + linea[1:]}</p><ol style="--n:{len(xs)}">{c}</ol></div>'
    return seccion('embudos', 'Embudos', 'Ya existen con estos nombres. «Ventas» termina cuando alguien paga y «Miembros» empieza ese mismo día.', figura(b, 'Cada paso dice en qué va la persona y quién la mueve'),
        nota('«Marketing Pipeline» viene con Go High Level. No se usa y se puede quedar.'))

def whatsapp():
    return seccion('whatsapp', 'WhatsApp y correo', 'WhatsApp es para citas, seguimiento y pagos. El correo, para entrar a la cuenta y para recordatorios.', tabla(['Tema', 'Cómo se hace'], D.WHATS), h3('Reglas de los mensajes'), lista(D.MSJ))

ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.500 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def auto(i, a):
    marcas = ('<span class="marca fuerte">Primero</span>' if a['w'] == 1 else '') + (est('P') if a.get('p') else '') + (est('D', 'Por confirmar') if a.get('d') else '') + ('<span class="marca">Usa su carta</span>' if a.get('k') else '')
    c = f'<dl class="auto"><div><dt>Cuándo arranca</dt><dd>{t(a["t"])}</dd></div>' + (f'<div><dt>Solo si</dt><dd>{t(a["si"])}</dd></div>' if a['si'] else '') + f'<div><dt>Qué hace</dt><dd>{num(a["pasos"], "lista-n")}</dd></div>' + (f'<div><dt>Quién sigue</dt><dd>{t(a["s"])}</dd></div>') + '</dl>'
    if a.get('a'): c += mensaje(a['a'], 'Aviso para el equipo', '')
    if a.get('m'): c += mensaje(a['m'], 'Mensaje con su frase' if a.get('m2') else 'Mensaje', a.get('canal', 'WhatsApp').replace('Correo', 'correo'))
    if a.get('m2'): c += mensaje(a['m2'], 'Mensaje con su meta')
    if a.get('nota'): c += nota(a['nota'], 'Ojo.')
    return f'<details class="det auto-d" id="auto-{i}" data-g="{a["g"]}" data-w="{a["w"]}"><summary><span class="auto-n">{i}</span><span class="det-t">{t(a["n"])}</span><span class="marcas">{marcas}</span></summary><div class="det-c">{c}</div></details>'

def automatizaciones():
    usados = sorted(n for _, ns in D.MOMENTOS for n in ns); assert usados == list(range(1, len(D.AUTOS) + 1)), usados
    mom = ''.join(f'<li><b>{t(a)}</b><span>{"".join(f"<a href={chr(34)}#auto-{n}{chr(34)} title={chr(34)}{html.escape(D.AUTOS[n-1]["n"])}{chr(34)}>{n}</a>" for n in ns)}</span></li>' for a, ns in D.MOMENTOS)
    grupos = ''; i = 0
    for g, nombre in D.G.items():
        xs = [(k + 1, a) for k, a in enumerate(D.AUTOS) if a['g'] == g]
        grupos += f'<div class="auto-g" data-grupo="{g}"><h3>{nombre}</h3>' + ''.join(auto(k, a) for k, a in xs) + '</div>'
    chips = ''.join(f'<button type="button" data-filtro="{k}" aria-pressed="{"true" if k == "todas" else "false"}">{v}</button>' for k, v in [('todas', f'Todas, {len(D.AUTOS)}'), ('primero', f'Primero, {sum(a["w"] == 1 for a in D.AUTOS)}')] + [(g, f'{n}, {sum(a["g"] == g for a in D.AUTOS)}') for g, n in D.G.items()])
    ia = ''.join(f'<li><b>{t(a)}</b><span>{t(b)}</span></li>' for a, b in D.IA)
    huecos = [(a, b) for a, b in D.HUECOS]
    return seccion('automatizaciones', 'Automatizaciones', 'Son 32, cada una con su mensaje escrito. Se crean en borrador, se prueban con tu contacto y se encienden con el visto bueno del estudio.',
        figura(f'<ul class="linea">{mom}</ul>', 'En qué momento sale cada una', 'Toca un número para verla.'),
        f'<div class="filtros no-imprime" role="group" aria-label="Filtrar automatizaciones">{chips}<button type="button" class="abre" data-abre="automatizaciones">Abrir todas</button></div>', grupos,
        h3('El paso con IA y la carta', 'carta-ia'), p('Algunos mensajes citan lo que la persona escribió en su carta. La IA solo marca frases; no redacta el mensaje.'), f'<ol class="flujo">{ia}</ol>',
        detalle('Qué dato va en cada hueco', tabla(['Hueco', 'De dónde sale'], huecos, 'compacta') + p('Los datos se insertan desde el editor de cada mensaje. En WhatsApp, cada hueco es una variable de la plantilla.')))

def flujo_puntos():
    def c(x, y, w, h, ls, k='c'): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" class="{k}"/>' + ''.join(f'<text x="{x + w / 2}" y="{y + h / 2 - (len(ls) - 1) * 9 + i * 18 + 5}" text-anchor="middle" class="{"tt" if i == 0 else "tx"} {k}-t">{l}</text>' for i, l in enumerate(ls))
    f = lambda d: f'<path d="{d}" class="fl" marker-end="url(#ptc)"/>'
    r = lambda x, y, s, a='middle': f'<text x="{x}" y="{y}" text-anchor="{a}" class="rt">{s}</text>'
    s = '<defs><marker id="ptc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>'
    s += c(2, 130, 130, 76, ['Recepción', 'marca la clase'], 'n')
    s += c(184, 40, 138, 76, ['¿Mes y semana', 'son los de hoy?']) + c(184, 220, 138, 76, ['−4 puntos', 'y un aviso'])
    s += c(366, 40, 160, 76, ['+2 puntos', '+12 HITTS, +1 corazón']) + c(366, 150, 160, 62, ['Empieza de cero', 'y guarda lo anterior'], 'p')
    s += c(570, 40, 124, 76, ['¿Van cinco', 'corazones?']) + c(570, 150, 124, 62, ['+6 puntos', 'y su secuencia'])
    s += c(746, 130, 118, 76, ['Ranking', 'del mes'], 'n')
    s += f('M132 150H158V78H180') + r(152, 66, 'Llegó', 'end') + f('M132 186H158V258H180') + r(152, 284, 'No llegó', 'end')
    s += f('M322 66H362') + r(342, 57, 'Sí') + f('M274 116V181H362') + r(264, 150, 'No', 'end') + f('M446 150V120')
    s += f('M526 78H566') + f('M632 116V146') + r(642, 137, 'Sí', 'start') + f('M694 78H805V126') + r(748, 68, 'No') + f('M694 181H742') + f('M322 258H805V210')
    pasos = [('Recepción marca la clase', 'Llegó o no llegó.'), ('Si no llegó', '−4 puntos y un aviso. Ahí termina.'), ('Si llegó', 'Se revisa que el mes y la semana sean los de hoy. Si no, guarda lo anterior y empieza de cero.'), ('Suma', '+2 puntos, +12 HITTS y +1 corazón.'), ('Con cinco corazones', '+6 puntos y su secuencia.'), ('Ranking del mes', 'Su lugar cambia ese mismo día.')]
    cel = '<ol class="flujo solo-c">' + ''.join(f'<li><b>{t(a)}</b><span>{t(b)}</span></li>' for a, b in pasos) + '</ol>'
    return cel + f'<div class="ancho solo-g"><svg viewBox="0 32 866 272" class="mapa" role="img" aria-label="Recepción marca la clase. Si la persona llegó, se revisa el mes y la semana, se suman 2 puntos, 12 HITTS y un corazón, y con cinco corazones 6 puntos más. Si no llegó, se restan 4. Todo cambia el ranking del mes.">{s}</svg></div>'

RANKING = [('Daniela R.', 46), ('Tomás V.', 38), ('Leo C.', 30), ('Sofía E.', 24), ('Mariana P.', 18)]
def ranking(): return '<ol class="ranking">' + ''.join(f'<li class="{"podio" if i < 3 else ""}"><span>{i + 1}</span><b>{n}</b><i style="--v:{v / 46:.3f}"></i><em>{v} puntos</em></li>' for i, (n, v) in enumerate(RANKING)) + '</ol>'

def puntos():
    marcas = ''.join(f'<li><b>{a}</b><span>{t(b)}</span></li>' for a, b in (('+2', 'Toma un pulso'), ('+6', 'Completa cinco en la semana'), ('−4', 'Reserva y no llega')))
    def suma(titulo, xs, total, que): return f'<div><p class="fila-t">{t(titulo)}</p><p class="suma">' + ''.join(f'<span><b>{a}</b> {t(b)}</span>' for a, b in xs) + f'<span class="total"><b>{total}</b> {t(que)}</span></p></div>'
    cuenta_ = '<div class="dos">' + suma('Una semana completa', [('+10', '5 pulsos'), ('+6', 'su secuencia')], '16', 'puntos en la semana') + suma('Un mes de ejemplo', [('+22', '11 pulsos'), ('+6', 'una secuencia'), ('−4', 'una vez que no llegó')], '24', 'puntos en el mes') + '</div>'
    return seccion('puntos', 'Puntos y ranking', 'Es lo que hace distinto al estudio y tiene que funcionar desde la apertura. Los puntos no se canjean: dan un lugar en el ranking y, al cerrar el mes, se premia al podio.',
        f'<ul class="puntos">{marcas}</ul>', figura(cuenta_, 'Cómo se suman'),
        h3('No es lo mismo'), tabla(['Se llama', 'Qué cuenta', 'Empieza de cero', 'Para qué sirve'], [('Corazones', 'Los pulsos de esta semana, hasta cinco', 'Cada lunes', 'Ver cómo va su semana'), ('HITTS', 'Doce por pulso', 'Nunca', 'Ver todo lo que ha avanzado'), ('Puntos', 'Lo que suma y lo que resta en el mes', 'El día 1', 'Su lugar en el ranking')]),
        figura(flujo_puntos(), 'Qué pasa cada vez que se registra una clase'),
        h3('Cómo se arma'), num([
            'Crea los campos nuevos y dos valores de la cuenta: `App Mes en curso` y `App Semana en curso`.',
            'Crea una automatización con **Scheduler** que corra a las 12:05 am. Cada día 1 escribe el mes, como 2027-02. Cada lunes escribe la fecha de ese lunes, como 2027-02-01. La fecha sale de los datos **Right Now** de Go High Level.',
            'Arma la automatización 10 en este orden. Primero, si App Mes de puntos no es igual a App Mes en curso, copia sus puntos en App Puntos mes pasado, pon los del mes en cero y actualiza el mes. Después, si App Semana no es igual a App Semana en curso, pon los corazones en cero y actualiza la semana. Al final, suma.',
            'Las sumas y restas se hacen con **Math Operation**, una por campo.',
            'La automatización 11 hace la misma revisión del mes antes de restar.',
            'Crea el objeto **Ranking** con nombre visible, puntos y mes. Cada quien tiene un registro, ligado a su contacto, solo si dio permiso. Las automatizaciones 10, 11 y 12 lo actualizan.',
            'En la cuenta del socio, la página enseña esa lista de mayor a menor.']),
        nota('Comprueba en la cuenta dos cosas: que Scheduler pueda escribir la fecha en los valores y que la página pueda enseñar el objeto. Si lo primero no se puede, recepción cambia los dos valores a mano: el mes, al cerrar el último día; la semana, el sábado al cerrar. Si lo segundo no se puede, la lista vive en el tablero y recepción pone el podio en la página.', 'Antes de dar esto por hecho.'),
        figura(ranking(), 'El ranking del mes', 'Personas y puntos de ejemplo. Aparece quien da permiso, con nombre e inicial.'),
        h3('El cierre de cada mes'), num([
            'El último día, al cerrar, revisa que todas las clases tengan marcado quién llegó.', 'El día 1, en **Contacts**, filtra a los socios activos y agrégalos a la automatización «Cierre de mes».', 'Abre el tablero **Ranking**, ordenado por App Puntos mes pasado.',
            'Pon la etiqueta `podio` a los tres primeros. Les sale su mensaje.', 'Pon el podio en la página, con nombre e inicial de quien dio permiso.', 'Recepción y su supervisor entregan la recompensa.']),
        detalle('Casos especiales', tabla(['Caso', 'Qué se hace', 'Estado'], [(a, b, Html(regla(c))) for a, b, c in D.CASOS])))

def tablero(nombre, quien, cuerpo, arma): return f'<li class="tablero"><header><b>{t(nombre)}</b><span>{t(quien)}</span></header><div class="tb">{cuerpo}</div><p class="arma"><b>Se arma con</b> {t(arma)}</p></li>'
def kpis(xs): return '<ul class="kpis">' + ''.join(f'<li><b>{t(a)}</b><span>{t(b)}</span></li>' for a, b in xs) + '</ul>'
def filas(xs): return '<ul class="filas">' + ''.join(f'<li><b>{t(a)}</b><span>{b if isinstance(b, Html) else t(b)}</span><em>{t(c)}</em></li>' for a, b, c in xs) + '</ul>'
def barras(xs): m = max(v for _, v in xs); return '<ul class="barras">' + ''.join(f'<li><span>{t(a)}</span><i style="--v:{v / m:.3f}"></i><b>{v}</b></li>' for a, v in xs) + '</ul>'
def calor():
    xs = [('6', 4), ('7', 5), ('8', 3), ('9', 1), ('10', 1), ('11', 1), ('4', 3), ('5', 3), ('6', 5), ('7', 5), ('8', 4), ('9', 1)]
    r = ''.join(f'<li style="--v:{v / 5:.2f}" class="{"claro" if v >= 3 else ""}"><b>{v}</b><span>{h} {"am" if i < 6 else "pm"}</span></li>' for i, (h, v) in enumerate(xs))
    return f'<p class="fila-t">Asistencia promedio por hora, de diez lugares</p><ul class="calor">{r}</ul>'

def tableros():
    ts = [
        tablero('Hoy en el estudio', 'Recepción y coaches', kpis([('39', 'reservas'), ('22', 'llegaron'), ('3', 'por registrar'), ('2', 'primera vez')]) + '<p class="fila-t">7:00 pm, 12 HITTS con Nadia: 8 de 10</p>' + filas([('Sofía E.', 'Al corriente', 'Registrar'), ('Leo C.', 'Vencido', 'Pasa a recepción'), ('Renata B.', 'Primera clase', 'Meta: mejorar su condición')]) + '<p class="fila-t sig">8:00 pm, 12 HITTS con Nadia: 6 de 10</p>', 'La vista de hoy de **Calendars** y una lista de contactos con cita hoy.'),
        tablero('Leads', 'Ventas', kpis([('2', 'sin contestar'), ('4 min', 'en contestar'), ('3', 'sin fecha')]) + barras([('Nuevo interesado', 14), ('Llamada pendiente', 5), ('Prueba agendada', 9), ('No asistió', 3), ('En semana de prueba', 6), ('Oferta enviada', 4), ('Inscrito', 11)]), 'El embudo «Ventas» por paso y las conversaciones sin leer.'),
        tablero('A quién acompañar', 'Director de Marketing y coaches', filas([('Andrés L.', '16 días sin asistir', 'Contactar hoy'), ('Paula N.', '9 días sin asistir', 'Ya salió su mensaje'), ('Hugo S.', '14 días sin mensaje', 'Le toca a su coach'), ('Carla M.', 'Cumple 30 días', 'Platicar diez minutos')]) + '<p class="cita">Andrés escribió en su carta: «quiero llegar a los 40 con energía».</p>', 'Listas por App Última clase, App Socio desde y la etiqueta `en-riesgo`, con sus tareas.'),
        tablero('Pagos', 'Recepción y dirección', kpis([('$178,310', 'cobrado'), ('3', 'vencidos'), ('6', 'por vencer'), ('1', 'cancelar hoy')]) + filas([('Leo C.', '12 HITTS, $1,799', 'No pasó ayer'), ('Iván M.', 'Fighter, $1,499', 'No pasó hoy'), ('Emma R.', '12 Kids, $1,299', 'Cobro en 2 días'), ('Omar T.', '12 HITTS, congelado', 'Regresa el día 28')]), '**Payments › Subscriptions**, App Pagado hasta y las etiquetas `pago-vencido` y `app-cancelar`.'),
        tablero('Ranking', 'Recepción', ranking() + '<p class="chico">12 Kids tiene su propia lista y no se publica.</p>', 'Una tabla de contactos ordenada por App Puntos del mes y otra por App Puntos mes pasado.'),
        tablero('Números', 'Dirección y Director de Marketing', kpis([('90', 'atletas activos'), ('2.1', 'clases por semana'), ('4%', 'canceló'), ('4.7', 'coaches')]) + calor() + '<p class="meta"><span>Ventas del mes contra el objetivo</span><i style="--v:.72"></i><b>72%</b></p>', 'Contactos por estatus, citas en Showed por hora, pagos del mes y el objetivo que escribe dirección.'),
    ]
    return seccion('tableros', 'Tableros', 'Cada quien abre uno al empezar el día y ve qué le toca. Son seis.', f'<ul class="tableros">{"".join(ts)}</ul>', p('Personas y cantidades de ejemplo.', 'pie'),
        detalle('Cómo se calcula cada indicador', tabla(['Indicador', 'Cómo se calcula', 'Se revisa', 'Referencia'], D.INDICADORES) + p('Los porcentajes de referencia salen del plan de marketing. Si un tablero no puede sacar un promedio o un porcentaje, exporta la lista una vez al mes.')))

def permisos():
    def v(x): return Html(est('L', 'Sí') if x == 'Sí' else '<span class="no">No</span>' if x == 'No' else f'<span class="est medio"><svg viewBox="0 0 16 16" aria-hidden="true">{ICONO["A"]}</svg><span>{t(x)}</span></span>')
    filas_ = [(x[0], *map(v, x[1:])) for x in D.PERMISOS]
    return seccion('permisos', 'Quién ve y quién cambia', 'Cada persona del equipo entra con su propio usuario y ve solo lo que necesita.', tabla(['Qué', 'La persona', 'Recepción', 'Ventas', 'Coach', 'Director de Marketing', 'Dirección'], filas_, 'ancha'),
        nota('Go High Level no puede esconder un campo a un usuario: quien abre el contacto puede leer la carta. Dale a cada coach acceso solo a los contactos que tiene asignados, con **Only Assigned Data**, y acuerda con el equipo que la carta la lee su coach.', 'Sobre la carta.'))

def todo(): return parte('el-crm', 'El CRM', 'Dónde trabaja el equipo: cobros, horario, personas, mensajes, puntos y tableros.', cuenta(), productos(), calendarios(), datos(), embudos(), whatsapp(), automatizaciones(), puntos(), tableros(), permisos())
