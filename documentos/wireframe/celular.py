# Corazones, avisos, la carta y los tableros para después.
from base import *

def ico(d, t=28, c=INK): return f'<svg aria-hidden="true" width="{t}" height="{t}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex: none; display: block">{d}</svg>'
LAPIZ = '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8.500 19z"></path><path d="M14.500 6l3 3"></path>'
CAMARA = '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"></path><circle cx="12" cy="13" r="3.400"></circle>'
MICRO = '<rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"></path>'
ATRAS = '<path d="M15 5l-7 7 7 7"></path>'
PALOMA = '<path d="M5 12.500l4.500 4.500L19 7.500"></path>'
FLECHA = '<path d="M5 12h13M13 6.500l5.500 5.500L13 17.500"></path>'
SOBRE = f'<svg aria-hidden="true" width="58" height="42" viewBox="0 0 58 42" style="flex: none; margin-top: 3px"><rect x="1.500" y="1.500" width="55" height="39" rx="5" fill="#ffffff" stroke="{INK}" stroke-width="2.400"></rect><path d="M3 5l26 19L55 5" fill="none" stroke="{INK}" stroke-width="2.400"></path><g transform="translate(21 17) scale(.68)"><path d="{CORA}" fill="{ROJO}"></path></g></svg>'

def cabeza2(icono, nombre, frase, datos):
    d = ''.join(f'<div style="flex: 1 1 150px; min-width: 0"><dt style="font-size: 13px; color: {SEC}">{a}</dt><dd style="margin: 2px 0 0; font-size: 16px; line-height: 1.35; font-weight: 600">{b}</dd></div>' for a, b in datos)
    return f'''<header style="display: flex; flex-wrap: wrap; gap: 20px 48px; align-items: flex-start; justify-content: space-between">
<div style="flex: 1 1 440px; min-width: 0; display: flex; gap: 16px; align-items: flex-start">{icono}<div style="min-width: 0"><h1 style="margin: 0; font: 800 clamp(26px, 7vw, 34px)/1.1 {TIT}">{nombre}</h1>{par(frase, 19, INK, 'margin-top: 6px')}</div></div>
<dl style="flex: 1 1 440px; min-width: 0; margin: 6px 0 0; display: flex; flex-wrap: wrap; gap: 12px 24px">{d}</dl>
</header>'''
def seccion(t, dentro, extra=''): return f'<section style="min-width: 0; display: flex; flex-direction: column; gap: 14px{"; " + extra if extra else ""}">{tit(t, 22)}{dentro}</section>'
def rejilla(xs, m): return f'<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min({m}px, 100%), 1fr)); gap: 20px">{"".join(xs)}</div>'

