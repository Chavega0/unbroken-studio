from piezas import *
import datos as D
from partes.estudio import logo

img = lambda f, alt, clase='', extra='': f'<img src="img/{f}" alt="{html.escape(alt, quote=True)}" loading="lazy"{f" class={chr(34)}{clase}{chr(34)}" if clase else ""}{extra}>'

# número, x, y (en % de la portada), imagen, qué es, cómo va
PIEZAS = [
    (20.6, 4.1, 'd-nombre.jpg', 'Nombre y lema', 'UNBROKEN en letras gruesas y muy abiertas. Abajo, «STRIKING - HITT - MINDSET». Al tocarlo se regresa a Home.'),
    (30.9, 4.1, 'd-menu.jpg', 'Menú', 'En gris: Home, con el torii a su izquierda, Quiénes somos, Metodología, Membresías, Tienda y Blog.'),
    (95.4, 9.4, 'd-portal.jpg', 'Tu portal', 'Va en blanco para que resalte. Quien no tiene cuenta la crea o entra; quien ya entró ve la suya.'),
    (8.5, 26, 'd-foto.jpg', 'Foto de fondo', 'De lado a lado y en blanco y negro: gente entrenando, con su coach atrás. La protagonista es la persona que entrena.'),
    (43.6, 34.6, 'd-logo.jpg', 'Logo', 'UBKN Unbroken Studio, en blanco y al centro. El archivo es `app/marca/logo.svg`.'),
    (38.2, 42.4, 'd-boton.jpg', 'Botón principal', 'Borde blanco grueso y fondo oscuro transparente. Abre «Primer pulso», donde la clase es gratis.'),
    (12.8, 85.4, 'd-hitts.jpg', 'HITTS', 'Doce intervalos de calistenia, pliometría y striking, entre una pesa y un guante en pixeles.'),
    (82.4, 85.4, 'd-pulsos.jpg', 'PULSOS', 'Un pulso es una sesión: 12 HITTS en 60 minutos. Lo acompaña un corazón en pixeles.'),
]

def portada():
    pines = ''.join(f'<span class="pin" style="left:{x}%;top:{y}%" aria-hidden="true">{i}</span>' for i, (x, y, *_) in enumerate(PIEZAS, 1))
    piezas = ''.join(f'<li><div class="v{" llena" if f in ("d-foto.jpg", "d-logo.jpg", "d-boton.jpg") else ""}">{img(f, "")}</div><div class="x"><b><i>{i}</i>{t(n)}</b><p>{t(d)}</p></div></li>' for i, (_, _, f, n, d) in enumerate(PIEZAS, 1))
    return seccion('portada', 'La portada', 'Así se abre la página en computadora. Constrúyela igual. En celular va como se ve en [su apartado](#celular).',
        figura(f'<div class="marco">{img("diseno-portada.jpg", "Portada de Unbroken: encabezado negro con el nombre y el menú, foto en blanco y negro de personas entrenando, el logo y el botón «Apartar mi primer pulso» al centro, y una banda negra con HITTS y PULSOS.", extra=" width=1600 height=1059")}{pines}</div>', 'El diseño de Home'),
        h3('Parte por parte'), f'<ol class="pz">{piezas}</ol>',
        h3('Al construirla'), lista([
            'El menú, el botón, HITTS y PULSOS son texto, no una imagen. Así se leen en el celular y los encuentra Google.',
            'En la banda de abajo escribe «calistenia, pliometría y striking» y «12 intervalos».',
            'HITTS y PULSOS se tocan, como en BXR: cambia la foto de fondo y el botón pasa a «Ver la metodología». El centro de la banda se queda libre, porque es la portada misma.',
            'El logo del centro es el título principal para Google. Su texto alternativo dice «Unbroken Studio: box, muay thai y kickboxing en Coyoacán».',
            'La foto pesa menos de 300 KB y tiene una versión vertical para celular.']))

