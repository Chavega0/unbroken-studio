from lib import *

def organico():
    wk = '<div class="wk">\n    ' + '\n    '.join(f'<div{k}><em>{d}</em><b>{t}</b>{x}</div>' for d, t, x, k in [
        ("Lun", "Frase de la semana", "Cómo se aplica en clase, comida y vida", ""),
        ("Mar", "Secuencia básica", "Tres golpes en menos de 40 segundos", ' class="on"'),
        ("Mié", "HIT del día", "Un HIT con el contador en pantalla", ' class="on"'),
        ("Jue", "El error común", "Un coach corrige a un alumno, con calma", ' class="on"'),
        ("Vie", "Mi carta", "Un socio cuenta su meta y se le sigue", ' class="on"'),
        ("Sáb", "Running club", "La salida abierta y quién llegó", ""),
        ("Dom", "Calistenia en casa", "Cinco minutos sin equipo", ""),
    ]) + '\n  </div>'
    voc = '''<div class="voc">
    <div class="inv"><h4>Cómo hablamos</h4>Redes, anuncios, clase y WhatsApp<div class="chips"><span>el sistema</span><span>inquebrantable</span><span>HIT 1, HIT 2, HIT 3</span><span>sparring opcional</span><span>hoy le ganas al de ayer</span></div></div>
    <div><h4>Cómo nos buscan</h4>Ficha de Google, títulos de la página y blog<div class="chips"><span>clases de box</span><span>muay thai</span><span>kickboxing</span><span>box para principiantes</span><span>box para niños</span><span>gimnasio en Coyoacán</span></div></div>
  </div>'''
    return f'''<section id="organico">
  <h2><span class="rd">Parte 04</span>Estrategia de contenido orgánico</h2>
  <p class="lead">El contenido enseña el sistema con gente normal: secuencias básicas, la hora por dentro y avances reales. Su trabajo es que alguien de la zona piense «yo también puedo» y escriba.</p>

  <h3>Qué funciona en Instagram</h3>
{fig("Enseñar lo básico rinde más que ser famoso", "Vistas típicas por Reel, mediana de los 12 más recientes al 21 de diciembre de 2026", bars([
 ("Muay Thai Technician", 66, "66 mil", True, "198 mil seguidores"),
 ("Viteri Boxing, en español", 30, "30 mil", True, "216 mil seguidores"),
 ("Tony Jeffries", 16, "16 mil", False, "1 millón de seguidores"),
 ("Rumble Boxing, marca", 5, "5 mil", False, "177 mil seguidores")]),
     "Revisión propia de perfiles públicos sin iniciar sesión. Muestra chica, de un solo día, y puede incluir Reels fijados.")}
{ul([
 "<strong>Lo más visto de la cuenta técnica fue lo sencillo:</strong> ejercicios de cadera para patear mejor (236 mil y 107 mil vistas). Lo menos visto, cuándo usar cada tipo de patada (2 mil).",
 "<strong>En español gana el mensaje con identidad.</strong> El Reel más visto de Viteri dice que no todos están llamados a pelear en el ring. Es el mismo mensaje del sistema.",
 "<strong>El contenido de marca de un estudio rinde poco.</strong> Los Reels de Rumble son eventos y frases; ninguno enseña nada.",
 "<strong>El muay thai en español sigue casi vacío en YouTube:</strong> los canales más grandes tienen de 24 mil a 65 mil suscriptores, contra 1.2 millones del mayor canal de box en español.",
])}
  <h3>Qué se publica</h3>
  <div class="lanes">
    <div class="lane"><h4>Se hace</h4><ul><li>Secuencias básicas, un detalle por video</li><li>Principiantes corregidos con calma</li><li>Calistenia y movilidad para casa</li><li>Motivación con una acción concreta</li></ul></div>
    <div class="lane"><h4>Se evita</h4><ul><li>Sparring duro y nocauts</li><li>Técnica avanzada y jerga sin explicar</li><li>Tono agresivo o de guerra</li><li>Solo atletas en cámara</li></ul></div>
  </div>
{fig("Tres de cada cuatro piezas enseñan, muestran la hora o cuentan un avance", "Peso de cada tema en la semana y para qué sirve", bars([
 ("Secuencias y calistenia", 30, "30%", True, "para que nos descubran"),
 ("La hora por dentro", 25, "25%", True, "para que se animen"),
 ("La gente y su avance", 20, "20%", True, "para que confíen"),
 ("Motivación y frase", 10, "10%", False, "para que los socios vuelvan"),
 ("De dónde viene el sistema", 10, "10%", False, "fundadores y Tailandia"),
 ("Eventos y planes", 5, "5%", False, "para que se inscriban")]))}
{fig("Una serie por día, para no empezar de cero cada semana", "En blanco, los cuatro Reels fijos; lo demás va en historias o carrusel", wk)}
{ul([
 "<strong>Lo que premia Instagram:</strong> tiempo de visualización, me gusta y envíos por mensaje; los envíos pesan más para llegar a quien no te sigue (Mosseri, 2025).",
 "<strong>Ritmo:</strong> 4 a 5 Reels por semana grabados en una o dos sesiones. La cuenta promedio publica 1.3.",
 "<strong>Forma:</strong> subtítulos siempre, sin marcas de agua de otras apps y sin depender de hashtags; los posts con hashtags tuvieron 32% menos vistas (Metricool 2026).",
 "<strong>Imágenes:</strong> mientras se hace la sesión de fotos, el estudio se muestra con renders hechos con IA, rotulados como ilustración. Nunca se usan para mostrar socios ni resultados.",
 "<strong>Peleas:</strong> viven en las cuentas de los fundadores del estudio y del equipo. La cuenta del estudio las enlaza cuando hay una razón, no las protagoniza.",
])}
  <h3>Cómo nos encuentran en Google</h3>
{fig("Dos vocabularios, cada uno en su lugar", "Las palabras de marca dan identidad; las de búsqueda traen a quien todavía no nos conoce", voc)}
{table(["Tema", "Qué escribe la gente", "Dónde se responde"], [
 ["Cerca de mí", "clases de box en Coyoacán, muay thai Coyoacán, gimnasio cerca de mí", "Ficha de Google, inicio y página de planes"],
 ["Principiantes", "box para principiantes, qué necesito para mi primera clase de box, cómo vendarse las manos", "Blog, una entrada por pregunta"],
 ["Comparaciones", "box o muay thai, kickboxing o box, box o gimnasio", "Blog"],
 ["Beneficios", "box para el estrés, box para mujeres, calorías que quema una clase", "Blog y Reels"],
 ["Kids", "box para niños, artes marciales para niños en Coyoacán", "Página de Kids"],
])}  <p class="note">Lista de arranque: falta medir el volumen de cada búsqueda en SEMrush o Ahrefs. Se prefieren temas que sirven todo el año y no dependen de una moda.</p>
</section>
'''