# ---------- Corazones de la semana ----------
def regla(dibujo, t, d, liga=''): return f'<div style="box-sizing: border-box; min-width: 0; border: 2px solid {INK}; border-radius: 12px; padding: 18px; display: flex; flex-direction: column; gap: 12px"><div style="min-height: 34px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center">{dibujo}</div><b style="font: 700 19px/1.25 {TIT}">{t}</b><span style="font-size: 16px; line-height: 1.45">{d}</span>{liga}</div>'
G = 'clamp(24px, 2.2vw, 32px)'
def vidas_hoja():
    reglas = [regla(vidas(0, 5, G), 'Cada lunes, cinco nuevos', 'Todos empiezan la semana igual, con cinco corazones por llenar.'),
              regla(vidas(1, 5, G), 'Una clase, un corazón', 'Al leer su pase se llena uno, máximo uno al día. El running club del sábado también cuenta.'),
              regla(vidas(2, 5, G), 'Con dos, vas bien', 'Son tus dos días fijos. Es el ritmo que más ayuda a quedarse.'),
              regla(vidas(5, 5, G), 'Cinco, semana inquebrantable', 'Se reconoce en clase, frente al grupo.')]
    tonos = (('#ffffff', INK), ('#ececec', INK), ('#c9c9c9', INK), (INK, '#ffffff'))
    pasos = (('1 falta', 'WhatsApp automático', 'A la mañana siguiente le llega un mensaje con su meta y un lugar para el día siguiente.', 'Lo manda el sistema', ver('Ver el mensaje', 'VidasFalta')), ('2 faltas seguidas', 'Su coach le marca', 'A las 9:00 le llega el aviso al celular, con la meta de la persona, lo que dice su carta y qué decirle.', 'Lo hace su coach', ver('Ver el aviso', 'AvisoCoach')),
             ('3 faltas seguidas', 'Charly le marca', 'Le ofrece otro horario o una pausa de un mes.', 'Lo hace Charly', ver('Ver a quién marcar', 'Marcar')), ('4 faltas seguidas', 'Dirección le marca', 'Ese mismo día se le manda su carta, si dio permiso.', 'Lo hace Raúl o Arturo', ver('Ver la carta', 'Carta', '#ffffff')))
    tres = '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 12px 40px">' + ''.join(par(f'<b>{x}</b> {y}', 16, INK) for x, y in (('No son un castigo.', 'Nunca quitan la entrada ni cambian lo que se paga. En una pausa, o si el estudio cierra, esa semana no cuenta.'), ('Corazones y HITs.', 'Los corazones empiezan de nuevo cada lunes. Los HITs suman para siempre y nunca bajan.'), ('En Kids.', 'Hay clase de lunes a jueves, así que su semana completa son cuatro. Sus papás ven los corazones y reciben los avisos.'))) + '</div>'
    esc = [f'<li style="box-sizing: border-box; min-width: 0; border: 2px solid {INK}; border-radius: 12px; padding: 18px; background: {b}; color: {c}; display: flex; flex-direction: column; gap: 8px"><b style="font: 800 22px/1.2 {TIT}">{a}</b><b style="font-size: 17px; line-height: 1.35">{t}</b><span style="font-size: 16px; line-height: 1.45">{d}</span><span style="margin-top: auto; padding-top: 6px; font-size: 15px; font-weight: 600">{q}</span>{v}</li>' for (a, t, d, q, v), (b, c) in zip(pasos, tonos)]
    dec = tabla(['Regla', 'Cómo queda', 'Por qué'], [['Corazones por semana', 'Cinco', 'Se entienden de un vistazo y dejan días para descansar.'], ['Semana buena', 'Dos o más', 'Quien viene dos veces por semana se queda casi el doble que quien viene menos de una.'],
                ['Al llenar los cinco', 'Reconocimiento en clase', 'Se nota y no cuesta. Los premios se ganan con HITs.'], ['Primera llamada', 'A las dos faltas seguidas', 'Es una semana sin venir. Antes basta el WhatsApp automático.']], [34, 26, 40], 720)
    return hoja(mapa() + cabeza2(cor(True, 50), 'Corazones de la semana', 'Cada semana trae cinco. Cada clase llena uno.', (('Quién los ve', 'Cada persona en su cuenta y todo el equipo'), ('Cuándo cambian', 'En cada clase. Los lunes empiezan de nuevo'), ('Para qué sirven', 'Para venir seguido y para saber a quién marcarle')))
        + seccion('Las reglas', rejilla(reglas, 215) + tres)
        + seccion('Qué pasa cuando alguien falta', par('Falta es no venir en uno de tus dos días fijos.', 16, INK, 'margin-top: -8px') + f'<ol style="margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(215px, 100%), 1fr)); gap: 20px">{"".join(esc)}</ol>' + f'<div style="display: flex; flex-wrap: wrap; gap: 0 28px; align-items: center">{par("En cuanto viene a cualquier clase, la cuenta de faltas vuelve a cero.", 16, INK)}{ver("Ver cuando llena un corazón", "VidasInicio")}{ver("Ver cuando regresa", "VidasRegresa")}</div>')
        + seccion('Por qué así', dec), False)

def barra(p, alto=10): return f'<span style="display: block; height: {alto}px; border-radius: 99px; background: #e0e0e0; overflow: hidden"><span style="display: block; width: {p}%; height: {alto}px; background: {INK}"></span></span>'
def h1(t, s=28): return f'<h1 style="margin: 0; font: 800 {s}px/1.15 {TIT}">{t}</h1>'
def bloque(dentro, extra=''): return f'<section style="box-sizing: border-box; border: 1.5px solid #b5b5b5; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 8px{"; " + extra if extra else ""}">{dentro}</section>'
def ancho(txt, tipo='negro'): return btn(txt, tipo, 'width: 100%; min-height: 50px; font-size: 16px')

def semanas(xs):
    """Cómo le fue en sus últimas semanas."""
    return '<ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px">' + ''.join(f'<li style="display: flex; justify-content: space-between; gap: 12px; align-items: center; font-size: 15px"><span>{s}</span>{vidas(k, 5, 16)}</li>' for s, k in xs) + '</ul>'
def corazones(k, t, d, s=46):
    return f'<section style="box-sizing: border-box; border: 2px solid {INK}; border-radius: 16px; padding: 20px 16px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center"><span style="font-size: 15px; color: {SEC}">Tus corazones de esta semana</span>{vidas(k, 5, s)}<h2 style="margin: 0; font: 700 21px/1.25 {TIT}">{t}</h2><p style="margin: 0">{d}</p>{ver("Cómo funcionan", "Vidas").replace("align-self: flex-start; ", "margin: -8px 0 -10px; ")}</section>'