def moodboard():
    toma = [('Blanco y negro', 'Grises suaves, con un poco de grano. Ningún color.'), ('Luz de ventana', 'Entra de un lado, en rayos, y deja a la persona a contraluz.'), ('Cámara baja', 'Mira hacia arriba y no se mueve.'), ('Un solo gesto', 'Una persona, un golpe lento y de regreso a la guardia.'), ('Espacio libre', 'La mitad queda vacía: ahí caben el logo o una frase.')]
    dl = ''.join(f'<dt>{t(a)}</dt><dd>{t(b)}</dd>' for a, b in toma)
    video = f'<video src="img/moodboard.mp4" poster="img/mood-golpe.jpg" width="1280" height="720" controls autoplay loop muted playsinline preload="auto" aria-label="Una persona a contraluz, junto a un ventanal, lanza un golpe y regresa a la guardia"></video>'
    fijas = f'<div class="fijas"><div>{img("mood-golpe.jpg", "Una persona a contraluz estira el brazo en un golpe")}<p class="chico">El golpe</p></div><div>{img("mood-guardia.jpg", "La misma persona, de regreso con los puños arriba")}<p class="chico">La guardia</p></div></div>'
    return seccion('moodboard', 'El moodboard', 'Así se sienten las fotos y los videos de toda la página. La luz, el ritmo y el encuadre se quedan como en este video; la ropa cambia a muay thai.',
        figura(f'<div class="mood"><div>{video}{fijas}</div><dl>{dl}</dl></div>', 'El tono de las imágenes'),
        h3('Qué cambia y qué se queda'), tabla(['En la imagen', 'Cómo va', 'Estado'], [
            ('Ropa', 'De muay thai: short, vendas y guantes. Sin kimonos ni chamarras cruzadas.', Html(regla('L'))),
            ('Samurái', 'Se queda, con la misma luz. Va con el torii del menú.', Html(regla('L'))),
            ('Todo lo demás', 'Como en el video: la luz, el encuadre, el grano y el ritmo.', Html(regla('L'))),
            ('Color del short', 'Blanco para quien empieza, negro para peleadores.', Html(regla('L'))),
            ('Gestos', 'Puño, codo, rodilla y pierna: lo que se usa en muay thai. También la guardia y las vendas.', Html(regla('P'))),
            ('Dónde sale el samurái', 'Una escena en «Quiénes somos» y otra al cerrar Home. En las demás imágenes sale la gente que entrena.', Html(regla('P'))),
            ('Video en la página', 'De 4 a 8 segundos, sin sonido, se repite solo y pesa menos de 3 MB. Mientras carga se ve una foto.', Html(regla('P')))]),
        nota('El video es la referencia, no la imagen final. Para publicar se usan fotos y videos del estudio con este mismo tono.', 'Al publicar.'))

def estilo():
    col = [('#0E0E0E', 'Negro', 'Fondo de toda la página'), ('#FFFFFF', 'Blanco', 'Títulos, botón y «Tu portal»'), ('#919191', 'Gris medio', 'Las demás opciones del menú'), ('#B4B4B4', 'Gris claro', 'Textos chicos sobre negro'), ('#2A2A2A', 'Gris oscuro', 'Líneas que separan'), ('#C4122F', 'Rojo', 'Solo los corazones llenos, en «Tu portal»')]
    colores = ''.join(f'<li><i style="background:{a}"></i><div><b>{b}</b><code>{a}</code><p>{t(c)}</p></div></li>' for a, b, c in col)
    iconos = ''.join(f'<li>{img(f, "")}{t(n)}</li>' for f, n in (('d-i-torii.png', 'Torii: Home'), ('d-i-pesa.png', 'Pesa: HITTS'), ('d-i-guante.png', 'Guante: HITTS'), ('d-i-corazon.png', 'Corazón: PULSOS')))
    return seccion('estilo', 'Colores, letras e íconos', 'Fondo negro, texto blanco y mucho espacio. El rojo es solo para los corazones.',
        h3('Colores'), f'<ul class="colores">{colores}</ul>',
        h3('Letras'), tabla(['Dónde', 'Letra', 'Cómo va'], [
            ('El nombre UNBROKEN', 'La del archivo del diseño', 'Como imagen, nunca escrito con otra letra.'),
            ('Títulos', 'Helvetica, peso medio', 'En mayúsculas.'),
            ('Botones y menú', 'Helvetica, peso medio y normal', 'El botón en mayúsculas; el menú, no.'),
            ('Textos', 'Helvetica, normal', '16 pixeles o más en celular.')]),
        p('Donde no exista Helvetica, se usa Arial. No hace falta descargar ninguna letra.'),
        h3('Íconos y botón'), f'<div class="negra"><ul class="iconos">{iconos}</ul></div>',
        p('Los íconos van en pixeles y se agrandan sin suavizar, para que sus cuadritos se vean nítidos.'),
        f'<div class="negra botones"><div><span class="btn-d">APARTAR MI PRIMER PULSO</span>Normal</div><div><span class="btn-d toque">APARTAR MI PRIMER PULSO</span>Al tocarlo (propuesta)</div></div>')

