from lib import *

def resumen():
    eq = f'''<div class="eq">
    <div><b>12</b>socios nuevos al mes<small>Contenido y ads, partes 4 y 5</small></div><span>×</span>
    <div><b>$1,800</b>al mes por socio<small>Oferta y ventas, partes 3 y 6</small></div><span>×</span>
    <div><b>20</b>meses que se queda<small>Customer Experience, parte 7</small></div><span>=</span>
    <div class="res"><b>$432,000</b>deja cada grupo de 12 que entra<small>Ingreso, antes de costos</small></div>
  </div>'''
    return f'''<section id="resumen">
  <h2><span class="rd">Resumen</span>El plan en una página</h2>
  <p class="lead">Unbroken Studio vende un sistema: una hora de box, muay thai, kickboxing y acondicionamiento, avalada por peleadores profesionales y con sparring opcional. El plan trae a la gente de la zona a conocerlo, la inscribe de preferencia por un año y la acompaña para que se quede.</p>
{fig("Tres cosas mueven el ingreso, y se multiplican", "Escenario moderado con $10,000 de anuncios al mes", eq,
     "Cálculo: $800 de anuncios por socio nuevo y 95% de permanencia mensual, que equivale a 20 meses en promedio. Los 20 meses son la meta. Con los 12 meses que la HFA reporta como mediana de un estudio boutique, el mismo grupo deja $259,200. Con el mismo dinero, el escenario conservador trae 4 socios al mes y el optimista 25 (parte 5).")}
  <p>Con el mismo gasto en anuncios, pasar de 95% a 97% de permanencia mensual sube esos $432,000 a $720,000. Equivale a traer ocho socios más cada mes. Por eso la parte 7 recibe tanta atención como los anuncios.</p>

  <h3>Las cinco reglas</h3>
{ol([
 f"<strong>El plan anual se ofrece primero.</strong> Élite cuesta {money(ANUAL)} y deja {money(queda_a)} después de anuncio, comisión de venta y comisión de cobro. Con eso se pagan los anuncios de 17 socios más. Lo que deja una mensualidad de fundador alcanza para uno.",
 "<strong>Todo mensaje se contesta en cinco minutos.</strong> Es la mejora más barata del embudo y la que más inscripciones agrega.",
 "<strong>Ocho clases en el primer mes.</strong> Quien entrena dos veces por semana al inicio se queda casi el doble de tiempo.",
 "<strong>Cada dos semanas, una persona le escribe a cada socio.</strong> El CRM avisa a quién le toca; el mensaje lo escribe alguien que lo conoce.",
 "<strong>Se miden el costo por socio y la permanencia.</strong> Un anuncio con muchos likes que no trae socios se apaga.",
])}
  <h3>En qué se apoya</h3>
  <div class="kpis">
    <div class="kpi"><b>0</b><span>estudios a 4 km anuncian un programa de striking para principiantes</span><small>Estudio de competencia, dic 2026</small></div>
    <div class="kpi"><b>52%</b><span>de quienes dejan el ejercicio lo dejan por falta de tiempo; 2.7% por dinero</span><small>INEGI MOPRADEF 2024</small></div>
    <div class="kpi"><b>21.9</b><span>meses se queda quien entrena 2 o más veces por semana en sus primeras 12 semanas</span><small>HFA 2026, global</small></div>
    <div class="kpi"><b>41%</b><span>de los referidos se inscribe, contra 1 a 3% del anuncio en frío</span><small>Glofox 2025</small></div>
  </div>
  <p>El plan tiene ocho partes que se alimentan entre sí. Las partes 2 a 7 se ajustan cada mes con lo que aprende la parte 8.</p>
  <nav class="toc" aria-label="Partes del plan">
    <a href="#mercado"><b>1</b>Mercado</a><a href="#cliente"><b>2</b>Cliente y segmentación</a><a href="#marca"><b>3</b>Marca, posicionamiento y oferta</a><a href="#organico"><b>4</b>Contenido orgánico</a>
    <a href="#ads"><b>5</b>Estrategia de ads</a><a href="#ventas"><b>6</b>Ventas y CRM</a><a href="#experiencia"><b>7</b>Customer Experience</a><a href="#datos"><b>8</b>Datos e IA</a>
  </nav>
  <p class="note">Cada cifra dice de dónde viene. Lo marcado como meta, supuesto o estimación es cálculo propio y se sustituye con datos del estudio en cuanto existan.</p>
</section>
'''