def inicio():
    return celular(f'''{h1('Hola, Sofía')}
{corazones(1, 'Llenaste el primero', 'Con el miércoles completas tus dos días.')}
{bloque(f'<span style="display: flex; justify-content: space-between; gap: 12px"><b>96 HITs</b><span style="color: {SEC}">de 100</span></span>{barra(96)}<span>En tu próxima clase ganas tu playera UBKN.</span>')}
{bloque(f'<span style="font-size: 15px; color: {SEC}">Tu siguiente clase</span><b style="font-size: 18px">Miércoles 3, 7:00 am</b><span>UBKN 12 con Gael. Ya tienes lugar.</span>')}
{ancho('Mostrar mi pase')}''', 'Inicio')

FRASE = 'quiero aprender la técnica y terminar algo que me importa'
def falta():
    r = lambda t: f'<button type="button" style="display: block; box-sizing: border-box; width: 100%; min-height: 46px; border: 0; border-top: 1px solid #d0d0d0; background: #ffffff; color: {INK}; font: 600 16px/22px {TXT}; cursor: pointer">{t}</button>'
    return f'''<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; display: flex; flex-direction: column; background: #ececec; color: {INK}; font-family: {TXT}; font-size: 16px; line-height: 1.45">
<header style="box-sizing: border-box; min-height: 76px; padding: 14px 18px; background: #ffffff; border-bottom: 1px solid {LIN}; display: flex; align-items: center; gap: 6px"><a href="Vidas.dc.html" aria-label="Regresar" style="width: 44px; height: 44px; margin-left: -12px; display: flex; align-items: center; justify-content: center">{ico(ATRAS, 24)}</a><span style="flex: none; margin-right: 6px; width: 44px; height: 44px; border-radius: 50%; background: {INK}; color: #ffffff; display: flex; align-items: center; justify-content: center; font: 800 21px/1 {TIT}">U</span><h1 style="margin: 0; font: 700 17px/1.3 {TIT}">Unbroken Studio<br><span style="font: 400 14px/1.3 {TXT}; color: {SEC}">WhatsApp</span></h1></header>
<div style="flex: 1; box-sizing: border-box; padding: 22px 18px; display: flex; flex-direction: column; gap: 14px; align-items: flex-start">
<span style="align-self: center; padding: 4px 12px; border-radius: 99px; background: #ffffff; font-size: 14px">Jueves 4 de febrero</span>
<section style="max-width: 322px; border: 1px solid #c4c4c4; border-radius: 4px 14px 14px 14px; overflow: hidden; background: #ffffff"><div style="padding: 14px 16px; display: flex; flex-direction: column; gap: 10px"><p style="margin: 0">Hola, Sofía. Ayer fue tu día y te extrañamos.</p><p style="margin: 0">En tu carta escribiste: <b>«{FRASE}»</b>.</p><p style="margin: 0">Mañana a las 7:00 am hay lugar para tu segundo corazón de la semana. ¿Te lo aparto?</p><span style="align-self: flex-end; font-size: 13px; color: {SEC}">9:05 am</span></div>{r('Sí, apártalo')}{r('Otro día')}{r('Quiero hablar con alguien')}</section>
</div>
<div style="box-sizing: border-box; padding: 12px 18px 20px; background: #ffffff; border-top: 1px solid {LIN}"><label style="font-size: 13px; color: {SEC}">Mensaje<input type="text" style="display: block; box-sizing: border-box; width: 100%; min-height: 46px; margin-top: 4px; border: 1.5px solid #808080; border-radius: 99px; padding: 8px 16px; font: 400 16px/22px {TXT}"></label></div>
</div>'''