# Bocetos de cada sección de Home: 160 x 90, blanco sobre negro.
_r = lambda x, y, w, h, c='#fff', e='': f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" {e}/>'
_l = lambda x, y, *ws, c='#8a8a8a', d=6: ''.join(_r(x, y + i * d, w, 2.4, c) for i, w in enumerate(ws))
_c = lambda y, *ws, c='#8a8a8a', d=6, h=2.4: ''.join(_r(80 - w / 2, y + i * d, w, h, c) for i, w in enumerate(ws))
_b = lambda x, y, w=34: f'<rect x="{x}" y="{y}" width="{w}" height="9" fill="none" stroke="#fff" stroke-width="1.8"/>'
_v = lambda y, h, *xs: ''.join(_r(x, y, .9, h, '#fff') for x in xs)
def _f(x, y, w, h):
    cx, k = x + w * .5, min(w * .9, h) / 60
    return _r(x, y, w, h, '#4a4a4a') + f'<g transform="translate({cx:.1f} {y + h}) scale({k:.2f})" fill="#737373"><circle cx="0" cy="-44" r="7.5"/><path d="M-17 0c0-20 3-33 17-33s17 13 17 33z"/></g>'
_banda = lambda y=56: _r(0, y, 160, 90 - y, '#0e0e0e', 'fill-opacity=".82"')
def bocetos():
    persona = lambda x: _f(x, 20, 40, 70) + f'<path d="M{x + 12} 66l6-3q2 2 4 0l6 3v24h-16z" fill="#e4e4e4"/>'
    semana = ''.join(_r(12 + i * 23, 24 + j * 12, 20, 9, '#fff' if (i, j) in ((1, 1), (3, 3), (4, 0)) else '#3b3b3b') for i in range(6) for j in range(5) if i < 5 or j < 1)
    tres = ''.join(_f(x, 18, w, 30) + _r(x + w - 18, 40, 15, 5, '#0e0e0e') + _r(x + w - 16, 41.4, 11, 2, '#fff') for x, w in ((0, 38), (41, 38), (82, 78)))
    cards = ''.join(_r(6 + i * 30, 54, 27, 30, '#fff' if i == 0 else '#2f2f2f') + _l(10 + i * 30, 60, 14, 10, 18, c='#0e0e0e' if i == 0 else '#9a9a9a', d=7) for i in range(5))
    return {
        'Portada': _f(0, 12, 160, 78) + _r(0, 0, 160, 12, '#0e0e0e') + _l(6, 5, 24, c='#fff') + _l(62, 5, 78) + _l(144, 5, 11, c='#fff') + _r(68, 32, 24, 6) + _b(54, 43, 52) + _r(0, 68, 160, 22, '#0e0e0e') + _l(14, 78, 30, c='#fff') + _l(116, 78, 30, c='#fff') + _v(72, 14, 54, 106),
        'Quiénes somos y qué hacemos': _c(20, 24) + _c(29, 84, c='#fff', h=8) + _c(45, 96, 104, 72) + _b(63, 67),
        'El programa': _f(0, 0, 160, 90) + _banda(52) + _c(59, 46, c='#fff', h=5) + ''.join(_l(14 + i * 36, 75, 24, c='#fff' if i == 0 else '#8a8a8a') for i in range(4)) + _v(70, 12, 44, 80, 116),
        'Tu primer pulso': _f(0, 0, 160, 90) + _banda(46) + _c(54, 66, c='#fff', h=6) + _r(60, 68, 40, 11) + _c(72.4, 26, c='#0e0e0e'),
        'Membresías': _l(6, 7, 44, c='#fff') + tres + cards,
        'Clases de la semana': _r(12, 9, 58, 5) + semana,
        'Ranking': _r(12, 9, 42, 5) + _r(38, 48, 26, 32, '#9a9a9a') + _r(67, 32, 26, 48) + _r(96, 58, 26, 22, '#6d6d6d') + ''.join(f'<text x="{x}" y="{y}" text-anchor="middle" fill="{c}" style="font:700 16px Arial">{n}</text>' for x, y, n, c in ((51, 67, 2, '#0e0e0e'), (80, 51, 1, '#0e0e0e'), (109, 75, 3, '#fff'))),
        'Tienda': _r(12, 8, 36, 5) + ''.join(persona(i * 40) for i in range(4)) + _r(124, 76, 32, 10, '#0e0e0e') + _l(128, 80, 24, c='#fff'),
        'Del blog': _r(12, 8, 52, 5) + _l(128, 9, 20, c='#fff') + ''.join(_f(4 + i * 39, 22, 35, 35) + _l(4 + i * 39, 63, 31, 22, c='#fff') + _l(4 + i * 39, 77, 26) for i in range(4)),
        'Cómo llegar': _r(0, 0, 160, 90, '#3b3b3b') + '<path d="M0 34L160 62M36 0L58 90M104 0L92 90M0 8L160 20" stroke="#6d6d6d" stroke-width="4" fill="none"/><path d="M80 12a9 9 0 019 9c0 7-9 16-9 16s-9-9-9-16a9 9 0 019-9z" fill="#fff"/>' + _banda(52) + _c(59, 74, 54, c='#fff') + _r(62, 74, 36, 10) + _c(77.8, 22, c='#0e0e0e'),
        'Cierre y pie': _c(12, 104, c='#fff', h=8) + _b(54, 28, 52) + _r(0, 52, 160, 38, '#ababab') + _r(10, 59, 16, 9, '#0e0e0e') + ''.join(_l(40 + i * 40, 59, 26, 20, 24, c='#0e0e0e') for i in range(3)),
    }

