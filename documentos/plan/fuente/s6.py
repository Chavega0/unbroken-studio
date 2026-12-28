from lib import *

def experiencia():
    regreso = '''<div class="back"><b>El camino de regreso</b>
    ''' + flow([
        ("Baja su asistencia", "No viene lunes ni martes, o rompe su ritmo de dos por semana."),
        ("Su coach le escribe", "El mismo miércoles, con un lugar ya apartado."),
        ("Platican", "Cambio de horario, pausa u otro plan."),
        ("Regresa", "A los 30 y 90 días se le busca. Vuelve sin pagar otra inscripción."),
    ]) + '</div>'

    plano = table(["Etapa", "Qué vive la persona", "Qué hace el estudio", "Responsable", "Número"], [
        ["1. Descubre", "Ve un Reel, un anuncio, la fachada o el running club", "Publica, anuncia y saluda a quien pasa", "Ads y SEO", "$110 por lead"],
        ["2. Escribe", "Pregunta por WhatsApp, con algo de pena", "Contesta en cinco minutos y pregunta su meta", "Charly", "85% contactado"],
        ["3. Conoce el sistema", "Toma su primera clase con guantes prestados", "La recibe por nombre y no la suelta en toda la hora", "Coach", "70% de las citas llega"],
        ["4. Se inscribe", "Elige plan y sale con sus guantes", "Ofrece Élite primero y aparta sus dos días fijos", "Charly", "50% se inscribe; 3 de 12 en Élite"],
        ["5. Arranca", "Aprende lo básico y duda si va a seguir", "Carta, mensajes del coach y sus primeros 100 HITs", "Su coach", "70% con 8 clases en el mes"],
        ["6. Hace hábito", "Ya tiene horario y conoce caras", "Plática del día 30 y seguimiento cada dos semanas", "Su coach", "60% con 2 por semana"],
        ["7. Pertenece", "Entrena con amigos y va a eventos", "Evento trimestral, tarjetas y running club", "Coaches y Arturo", "95% de permanencia mensual"],
        ["8. Renueva y recomienda", "Abre su carta y ve cuánto avanzó", "Reto anual, renovación y 2x1", "Charly y dirección", "30% de los nuevos llega por un socio"],
    ])

    ltv = bars([("90% cada mes", valor(.90), money(valor(.90)), False, "10 meses en promedio"),
                ("95% cada mes", valor(.95), money(valor(.95)), True, "20 meses"),
                ("97% cada mes", valor(.97), money(valor(.97)), True, "33 meses")])

    def pr(ic, n, d, q, m):
        return f'<div>{ic}<b>{n}</b><dl><dt>Se activa</dt><dd>{d}</dd><dt>La hace</dt><dd>{q}</dd><dt>Se mide</dt><dd>{m}</dd></dl></div>'
    prac = '<div class="prac">\n    ' + '\n    '.join([
        pr(I_CAL, "1. Asistencia", "No vino lunes ni martes", "Su coach", "8 clases en el primer mes"),
        pr(I_TALK, "2. Plática de salida", "Alguien pide cancelar", "Charly o dirección", "100% con motivo registrado"),
        pr(I_FLAG, "3. Eventos", "Cada trimestre", "Arturo y coaches", "40% de los socios asiste"),
        pr(I_CARD, "4. Tarjetas a mano", "Un logro concreto", "Su coach", "Una por socio al trimestre"),
        pr(I_MSG, "5. Seguimiento", "14 días desde el último", "Su coach", "100% al corriente"),
    ]) + '\n  </div>'

    sem = '<div class="wk">\n    ' + '\n    '.join(f'<div{k}><em>{d}</em><b>{t}</b>{x}</div>' for d, t, x, k in [
        ("Lun", "No vino", "", ' class="off"'),
        ("Mar", "No vino", "En la noche, el CRM crea la tarea", ' class="off"'),
        ("Mié", "Su coach escribe", "Con lugar apartado", ' class="on"'),
        ("Jue", "Clase apartada", "Lo saluda por nombre", ' class="on"'),
        ("Vie", "Segunda opción", "Si el jueves no pudo", ""),
        ("Sáb", "Running club", "Cuenta como visita", ""),
        ("Dom", "Si no vino", "El lunes se le llama", ""),
    ]) + '\n  </div>'

    tree = '''<div class="tree">
    <div class="n"><b>«Quiero cancelar»</b>Diez minutos con Charly o dirección</div><div class="v"></div>
    <div class="br5">
      <div><b>«No tengo tiempo»</b><span>Otro horario o una pausa de un mes</span></div>
      <div><b>«No veo avance»</b><span>Meta nueva con su coach; Integral si la meta lo pide</span></div>
      <div><b>«Se me hace caro»</b><span>2x1 con alguien cercano, o Élite a $1,500</span></div>
      <div><b>«Algo no me gustó»</b><span>Se corrige esa semana y se le avisa</span></div>
      <div><b>«Me mudo» o «me lesioné»</b><span>Pausa, o despedida con la puerta abierta</span></div>
    </div><div class="v"></div>
    <div class="n o"><b>El motivo queda en el CRM</b>Si uno se repite tres veces en un mes, se cambia algo del estudio.</div>
  </div>'''

    def mes(m, t, x, k=''): return f'<div{f" class=\"{k}\"" if k else ""}><em>{m}</em><b>{t}</b>{x}</div>'
    yr = '<div class="leg"><span><i style="--c:#060606;--b:#fff"></i>Evento de socios</span><span><i></i>Reto anual</span><span><i style="--c:#060606;--b:#444"></i>Campaña para traer gente</span></div>\n  <div class="yr">\n    ' + '\n    '.join([
        mes("Enero", "Apertura", "Citas en persona y cupo de fundadores"),
        mes("Febrero", "Trae a alguien", "2x1 por el 14 de febrero"),
        mes("Marzo", "Primeros 100 HITs", "Reconocimiento y convivencia", "ev"),
        mes("Abril", "Clase abierta de Kids", "Por el Día del Niño"),
        mes("Mayo", "Clase con mamá", "Cada socia o socio trae a la suya"),
        mes("Junio", "Medio maratón", "Meta del running club, 20 de junio", "ev"),
        mes("Julio", "Vecinos nuevos", "Edificio del 3406 y verano de Kids"),
        mes("Agosto", "Regreso a clases", "Universitarios y familias"),
        mes("Septiembre", "Noche de los 500 HITs", "Reconocimiento y convivencia", "ev"),
        mes("Octubre", "Semana de amigos", "Cada socio invita a dos personas"),
        mes("Noviembre", "Montaña y cartas", "Se sube, se abre la carta y se renueva", "an1"),
        mes("Diciembre", "Aniversario de fundadores", "Convivencia y renovaciones", "ev"),
    ]) + '\n  </div>'

    hand = '''<div class="hand">
    <div><div class="tar no">¡Felicidades por tu esfuerzo! Sigue así.</div><p class="cp"><b>Así no.</b> Le sirve a cualquiera.</p></div>
    <div><div class="tar">Ana: en enero parabas en el HIT 7. El martes terminaste los 12 y todavía te quedaste a estirar. Hoy le ganaste a la de ayer.<br>— Tu coach</div><p class="cp"><b>Así sí.</b> Solo la pudo escribir alguien que estuvo ahí.</p></div>
  </div>'''

    sw = '''<div class="sw">
    <b>El CRM<small>recuerda y registra</small></b>
    <div>Cuenta 14 días desde el último contacto</div><div>Crea la tarea con nombre, meta y última clase</div><div class="z">Guarda la respuesta y reinicia el conteo</div>
    <b>La persona<small>escribe y escucha</small></b>
    <div class="p">Lee su meta y cómo ha venido</div><div class="p">Escribe dos líneas que solo aplican a ese socio</div><div class="p z">Contesta, y si hace falta lo platica en clase</div>
  </div>'''

    W = 13
    def fila(lab, weeks, tip):
        return (lab, "", [('on', vh('sí'), f"Semana {w}: {tip}") if w in weeks else ('', '') for w in range(1, W + 1)])
    mapa = mx([""] + [str(i) for i in range(1, W + 1)], [
        fila("Dos clases por semana", range(1, W + 1), "dos clases"),
        fila("Mensaje de su coach", range(1, W + 1, 2), "mensaje personal"),
        fila("Bienvenida y guantes", [1], "bienvenida, foto y guantes"),
        fila("Carta a un año", [1], "escribe o graba su carta"),
        fila("100 HITs", [5], "llega a 100 HITs y gana la playera UBKN"),
        fila("Plática con su coach", [5, 13], "diez minutos para revisar su meta"),
        fila("Tarjeta a mano", [8], "tarjeta con un logro concreto"),
        fila("Evento de socios", [10], "evento del trimestre"),
    ], first='38%', label='Contactos de un socio nuevo en sus primeras 13 semanas')

    mil = pair([
        ("100 HITs<small>playera UBKN</small>", (3, "semana 3"), (5, "semana 5")),
        ("500 HITs<small>reconocimiento</small>", (14, "semana 14"), (21, "semana 21")),
        ("1,000 HITs<small>playera negra</small>", (28, "semana 28"), (42, "semana 42")),
    ], 52, ("Tres clases por semana", "Dos clases por semana"), "80px")

    q, t, w, s = 100, 4 * 100 / 52 * 3, 40, 5 / 4.345 * 10
    tot = q + t + w + s
    cg = bars([("Seguimiento quincenal", q, f"{q} min"), ("Faltas a media semana", w, f"{w} min"), ("Tarjetas a mano", t, f"{t:.0f} min"), ("Pláticas de salida", s, f"{s:.0f} min")])

    return f'''<section id="experiencia">
  <h2><span class="rd">Parte 07</span>Customer Experience</h2>
  <p class="lead">El Customer Experience es la ventaja de Unbroken: cada socio tiene un coach que lo conoce, un avance que se nota y un grupo que lo espera, desde el primer mensaje hasta la renovación.</p>

  <h3>El ciclo de vida del cliente</h3>
{fig("Cada socio que renueva empieza el ciclo de alguien más", "Las ocho etapas, de la primera vez que ve a Unbroken a la primera persona que recomienda", ciclo() + chr(10) + '  ' + regreso)}
  <p>Cada etapa tiene un responsable y un número. En el CRM las etapas llevan estos mismos nombres, así que en cualquier momento se sabe cuánta gente hay en cada una y dónde se está atorando.</p>
{plano}
  <h3>Cuánto vale que se queden</h3>
{fig("De 90% a 97% de permanencia, un mismo socio vale más del triple", "Ingreso que deja un socio según cuántos siguen de un mes al otro", ltv,
     f"Mensualidad de {money(MENS)}, antes de costos. Como referencia, la mediana de un estudio boutique es de 12 meses (HFA 2026).")}
{fig("Con las mismas 12 inscripciones al mes, 97% da casi el doble de socios que 90%", "Socios activos mes a mes durante dos años", crecimiento() + crecimiento(narrow=True),
     "Cálculo propio: 12 socios nuevos cada mes y permanencia constante. No considera el cupo del local, que falta definir.",
     "De 100 socios, al año siguen 54 con 95% y 69 con 97%. Esos 15 pagan unos $27,000 al mes. La meta del primer año es 95%; la siguiente, 97%.")}
  <h3>Qué hace que un socio se quede</h3>
  <div class="two">
{fig("Venir dos veces por semana desde el inicio", "Meses de permanencia según asistencia en las primeras 12 semanas", bars([
 ("2 o más visitas por semana", 21.9, "21.9"), ("Menos de 1 por semana", 11.4, "11.4", False)]),
     "HFA, Global Retention Report 2026: 12.4 millones de membresías en 38 países, leído por cobertura de prensa. Es una asociación, no prueba de causa.")}
{fig("Que alguien del equipo hable con él", "Cuánto sube la probabilidad de volver el mes siguiente, contra no hablar con nadie", bars([
 ("4 o más pláticas", 80, "+80%"), ("2 o 3 pláticas", 50, "+50%", False), ("1 plática", 20, "+20%", False)]),
     "Paul Bedford, IHRSA 2009; pláticas en visitas distintas del mismo mes. También es una asociación.")}
  </div>

  <h3>Las cinco prácticas</h3>
{fig("Lo que hacen los gimnasios que conservan a 97 de cada 100 socios al mes", "Qué activa cada práctica, quién la hace y cómo se mide", prac,
     "Basadas en el análisis de Alex Hormozi a gimnasios con 97% o más de permanencia mensual durante seis meses seguidos (The Game, ep. 358 y 113). Es experiencia con sus clientes, no un estudio independiente. Las metas son propuestas.")}
  <h4>1. Asegurar que venga</h4>
  <p>El CRM revisa la asistencia cada martes en la noche. A quien no ha venido en la semana, su coach le escribe el miércoles con un lugar ya apartado. Es más fácil decir que sí a una hora que a un «te esperamos».</p>
{fig("Se actúa a media semana, cuando todavía hay remedio", "Ejemplo: un socio que no vino lunes ni martes", sem)}
  <div class="say1"><p>«Ana, te aparté lugar el jueves a las 7. ¿Te queda o prefieres viernes?»</p></div>
  <h4>2. Platicar antes de cancelar</h4>
  <p>A quien pide cancelar se le invita a una plática de diez minutos. Sirve para encontrar qué está fallando y, muchas veces, para pasarlo a un plan que le queda mejor. Es voluntaria: si prefiere no tenerla, su cancelación queda lista ese mismo día.</p>
{fig("Casi todos los motivos tienen solución antes de cancelar", "Qué se ofrece según lo que cuenta el socio", tree)}
  <h4>3. Eventos para socios</h4>
  <p>Un evento por trimestre, un reto anual y el running club de los sábados, abierto al público. El running club es constante, cuesta poco y trae gente nueva cada semana.</p>
{fig("Cuatro encuentros de socios y un reto que se espera todo el año", "Calendario de 2027", yr,
     "Medio maratón del Día del Padre según el calendario de running.life; falta la convocatoria oficial. El Nevado de Toluca está cerrado sin fecha de reapertura desde diciembre de 2026. La alternativa por revisar es el Pico del Águila, en el Ajusco (unos 3,880 m), con guía y confirmando antes acceso y seguridad.")}
  <h4>4. Tarjetas escritas a mano</h4>
  <p>Una por socio cada trimestre, con un logro específico. El coach anota el dato en el CRM el día que lo ve; cuando toca escribir la tarjeta, el material ya está.</p>
{fig("Una tarjeta vale por el detalle", "Ejemplo", hand)}
  <h4>5. Seguimiento cada dos semanas</h4>
  <p>Un mensaje de texto para saber cómo está y cómo va con su meta. Se sistematiza el recordatorio; el mensaje siempre lo escribe una persona.</p>
{fig("El CRM recuerda y la persona escribe", "Quién hace qué en cada seguimiento", sw,
     "Pasadas 24 horas del último mensaje del socio, WhatsApp solo deja enviar plantillas aprobadas desde el CRM. Por eso el seguimiento sale del teléfono del estudio.")}
  <div class="say1"><p>«¿Cómo vas con el sueño? Me contaste que por eso empezaste.»</p></div>
{fig(f"Las cinco prácticas piden unas tres horas a la semana por cada 100 socios", "Minutos por semana, repartidos entre los coaches", cg,
     "Estimación: 2 minutos por mensaje, 20 de cada 100 socios con falta a media semana, una tarjeta de 3 minutos por socio al trimestre y 5 pláticas de 10 minutos al mes. No incluye eventos.",
     f"Suman {tot:.0f} minutos. Con la mezcla de planes propuesta, 100 socios pagan $157,000 al mes: son tres horas bien invertidas.")}

  <h3>Los primeros 90 días</h3>
{fig("Un socio nuevo recibe 14 contactos personales en 13 semanas", "Qué pasa en cada semana desde que se inscribe", mapa,
     "Cuenta mensajes, bienvenida, carta, playera, pláticas, tarjeta y evento. No cuenta las clases.",
     "La meta es llegar a 8 clases en el primer mes y sostener dos por semana hasta el día 90. En las pláticas del día 30 y del 90 se le invita a traer a alguien.")}
  <h3>Rituales</h3>
{fig("La playera negra llega antes de la renovación", "En qué semana alcanza cada meta un socio nuevo", mil,
     "Cada clase suma 12 HITs. El conteo se ve en su perfil y en la pared del estudio.")}
{ul([
 "<strong>La carta a ti mismo.</strong> En su primera semana cada socio escribe o graba una carta para quien será en un año, y también la respuesta de su yo del futuro. Con respuesta, el efecto seguía al mes (Chishima y Wilson, 2021). Se revisa a los 90 días y se abre en el reto de noviembre, justo antes de renovar.",
 "<strong>La frase de la semana</strong> aparece en pared, clase, WhatsApp y Reel: un mismo tema en entrenamiento, comida y vida.",
 "<strong>El HIT 12</strong> se hace juntos y la clase cierra con saludo.",
 "<strong>Referidos.</strong> 41% de los referidos se inscribe, contra 1 a 3% del anuncio en frío (Glofox). Se piden el día 30 y el 90, con beneficio para los dos.",
])}
  <h3>Shorts blancos y shorts negros</h3>
<figure>
  <figcaption><b>El short dice en qué punto del camino va cada quien</b><span>Ilustración de referencia, no el diseño final</span></figcaption>
  <div class="shorts">
    <div class="short">{shorts(False)}<h4>Blancos</h4><p>Para quien acaba de entrar. Todo socio nuevo empieza de blanco.</p></div>
    <div class="short">{shorts(True)}<h4>Negros</h4><p>Para los fighters: el equipo de pelea.</p></div>
  </div>
</figure>
{ul([
 "<strong>El blanco</strong> es la foto del primer día y se vende en la tienda.",
 "<strong>El negro</strong> no se vende: se entrega al entrar al equipo de pelea.",
])}
  <h3>Metas de permanencia para los coaches</h3>
  <p>El coach es quien más influye en que un socio siga viniendo. Cada socio tiene un coach responsable desde su primera clase, y parte del pago del coach depende de que su grupo se quede.</p>
{table(["Indicador", "Meta propuesta", "Por qué"], [
 ["Socios nuevos con 8 clases en su primer mes", "70%", "Dos visitas por semana al inicio casi duplican la permanencia"],
 ["Socios activos al día 90", "80%", "Es el tramo en que se forma el hábito"],
 ["Permanencia mensual de su grupo", "95%", "Es la meta del estudio, bajada a cada coach"],
 ["Seguimientos y pláticas al corriente", "100%", "Es lo único que depende por completo del coach"],
])}{ul([
 "<strong>Bono mensual:</strong> de 10 a 20% del pago se libera al cumplir las metas del grupo, no por socio individual.",
 "<strong>Bono de equipo:</strong> si el estudio completo cumple 95%, hay un bono parejo. Evita que los coaches compitan por los socios.",
 "<strong>Revisión semanal de 15 minutos:</strong> cada coach ve quién vino menos y a quién le escribe.",
 "<strong>Arranque:</strong> los primeros tres meses solo se mide. Con esos datos se fijan metas alcanzables.",
])}</section>
'''