def aviso():
    chip = lambda t: f'<button type="button" style="min-height: 44px; padding: 8px 14px; border: 1.5px solid #808080; border-radius: 99px; background: #ffffff; color: {INK}; font: 600 15px/20px {TXT}; cursor: pointer">{t}</button>'
    return celular(f'''<section style="box-sizing: border-box; border-radius: 14px; padding: 12px 16px; background: {INK}; color: #ffffff"><span style="display: flex; justify-content: space-between; font-size: 14px"><b>UNBROKEN</b><span>Martes 9, 9:00 am</span></span><p style="margin: 4px 0 0; font-size: 16px"><b>Márcale hoy a Sofía.</b> Lleva dos faltas seguidas.</p></section>
<div style="display: flex; gap: 14px; align-items: center">{foto(52)}<div style="flex: 1; min-width: 0">{h1('Sofía', 24)}<span style="font-size: 15px; color: {SEC}">Faltó el miércoles 3 y el lunes 8</span></div></div>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; font-size: 15px">{vidas(1, 5, 22)}<span>la semana pasada</span></div>
<div><span style="font-size: 15px; color: {SEC}">Su meta</span><p style="margin: 2px 0 0; font: 700 21px/1.25 {TIT}">«Aprender la técnica»</p></div>
<section style="border-radius: 12px; background: {SUA}; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px"><span style="display: flex; gap: 8px; align-items: center; font-size: 15px; font-weight: 700">{sobre(26)}En su carta escribió</span><p style="margin: 0">«Lo que más me ha frenado es pensar que esto no era para mí».</p>{ver('Leer su carta', 'CartaCoach').replace('min-height: 44px', 'min-height: 44px; margin: -4px 0 -10px')}</section>
<div><b>Qué decirle</b><ol style="margin: 4px 0 0; padding-left: 22px; font-size: 15px; line-height: 1.45"><li>«¿Cómo estás? Te extrañamos el lunes.»</li><li>«Pensabas que esto no era para ti y ya sostienes la guardia toda la clase.»</li><li>«¿Te aparto mañana a las 7?»</li></ol></div>
<div style="display: flex; gap: 10px">{btn('Llamar', 'negro', 'flex: 1; min-height: 48px')}{btn('WhatsApp', 'linea', 'flex: 1; min-height: 48px')}</div>
<div style="margin-top: -4px"><b>¿Qué pasó?</b><div style="margin-top: 6px; display: flex; flex-wrap: wrap; gap: 8px">{chip('Viene mañana')}{chip('No contestó')}{chip('Otro horario')}{chip('Quiere una pausa')}</div></div>''').replace('gap: 20px; flex: 1; min-height: 0', 'gap: 14px; flex: 1; min-height: 0').replace('padding: 28px 24px 20px', 'padding: 24px 24px 16px')

def regresa():
    return celular(f'''{h1('Qué bueno verte, Sofía', 26)}
{corazones(1, 'Ya llenaste uno', 'Con una clase más completas dos esta semana.')}
{bloque(f'<span style="display: flex; justify-content: space-between; gap: 12px"><b>108 HITs</b><span style="color: {SEC}">Siguiente meta: 500</span></span>{barra(21.6)}<span><b>Ganaste tu playera UBKN.</b> Recógela hoy en recepción.</span>')}
{bloque(f'<span style="font-size: 15px; color: {SEC}">Tu siguiente clase</span><b style="font-size: 18px">Lunes 15, 7:00 am</b><span>UBKN 12 con Gael. Ya tienes lugar.</span>')}
{ancho('Mostrar mi pase')}
<p style="margin: 0; text-align: center; font: 700 16px/1.3 {TIT}">Hoy le ganas al de ayer</p>''', 'Inicio')