# cómo se acomoda, a qué parte de BXR se parece
ACOMODO = {
    'Portada': ('Foto en toda la pantalla, logo y botón al centro, banda abajo.', 'la portada'),
    'Quiénes somos y qué hacemos': ('Sobre negro y al centro: una línea chica, el eslogan grande y dos renglones.', '«Train like a champion»'),
    'El programa': ('Foto de lado a lado. En la franja, HITTS, pulsos, secuencia y podio: al tocar uno cambian la foto y el texto.', '«Our locations»'),
    'Tu primer pulso': ('Foto de lado a lado. En la franja, «Tu primera clase es gratis» y el botón.', '«BXR Retreats»'),
    'Membresías': ('Tres fotos con su nombre: 12 HITTS, Fighter y 12 Kids. Abajo, los cinco packs con precio; Élite primero y en blanco.', '«More than a gym»'),
    'Clases de la semana': ('Los días en columnas. En celular, un día a la vez.', ''),
    'Ranking': ('El podio del mes y las tres reglas de puntos.', ''),
    'Tienda': ('Una tira de fotos con la ropa puesta y «Ver la tienda» en la esquina.', '«BXR Store»'),
    'Del blog': ('Cuatro tarjetas cuadradas: foto, título y una línea. A la derecha, «Ver todo».', '«Latest from our community»'),
    'Cómo llegar': ('Mapa en grises, de lado a lado. En la franja, la dirección y el botón.', '«Our locations»'),
    'Cierre y pie': ('La frase grande y el botón sobre negro. El pie, en gris claro con letras negras.', 'el pie'),
}

REFERENCIA = [
    ('Encabezado', 'Negro, de 96 pixeles de alto. Se queda fijo al bajar.', 'Igual, con el menú del diseño.'),
    ('Portada', 'Foto o video en toda la pantalla, con el logo y un solo botón al centro.', 'Igual, en blanco y negro. El botón aparta una clase; el de BXR pide informes.'),
    ('Banda de abajo', 'Tres opciones separadas por líneas. Al tocar una cambian la foto, el logo y el botón.', 'HITTS a la izquierda y PULSOS a la derecha. El centro es la portada.'),
    ('Presentación', 'Una línea chica, un título grande y un párrafo corto, al centro y sobre negro.', '«Quiénes somos y qué hacemos».'),
    ('Fotos de lado a lado', 'Miden 540 pixeles de alto. Abajo llevan una franja oscura transparente, con un título y un botón.', '«El programa», «Tu primer pulso» y «Cómo llegar».'),
    ('Fotos juntas', 'Tres, con 20 pixeles entre ellas y su nombre en la esquina.', '12 HITTS, Fighter y 12 Kids.'),
    ('Títulos', 'En mayúsculas: 48 pixeles en computadora y 30 en celular. A la izquierda, sobre negro.', 'Los mismos tamaños.'),
    ('Espacio', '96 pixeles libres arriba y abajo de cada texto.', 'Igual.'),
    ('Botones', 'Rectángulos de esquinas rectas.', 'Igual. El principal lleva borde blanco grueso.'),
    ('Pie', 'Gris claro con letras negras.', 'Igual, con las ligas legales.'),
]