def ads():
    sb = '<div class="sb">\n    ' + '\n    '.join(f'<div><div class="fr{k}">{f}</div><div class="cp"><strong>{t}</strong>{x}</div></div>' for f, t, x, k in [
        ('<em>0–2 s</em><b>¿Siempre quisiste probar box y nunca te animaste?</b><span></span>', "Gancho", "Nombra el miedo o la zona. Cara de una persona normal.", ""),
        ('<em>2–8 s</em><b>El sparring es opcional.<br>Las ganas, no.</b><span></span>', "Quita el miedo", "A tu nivel y con guantes prestados.", ""),
        ('<em>8–18 s</em><span class="hit">HIT 3 de 12</span><b>Una hora. Puños, patadas y rodillazos.</b>', "El sistema", "Grupo, coach corrigiendo y contador en pantalla.", ""),
        ('<em>18–24 s</em><b>Avalado por peleadores profesionales.</b><span></span>', "Prueba", "Quién está detrás, en una frase.", ""),
        ('<em>24–30 s</em><b>Ven y conoce el sistema inquebrantable.</b><span class="btn" style="background:#000;color:#fff">Escríbenos</span>', "Acción", "Una sola: mandar un WhatsApp.", " w"),
    ]) + '\n  </div>'

    split = '''<div class="spl" style="--g:65fr 25fr 10fr">
    <div><i style="--c:#fff;--p:65%"></i><b>65%</b><strong>Gente nueva de la zona</strong>3 a 5 km, segmentación amplia. Los cinco ángulos sin miedo.</div>
    <div><i style="--c:#9a9a9a;--p:25%"></i><b>25%</b><strong>Quien ya mostró interés</strong>Vio medio video o escribió. Primeras clases y plan anual.</div>
    <div><i style="--c:#5a5a5a;--p:10%"></i><b>10%</b><strong>Marca</strong>El mejor Reel del mes.</div>
  </div>'''

    def fila(lab, nota, vals, k=''):
        return f'<tr{f" class={chr(34)}{k}{chr(34)}" if k else ""}><th scope="row">{lab}{f"<small>{nota}</small>" if nota else ""}</th>' + ''.join(f'<td{" class=" + chr(34) + "m" + chr(34) if n == 1 else ""}>{v}</td>' for n, v in enumerate(vals)) + '</tr>'
    tres = ('<table class="esc" aria-label="Tres escenarios de costo por lead, conversión y costo por socio">\n    <thead><tr><td></td>'
            + ''.join(f'<th scope="col"{" class=" + chr(34) + "m" + chr(34) if n == 1 else ""}><i style="--c:{e["col"]}"></i>{e["n"]}</th>' for n, e in enumerate(ESC)) + '</tr></thead>\n    <tbody>\n    '
            + '\n    '.join([
                fila("Costo por lead", "cada persona que escribe", [money(e['cpl']) for e in ESC]),
                fila("Costo por primera clase", "cada persona que llega", [money(e['clase']) for e in ESC]),
                fila("Conversión", "leads que se inscriben", [pct(e['conv']) for e in ESC]),
                fila("Costo por socio", "solo anuncios", [money(e['cac']) for e in ESC], 'big'),
                fila("Socios al mes con $6,000", "", [e['s6'] for e in ESC]),
                fila("Socios al mes con $10,000", "", [e['s10'] for e in ESC]),
                fila("Queda del primer pago", f"fundador, {money(PRIMER_F)}", [signo(e['q_m']) for e in ESC]),
                fila("Queda si paga el año", f"Élite, {money(ANUAL)}", [signo(e['q_a']) for e in ESC]),
                fila("Para qué se usa", "", ["Calcular el dinero de enero y febrero", "Fijar las metas de este plan", "Saber hasta dónde se puede llegar"], 'use'),
            ]) + '\n    </tbody>\n  </table>')

    def panel(tit, mx_, esc, filas, f):
        """esc: valores de los escenarios; filas: (etiqueta, fuente, desde, hasta, texto, es de la ciudad)"""
        P = lambda v: f'{v/mx_*100:.1f}%'
        lin = ''.join(f'<s style="--x:{P(v)}"></s>' for v in esc)
        o = [f'<h4>{tit}</h4>', '<div class="sc"><span>Escenarios del plan</span><div class="t">' + ''.join(f'<i style="--x:{P(v)};--c:{e["col"]}"></i><em class="{k}" style="--x:{P(v)}">{f(v)}</em>' for v, e, k in zip(esc, ESC, ('', 'r' if esc[2] < esc[1] else '', 'l' if esc[2] < esc[1] else ''))) + '</div><b></b></div>']
        for lab, src, a, z, tx, loc in filas:
            w = f'--x:{P(a)};--w:{(z-a)/mx_*100:.1f}%' if z > a else f'--x:calc({P(a)} - 3px);--w:6px'
            o.append(f'<div{" class=" + chr(34) + "loc" + chr(34) if loc else ""}><span>{lab}<small>{src}</small></span><div class="t">{lin}<u style="{w}"></u></div><b>{tx}</b></div>')
        return '\n    '.join(o)
    rng = ('<div class="leg">' + ''.join(f'<span><i class="rd2" style="--c:{e["col"]}"></i>{e["n"]}</span>' for e in ESC) + '<span><i class="ba"></i>Publicado para la ciudad</span><span><i class="ba" style="--c:#5a5a5a"></i>México y otros países</span></div>\n  <div class="rng">\n    '
           + panel("Costo por lead", 400, [e['cpl'] for e in ESC], [
               ("Gimnasios y estudios, CDMX", "Marketboost, 2.º trimestre de 2026", 60, 140, "$60–140", True),
               ("Gimnasio local, radio de 5 km", "MHA Consulting", 25, 60, "$25–60", False),
               ("Formulario, todos los giros", "Baitana, 2026", 50, 250, "$50–250", False),
               ("Lead de membresía de gimnasio", "Shortway", 150, 400, "$150–400", False),
           ], lambda v: f'${v}') + '\n    '
           + panel("Conversión de lead a socio", 25, [e['conv'] * 100 for e in ESC], [
               ("Leads de anuncio, México", "Klasius", 12, 22, "12–22%", False),
               ("La mayoría de los gimnasios", "Glofox", 10, 15, "10–15%", False),
               ("Más de 7,000 gimnasios", "Two-Brain, cálculo propio", 12.2, 12.2, "12%", False),
               ("Anuncio en frío", "Glofox", 1, 3, "1–3%", False),
           ], lambda v: f'{v:.0f}%') + '\n    '
           + panel("Costo por socio", 2800, [e['cac'] for e in ESC], [
               ("Estudios con anuncios, CDMX", "Klasius", 850, 2800, "$850–2,800", True),
               ("Gimnasios, México", "Fitma", 500, 2000, "$500–2,000", False),
               ("Gimnasios, México", "Shortway", 500, 1500, "$500–1,500", False),
               ("Gimnasios, México", "Gym&amp;i, 2026", 300, 800, "$300–800", False),
           ], lambda v: f'${v:,}') + '\n  </div>')

    zon = '''<div class="lanes zf">
    <div class="lane"><h4>↓ Abarata</h4><ul>
      <li><strong>Hay poca competencia directa.</strong> A menos de 5 km ningún estudio tiene el striking como centro; Eleva ofrece box entre otras cuatro disciplinas.</li>
      <li><strong>El ingreso.</strong> Los hogares de Coyoacán ganan 49% más que el promedio nacional.</li>
      <li><strong>Hay público cerca.</strong> Unas 320 mil personas viven a menos de 3 km; el Tren Ligero y tres universidades quedan a menos de 2 km.</li>
    </ul></div>
    <div class="lane"><h4>↑ Encarece</h4><ul>
      <li><strong>Verse como academia.</strong> Junto a una de $570 a $1,000, $1,799 parece caro; junto a un estudio de $2,500 o más, no. El anuncio enseña sala, coach y grupo.</li>
      <li><strong>La marca nueva.</strong> Aún no hay reseñas. Se le pide una a cada fundador en su primera semana.</li>
      <li><strong>Enero.</strong> Todos los gimnasios se anuncian a la vez. Se arranca con $6,000 y se sube al encontrar el anuncio ganador.</li>
    </ul></div>
  </div>'''

    emb = trio([(l, [e['gente'][n] for e in ESC]) for n, l in enumerate(("Se les contacta", "Agendan clase", "Llegan a la clase", "Se inscriben"))], 100)

    cpl, conv = (80, 110, 150, 200), (.08, .11, .14, .17, .20)
    marca = {(e['cpl'], e['conv']): e['n'].lower() for e in ESC}
    def cell(c, r):
        v = c / r
        k = 'on' if v <= 800 else ('mid' if v <= 1000 else '')
        esc = marca.get((c, r))
        return (k + (' rg' if esc else ''), f"{v:,.0f}", f"Con leads de ${c} y {r*100:.0f}% de conversión, cada socio cuesta {money(v)}" + (f". Escenario {esc}" if esc else ''))
    heat = mx(["Costo por lead"] + [f"{r*100:.0f}%" for r in conv], [(money(c), "", [cell(c, r) for r in conv]) for c in cpl], first='22%', label='Costo por socio según costo por lead y conversión')
    heat = '<div class="leg"><span><i></i>Meta: hasta $800</span><span><i style="--c:#6a6a6a"></i>Aceptable: hasta $1,000</span><span><i style="--c:#1b1b1b;--b:#444"></i>Hay que corregir</span><span><i class="rgk"></i>Los tres escenarios</span></div>\n  <p style="margin:0 0 8px;font-size:13px;color:#9a9a9a;text-align:right">Conversión de lead a socio</p>\n  ' + heat

    stp = '''<div class="stp">
    <div><i style="--h:72px;--c:#4a4a4a">$6,000 a $10,000</i><b>Apertura</b><span>Encontrar el anuncio ganador y el costo real por socio.</span></div>
    <div><i style="--h:108px;--c:#8a8a8a;--t:#000">$15,000</i><b>Al llegar a 50 socios</b><span>Las mensualidades ya pagan los anuncios.</span></div>
    <div><i style="--h:180px;--c:#fff;--t:#000">$20,000 a $25,000</i><b>Al llegar a 80 socios</b><span>Llenar las horas que sigan con lugares.</span></div>
  </div>'''

    def mes50(n):
        m = 1
        while activos(n, .95, m) < 50: m += 1
        return m
    cinc = '<div class="bars">\n    ' + '\n    '.join(f'<div><span>{e["n"]}<small>{e["s10"]} socios al mes</small></span><i style="--w:{mes50(e["s10"])/mes50(ESC[0]["s10"])*100:.1f}%;background:{e["col"]}"></i><b>mes {mes50(e["s10"])}</b></div>' for e in ESC) + '\n  </div>'

    X = lambda v: f'{v/2600*100:.2f}%'
    gau = f'''<div class="gau">
    {"".join(f'<s style="--x:{X(e["cac"])};--c:{e["col"]}"></s>' for e in ESC)}
    <div class="pin l" style="--x:{X(400)}"><span>Optimista</span> <span>$400</span></div><div class="pin" style="--x:{X(800)}"><span>Moderado</span> <span>$800</span></div><div class="pin r"><span>Conservador</span> <span>$2,500</span></div>
    <div><i style="--c:#fff"></i><b>Menos de $1,000</b>Se sube al siguiente escalón cuando se cumple la meta de socios.</div>
    <div><i style="--c:#8a8a8a"></i><b>$1,000 a $1,799</b>Se mantiene el gasto y se arregla el paso más débil.</div>
    <div><i style="--c:#3f3f3f"></i><b>Más de $1,799</b>El primer mes es parte de la prueba. Si el segundo sigue igual, se detiene y se revisan respuesta, guion y oferta.</div>
  </div>'''

    return f'''<section id="ads">
  <h2><span class="rd">Parte 05</span>Estrategia de ads</h2>
  <p class="lead">El anuncio vende la primera visita y el plan anual se vende en persona. El trabajo de la pauta es quitar el miedo y traer a alguien de la zona a conocer el sistema.</p>

  <h3>El miedo que hay que quitar</h3>
  <div class="kpis">
    <div class="kpi"><b>50%</b><span>de quienes no van a un gimnasio dicen que les intimida entrenar frente a otros</span><small>Encuesta en EE. UU., 2019</small></div>
    <div class="kpi"><b>28%</b><span>de las mujeres se siente intimidada en el gimnasio, contra 16% de los hombres</span><small>Encuesta de proveedor, 2026</small></div>
    <div class="kpi"><b>−31%</b><span>costo por clic de la línea que quitaba una barrera en la prueba de Title Boxing</span><small>Caso publicado, 2023</small></div>
    <div class="kpi"><b>−24%</b><span>costo por lead de los anuncios que abren WhatsApp frente a otros formatos</span><small>Dato de Meta, vía terceros</small></div>
  </div>
  <p class="note">Son datos de otros mercados y de proveedores. Sirven para decidir qué probar primero, no como promesa.</p>

  <h3>Cómo es un anuncio del sistema</h3>
{fig("Cinco momentos en 30 segundos", "Guion gráfico de un video vertical", sb)}
  <div class="ad">
    <div><em>Público</em><span>Mujeres y hombres de 22 a 45 años a 3–5 km del local, segmentación amplia</span></div>
    <div><em>Voz, 2–8 s</em><span><b>«Ven y conoce el sistema inquebrantable: una hora, doce HITs, puños, patadas y rodillazos. El sparring es opcional. Las ganas, no.»</b></span></div>
    <div><em>Imagen, 8–18 s</em><span>Una alumna en su HIT 3, el coach le acomoda la guardia, risas, contador en pantalla</span></div>
    <div><em>Voz, 18–24 s</em><span>«Lo avalan peleadores profesionales. Lo entrena gente como tú.»</span></div>
    <div><em>Texto del anuncio</em><span>12 HITs, 60 minutos, a tu nivel. Te prestamos guantes. Abrimos en enero en División del Norte, Coyoacán.</span></div>
    <div><em>Botón</em><span>Enviar mensaje de WhatsApp</span></div>
  </div>
  <p><strong>Otros ángulos para la primera tanda:</strong> «Una hora para ti» (tiempo) · «Mi primera clase» contada por una alumna · un fundador del estudio explica el sistema a cámara · «Vecino de Coyoacán: abrimos en División del Norte».</p>

  <h3>A quién se le enseña qué</h3>
{fig("Dos de cada tres pesos van a gente nueva de la zona", "Reparto del presupuesto entre campañas", split)}
  <p>El plan anual («Paga 10 meses, entrena 12») se anuncia solo a quien ya mostró interés. A quien no nos conoce se le invita a una clase.</p>

  <h3>Cuánto cuesta un socio: tres escenarios</h3>
  <p>Antes del primer anuncio nadie sabe el costo exacto. Sí se puede acotar con lo que reportan otros gimnasios del país y de la ciudad, y decidir desde hoy qué se hace en cada caso.</p>
{fig("Traer un socio puede costar $400, $800 o $2,500", "Escenarios para el estudio en Coyoacán; el moderado es el de este plan", tres,
     "Lo que queda es después de anuncio, comisión de venta y comisión de cobro; falta restar guantes, playera y operación. Los costos van redondeados (el moderado da $786) y Meta cobra IVA aparte. Los 12 meses son la mediana de un estudio boutique (HFA 2026).",
     f"En el conservador, el anuncio se paga con la segunda mensualidad del socio. Si se queda 12 meses paga {money(12*MENS)}, más de ocho veces lo que costó traerlo. El riesgo es la velocidad: 4 socios al mes.")}
{fig("En la ciudad, un lead de gimnasio cuesta de $60 a $140 y un socio, de $850 a $2,800", "Lo que se publica, contra los tres escenarios del plan", rng,
     "Cifras de agencias y proveedores, no de estudios independientes; varias no coinciden entre sí. Two-Brain: de 420 leads al año, 84 llegan a una plática y se inscribe 60.9% de ellos.")}
{ul([
 "<strong>Costo por lead.</strong> El moderado, $110, va un poco arriba de la mitad del rango de la ciudad. El conservador, $200, es el tope de la ciudad más el sobreprecio de enero: en Estados Unidos ese mes cuesta de 35 a 55% más que el promedio del año.",
 "<strong>Conversión.</strong> El moderado, 14%, cae en lo que reporta la mayoría de los gimnasios. El conservador, 8%, supone una marca que todavía no tiene reseñas.",
 "<strong>Costo por socio.</strong> El moderado, $800, queda apenas abajo del rango publicado para la ciudad. Se alcanza, pero hay que ganárselo contestando en cinco minutos y con una buena primera clase.",
])}
{fig("La zona ayuda; ser nuevos y abrir en enero encarece", "Qué mueve el costo de un socio alrededor del estudio", zon)}
{fig("De 8 a 20 inscritos por cada 100 leads, según cómo se les atiende", "De cada 100 personas que escriben, cuántas avanzan", emb,
     "Conservador: 60% contactado, 55% agenda, 60% llega, 40% se inscribe. Moderado: 70, 60, 65 y 50%. Optimista: 85, 68, 70 y 50%. Supuestos propios.",
     "El costo por lead lo pone el mercado. Estos cuatro pasos los controla el equipo: contestar en cinco minutos, recordar la cita y ofrecer un plan al terminar la clase.")}
{fig("Un lead de $200 bien atendido cuesta lo mismo que uno de $80 mal atendido", "Costo por socio nuevo, en pesos", heat)}
{ul([
 "<strong>El dinero se calcula con el conservador.</strong> Con $6,000 en enero y $10,000 en febrero son 6 socios por anuncios en los dos meses. Todo lo que pase de ahí es a favor.",
 "<strong>Las metas se fijan con el moderado.</strong> Es el que usan todas las cuentas de este plan.",
 "<strong>Al optimista se llega atendiendo mejor,</strong> no gastando más.",
 "<strong>El primer mes da la primera señal,</strong> con 30 a 90 leads. A los 60 días los supuestos se cambian por datos propios.",
])}  <h3>Presupuesto</h3>
{fig("El presupuesto sube con los socios", "Inversión mensual en anuncios por etapa", stp,
     f"Con {money(MIX)} de ingreso promedio por socio, 50 socios dan unos {money(round(50*MIX, -2))} al mes, y 20% son unos {money(round(10*MIX, -2))}.",
     "Regla: los anuncios no pasan de 20% del ingreso mensual por membresías, y solo se sube si el costo por socio está debajo de $1,000.")}
{fig("Solo con anuncios, el conservador junta 50 socios hasta el mes 20", "Mes en que se llega a 50 socios activos con $10,000 al mes", cinc,
     "Cálculo propio con 95% de permanencia mensual. Son socios traídos por anuncios; los demás canales se suman aparte.",
     "Por eso los primeros 50 no se dejan a los anuncios: 32 salen de contactos, evento, referidos y fachada (parte 6).")}
  <h3>Cómo se prueba</h3>
{fig("Cuatro semanas para encontrar el anuncio que trae socios", "Prueba A/B del primer mes", flow([
 ("Semana 1 y 2", "Tres anuncios, uno por ángulo, a un solo público de 22 a 45 años a 4 km. La mitad del presupuesto."),
 ("Regla de corte", "Se apaga el que gasta $500 sin leads o cuesta el doble del promedio."),
 ("Semana 3 y 4", "El mejor, más dos variantes de su primer segundo. La otra mitad."),
 ("Mes 2", "Se prueba la oferta: clase gratis contra clase de $150. Gana la que trae más socios."),
]))}
{ul([
 "<strong>Una sola campaña</strong> con presupuesto compartido. Con este monto, dividir en varios públicos deja a cada uno sin datos.",
 "<strong>Cada anuncio recibe de $1,000 a $1,700</strong> en la primera quincena: de 9 a 15 leads en el moderado y de 5 a 8 en el conservador. Alcanza para descartar lo que no sirve.",
 "<strong>Destino:</strong> WhatsApp, con las cuatro preguntas del ICP en la conversación.",
 "<strong>Se mide hasta la inscripción.</strong> Cada lead llega al CRM con el anuncio que lo trajo.",
])}
{fig("El costo por socio decide qué se hace con el presupuesto", "Se revisa cada mes", gau, "", "El tope es una mensualidad por socio nuevo.")}
{ul([
 "Los anuncios se renuevan cada 30 a 45 días, con seis a ocho conceptos en el año.",
 "Legal: el anuncio no puede insinuar que conoce el peso o la salud de quien lo ve (Meta), y las promociones llevan vigencia y condiciones claras (LFPC).",
])}</section>
'''