# ---------- La carta ----------
P1 = 'Hoy empiezo porque quiero aprender la técnica y terminar algo que me importa. Lo que más me ha frenado es pensar que esto no era para mí. Si lees esto, ya sabes que sí.'
P2 = 'Claro que era para ti. Gracias por ir aquel lunes sin ganas. Hoy aguantas la hora completa y le ayudas a quien va llegando.'
def carta_hoja():
    paso = lambda n, t, d, v='': f'<li style="box-sizing: border-box; min-width: 0; border: 2px solid {INK}; border-radius: 12px; padding: 18px; display: flex; flex-direction: column; gap: 10px"><span style="display: flex; gap: 10px; align-items: center">{num(n, 30)}<b style="font: 700 18px/1.25 {TIT}">{t}</b></span><span style="font-size: 16px; line-height: 1.45">{d}</span><span style="margin-top: auto">{v}</span></li>'
    pasos = paso(1, 'Primera semana', 'La escribe, la graba o sube una foto. Al cuarto día le llega un recordatorio.', ver('Ver cómo se hace', 'CartaElige')) + paso(2, 'La lee su coach', 'Le llega el aviso y la lee completa antes de la siguiente clase.', ver('Ver lo que lee', 'CartaCoach')) + paso(3, 'Va en sus avisos', 'Con permiso, una IA saca sus frases y sus mensajes hablan de su meta.', ver('Ver el paso con IA', 'PasoIA')) + paso(4, 'Si deja de venir', 'A las cuatro faltas seguidas se le manda, solo si dio permiso.', ver('Ver el permiso', 'CartaSella')) + paso(5, 'En noviembre', 'Se abre en el reto anual, ve lo que logró y escribe la siguiente.', ver('Ver cuando se abre', 'CartaAbre'))
    ve = tabla(['Qué se ve', 'Quien la escribe', 'Su coach', 'El resto del equipo'], [['Si ya la hizo', 'Sí', 'Sí', 'Sí'], ['La carta completa', '<b>Sí</b>', '<b>Sí</b>', 'No'], ['Las frases para sus mensajes', 'Sí', 'Sí, y las corrige', 'Solo quien le marca']], [28, 22, 24, 26], 540)
    falta_ = ''.join(f'<li style="display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 16px"><span><b>{a}</b>, {b}</span>{btn("Recordarle", "linea")}</li>' for a, b in (('Hugo', 'coach Nadia'), ('Iván', 'coach Nadia')))
    dec = tabla(['Regla', 'Cómo queda', 'Por qué'], [['Quién la lee', 'Quien la escribe y su coach', 'El coach sabe qué le importa y cómo acompañar. Se le avisa a la persona antes de escribirla.'], ['Cuándo se abre', 'En el reto de noviembre', 'Se abre en grupo, antes de renovar. Quien lleva menos de 90 días espera al siguiente.'], ['Si deja de venir', 'Se le manda a las cuatro faltas, con permiso', 'Nadie recuerda mejor una meta que quien la escribió.']], [26, 26, 48], 720)
    return hoja(mapa() + cabeza2(SOBRE, 'La carta a ti mismo', 'Una carta para quien vas a ser en un año, y lo que esa persona te contesta.', (('Quién la hace', 'Cada persona, desde su cuenta'), ('Cuándo', 'En su primera semana. La relee a los 90 días'), ('Quién la lee', 'Quien la escribe y su coach')))
        + seccion('El camino de la carta', f'<ol style="margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 18px">{pasos}</ol>')
        + f'<div style="display: flex; flex-wrap: wrap; gap: 28px 40px; align-items: flex-start">{seccion("Qué ve cada quien", ve + par("Nunca se publica. Para usarla con IA o en contenido se pide permiso aparte.", 16, INK), "flex: 3 1 520px")}{seccion("Cómo van las cartas", caja(f"<span style=" + chr(34) + "font-size: 17px" + chr(34) + ">" + "<b>38 de 46</b> ya hicieron su carta</span>" + barra(83, 12) + par("Meta: 8 de cada 10 en su primera semana", 15) + "<ul style=" + chr(34) + "margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px" + chr(34) + ">" + falta_ + "</ul>" + par("Y 6 personas más", 15)), "flex: 2 1 340px")}</div>'
        + seccion('Por qué así', dec))

def elige():
    op = lambda i, a, t, d: f'<a href="{a}.dc.html" style="box-sizing: border-box; min-height: 84px; border: 2px solid {INK}; border-radius: 14px; padding: 14px 18px; display: flex; gap: 16px; align-items: center; text-decoration: none; color: {INK}">{ico(i, 32)}<span style="flex: 1; min-width: 0"><b style="display: block; font: 700 18px/1.3 {TIT}">{t}</b><span style="font-size: 15px; color: {SEC}">{d}</span></span></a>'
    voz = f'<button type="button" style="box-sizing: border-box; width: 100%; min-height: 84px; border: 2px solid {INK}; border-radius: 14px; padding: 14px 18px; display: flex; gap: 16px; align-items: center; background: #ffffff; color: {INK}; text-align: left; font: 400 16px/1.45 {TXT}; cursor: pointer">{ico(MICRO, 32)}<span style="flex: 1; min-width: 0"><b style="display: block; font: 700 18px/1.3 {TIT}">Grabar mi voz</b><span style="font-size: 15px; color: {SEC}">Si te sale mejor hablando</span></span></button>'
    return celular(f'''{h1('Escríbele a quien vas a ser en un año')}
<p style="margin: 0; box-sizing: border-box; border-radius: 12px; background: {SUA}; padding: 14px 16px; display: flex; gap: 14px; align-items: center">{sobre(38)}<span style="flex: 1">La van a leer <b>tú y Gael, tu coach</b>. Nadie más.</span></p>
<div style="display: flex; flex-direction: column; gap: 12px">{op(LAPIZ, 'CartaEscribe', 'Escribirla aquí', 'Desde tu celular')}{op(CAMARA, 'CartaSube', 'Subir una foto', 'Si la escribiste a mano')}{voz}</div>
<div style="margin-top: 4px"><b>Qué puedes contarle</b><ul style="margin: 6px 0 0; padding-left: 22px; line-height: 1.7"><li>Qué quieres lograr</li><li>Qué te ha frenado</li><li>Por qué empiezas hoy</li></ul></div>
{ver('Cómo funciona la carta', 'Carta')}''', 'Carta')

