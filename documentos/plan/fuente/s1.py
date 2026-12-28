from lib import *

# ---------- Comparativa: precios anunciados en diciembre de 2026 y ubicaciones reales ----------
LOCAL = (19.3291, -99.1424)
SEDES = [
    ("Eleva Fitness", "box entre cinco disciplinas", 19.3472, -99.1513, 0),
    ("Commando Coyoacán", "caminadora, fuerza y bici", 19.3454, -99.1694, 0),
    ("Inpeak", "funcional, afiliado a HYROX", 19.3595, -99.1585, 0),
    ("Sports Hub", "club con clases HYROX", 19.3370, -99.1988, 0),
    ("The Jab Pedregal", "box en formato de estudio", 19.3258, -99.2001, 0),
    ("The Jab Del Valle", "su otra sede", 19.3881, -99.1667, 0),
    ("Orangetheory Pedregal", "intervalos con pulso en pantalla", 19.3157, -99.2114, -6),
    ("Síclo y Commando", "bici con música, en Artz Pedregal", 19.3143, -99.2201, 7),
]
OTRAS = [(19.3534, -99.1870), (19.3697, -99.1799), (19.3815, -99.1579), (19.3491, -99.1968), (19.3809, -99.1764), (19.3949, -99.1720)]
def xy(la, lo): return (lo - LOCAL[1]) * 105.0, (la - LOCAL[0]) * 110.6

def mapa():
    C, K = 215, 22.6
    P = lambda x, y: (C + x * K, C - y * K)
    s = ['<svg viewBox="0 0 430 430" role="img" aria-label="Mapa con anillos de 3, 6 y 9 kilómetros alrededor del local. Los ocho estudios numerados quedan al norte y al poniente. Hacia Coapa e Iztapalapa no hay ninguno.">']
    for r, f, b in ((9, '#0b0b0b', '#333'), (6, '#141414', '#3f3f3f'), (3, '#1f1f1f', '#5a5a5a')):
        s.append(f'<circle cx="{C}" cy="{C}" r="{r*K:.0f}" fill="{f}" stroke="{b}"/><text class="m" x="{C+r*K-7:.0f}" y="{C+6}" text-anchor="end" font-size="16">{r} km</text>')
    for t, x, y, a in (("Del Valle", 178, 56, 'start'), ("San Ángel", 66, 140, 'middle'), ("Pedregal", 70, 292, 'middle'), ("Tlalpan", 150, 348, 'middle'), ("Coapa", 262, 318, 'middle'), ("Iztapalapa", 330, 142, 'middle')):
        s.append(f'<text class="m" x="{x}" y="{y}" text-anchor="{a}" font-size="16">{t}</text>')
    for la, lo in OTRAS:
        x, y = P(*xy(la, lo)); s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="#8a8a8a" stroke="#0e0e0e" stroke-width="2"/>')
    s.append(f'<circle cx="{C}" cy="{C}" r="11" fill="#fff" stroke="#0e0e0e" stroke-width="2"/><text class="h" x="{C}" y="{C+32}" text-anchor="middle" font-size="17" font-weight="800">UBKN</text>')
    li = []
    for i, (n, nota, la, lo, dy) in enumerate(SEDES, 1):
        x, y = xy(la, lo); px, py = P(x, y)
        s.append(f'<circle cx="{px:.1f}" cy="{py+dy:.1f}" r="12" fill="#0e0e0e" stroke="#fff" stroke-width="1.5"/><text class="h" x="{px:.1f}" y="{py+dy+5.5:.1f}" text-anchor="middle" font-size="16">{i}</text>')
        li.append(f'<li><span><b>{n}</b><small>{nota}</small></span><em>{math.hypot(x, y):.1f} km</em></li>')
    return '<div class="mapa">' + ''.join(s) + '</svg>\n    <ol class="ml">\n    ' + '\n    '.join(li) + '\n    </ol></div>'

# Ingreso trimestral del hogar (INEGI, 2024) y renta anunciada al mes (Inmuebles24, octubre de 2026)
ZONAS = [("Benito Juárez", 176661, 20519), ("Miguel Hidalgo", 155273, 27402), ("Cuauhtémoc", 130014, 29722),
         ("Coyoacán", 116197, 17876), ("Álvaro Obregón", 110893, 20525), ("Tlalpan", 107478, 14671)]
HOGAR = 116197 / 3
RENTA = 17876
QUIEN_RENTA = RENTA / .30