def mercado():
    zona = '''<div class="zone">
    <svg viewBox="0 0 240 240" role="img" aria-label="Tres anillos alrededor del local: 1, 3 y 5 kilómetros">
      <circle cx="120" cy="120" r="116" fill="#141414" stroke="#3a3a3a"/><circle cx="120" cy="120" r="70" fill="#1f1f1f" stroke="#5a5a5a"/><circle cx="120" cy="120" r="24" fill="#fff"/>
      <text x="120" y="125" text-anchor="middle" font-size="13" font-weight="800" style="fill:#000">UBKN</text>
      <text x="120" y="164" text-anchor="middle" font-size="13">1 km</text><text x="120" y="184" text-anchor="middle" font-size="13" class="h">3 km</text><text x="120" y="229" text-anchor="middle" font-size="13" class="m">5 km</text>
    </svg>
    <dl><div><dt>A menos de 1 km</dt><dd>~36 mil</dd></div><div><dt>A menos de 3 km</dt><dd>~320 mil</dd></div><div><dt>A menos de 5 km</dt><dd>~890 mil</dd></div></dl>
  </div>'''
    def d(lab, x, tx, w=None, sm=''):
        k = f'<u style="--x:{x/5*100:.0f}%;--w:{w/5*100:.0f}%"></u>' if w else f'<i class="w" style="--x:{x/5*100:.0f}%"></i>'
        return f'<div><span>{lab}{f"<small>{sm}</small>" if sm else ""}</span><div class="trk">{k}</div><b>{tx}</b></div>'
    dist = '<div class="dots">\n    ' + '\n    '.join([
        d("HMG Hospital Coyoacán", .2, "200 m"),
        d("Tren Ligero", .35, "350 m", sm="La Virgen y Xotepingo"),
        d("Metro Tasqueña", 1.6, "1.6 km", sm="y terminal de autobuses"),
        d("Tres universidades", 1.6, "1.6 a 2 km", .4, "Latina, UNID y UVM"),
        d("Naval e ISSSTE Churubusco", 1.9, "1.9 km", sm="hospitales"),
        d("Estadio Banorte", 3, "3 km"),
        d("Galerías Coapa y Gran Sur", 3.6, "3.6 km"),
        d("Ciudad Universitaria", 3.4, "3.4 a 4.9 km", 1.5),
    ]) + '\n  </div>\n  <div class="axis"><div><span>Local</span><span>5 km</span></div></div>'

    def act(lab, a, b):
        return (f'<div><span>{lab}</span><div class="trk"><u style="--x:{a/60*100:.1f}%;--w:{(b-a)/60*100:.1f}%"></u><i style="--x:{a/60*100:.1f}%"></i><i class="w" style="--x:{b/60*100:.1f}%"></i></div><b>{b}%</b></div>')
    activos_f = ('<div class="leg"><span><i style="--c:#8a8a8a"></i>2023</span><span><i></i>2025</span></div>\n  <div class="dots">\n    '
                 + act("Mujeres <small>desde 34.0%</small>", 34.0, 40.7) + '\n    ' + act("Hombres <small>desde 46.5%</small>", 46.5, 49.1)
                 + '\n  </div>\n  <div class="axis"><div><span>0%</span><span>60%</span></div></div>')

    M = 2600
    def c(lab, sm, x, tx, w=None, us=False):
        if isinstance(x, tuple):
            k = ''.join(f'<i class="w" style="--x:{v/M*100:.1f}%"></i>' for v in x)
        elif w: k = f'<u style="--x:{x/M*100:.1f}%;--w:{w/M*100:.1f}%"></u>'
        else: k = f'<i style="--x:{x/M*100:.1f}%"></i>'
        return f'<div><span{" class=\"us\"" if us else ""}>{lab}<small>{sm}</small></span><div class="trk" style="--a:{1300/M*100:.1f}%;--z:{1800/M*100:.1f}%">{k}</div><b>{tx}</b></div>'
    comp = '<div class="dots">\n    ' + '\n    '.join([
        c("Smart Fit", "misma avenida, 1.8 km", 299, "$299–599", 300),
        c("OK Muay Thai Gym", "1 a 1.5 km, Wellhub", 570, "$570"),
        c("Chilango Box", "2 a 3 km, Wellhub", 570, "$570"),
        c("Coyoacán Boxing", "2 a 3 km", 800, "$800"),
        c("Galaxy Fitness", "3 km, plan de box", 899, "$899"),
        c("Soul Punch Club", "3.5 a 4 km, Wellhub", 1000, "$1,000"),
        c("TOA MMA", "4 km, Wellhub", 1000, "$1,000"),
        c("Anytime Fitness", "Coyoacán, sin medir", 1197, "$1,197"),
        c("Unbroken", "2x1 y Kids, Élite, Comercial", (1300, 1500, 1800), "$1,300–1,800", us=True),
        c("La Vieja Guardia Coapa", "4 km, Wellhub", 2400, "$2,400"),
    ]) + f'\n  </div>\n  <div class="axis"><div><span>$0</span><span>{money(M)}</span></div></div>'

    on, off, na = ('on', vh('abre')), ('', vh('cierra')), ('na', '?')
    horas = mx([""] + [f'<span class="w">{a}</span><span class="n" aria-hidden="true">{b}</span>' for a, b in (("Mañana", "Mañ."), ("Mediodía", "Med."), ("Noche", "Noc."), ("Sábado", "Sáb."), ("Domingo", "Dom."))], [
        ("Chilango Box", "box y acondi&shy;cionamiento", [on, on, on, on, off]),
        ("TOA MMA", "muay thai y jiu-jitsu", [on, on, on, off, off]),
        ("OK Muay Thai Gym", "muay thai, adultos y niños", [on, off, on, on, off]),
        ("Coyoacán Boxing", "box, prueba gratis", [on, off, on, on, off]),
        ("La Vieja Guardia Coapa", "box, funcional y cafetería", [on, off, on, na, na]),
        ("Soul Punch Club", "muay thai, HIIT y box", [na, na, na, off, off]),
    ], first='38%', label='Horario de seis competidores por franja')
    horas = '<div class="leg"><span><i></i>Abre</span><span><i style="--c:#1b1b1b;--b:#444"></i>Cierra</span><span><i style="--c:transparent;--b:#777"></i>? Sin dato</span></div>\n  ' + horas

    R = 3800
    def g(lab, a, b, tx, em=False):
        return f'<div><span{" class=\"us\"" if em else ""}>{lab}</span><div class="trk" style="--a:{1300/R*100:.1f}%;--z:{1800/R*100:.1f}%"><u style="--x:{a/R*100:.1f}%;--w:{(b-a)/R*100:.1f}%{";background:#fff" if em else ""}"></u></div><b>{tx}</b></div>'
    ciudad = '<div class="dots">\n    ' + '\n    '.join([
        g("Gimnasio de bajo costo", 299, 599, "$299–599"),
        g("Academia de striking", 650, 1500, "$650–1,500"),
        g("Gimnasio medio", 700, 1700, "$700–1,700"),
        g("CrossFit ilimitado", 800, 2000, "$800–2,000"),
        g("Unbroken", 1300, 1800, "$1,300–1,800", True),
        g("Boutique ilimitado", 1500, 3600, "$1,500–3,600"),
    ]) + '\n  </div>'

    return f'''<section id="mercado">
  <h2><span class="rd">Parte 01</span>Mercado</h2>
  <p class="lead">La zona tiene ingreso, estudios y transporte. Lo que le falta a la gente es tiempo, y cerca del local nadie ofrece striking como clase de fitness.</p>

  <h3>Hallazgos del estudio</h3>
{ol([
 "<strong>Hay un hueco real.</strong> En 4 km ningún estudio anuncia un programa de striking para principiantes. La oferta es academia técnica o gimnasio de cadena.",
 "<strong>La zona puede pagarlo.</strong> Coyoacán es la cuarta alcaldía de la ciudad por ingreso del hogar, 49% arriba del promedio nacional.",
 "<strong>A un kilómetro conviven dos públicos.</strong> Colonias residenciales de ingreso medio y medio-alto, y colonias populares más sensibles al precio. El estudio se dirige al primero.",
 "<strong>El obstáculo es el tiempo.</strong> 52% deja el ejercicio por falta de tiempo y 15% por cansancio del trabajo; solo 2.7% por dinero.",
 "<strong>Las mujeres son el segmento que más crece.</strong> Su actividad física subió de 34.0% a 40.7% en dos años, y son 52.9% de la alcaldía.",
 "<strong>Es zona de barrio y de paso.</strong> El flujo viene del Tren Ligero, de hospitales y de universidades. Las horas fuertes serán temprano y de 6 a 9 de la noche.",
 "<strong>La competencia cercana deja libres mediodía y domingo</strong>, y ninguna le habla a la principiante.",
 "<strong>El box fitness de franquicia está en retirada.</strong> 9Round, Rumble y Title Boxing se encogieron. La categoría está libre en la ciudad, pero el formato solo no sostiene el negocio.",
])}
  <h3>La zona</h3>
{fig("Cerca de 320 mil personas viven a menos de 3 km", "Población estimada por anillo alrededor del local", zona,
     "Estimación propia con la densidad promedio de Coyoacán; es orden de magnitud. No hay datos oficiales por colonia.")}
{fig("El hospital, el Tren Ligero y tres universidades quedan a menos de 2 km", "Distancia en línea recta desde el local", dist,
     "Distancias sobre OpenStreetMap. El Tren Ligero se renovó en mayo de 2026 y llegó a 145 mil usuarios en un día. Junto al local, en División del Norte 3406, se entrega un edificio residencial hacia julio de 2027.")}
{table(["Público a 1–2 km", "Colonias", "Señales"], [
 ["Residencial medio y medio-alto", "Xotepingo, Ciudad Jardín, Residencial Coyoacán, Avante, El Rosario, Educación, Atlántida, El Rosedal, Campestre Churubusco", "Departamentos anunciados en $4.1 a $5.3 millones; rentas de $10,000 a $27,500 al mes"],
 ["Popular y unidades habitacionales", "La Candelaria, San Pablo Tepetlapa, Díaz Ordaz, Ajusco, Santo Domingo, Santa Úrsula, CTM Culhuacán", "Alta densidad; el sustituto natural es el gimnasio de $299 a $599"],
])}  <p class="note">Precios pedidos en portales inmobiliarios, diciembre de 2026. No hay nivel socioeconómico publicado por colonia: la clasificación es una lectura a partir de esos precios.</p>
{fig("Coyoacán gana 49% más que el promedio nacional", "Ingreso promedio del hogar por trimestre, en pesos", bars([
 ("Benito Juárez", 176661, "$176,661", False), ("Coyoacán", 116197, "$116,197"), ("Tlalpan", 107473, "$107,473", False), ("Promedio nacional", 77864, "$77,864", False)]),
     "INEGI, ingreso corriente por municipio 2024. 34% de los mayores de 15 años en Coyoacán tiene licenciatura (Censo 2020).")}
  <div class="kpis">
    <div class="kpi"><b>614 mil</b><span>habitantes en Coyoacán; 52.9% mujeres</span><small>Censo 2020</small></div>
    <div class="kpi"><b>95 mil</b><span>personas de 20 a 29 años, el grupo de edad más grande</span><small>Censo 2020</small></div>
    <div class="kpi"><b>42%</b><span>de los hogares tiene jefatura femenina</span><small>Censo 2020</small></div>
    <div class="kpi"><b>40 min</b><span>de traslado promedio al trabajo; 45.7% se mueve en auto</span><small>Censo 2020</small></div>
  </div>
{ul([
 "<strong>Acceso en auto:</strong> el local está sobre División del Norte, cerca del entronque con Calzada de Tlalpan. Casi la mitad de los residentes se mueve en auto, así que el estacionamiento o un convenio cercano pesa en la decisión.",
 "<strong>Días de partido:</strong> el estadio genera cierres y tráfico sobre Tlalpan; conviene cruzar el calendario de clases con el de eventos.",
])}
  <h3>La demanda</h3>
{fig("El tiempo frena a la mitad; el dinero, a casi nadie", "Por qué la gente deja de hacer ejercicio en México", bars([
 ("Falta de tiempo", 52.1, "52.1%"), ("Problemas de salud", 17.9, "17.9%", False), ("Cansancio por el trabajo", 15.2, "15.2%", False), ("Falta de dinero", 2.7, "2.7%", False)]),
     "INEGI MOPRADEF 2024, adultos en zonas urbanas.")}
{fig("Las mujeres acortaron la distancia de 12.5 a 8.4 puntos en dos años", "Adultos que hacen ejercicio en su tiempo libre, zonas urbanas", activos_f,
     "INEGI MOPRADEF 2025. Es la brecha más chica desde que se mide. Una de cada cinco mujeres adultas nunca ha hecho deporte o ejercicio.")}
{ul([
 "<strong>Se compite contra la agenda.</strong> La promesa es una hora, cerca, con hora fija y reserva.",
 "<strong>La penetración de gimnasios es baja:</strong> entre 4.5% y 7% de la población, contra más de 20% en Estados Unidos. Hay espacio para crecer.",
 "<strong>Enero es el mes.</strong> La apertura coincide con los propósitos de Año Nuevo.",
])}
  <h3>Tamaño del mercado a 3 km</h3>
{fig("De 320 mil vecinos, entre 14 y 22 mil ya pagan un gimnasio", "Del total de habitantes al mercado alcanzable", bars([
 ("Habitantes a 3 km", 320, "320 mil"), ("Adultos", 260, "260 mil"), ("Hacen ejercicio", 116, "116 mil"), ("Pagan un gimnasio", 18, "14–22 mil")], 320),
     "Estimación con densidad promedio de la alcaldía, 81.4% de adultos, 44.5% de adultos activos y penetración de gimnasios de 4.5 a 7%. Por ingreso y escolaridad, la zona probablemente está arriba del promedio.")}
  <h3>La competencia</h3>
{fig("Entre $1,200 y $2,400 no hay nadie: ahí entran los planes de Unbroken", "Precio mensual de los gimnasios a unos 4 km; la franja clara va de $1,300 a $1,800", comp,
     "El precio en Wellhub es el del plan de la plataforma que da acceso, no la mensualidad propia. Distancias aproximadas por colonia. 9Round (Mixcoac, 6 a 7 km) no publica precio. Faltan calificaciones de Google: se cierran con una visita.")}
{fig("Mediodía y domingo están casi libres", "Quién abre en cada franja", horas,
     "Horarios publicados, diciembre de 2026. Smart Fit (horario amplio) y Anytime (24 horas) no aparecen porque son gimnasios de aparatos.")}
{ul([
 "<strong>Hay tres escalones de precio en la zona:</strong> academias de $570 a $900, estudios de $1,000 y un solo jugador premium de $2,400 en Coapa.",
 "<strong>Todos venden «aprender a pelear».</strong> Ninguno comunica una experiencia de estudio ni un programa para principiantes.",
])}
{fig("En la ciudad, un estudio boutique llega a cobrar el doble", "Rango de precio mensual por tipo de gimnasio, en pesos", ciudad,
     "Listados y prensa 2024–2026; los de boutique son de 2024 y sirven como piso.")}
  <h3>El box fitness de franquicia</h3>
  <div class="kpis">
    <div class="kpi"><b>−24%</b><span>unidades de 9Round en tres años</span><small>Entrepreneur</small></div>
    <div class="kpi"><b>148 mil</b><span>dólares al año de ingreso promedio por estudio 9Round en EE. UU.</span><small>Resumen de su FDD 2024</small></div>
    <div class="kpi"><b>40 → 9</b><span>estudios 9Round en México: los de 2019 contra los localizados hoy</span><small>Expansión; Wellhub</small></div>
    <div class="kpi"><b>5</b><span>sedes de UFC Gym en México; planeaba 35</span><small>México Emprende</small></div>
  </div>
{ul([
 "<strong>9Round quitó al coach del centro.</strong> Desde 2023 empuja un formato de autoservicio 24/7 con el coach opcional, y compró una marca de clases grupales para recuperar comunidad.",
 "<strong>Sus quejas públicas son de cobros y cancelaciones</strong>, no del entrenamiento.",
 "<strong>No es solo 9Round.</strong> Rumble se vendió por 6.7 millones de dólares junto con otra marca en 2025 y Title Boxing perdió más de 50 unidades.",
 "<strong>Lo que sí funciona de su modelo:</strong> rutina estandarizada, local de 100 a 150 m², poca nómina y entrega llave en mano.",
 "<strong>Lo que las tumba:</strong> crecer más rápido de lo que una unidad demuestra ser rentable, rentas altas y poca comunidad.",
])}
  <h3>Los huecos que puede ocupar Unbroken</h3>
{ol([
 "Una hora de striking para quien empieza de cero, con sparring opcional.",
 "Una marca de estudio, con reserva, seguimiento y comunidad, a precio intermedio.",
 "Horarios de mediodía y domingo.",
 "Un programa pensado para mujeres principiantes.",
 "Clase de Kids en la tarde, cuando el estudio estaría vacío.",
 "Cobro y cancelación claros.",
])}
  <p><strong>Conclusión:</strong> hay hueco en la zona, pero el box fitness sin comunidad ya demostró que no se sostiene. La ventaja se construye en la marca y en el Customer Experience, que son las partes 3 y 7.</p>
</section>
'''