def regreso(a, t='Regresar'): return f'<a href="{a}.dc.html" style="align-self: flex-start; min-height: 44px; margin: -10px 0 -8px -6px; display: flex; align-items: center; gap: 6px; font-size: 16px; font-weight: 600; text-decoration: none; color: {INK}">{ico(ATRAS, 22)}{t}</a>'
def escribe():
    campo = lambda t, d, h: f'<label style="display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 17px">{t}<textarea style="box-sizing: border-box; width: 100%; height: {h}px; resize: none; border: 1.5px solid #808080; border-radius: 12px; padding: 14px; font: 400 16px/1.5 {TXT}; color: {INK}">{d}</textarea></label>'
    return celular(f'''{regreso('CartaElige')}
{h1('Tu carta', 26)}
{campo('Para quien voy a ser en un año', P1, 200)}
{campo('Lo que me contesta', P2, 156)}
<p style="margin: 0; font-size: 15px; color: {SEC}">Se guarda sola mientras escribes.</p>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">{lnk('Siguiente', 'CartaSella')}{lnk('Seguir después', 'VidasInicio', 'linea')}</div>''')

def sube():
    ren = ''.join(f'<path d="M52 {74 + i * 19}h{(176, 160, 182, 148, 170, 96)[i]}" stroke="#8a8a8a" stroke-width="3" stroke-linecap="round"></path>' for i in range(6))
    ho = f'<svg role="img" aria-label="Foto de la carta escrita a mano" viewBox="0 0 342 300" style="display: block; width: 100%; height: auto; border-radius: 14px; background: #dcdcdc"><g transform="translate(31 18)"><rect x="0" y="0" width="280" height="264" fill="#ffffff" stroke="#8a8a8a" stroke-width="1.500"></rect><path d="M52 40h92" stroke="{INK}" stroke-width="4" stroke-linecap="round"></path>{ren}<path d="M52 216c14-14 20 8 34-4s22-10 38 2" fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"></path></g><path d="M14 44V14h30M328 44V14h-30M14 256v30h30M328 256v30h-30" fill="none" stroke="{INK}" stroke-width="4"></path></svg>'
    return celular(f'''{regreso('CartaElige')}
{h1('Sube tu carta', 26)}
<p style="margin: 0">Escríbela a mano, tómale una foto y súbela. También puedes elegir un archivo.</p>
{ho}
<p style="margin: 0; display: flex; gap: 8px; align-items: center; font-weight: 600">{ico(PALOMA, 24)}Hoja 1 lista. Se lee bien.</p>
{ancho('Agregar otra hoja', 'linea')}
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">{lnk('Usar esta foto', 'CartaSella')}{ancho('Tomar otra', 'linea')}</div>''')

def sella():
    op = lambda t, d, m=False: f'<label style="box-sizing: border-box; border: 2px solid {INK if m else "#8a8a8a"}; border-radius: 14px; padding: 14px 16px; display: flex; gap: 14px; align-items: flex-start"><input type="checkbox"{" checked" if m else ""} style="flex: none; width: 24px; height: 24px; margin: 0; accent-color: {INK}"><span><b style="font-size: 17px; line-height: 1.35">{t}</b><br><span style="font-size: 15px">{d}</span></span></label>'
    return celular(f'''{regreso('CartaElige')}
{h1('Antes de guardarla', 26)}
<section style="box-sizing: border-box; border-radius: 14px; padding: 14px 16px; background: {SUA}; display: flex; gap: 14px; align-items: center">{foto(44)}<span style="flex: 1; min-width: 0"><b style="font-size: 17px">Gael la va a leer</b><br><span style="font-size: 15px">El resto del equipo solo ve que ya la hiciste.</span></span></section>
<fieldset style="margin: 0; padding: 0; border: 0; min-width: 0"><legend style="padding: 0; margin: 0 0 10px; font-weight: 700; font-size: 17px">Tú decides</legend><div style="display: flex; flex-direction: column; gap: 12px">{op('Usar mis palabras en mis mensajes', 'Lo elegiste al inscribirte. Una IA saca unas frases, como tu meta, y con ellas te escribimos y te llamamos.', True)}{op('Mándamela si dejo de venir', 'Te llega a las cuatro faltas seguidas.')}</div></fieldset>
{bloque(f'<span style="font-size: 15px; color: {SEC}">Se abre en</span><b style="font: 700 19px/1.25 {TIT}">Noviembre, en el reto anual</b><span style="font-size: 15px">A los 90 días te recordamos que la releas.</span>')}
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 12px"><p style="margin: 0; font-size: 15px; color: {SEC}">Puedes cambiar esto cuando quieras. Tu carta nunca se publica.</p>{lnk('Guardar mi carta', 'CartaCoach')}</div>''')

