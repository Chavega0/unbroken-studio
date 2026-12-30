from piezas import *
import datos as D

def sitio():
    menu = ''.join(f'<li><b>{t(a)}</b>{f"<ul>{chr(32).join(f'<li>{t(x)}</li>' for x in xs)}</ul>" if xs else ""}</li>' for a, xs in D.MAPA)
    fuera = ''.join(f'<div><dt>{t(a)}</dt><dd>{"".join(f"<span>{t(x)}</span>" for x in xs)}</dd></div>' for a, xs in D.FUERA)
    return f'<ul class="sitio">{menu}</ul><dl class="fuera">{fuera}</dl>'

def que_es():
    mom = ''.join(f'<li><b>{t(a)}</b><p>{t(b)}</p><dl><dt>Hace falta</dt><dd>{t(c)}</dd></dl><p class="chico">{t(d)}</p></li>' for a, b, c, d in D.TIEMPOS)
    return seccion('pagina', 'Qué es y cómo se abre', 'Es lo principal del proyecto: ahí la persona conoce el estudio, aparta su primera clase, se inscribe y ve su cuenta.',
        figura(sitio(), 'El menú y las páginas que cuelgan de él', 'El menú es el del diseño. En todas las páginas está a la mano el botón «Apartar mi primer pulso».'),
        h3('Se abre en tres momentos'), p('Así se puede publicar desde antes, aunque todavía falten datos.'), f'<ol class="momentos">{mom}</ol>',
        h3('Dónde construirla'), p('Dentro de Go High Level hay dos lugares. Se recomienda **Client App Builder**, porque ahí la persona crea su cuenta, aparta y ve sus puntos sin salir de la página.'),
        tabla(['Lo que necesita', 'Client App Builder', 'Sites'], D.DONDE))

def inicio():
    r = ''
    for i, (n, para, textos, boton, destino, sale) in enumerate(D.INICIO, 1):
        pies = (f'<div><dt>Botón</dt><dd><span class="boton">{t(boton)}</span> lleva a {t(destino if destino.startswith("Google") else destino[0].lower() + destino[1:] if destino.startswith("La ") else f"«{destino}»")}</dd></div>' if boton else '') + f'<div><dt>De dónde sale</dt><dd>{t(sale)}</dd></div>'
        r += f'<li id="inicio-{i}"><div class="ini-a"><b>{t(n)}</b><p>{t(para)}</p><dl>{pies}</dl></div><div class="ini-b"><div class="msj-c"><span>Texto</span>{copiar()}</div><div class="copia">{"".join(f"<p>{t(x)}</p>" for x in textos)}</div></div></li>'
    return seccion('inicio', 'Lo que dice Home', 'Después de la portada viene quiénes somos, qué hacemos y cómo funciona el programa. Los precios van más abajo.', f'<ol class="inicio">{r}</ol>')

def paginas():
    ficha = lambda n, para, xs, b: f'<li><b>{t(n)}</b><p>{t(para)}</p>{lista(xs)}{f"<p class={chr(34)}lleva{chr(34)}><span class={chr(34)}boton{chr(34)}>{t(b)}</span></p>" if b else ""}</li>'
    return seccion('paginas', 'Las demás páginas', 'Cada una tiene un solo botón principal.', *[h3(g) + f'<ul class="paginas">{"".join(ficha(*x) for x in xs)}</ul>' for g, xs in D.PAGINAS])

def reglas():
    filas = [(f'{i}. {a}', b, Html(regla(e))) for i, (a, b, e) in enumerate(D.REGLAS_PAGINA, 1)]
    return seccion('reglas', 'Diez reglas que hace cumplir', 'La página decide qué puede apartar cada quien. La app sigue las mismas reglas.',
        tabla(['Regla', 'Cómo funciona', 'Estado'], filas),
        nota('Go High Level no limita por sí solo cuántas clases aparta una persona. La página revisa sus citas antes de dejarla apartar otra. Como respaldo, la automatización 3 avisa si alguien repite muestra.', 'Quién cuida el límite.'))

def conexiones():
    c = ''.join(f'<li><span>{t(a)}</span><i aria-hidden="true"></i><b>{t(b)}</b></li>' for a, b in D.CONECTA)
    paso = lambda a, b: f'<li><b>{t(a)}</b><span>{t(b)}</span></li>'
    flujo = ''.join([paso('Elige', 'Pack, día y hora.'), paso('Crea su cuenta', 'Nombre, correo y contraseña. Confirma con un código.'), paso('Deja sus datos', 'WhatsApp y meta.'), paso('Queda apartada', 'Ve su confirmación.')])
    crm = ''.join([paso('Contacto', 'Uno por persona, con su Origen.'), paso('Cita', 'En el calendario de esa clase, con su WhatsApp y su meta en las notas.'), paso('Oportunidad', 'En «Ventas», paso «Prueba agendada».'), paso('Mensajes', 'Confirmación, un día antes y dos horas antes.')])
    return seccion('conexiones', 'Con qué se conecta', 'Lo que se ve en la página sale de Go High Level. Así, un precio o un horario se cambia en un solo lugar.',
        figura(f'<p class="lados"><span>En la página</span><span>En Go High Level</span></p><ul class="conecta">{c}</ul>', 'De dónde sale cada cosa'),
        figura(f'<p class="fila-t">Lo que hace la persona</p><ol class="flujo">{flujo}</ol><p class="fila-t">Lo que queda en Go High Level</p><ul class="flujo">{crm}</ul>', 'Qué pasa cuando alguien aparta su primera clase'),
        h3('Lo que se mide'), p('Instala el pixel de Meta y la etiqueta de Google. Manda estos cuatro avisos y guarda en **Origen** de dónde llegó cada persona.'),
        tabla(['Qué hizo la persona', 'En Meta', 'En Google'], D.MIDE),
        detalle('A dónde llega cada anuncio', tabla(['Anuncio o liga', 'Página', 'Botón'], D.LLEGADA)), detalle('El título de cada página en Google', tabla(['Página', 'Título'], D.BUSCA) + p('Al final de cada título va «Unbroken Studio».')))

def todo(): return parte('la-pagina', 'Lo que dice y hace la página', 'Sus textos, sus reglas y con qué se conecta.', que_es(), inicio(), paginas(), reglas(), conexiones())