def referencia():
    return seccion('referencia', 'La referencia: BXR London', 'Es la página de un gimnasio de box en Londres. De ahí sale el acomodo: fondo negro, fotos de lado a lado y muy poco texto.',
        p('Ábrela junto a esta guía: [www.bxrlondon.com](https://www.bxrlondon.com/).'),
        tabla(['Parte', 'Cómo es en BXR', 'Cómo va en Unbroken'], REFERENCIA),
        nota('Sus colores, su letra angosta, sus fotos y sus textos. Unbroken va en blanco y negro, con muay thai, el samurái y los íconos en pixeles.', 'Lo que no se copia.'))

def acomodo():
    b = bocetos(); nombres = [x[0] for x in D.INICIO]
    assert set(ACOMODO) == set(b) == set(nombres), (set(nombres) ^ set(ACOMODO), set(b) ^ set(ACOMODO))
    baja = ''
    for i, n in enumerate(nombres, 1):
        como, bxr = ACOMODO[n]
        baja += f'<li><svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#0e0e0e"/>{b[n]}</svg><div><b><i>{i}</i>{t(n)}</b><p>{t(como)}</p><p class="chico">{t("En BXR: " + bxr + "." if bxr else "Es propia de Unbroken.")}</p></div></li>'
    return seccion('acomodo', 'Home, de arriba a abajo', 'Después de la portada, este es el orden y el acomodo que se propone, con el mismo ritmo de BXR.',
        figura(f'<ol class="baja">{baja}</ol>', 'Las once partes de Home', 'Los textos de cada una están en [Lo que dice Home](#inicio).'))

def celular():
    menu = ''.join(f'<li{" class=ult" if n == "Tu portal" else ""}>{img("d-i-torii.png", "") if n == "Home" else ""}{t(n)}</li>' for n, _ in D.MAPA)
    arriba = lambda x: f'<div class="tel-e"><i class="{x}"></i>{img("d-nombre-solo.jpg", "")}<span>Tu portal</span></div>'
    uno = f"""<div class="tel" role="img" aria-label="La portada en celular: arriba el menú, el nombre y «Tu portal»; sobre la foto, el logo y el botón al centro; abajo, HITTS y PULSOS en dos columnas">{arriba("rayas")}<div class="tel-f">{logo()}<span class="btn-d">APARTAR MI PRIMER PULSO</span></div>
<ul class="tel-p"><li>{img("d-i-guante.png", "")}<b>HITTS</b><span>12 intervalos</span></li><li>{img("d-i-corazon.png", "")}<b>PULSOS</b><span>1 sesión, 60{NB}min</span></li></ul></div>"""
    dos = f"""<div class="tel" role="img" aria-label="El menú abierto en celular: ocupa toda la pantalla, en negro, con una opción por renglón y «Tu portal» al final, en blanco">{arriba("cruz")}<ul class="tel-m">{menu}</ul></div>"""
    puntos = ''.join(f'<li><b>{t(a)}</b>{t(c)}</li>' for a, c in [
        ('Encabezado', 'El menú a la izquierda, el nombre al centro y «Tu portal» a la derecha. El lema se quita: a ese tamaño no se lee.'), ('Menú abierto', 'Toda la pantalla en negro, una opción por renglón.'),
        ('Portada', 'La foto en vertical, con una sola persona. El logo y el botón, al centro.'), ('Banda de abajo', 'HITTS y PULSOS en dos columnas.'),
        ('Fotos y tarjetas', 'Las fotos de lado a lado ocupan casi toda la pantalla; las tarjetas van de dos en dos.'), ('Al bajar', 'El botón principal se queda fijo abajo.')])
    return seccion('celular', 'En celular', 'Casi todas las personas llegan desde el celular. El diseño enseña la portada en computadora; así se propone en pantalla chica.',
        figura(f'<div class="tels">{uno}{dos}</div><ul class="puntos-c">{puntos}</ul>', 'La portada y el menú'))

def todo(): return parte('el-diseno', 'El diseño de la página', 'Cómo se ve: la portada, la referencia y el moodboard del estudio.', portada(), referencia(), moodboard(), acomodo(), celular(), estilo())