FRASES = (('Su meta', FRASE), ('Lo que le frenaba', 'pensar que esto no era para mí'), ('En un año', 'aguantas la hora completa y le ayudas a quien va llegando'))
def coach():
    """Lo que ve Gael: la carta completa y las frases que saldrán en los mensajes de Sofía."""
    fr = ''.join(f'<li style="display: flex; gap: 8px; align-items: center; border-top: 1px solid #dcdcdc; padding: 4px 0 4px"><span style="flex: 1; min-width: 0; font-size: 15px; line-height: 1.4"><span style="color: {SEC}">{a}</span><br><b>«{b}»</b></span><button type="button" aria-label="Corregir: {a.lower()}" style="flex: none; width: 44px; height: 44px; border: 0; background: #ffffff; color: {INK}; display: flex; align-items: center; justify-content: center; cursor: pointer">{ico(LAPIZ, 22)}</button></li>' for a, b in FRASES)
    return celular(f'''{regreso('Ficha', 'Ficha de Sofía')}
<div>{h1('La carta de Sofía', 25)}<p style="margin: 4px 0 0; font-size: 15px; color: {SEC}">La escribió el 9 de enero. Se abre en noviembre.</p></div>
<section style="box-sizing: border-box; border: 2px solid {INK}; border-radius: 14px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px"><b>Para quien voy a ser en un año</b><p style="margin: 0; font-size: 15px">{P1}</p><b style="margin-top: 4px; padding-top: 10px; border-top: 1px solid #dcdcdc">Lo que me contesta</b><p style="margin: 0; font-size: 15px">{P2}</p></section>
<section><h2 style="margin: 0; display: flex; gap: 10px; align-items: center; font: 700 18px/1.3 {TIT}">{sobre(30)}Frases para sus mensajes</h2><p style="margin: 4px 0 8px; font-size: 15px; color: {SEC}">Las sacó la IA, con permiso de Sofía. Revísalas.</p><ul style="margin: 0; padding: 0; list-style: none">{fr}</ul></section>
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">{ancho('Aprobar las frases')}<p style="margin: 0; font-size: 15px; text-align: center; color: {SEC}">Completa solo la leen ustedes dos.</p></div>''').replace('gap: 20px; flex: 1; min-height: 0', 'gap: 16px; flex: 1; min-height: 0').replace('padding: 28px 24px 20px', 'padding: 24px 24px 18px')

def abre():
    dato = lambda n, t: f'<div style="flex: 1; min-width: 0; text-align: center"><b style="display: block; font: 800 24px/1.1 {TIT}">{n}</b><span style="font-size: 14px">{t}</span></div>'
    return celular(f'''<div>{h1('Hoy se abre tu carta', 26)}<p style="margin: 8px 0 0; color: {SEC}">La escribiste el 9 de enero de 2027</p></div>
<section style="box-sizing: border-box; border: 2px solid {INK}; border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 12px"><b>Para quien voy a ser en un año</b><p style="margin: 0">{P1}</p><b style="padding-top: 12px; border-top: 1px solid #dcdcdc">Lo que me contesta</b><p style="margin: 0">{P2}</p></section>
<section style="border-radius: 14px; background: {SUA}; padding: 16px 10px; display: flex; flex-direction: column; gap: 12px"><b style="text-align: center">Lo que hiciste en este año</b><div style="display: flex">{dato('84', 'clases')}{dato('1,008', 'HITs')}{dato('2', 'playeras')}</div></section>
<div style="margin-top: auto">{lnk('Escribir la siguiente', 'CartaElige')}</div>''', 'Carta')

