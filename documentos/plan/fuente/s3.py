from lib import *

def marca():
    sistema = f'''<div class="pil">
    <div>{I_HITS}<b>Entrenas</b><span>Doce HITs en 60 minutos: puños, patadas, rodillazos y acondicionamiento. El sparring es opcional.</span></div>
    <div>{I_COACH}<b>Te acompañan</b><span>Un coach conoce tu meta, te escribe cada dos semanas y nota cada avance.</span></div>
    <div>{I_COM}<b>Perteneces</b><span>Running club los sábados, un evento cada trimestre y un grupo que te espera.</span></div>
  </div>
  <div class="pilr"><b>INQUEBRANTABLE</b><span>Avalado por peleadores profesionales</span></div>'''

    pos = '''<p class="axy">↑ Más conocimiento real de striking</p>
  <div class="pos" role="img" aria-label="Unbroken queda solo arriba a la derecha: mucho conocimiento de striking y fácil de empezar. Las academias saben pero intimidan. Las franquicias y los gimnasios de bajo costo son accesibles pero sin ese conocimiento.">
    <div style="--x:10%;--y:16%;--w:250px;--xm:9%;--ym:30%;--wm:118px"><span>Academias de box y muay thai<small>Saben, pero intimidan</small></span></div>
    <div class="l us" style="--x:90%;--y:12%;--w:240px;--xm:90%;--ym:8%;--wm:190px"><span>UNBROKEN<small>Sistema de peleadores, hecho para principiantes</small></span></div>
    <div class="l" style="--x:86%;--y:66%;--w:220px;--xm:90%;--ym:60%;--wm:140px"><span>Box fitness de franquicia<small>Accesible, sin coach al centro</small></span></div>
    <div class="l" style="--x:77%;--y:86%;--w:200px;--xm:66%;--ym:86%;--wm:150px"><span>Gimnasios de bajo costo</span></div>
  </div>
  <p class="axx">Más fácil para quien nunca ha entrenado →</p>'''

    say = '<div class="say">\n    <div class="hd"><span style="text-align:left">En lugar de</span><span></span><span style="text-align:left">Se dice</span></div>\n    ' + '\n    '.join(
        f'<div><s>{a}</s><span>→</span><b>{b}</b></div>' for a, b in [
            ("round", "HIT 1, HIT 2, HIT 3"),
            ("pelear, pelea", "entrenar"),
            ("combate", "sparring opcional"),
            ("academia de pelea", "estudio"),
            ("aprende a pelear", "ven y conoce el sistema"),
            ("te entrena un peleador", "avalado por peleadores profesionales"),
            ("guerrero, bestia, sin piedad", "hoy le ganas al de ayer"),
        ]) + '\n  </div>'

    valor_f = '''<div class="val"><b>Valor =</b><div class="frac">
    <div><div class="c"><em>↑</em><b>El resultado que quiere</b>Sentirse fuerte, soltar el estrés y tener un grupo.</div><span>×</span><div class="c"><em>↑</em><b>Qué tan seguro lo ve</b>Avalado por peleadores, garantía de las primeras 8 clases y avances de socios reales.</div></div>
    <hr>
    <div><div class="c"><em>↓</em><b>Cuánto tarda</b>Una hora por clase y la primera recompensa cerca de la cuarta semana.</div><span>×</span><div class="c"><em>↓</em><b>Cuánto le cuesta empezar</b>Guantes incluidos, hora fija, cerca de casa y alguien que le escribe si falta.</div></div>
  </div></div>'''

    planes = f'''<div class="plans">
    <div class="plan full"><div class="row"><div><h4>Comercial</h4><div class="p">{money(MENS)}<small>al mes</small></div></div><ul><li>Clases ilimitadas de UBKN 12</li><li>Carta, seguimiento del coach, running club y eventos</li><li>Para quien quiere empezar mes a mes</li></ul></div></div>
    <div class="plan"><h4>2x1</h4><div class="p">{money(DUO)}<small>por persona al mes</small></div><ul><li>Lo mismo que Comercial para dos personas que se inscriben juntas</li><li>{money(DUO*2)} al mes entre las dos</li></ul><div class="who">Parejas, amistades, compañeros de trabajo</div></div>
    <div class="plan"><h4>Kids</h4><div class="p">{money(KIDS)}<small>al mes</small></div><ul><li>Clase en la tarde con su propio grupo</li><li>Técnica, juego y disciplina</li></ul><div class="who">Niñas y niños de la zona; edades por definir</div></div>
    <div class="plan full inv"><div class="row"><div><h4>Élite, plan anual</h4><div class="p">{money(ANUAL/12)}<small>al mes, {money(ANUAL)} al año</small></div></div><ul><li><strong>Paga 10 meses y entrena 12</strong></li><li>Inscripción, guantes y playera incluidos</li><li>En un pago o hasta 6 meses sin intereses</li></ul></div></div>
    <div class="plan"><h4>Integral</h4><div class="p">$4,500+<small>al mes, hasta $5,500</small></div><ul><li>Comercial más nutrición cada mes y dos sesiones de apoyo psicológico</li><li>Plan personal revisado cada 90 días</li></ul><div class="who">Opcional; el precio depende de los aliados</div></div>
    <div class="plan"><h4>Primera clase</h4><div class="p">Gratis</div><ul><li>Una clase de UBKN 12 con guantes prestados</li><li>Antes, diez minutos de plática sobre tu meta</li></ul><div class="who">Todo interesado, una sola vez</div></div>
  </div>'''

    tick = f'''<table class="cmp">
    <thead><tr><th scope="col">Plan Comercial</th><th scope="col">Precio de lista</th><th scope="col">Socio fundador</th></tr></thead>
    <tbody>
    <tr><td>Inscripción</td><td>{money(INSC)}</td><td>{money(INSC_F)}</td></tr>
    <tr><td>Primera mensualidad</td><td>{money(MENS)}</td><td>{money(FUND)}</td></tr>
    <tr><td>Guantes</td><td>Incluidos</td><td>Incluidos</td></tr>
    <tr><td>Mismo precio por 12 meses</td><td>No</td><td>Sí</td></tr>
    <tr><td>Garantía de las primeras 8 clases</td><td>No</td><td>Sí</td></tr>
    <tr class="tot"><td>Hoy paga</td><td>{money(PRIMER_L)}</td><td>{money(PRIMER_F)}</td></tr>
    </tbody>
  </table>'''

    cols = ('#3f3f3f', '#747474', '#adadad', '#ffffff')
    def st(tit, tot, vals, w):
        names = ("Anuncios", "Venta", "Cobro", "Queda")
        seg = ''.join(f'<i style="--f:{v:.0f};--c:{c}" data-t="{n}: {money(v)}"></i>' for v, c, n in zip(vals, cols, names))
        dl = ''.join(f'<div style="display:contents"><dt>{n}</dt><dd>{money(v)}</dd></div>' for n, v in zip(names, vals))
        return f'<div><div class="hd"><span>{tit}</span><b>{money(tot)}</b></div><div class="b" style="--w:{w:.1f}%">{seg}</div><dl>{dl}</dl></div>'
    pago = ('<div class="leg">' + ''.join(f'<span><i style="--c:{c};--b:#666"></i>{n}</span>' for c, n in zip(cols, ("Anuncios", "Comisión de venta", "Comisión de cobro", "Queda en el estudio"))) + '</div>\n  <div class="stk">\n    '
            + st("Élite, anual a 6 meses sin intereses", ANUAL, (CAC, COM * ANUAL, fee_a, queda_a), 100) + '\n    '
            + st("Comercial, primer pago de fundador", PRIMER_F, (CAC, COM * PRIMER_F, fee_m, queda_m), PRIMER_F / ANUAL * 100) + '\n  </div>')

    mens = bars([
        ("Mes a mes", pagos12(.90), f"{pagos12(.90):.1f}", False, "con 90% de permanencia"),
        ("Anual de $15,600", ANUAL_B / MENS, f"{ANUAL_B/MENS:.1f}", False),
        ("Mes a mes", pagos12(.95), f"{pagos12(.95):.1f}", False, "con 95% de permanencia"),
        ("Anual de $18,000", ANUAL / MENS, f"{ANUAL/MENS:.1f}"),
        ("Mes a mes", pagos12(.97), f"{pagos12(.97):.1f}", False, "con 97% de permanencia"),
    ])
    neto = bars([("Transferencia", ANUAL, money(ANUAL)), ("Tarjeta, un pago", ANUAL - cobro(ANUAL), money(ANUAL - cobro(ANUAL)))]
                + [(f"{m} meses sin intereses", ANUAL - cobro(ANUAL, m), money(ANUAL - cobro(ANUAL, m)), m <= 6) for m in (3, 6, 9, 12)])

    F0 = 120000
    top = 240000 / 1300
    def cb(i, lab, p, em=False):
        v = math.ceil(F0 / p)
        return f'<div{"" if em else " class=\"dim\""}><span>{lab}<small>{money(p)} por socio</small></span><i data-p="{p:.0f}" style="--w:{v/top*100:.1f}%"></i><b>{v}</b></div>'
    calc = f'''<div class="calc">
    <label for="costo-fijo"><span>Costo fijo del estudio al mes</span><output id="costo-ver" for="costo-fijo">{money(F0)}</output></label>
    <input type="range" id="costo-fijo" min="60000" max="240000" step="5000" value="{F0}" aria-describedby="costo-min">
    <div class="bars" id="costo-bars">
      {cb(1, "Todos en 2x1 o Kids", 1300)}
      {cb(2, "Todos en Élite", 1500)}
      {cb(3, "Mezcla de planes", MIX, True)}
      {cb(4, "Todos en Comercial", 1800)}
    </div>
    <p id="costo-min" style="margin:0;font-size:14px;max-width:none">Con 100 socios, el precio que apenas cubre la operación es <strong id="costo-precio">{money(F0/100)}</strong> al mes.</p>
  </div>'''

    lad = f'''<div class="lad">
    <div><div class="tile">{I_GLOVE}</div><div class="tx"><b>Guantes</b><em>Al inscribirse</em>Van incluidos en toda inscripción, para que nadie llegue a su segunda clase sin equipo. La playera va aparte: se gana.</div></div>
    <div><img src="playera-ubkn.jpg" alt="Playera negra de entrenamiento con el logo UBKN Unbroken Studio en blanco, frente y espalda" loading="lazy"><div class="tx"><b>Playera UBKN</b><em>Con el plan Élite, o al llegar a 100 HITs</em>Se gana cerca del primer mes con dos clases por semana. Es la primera meta de todo socio nuevo.</div></div>
    <div><img src="playera-unbroken.jpg" alt="Playera negra oversize con la palabra Unbroken de un lado y el logo UBKN del otro" loading="lazy"><div class="tx"><b>Playera Unbroken</b><em>A la venta en el estudio y en la tienda en línea</em>La compra quien quiera, socio o no. Es ingreso adicional y saca la marca a la calle.</div></div>
    <div><img src="playera-negra.jpg" alt="Playera negra con el estampado también en negro y la firma ubkn en letra manuscrita" loading="lazy"><div class="tx"><b>Playera negra sobre negro</b><em>Solo se gana: 1,000 HITs</em>No se vende. Son unos diez meses con dos clases por semana, justo antes de renovar.</div></div>
  </div>'''

    quotes = [
        ("Hoy es la victoria sobre el que eras ayer.", "Miyamoto Musashi, El libro de los cinco anillos"),
        ("Al principio parecerá difícil, pero todo es difícil al principio.", "Musashi, Libro de la Tierra"),
        ("Avanza cada día de tu vida: más hábil que ayer, más hábil que hoy. Esto no termina nunca.", "Yamamoto Tsunetomo, Hagakure"),
        ("Lo que estorba el camino se convierte en el camino.", "Marco Aurelio, Meditaciones, V.20"),
        ("Sufrimos más a menudo en la imaginación que en la realidad.", "Séneca, Cartas a Lucilio, 13"),
        ("Usa solo lo que funciona, y tómalo de donde lo encuentres.", "Bruce Lee"),
    ]
    q = '<div class="quotes">\n  ' + '\n  '.join(f'<div class="quote"><p>«{a}»</p><cite>{b}</cite></div>' for a, b in quotes) + '\n</div>\n'

    return f'''<section id="marca">
  <h2><span class="rd">Parte 03</span>Marca, posicionamiento y oferta</h2>
  <p class="lead">El centro de todo es el sistema: entrenas una hora, alguien te da seguimiento y un grupo te espera. De ahí salen el mensaje, los planes y el precio.</p>

  <h3>El sistema</h3>
{fig("Tres cosas que juntas nadie ofrece en la zona", "Qué recibe un socio de Unbroken", sistema)}
  <p>Así se explica en la página, en el evento de apertura y en la plática de ventas. La clase es una de las tres partes; el acompañamiento y el grupo son lo que hace que alguien se quede.</p>

  <h3>Dónde nos paramos</h3>
{fig("Unbroken junta conocimiento real con una entrada fácil", "Mapa de posicionamiento", pos, "Lectura cualitativa propia a partir de la investigación de competencia; no es una medición.")}
{table(["Diferenciador", "Box fitness de franquicia", "Unbroken", "Se replica con"], [
 ["Quién enseña", "Entrenador de piso, hoy opcional", "Coaches formados en un sistema avalado por peleadores profesionales", "Certificación interna de coaches"],
 ["Formato", "Circuito sin horario, cada quien solo", "Una hora en grupo, doce HITs, con hora y coach", "Planes de clase escritos por semana"],
 ["Venta", "Clase gratis y contrato", "Una plática que escucha la meta de fondo", "Guion y embudo en el CRM"],
 ["Permanencia", "Depende del hábito de cada quien", "Seguimiento personal, carta, hitos y eventos", "Calendario de Customer Experience"],
 ["Apoyo", "Guía de nutrición genérica", "Nutrición y apoyo psicológico con aliados", "Convenio por local"],
])}  <p>El conocimiento de los fundadores del estudio no se copia a un segundo local; un sistema escrito sí. La última columna es el manual de la futura expansión.</p>

  <h3>Cómo hablamos</h3>
{fig("El mensaje habla del sistema y deja fuera la pelea", "Qué palabra se cambia por cuál en anuncios, página, clase y WhatsApp", say,
     "Excepción: en Google se usan las palabras que la gente busca, como box, kickboxing y muay thai. El detalle está en la parte 4.")}
  <p><strong>HIT</strong> se lee como golpe y como entrenamiento de alta intensidad. La clase insignia es <strong>UBKN 12</strong>: doce HITs en 60 minutos.</p>
{table(["Nivel", "Frase", "Dónde va"], [
 ["Eslogan", "<strong>Hoy le ganas al de ayer.</strong>", "Fachada, perfil, cierre de cada video"],
 ["Invitación", "<strong>Ven y conoce el sistema inquebrantable.</strong>", "Anuncios, página y evento de apertura"],
 ["Descriptor", "Striking Fitness Studio", "Debajo del logo; dice qué es"],
 ["Comunidad", "Nadie se hace inquebrantable solo.", "Playeras, pared, running club"],
 ["Ropa", "Never Yield o Ponte chingón, por elegir", "Solo playeras y contenido orgánico"],
])}  <p class="note">«Ponte chingón» se queda fuera de los anuncios porque Meta prohíbe el lenguaje vulgar en la pauta. Entre las opciones en inglés conviene «Never Yield»: «Never Back Down» es el título de una película de artes marciales de 2008 y regresa la conversación a la pelea.</p>

  <h3>La oferta</h3>
  <p>Las academias de la zona cobran de $570 a $1,000. Unbroken cobra $1,800, y esa diferencia se sostiene con cuatro cosas.</p>
{fig("Se cobra más porque da más certeza y cuesta menos esfuerzo", "Arriba, lo que hay que subir; abajo, lo que hay que bajar", valor_f, "Ecuación de valor de Alex Hormozi, $100M Offers.")}

  <h3>Planes y precios</h3>
{fig("Comercial pone la referencia y Élite es la mejor compra", "Precios propuestos", planes)}
{ul([
 "<strong>2x1:</strong> un solo anuncio trae dos socios, así que el costo de traerlos se divide entre dos. Además se acompañan: quien hace un amigo en el gimnasio se queda más, con 40% menos riesgo de cancelar (TRP, 10,000 socios).",
 "<strong>Kids:</strong> ocupa de 4 a 6 de la tarde, cuando el estudio estaría casi vacío, y pone a los papás dentro del estudio una hora por clase.",
 "<strong>Integral:</strong> se ofrece en la plática del día 30, cuando la meta lo pide. Sube el ingreso por socio sin ocupar más lugares.",
 "<strong>Equipo de pelea:</strong> va aparte y por invitación. No es un plan comercial.",
])}
  <h3>Socio fundador</h3>
{fig(f"Un fundador entra con {money(PRIMER_F)} y precio fijo por un año", "Primer pago de lista contra primer pago de fundador", tick,
     "Cupo propuesto: 50 lugares o hasta el 31 de enero de 2027, lo que ocurra primero.")}
  <p>La rebaja es chica a propósito: {money(PRIMER_L-PRIMER_F)} en total. Lo que hace atractivo entrar hoy son los guantes, el precio fijo, la garantía y un cupo que sí se cierra. Una rebaja grande se vuelve el precio que todos esperan después.</p>
  <div class="say1"><p>«Ven ocho veces en tus primeras cuatro semanas. Si el sistema no es para ti, te devolvemos la inscripción.»</p></div>
  <p>Esa es la garantía propuesta. Quita el riesgo de empezar y empuja lo que más hace que alguien se quede: venir dos veces por semana.</p>

  <h3>Por qué el anual va primero</h3>
{fig("El primer pago de Élite deja nueve veces más que el de una mensualidad", "En qué se va el primer pago, en pesos; las dos barras usan la misma escala", pago,
     "Supuestos: $800 de anuncios por socio (escenario moderado), 4% de comisión de venta y tarifas de Mercado Pago (3.49% + $4; a 6 meses, 7.69% adicional; más IVA). Faltan por restar guantes, playera y operación.",
     f"Los {money(queda_a)} que deja Élite pagan los anuncios de 17 socios más. Los {money(queda_m)} de la mensualidad, los de uno.")}
{fig("A $18,000 el anual cobra más que el promedio mes a mes; a $15,600 cobra menos", "Mensualidades de $1,800 que paga en promedio un socio durante su primer año", mens,
     "Cálculo propio: suma de la probabilidad de seguir activo cada mes durante doce meses.",
     "Con 95% de permanencia, un socio mes a mes paga en promedio 9.2 mensualidades en el año. Élite a $18,000 cobra 10 y por adelantado, así que el descuento no cuesta. A $15,600 cobraría 8.7. Por eso la propuesta es $18,000.")}
{fig("Hasta 6 meses sin intereses, Élite sigue siendo buen negocio", "Lo que recibe el estudio de una anualidad de $18,000 según la forma de pago", neto,
     "Tarifas publicadas por Mercado Pago, más IVA; se confirman en la cuenta del estudio. El estudio recibe el total aunque el socio pague a meses.",
     "A 12 meses la comisión se lleva casi dos mensualidades. La propuesta es ofrecer transferencia, un pago o hasta 6 meses.")}
  <div class="call"><p><strong>Cuidado con la caja:</strong> el anual se cobra hoy y se entrega en doce meses. Para decidir cuánto gastar, cada anualidad cuenta como $1,500 al mes, no como $18,000 de golpe.</p></div>

  <h3>Cuántos socios pagan la operación</h3>
{fig("El costo fijo dice cuántos socios hacen falta", '<span class="web1">Mueve el costo fijo mensual; $120,000</span><span class="pdf1">$120,000 al mes</span> es un ejemplo mientras se tienen renta, nómina y servicios', calc,
     "Mezcla supuesta: 40% Comercial, 35% Élite, 25% 2x1 y Kids, que da $1,570 por socio al mes. No incluye ventas de tienda ni Integral.",
     f"Con esa mezcla, $80,000 de costo piden {math.ceil(80000/MIX)} socios; $160,000 piden {math.ceil(160000/MIX)}, y $200,000 piden {math.ceil(200000/MIX)}. El precio mínimo sale de dividir el costo entre los socios que caben; el máximo lo pone el mercado, que en la zona llega a $2,400.")}

  <h3>Ropa y recompensas</h3>
  <p>La ropa premia lo que hace que alguien se quede: comprometerse por un año o venir seguido. La espalda dice «Elite Strikers Club», que da nombre a la comunidad de socios del plan Élite.</p>
{fig("De los guantes a la playera que no se puede comprar", "Qué recibe cada socio y cómo lo consigue", lad)}

  <h3>Banco de frases de la semana</h3>
  <p>El eslogan viene de Musashi, una fuente entre varias: samuráis, estoicos, estrategas y atletas. Cada semana hay una frase y tres aplicaciones: entrenamiento, comida y vida.</p>
{q}{ul([
 "Hay 41 frases rastreadas a su fuente: alcanzan para casi un año.",
 "Las traducciones son propias. Antes de imprimirlas en pared o ropa hay que cotejarlas con una edición publicada.",
 "Muchas frases virales «de Musashi» no aparecen en el libro. Las propias se firman como <strong>Principio Unbroken</strong>, nunca con su nombre.",
])}
  <h3>Riesgo de nombre</h3>
  <p>«Unbroken» ya lo usan otros negocios de fitness, incluido un «Unbroken Fitness Center» listado en Wellhub y TotalPass en México. No se hizo búsqueda de marca en el IMPI. Antes de invertir en fachada y ropa conviene que un abogado de marcas la revise.</p>
</section>
'''