# Local: precio pedido por metro y capacidad con el horario de arranque
M2, TOPE = 420, .20
CLASES, LUGARES = 26, 14
CABEN = CLASES * LUGARES // 2
def socios_renta(m): return math.ceil(m * M2 / TOPE / MIX)

def resumen():
    eq = f'''<div class="eq">
    <div><b>12</b>socios nuevos al mes<small>Contenido y ads, partes 4 y 5</small></div><span>×</span>
    <div><b>{money(MENS)}</b>al mes por socio<small>Oferta y ventas, partes 3 y 6</small></div><span>×</span>
    <div><b>20</b>meses que se queda<small>Customer Experience, parte 7</small></div><span>=</span>
    <div class="res"><b>{money(12*MENS*20)}</b>deja cada grupo de 12 que entra<small>Ingreso, antes de costos</small></div>
  </div>'''
    return f'''<section id="resumen">
  <h2><span class="rd">Resumen</span>El plan en una página</h2>
  <p class="lead">Unbroken Studio busca en el striking el lugar que Commando, Síclo y HYROX tienen en lo suyo: el del estudio al que la gente quiere pertenecer. Vende un sistema: una hora de box, muay thai, kickboxing y acondicionamiento, avalada por peleadores profesionales y con sparring opcional. El plan trae a la gente de la zona a conocerlo, la inscribe de preferencia por un año y la acompaña para que se quede.</p>
{fig("Tres cosas mueven el ingreso, y se multiplican", "Escenario moderado con $10,000 de anuncios al mes", eq,
     f"Cálculo: $800 de anuncios por socio nuevo y 95% de permanencia mensual, que equivale a 20 meses en promedio. Los 20 meses son la meta. Con los 12 meses que la HFA reporta como mediana de un estudio boutique, el mismo grupo deja {money(12*MENS*12)}. Con el mismo dinero, el escenario conservador trae 4 socios al mes y el optimista 25 (parte 5).")}
  <p>Con el mismo gasto en anuncios, pasar de 95% a 97% de permanencia mensual sube esos {money(12*MENS*20)} a {money(12*valor(.97))}. Equivale a traer ocho socios más cada mes. Por eso la parte 7 recibe tanta atención como los anuncios.</p>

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
    <div class="kpi"><b>0 de 4</b><span>estudios de la comparativa a menos de 5 km tienen el striking como centro</span><small>Parte 1, dic 2026</small></div>
    <div class="kpi"><b>31%</b><span>menos cuesta Comercial que el pase más barato de un estudio de Commando, y sin límite de clases</span><small>Precios anunciados en 2026</small></div>
    <div class="kpi"><b>52%</b><span>de quienes dejan el ejercicio lo dejan por falta de tiempo; 2.7% por dinero</span><small>INEGI MOPRADEF 2024</small></div>
    <div class="kpi"><b>21.9</b><span>meses se queda quien entrena 2 o más veces por semana en sus primeras 12 semanas</span><small>HFA 2026, global</small></div>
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
    # ---------- Precios de los estudios aspiracionales ----------
    def rango(R):
        banda = f'--a:{DUO/R*100:.1f}%;--z:{MENS/R*100:.1f}%'
        def f(lab, sm, x, tx, z=None, us=False):
            if z: k = f'<u style="--x:{x/R*100:.1f}%;--w:{(z-x)/R*100:.1f}%{";background:#fff" if us else ""}"></u>'
            else: k = f'<i style="--x:{x/R*100:.1f}%"></i>'
            return f'<div><span{" class=\"us\"" if us else ""}>{lab}{f"<small>{sm}</small>" if sm else ""}</span><div class="trk" style="{banda}">{k}</div><b>{tx}</b></div>'
        eje = f'\n  </div>\n  <div class="axis"><div><span>$0</span><span>{money(R)}</span></div></div>'
        return f, eje
    e, eje = rango(5000)
    precios = '<div class="dots">\n    ' + '\n    '.join([
        e("Unbroken", "box y muay thai", DUO, f"{money(DUO)}–{MENS:,}", MENS, us=True),
        e("Sports Hub", "HYROX, 6 km", 1490, "$1,490–3,840", 3840),
        e("Be Studio", "pilates, 0.8 km", 1600, "$1,600–3,800", 3800),
        e("Eleva Fitness", "box y otras, 2.2 km", 2099, "$2,099–3,999", 3999),
        e("Orangetheory", "intervalos, 7.4 km", 2384, "$2,384–3,499", 3499),
        e("The Jab", "box, 6.1 km", 2430, "$2,430–3,000", 3000),
        e("Síclo", "bici, 8.3 km", 2520, "$2,520"),
        e("Commando", "fuerza y bici, 3.4 km", 2599, "$2,599–4,720", 4720),
        e("Inpeak", "HYROX, 3.8 km", 2650, "$2,650–3,250", 3250),
    ]) + eje

    estudios = table(["Estudio", "Qué vende", "Dónde", "Una clase", "Unas ocho clases al mes", "Plan más alto"], [
        ["Unbroken", "Box, muay thai y kickboxing", "División del Norte 3396", "La primera, gratis", f"{money(MENS)}, ilimitadas", f"{money(MENS)}, o {money(ANUAL/12)} con el anual"],
        ["Be Studio", "Pilates, yoga y barré", "El Centinela, 0.8 km", "$280", "$1,600", "$3,800, ilimitado"],
        ["Eleva Fitness", "Reformer, funcional, box, bici y pádel", "San Lucas, 2.2 km", "$350", "$2,099 por nueve", "$3,999 por 50 clases"],
        ["Commando", "Caminadora con pesas, fuerza y bici", "Miguel Ángel de Quevedo 520, 3.4 km", "$365", "$2,599 a $2,999: un estudio, 20 clases", "$4,720, todos los estudios"],
        ["Inpeak", "Funcional; afiliado a HYROX", "General Anaya, 3.8 km", "$500", "$2,650 a $2,790, hasta cuatro por semana", "$3,100 a $3,250, ilimitado"],
        ["Sports Hub", "Club deportivo con clases HYROX", "Tizapán San Ángel, 6 km", "$300", "$1,490 a $1,990, plan HYROX", "$2,790 a $3,840, con todo el club"],
        ["The Jab", "Box en formato de estudio", "Pedregal, 6.1 km; Del Valle, 7 km", "$300", "$2,430 por nueve; $2,500 ilimitadas en una sede", "$3,000, las dos sedes"],
        ["Orangetheory", "Intervalos con pulso en pantalla", "Pedregal, 7.4 km", "$500", "$2,384", "$3,499, ilimitado"],
        ["Síclo", "Bici con música", "Artz Pedregal, 8.3 km", "$335", "$2,520, de un paquete de diez", "No publica"],
    ], cls="stack par")

    # ---------- Rentas e ingresos ----------
    renta = pair([(f"{n}<small>{r/(q/3)*100:.0f}%</small>", (r, money(r)), (q / 3, money(round(q / 3, -2)))) for n, q, r in ZONAS],
                 176661 / 3, ("Renta anunciada", "Ingreso promedio del hogar"), '62px')
    peso = lambda p: (p / HOGAR * 100, f"{p/HOGAR*100:.1f}%")
    parte = bars([
        ("Smart Fit", *peso(599), False, "$599"),
        ("Academia de la zona", *peso(1000), False, "$1,000"),
        ("Unbroken, 2x1", *peso(DUO), True, money(DUO)),
        ("Unbroken, Comercial", *peso(MENS), True, money(MENS)),
        ("The Jab, una sede", *peso(2500), False, "$2,500"),
        ("Commando, un estudio", *peso(2599), False, "$2,599"),
        ("Orangetheory, ilimitado", *peso(3499), False, "$3,499"),
        ("Commando, todos", *peso(4720), False, "$4,720"),
    ])

    # ---------- La zona ----------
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
        d("Tren Ligero", .4, "350 a 450 m", sm="La Virgen y Xotepingo"),
        d("Metro Tasqueña", 1.6, "1.6 km", sm="y terminal de autobuses"),
        d("Tres universidades", 1.5, "1.5 a 1.9 km", .4, "Latina, UNID y UVM"),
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

    # ---------- Alternativas de barrio ----------
    tipos = '<div class="dots">\n    ' + '\n    '.join([
        e("Cadena de bajo costo", "Smart Fit", 299, "$299–599", 599),
        e("Academia de striking", "la zona", 570, "$570–1,000", 1000),
        e("Gimnasio medio", "Galaxy, Round 12, Anytime", 899, "$899–1,197", 1197),
        e("CrossFit", "la ciudad", 800, "$800–2,000", 2000),
        e("Unbroken", "", DUO, f"{money(DUO)}–{MENS:,}", MENS, us=True),
        e("Club deportivo", "Sports Hub, Sport City, Sports World", 1490, "$1,490–3,840", 3840),
        e("Estudio aspiracional", "los de la comparativa", 1600, "$1,600–4,720", 4720),
    ]) + eje

    on, off, na = ('on', vh('abre')), ('', vh('cierra')), ('na', '?')
    horas = mx([""] + [f'<span class="w">{a}</span><span class="n" aria-hidden="true">{b}</span>' for a, b in (("Mañana", "Mañ."), ("Mediodía", "Med."), ("Noche", "Noc."), ("Sábado", "Sáb."), ("Domingo", "Dom."))], [
        ("Unbroken", "horario de arranque, desde las 7:00", [on, off, on, on, off]),
        ("Commando Coyoacán", "desde las 5:00", [on, on, on, on, on]),
        ("Eleva Fitness", "desde las 7:00", [on, on, on, on, on]),
        ("The Jab Pedregal", "desde las 6:00", [on, off, on, on, off]),
        ("Chilango Box", "box y acondi&shy;cionamiento", [on, on, on, on, off]),
        ("TOA MMA", "muay thai y jiu-jitsu", [on, on, on, off, off]),
        ("OK Muay Thai Gym", "muay thai, adultos y niños", [on, off, on, na, off]),
        ("Coyoacán Boxing", "box, prueba gratis", [on, off, on, on, off]),
        ("La Vieja Guardia Coapa", "box, funcional y cafetería", [on, off, on, na, na]),
        ("Soul Punch Club", "muay thai, HIIT y box", [na, na, na, off, off]),
    ], first='38%', label='Horario de Unbroken y nueve estudios y academias por franja')
    horas = '<div class="leg"><span><i></i>Abre</span><span><i style="--c:#1b1b1b;--b:#444"></i>Cierra</span><span><i style="--c:transparent;--b:#777"></i>? Sin dato</span></div>\n  ' + horas

    # ---------- La renta del local ----------
    local = bars([(f"{m} m²", socios_renta(m), f"{socios_renta(m)}", True, f"{money(m*M2)} de renta") for m in (100, 150, 200, 250)])

    crece = pair([
        ("Commando<small>nov 2024 a jul 2025</small>", (11, "11"), (19, "19")),
        ("9Round en México<small>2019 a 2026</small>", (40, "40"), (9, "9")),
    ], 40, ("Antes", "Dato más reciente"), '28px')

    return f'''<section id="mercado">
  <h2><span class="rd">Parte 01</span>Mercado</h2>
  <p class="lead">La zona ya paga estudios aspiracionales: Commando abrió en Coyoacán en 2025. A menos de 5 km ninguno tiene el striking como centro, y ese es el lugar de Unbroken.</p>

  <h3>Hallazgos del estudio</h3>
{ol([
 "<strong>La zona ya paga estudios aspiracionales, y ninguno es de striking.</strong> A menos de 5 km están Commando, Eleva, con box entre cinco disciplinas, e Inpeak, afiliado a HYROX. El más parecido, The Jab, da box en Pedregal y Del Valle, a más de 6 km.",
 "<strong>Hacia Coapa e Iztapalapa no hay sede de ninguna de estas marcas.</strong> Commando, Síclo, The Jab, Orangetheory y los gimnasios HYROX quedan al poniente de Calzada de Tlalpan. Para quien vive del otro lado, Unbroken queda más cerca que cualquiera de ellas.",
 f"<strong>Unbroken entra en la parte baja del grupo.</strong> Cobra {money(MENS)} por clases ilimitadas, contra $2,500 de The Jab y $2,599 o más del pase de un estudio de Commando.",
 f"<strong>El ingreso alcanza.</strong> Coyoacán es la quinta alcaldía de la ciudad por ingreso del hogar, 49% arriba del promedio nacional. {money(MENS)} son {MENS/HOGAR*100:.1f}% de lo que gana al mes un hogar promedio.",
 "<strong>La zona se encarece.</strong> La renta anunciada de un departamento subió 16.2% en un año, el alza más alta entre las alcaldías con dato. Es señal de vecinos que pueden pagar más.",
 "<strong>El obstáculo es el tiempo.</strong> 52% deja el ejercicio por falta de tiempo y 15% por cansancio del trabajo; solo 2.7% por dinero.",
 "<strong>Las mujeres son el segmento que más crece.</strong> Su actividad física subió de 34.0% a 40.7% en dos años, y son 52.9% de la alcaldía.",
 "<strong>Es zona de barrio y de paso.</strong> El flujo viene del Tren Ligero, de hospitales y de universidades. Las horas fuertes serán temprano y de 6 a 9 de la noche.",
 f"<strong>La renta del local decide el tamaño del estudio.</strong> Cada 50 m² piden unos {50*M2/TOPE/MIX:.0f} socios más para que la renta no pase de 20% del ingreso.",
 "<strong>Crece la marca con comunidad y se encoge la franquicia.</strong> Commando pasó de 11 a 19 estudios en ocho meses; 9Round, de 40 a 9 en México.",
])}
  <h3>Con quién nos comparamos</h3>
  <p>Unbroken se mide con los estudios que la gente presume: Commando, Síclo y los gimnasios HYROX. <strong>Aspiracional quiere decir que se paga por pertenecer, además de por entrenar.</strong> Hay marca, sala, música, coach y grupo. HYROX es una carrera; en la zona se vive en los gimnasios que preparan para ella.</p>
{fig("Estas marcas quedan al norte y al poniente; hacia Coapa e Iztapalapa no hay ninguna", "Distancia en línea recta desde el local", mapa(),
     "Ubicaciones de Overture Maps, diciembre de 2026; las de Inpeak y The Jab Del Valle son aproximadas. En gris, otras sedes de Commando y Orangetheory. Be Studio, de pilates y yoga, está a 800 m y no se dibuja porque taparía el punto del local. Síclo también aparece en Altavista 147, a 6.1 km; falta confirmar que siga abierto.")}
{fig("Unbroken entra en la parte baja del grupo, y sus clases son ilimitadas", "De unas ocho clases al mes al plan más alto, en pesos; la franja clara va del 2x1 a Comercial", precios,
     "Precios anunciados en diciembre de 2026; cambian por sede y por promoción. Síclo no publica plan ilimitado para sus estudios. Commando no publica el precio de Coyoacán: el rango es el de sus demás sedes. Sports Hub e Inpeak publican dos precios para algunos planes y aquí va el rango. Los paquetes de Be Studio vienen de un directorio.")}
{estudios}{ul([
 f"<strong>Commando es la referencia.</strong> Abrió en Coyoacán en mayo de 2025, su estudio 17. Comercial cuesta {(1-MENS/2599)*100:.0f}% menos que su pase más barato de un solo estudio y {(1-MENS/2999)*100:.0f}% menos que el más caro, y no limita las clases.",
 f"<strong>The Jab es el más parecido.</strong> Enseña box en formato de estudio y cobra $2,500 por clases ilimitadas en una sede. Comercial queda {(1-MENS/2500)*100:.0f}% abajo.",
 f"<strong>Con {money(MENS)} se compran cinco clases en Commando o en Síclo.</strong> En Unbroken se entrena todo el mes. Es la comparación más fácil de contar.",
 "<strong>La costumbre de pagar un estudio ya existe.</strong> A menos de 3 km el mapa abierto lista cerca de 20 estudios de pilates, yoga y ciclismo. Be Studio, a 800 m, cobra $1,600 por ocho clases de pilates y $3,800 por el plan ilimitado.",
 f"<strong>Hay espacio hacia arriba.</strong> De {money(MENS)} a los $2,500 de The Jab quedan {money(2500-MENS)}. Usarlo depende de que la sala, el trato y los coaches se vean a la altura: en este grupo, el precio más bajo también puede leerse como que vale menos.",
 "<strong>Quien tiene Wellhub entra por menos.</strong> Esa plataforma se contrata a través de la empresa donde trabajas y abre Commando Coyoacán y Síclo por $1,300 a $1,400 al mes.",
])}
  <h3>Rentas e ingresos de la zona</h3>
  <div class="kpis">
    <div class="kpi"><b>+49%</b><span>gana un hogar de Coyoacán sobre el promedio nacional; es la quinta alcaldía de la ciudad</span><small>INEGI, 2024</small></div>
    <div class="kpi"><b>{money(RENTA)}</b><span>renta anunciada de un departamento de 65 m²</span><small>Inmuebles24, oct 2026</small></div>
    <div class="kpi"><b>+16.2%</b><span>subió esa renta en un año; en la ciudad subió 7%</span><small>Inmuebles24, oct 2026</small></div>
    <div class="kpi"><b>{money(round(QUIEN_RENTA, -2))}</b><span>gana al mes quien la paga sin pasar de 30% de su ingreso</span><small>Cálculo propio</small></div>
  </div>
{fig(f"En Coyoacán la renta equivale a {RENTA/HOGAR*100:.0f}% del ingreso de un hogar promedio", "Departamento de 65 m² e ingreso del hogar, en pesos al mes; el porcentaje es la renta entre el ingreso", renta,
     "Renta: índice de Inmuebles24, octubre de 2026, precio pedido en anuncios. Ingreso: INEGI, 2024, dividido entre tres meses. El hogar promedio no siempre renta; la comparación sirve para ver la holgura de cada alcaldía.",
     "Pesa menos que en Cuauhtémoc, Álvaro Obregón o Miguel Hidalgo, y más que en Benito Juárez y Tlalpan. The Jab, Síclo y Orangetheory ya cobran sus precios en Álvaro Obregón, donde el hogar promedio gana menos: cuenta más la colonia que la alcaldía.")}
{fig(f"Comercial se lleva {MENS/HOGAR*100:.1f}% del ingreso mensual de un hogar promedio de Coyoacán", f"Qué parte de {money(round(HOGAR, -2))} al mes cuesta cada mensualidad", parte,
     "Cálculo propio con el ingreso de INEGI y los precios anunciados.",
     f"Para el hogar que paga la renta de referencia sin pasar de 30%, Comercial es {MENS/QUIEN_RENTA*100:.1f}% y el pase de un estudio de Commando, {2599/QUIEN_RENTA*100:.1f}%.")}
{table(["Público a 1–2 km", "Colonias", "Señales"], [
 ["Residencial medio y medio-alto", "Xotepingo, Ciudad Jardín, Residencial Coyoacán, Avante, El Rosario, Educación, Atlántida, El Rosedal, Campestre Churubusco", "Departamentos anunciados en $4.1 a $5.3 millones; rentas de $10,000 a $27,500 al mes"],
 ["Popular y unidades habitacionales", "La Candelaria, San Pablo Tepetlapa, Díaz Ordaz, Ajusco, Santo Domingo, Santa Úrsula, CTM Culhuacán", "Alta densidad; el sustituto natural es el gimnasio de $299 a $599"],
])}  <p class="note">El estudio se dirige al primer público. Precios pedidos en portales inmobiliarios, diciembre de 2026. No hay nivel socioeconómico publicado por colonia: la clasificación es una lectura a partir de esos precios.</p>
  <h3>La zona</h3>
{fig("Cerca de 320 mil personas viven a menos de 3 km", "Población estimada por anillo alrededor del local", zona,
     "Estimación propia con la densidad promedio de Coyoacán; es orden de magnitud. No hay datos oficiales por colonia.")}
{fig("El hospital, el Tren Ligero y tres universidades quedan a menos de 2 km", "Distancia en línea recta desde el local", dist,
     "Distancias sobre OpenStreetMap y Overture Maps. El Tren Ligero se renovó en mayo de 2026 y llegó a 145 mil usuarios en un día. Junto al local, en División del Norte 3406, se entrega un edificio residencial hacia julio de 2027.")}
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
  <h3>Las alternativas de barrio</h3>
  <p>Son las más cercanas y las más baratas. No marcan el precio de Unbroken, pero son lo primero que alguien compara al pasar por la avenida.</p>
{fig("Unbroken queda entre el barrio y los estudios aspiracionales", "Precio mensual por tipo de gimnasio, en pesos; la franja clara va del 2x1 a Comercial", tipos,
     "Precios publicados y listados de prensa y directorios, 2026. En las academias que solo aparecen en Wellhub es el plan de la plataforma que da acceso, no la mensualidad propia. En esa misma plataforma, La Vieja Guardia Coapa pide un plan de $2,400.")}
{ul([
 "<strong>Striking hay mucho; estudio de striking, ninguno.</strong> El mapa abierto lista 28 lugares de box, muay thai o artes marciales mixtas a 4 km. Los revisados venden «aprender a pelear»; ninguno comunica una experiencia de estudio ni un programa para principiantes.",
 "<strong>Los dos más cercanos</strong> son OK Muay Thai, a 400 m, desde $570 en Wellhub, y Perro Negro, a 300 m sobre División del Norte, que no publica precio ni horario.",
])}
{fig("De los que publican horario, en domingo solo abren Commando y Eleva", "Quién abre en cada franja", horas,
     "Horarios publicados, diciembre de 2026. Smart Fit (horario amplio) y Anytime (24 horas) no aparecen porque son gimnasios de aparatos.",
     "Commando abre a las 5:00 y The Jab a las 6:00. Una clase a las 6:00 y otra en domingo son las dos horas que conviene probar primero.")}
  <h3>La renta del local y el ingreso del estudio</h3>
{fig(f"Cada 50 m² de local piden unos {50*M2/TOPE/MIX:.0f} socios más", f"Socios que hacen falta para que la renta no pase de 20% del ingreso, a {money(M2)} por m²", local,
     f"En Coyoacán se piden de $330 a $500 por m² al mes, con mediana de {money(M2)} (Spot2, diciembre de 2026); lo mismo pide una plaza sobre División del Norte a 600 m, más mantenimiento. En estudios boutique, una renta sana es de 10 a 15% del ingreso y 20% es el tope. Ingreso promedio por socio: {money(MIX)}, con la mezcla de planes de la parte 3.",
     f"El horario de arranque tiene {CLASES} clases de UBKN 12 a la semana, con {LUGARES} lugares para socios en cada una. Llenas, alcanzan para unos {CABEN} socios que vengan dos veces por semana, y eso sostiene cerca de {money(round(CABEN*MIX*TOPE, -3))} de renta: unos {CABEN*MIX*TOPE/M2:.0f} m² a ese precio. Un local más grande pide más clases, más lugares por clase o un precio de lista más alto.")}
  <h3>Marca con comunidad contra franquicia</h3>
{fig("Commando creció 73% en ocho meses; 9Round perdió tres de cada cuatro estudios", "Número de estudios", crece,
     "Commando: ACON, noviembre de 2024, y El Financiero, julio de 2025. 9Round: Expansión, 2019, y estudios localizados en Wellhub, 2026.")}
  <div class="kpis">
    <div class="kpi"><b>× 4.8</b><span>participantes de HYROX en México en una temporada: de 2,800 a más de 13,500</span><small>Crónica Puebla, 2023–24 a 2024–25</small></div>
    <div class="kpi"><b>−24%</b><span>unidades de 9Round en tres años</span><small>Entrepreneur</small></div>
    <div class="kpi"><b>148 mil</b><span>dólares al año de ingreso promedio por estudio 9Round en EE. UU.</span><small>Resumen de su FDD 2024</small></div>
    <div class="kpi"><b>5</b><span>sedes de UFC Gym en México; planeaba 35</span><small>México Emprende</small></div>
  </div>
{ul([
 "<strong>Lo que hace crecer a Commando y a HYROX:</strong> coach al centro, un ambiente propio y gente que presume que va.",
 "<strong>9Round quitó al coach del centro.</strong> Desde 2023 empuja un formato de autoservicio 24/7 con el coach opcional, y compró una marca de clases grupales para recuperar comunidad.",
 "<strong>Sus quejas públicas son de cobros y cancelaciones</strong>, no del entrenamiento.",
 "<strong>No es solo 9Round.</strong> Rumble se vendió por 6.7 millones de dólares junto con otra marca en 2025 y Title Boxing perdió más de 50 unidades.",
 "<strong>Lo que sí funciona de su modelo:</strong> rutina estandarizada, local de 100 a 150 m², poca nómina y entrega llave en mano.",
 "<strong>Lo que las tumba:</strong> crecer más rápido de lo que una unidad demuestra ser rentable, rentas altas y poca comunidad.",
])}
  <h3>Los huecos que puede ocupar Unbroken</h3>
{ol([
 "Un estudio aspiracional de striking en Coyoacán, hecho para quien empieza de cero y con sparring opcional.",
 "El oriente de Calzada de Tlalpan y Coapa, donde ninguna de estas marcas tiene sede.",
 "Clases ilimitadas por lo que otros cobran por cinco a ocho clases.",
 "Un programa pensado para mujeres principiantes.",
 "Clase de Kids en la tarde, cuando el estudio estaría vacío.",
 "Cobro y cancelación claros.",
])}
  <p><strong>Conclusión:</strong> el lugar está libre. Para ocuparlo, Unbroken tiene que verse, sonar y tratar a la gente como los estudios a los que hoy aspira. Eso se construye en la marca y en el Customer Experience, que son las partes 3 y 7.</p>
</section>
'''