# ---------- Para después ----------
def despues():
    def panel(t, preg, dentro, cuando, decide):
        return f'<section style="box-sizing: border-box; min-width: 0; border: 2px dashed #8a8a8a; border-radius: 14px; padding: 22px; display: flex; flex-direction: column; gap: 16px"><div>{tit(t, 22)}{par(preg, 17, INK, "margin-top: 4px")}</div>{dentro}<dl style="margin: auto 0 0; padding-top: 14px; border-top: 1px solid #dcdcdc; display: flex; flex-wrap: wrap; gap: 10px 24px"><div style="flex: 1 1 190px"><dt style="font-size: 13px; color: {SEC}">Cuándo conviene</dt><dd style="margin: 2px 0 0; font-size: 16px; font-weight: 600">{cuando}</dd></div><div style="flex: 1 1 220px"><dt style="font-size: 13px; color: {SEC}">Qué se decide</dt><dd style="margin: 2px 0 0; font-size: 16px; font-weight: 600">{decide}</dd></div></dl></section>'
    an = (('«Mi primera clase»', 571, '7 clientes con $4,000'), ('«Así es una clase»', 750, '4 clientes con $3,000'), ('«Conoce a tu coach»', 1500, '2 clientes con $3,000'))
    anun = ''.join(f'<div style="display: flex; flex-direction: column; gap: 5px"><span style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 14px; font-size: 16px"><b>{a}</b><span>{c}</span></span><span style="display: flex; align-items: center; gap: 10px"><span style="flex: 1; min-width: 0; position: relative; padding: 4px 0"><span style="position: absolute; left: 53.3%; top: 0; bottom: 0; border-left: 2px dashed {ROJO}"></span><span style="display: block; width: {round(n / 15)}%; height: 18px; border-radius: 3px; background: {INK if n > 800 else "#a3a3a3"}"></span></span><b style="flex: 0 0 60px; text-align: right; font-size: 17px">${n:,}</b></span></div>' for a, n, c in an)
    co = tabla(['Coach', 'Clientes', 'Con dos corazones o más', 'Llamadas a tiempo'], [['Nadia', '26', '20 (77%)', '14 de 15'], ['Gael', '20', '15 (75%)', '9 de 9']], [20, 20, 34, 26], 430)
    ti = tabla(['Producto', 'Vendidos en el mes', 'Quedan', ''], [['Guantes de 12 oz', '9', '<b>3</b>', pil('Surtir', 'negro')], ['Shorts blancos', '5', '<b>2</b>', pil('Surtir', 'negro')], ['Playera Unbroken', '6', '18', '']], [34, 26, 18, 22], 430)
    pa = ''.join(f'<li style="display: flex; flex-direction: column; gap: 6px"><span style="display: flex; justify-content: space-between; gap: 12px; font-size: 16px"><span><b>{a}</b>, {n:,} de {m:,} HITs</span><span>{c}</span></span>{barra(round(n / m * 100, 1), 12)}</li>' for a, n, m, c in (('Tomás', 984, 1000, 'Le faltan 2 clases'), ('Renata', 492, 500, 'Le falta 1 clase'), ('Hugo', 480, 500, 'Le faltan 2 clases'), ('Elena', 96, 100, 'Le falta 1 clase')))
    ps = [panel('Anuncios', '¿Qué anuncio trae clientes y cuánto cuesta cada uno?', f'<div style="display: flex; flex-direction: column; gap: 14px"><span style="font-size: 15px; color: {SEC}; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 16px"><span>Costo por cliente nuevo</span><span style="display: inline-flex; gap: 8px; align-items: center"><span style="width: 0; height: 16px; border-left: 2px dashed {ROJO}"></span>Meta: $800</span></span>{anun}</div>', 'Con un mes de anuncios', 'Cuál seguir pagando y cuál cambiar'),
          panel('Coaches', '¿A qué coach le ayudamos?', co, 'Al tercer mes, con datos suficientes', 'A quién acompañar y qué copiar de quien va mejor'),
          panel('Tienda', '¿Qué se vende y qué hay que surtir?', ti, 'Con un mes de ventas en línea', 'Qué comprar esta semana'),
          panel('Pared de HITs', '¿Quién está por llegar a su meta?', f'<ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 16px">{pa}</ul>', 'Al pasar de 50 clientes', 'A quién festejar en la clase de hoy')]
    return hoja(mapa() + f'<header style="display: flex; flex-direction: column; gap: 6px"><h1 style="margin: 0; font: 800 34px/1.1 {TIT}">Cuatro tableros para después</h1>{par("Sirven cuando ya hay datos que leer. Cada uno tiene su momento.", 19, INK)}</header>' + rejilla(ps, 540))

CELULARES = ('VidasInicio', 'VidasFalta', 'AvisoCoach', 'VidasRegresa', 'CartaElige', 'CartaEscribe', 'CartaSube', 'CartaSella', 'CartaCoach', 'CartaAbre')
HOJAS = {'Vidas': ('Corazones de la semana', vidas_hoja), 'VidasInicio': ('Llena un corazón', inicio), 'VidasFalta': ('Falta un día', falta), 'AvisoCoach': ('Aviso al coach', aviso), 'VidasRegresa': ('Regresa', regresa),
         'Carta': ('La carta: cómo funciona', carta_hoja), 'CartaElige': ('Elige cómo hacer tu carta', elige), 'CartaEscribe': ('Escribe tu carta', escribe), 'CartaSube': ('Sube una foto', sube), 'CartaSella': ('Antes de guardarla', sella), 'CartaCoach': ('La lee su coach', coach), 'CartaAbre': ('Se abre tu carta', abre), 'Despues': ('Tableros para después', despues)}
