from piezas import *
import datos as D

def portal():
    est_ = ''.join(f'<li><b>{t(a)}</b><p class="chico">{t(b)}</p><dl><dt>Puede reservar</dt><dd>{t(c)}</dd><dt>Ve primero</dt><dd>{t(d)}</dd></dl></li>' for a, b, c, d in D.ESTATUS)
    si = lambda v: Html(est('L', 'Sí') if v else '<span class="no">No</span>')
    donde = [(a, si(b), si(c)) for a, b, c in D.PORTAL]
    fotos = ''.join(f'<li><img src="img/app-{k}.jpg" width="480" height="960" loading="lazy" alt="Pantalla {n} de la app: {html.escape(d[0].lower() + d[1:])}"><b>{t(n)}</b><span>{t(d)}</span></li>' for k, n, d in D.PANTALLAS)
    return seccion('portal', 'Portal del socio y app', 'Es la misma cuenta en dos lugares: en la página y en la app. Lo primero que se entiende es qué hacemos y cómo va la persona.',
        h3('Lo que cambia según su estatus'), f'<ul class="estatus">{est_}</ul>',
        h3('Qué va en cada lugar'), tabla(['Qué', 'En la página', 'En la app'], donde, 'compacta'),
        figura(f'<ul class="pantallas">{fotos}</ul>', 'Así queda la app con los packs y los puntos de esta guía', 'Persona y cantidades de ejemplo.'),
        h3('Lo que le falta a la app'), lista(D.APPFALTA), p('No detiene la apertura: la página y el CRM funcionan sin ella. Mientras tanto, la carta se escribe en el formulario «Mi carta» y recepción registra la asistencia.'))

def tienda():
    c = ''
    for foto, n, precio, color, tallas, e in D.CATALOGO:
        img = f'<img src="img/{foto}.jpg" width="600" height="750" loading="lazy" alt="{html.escape(n)}">' if foto else '<div class="sinfoto">Falta la foto</div>'
        c += f'<li>{img}<b>{t(n)}</b><p class="precio"><strong>{precio}</strong></p><p>{t(color)}. {t(tallas)}.</p>{est("D") if e == "D" else ""}</li>'
    return seccion('tienda', 'Tienda UBKN', 'Empieza solo con ropa. Vive en la tienda de Go High Level y se enseña en la página.', f'<ul class="catalogo">{c}</ul>', tabla(['Tema', 'Cómo funciona'], D.TIENDA),
        nota('Faltan las piezas de cada modelo, las descripciones, el costo del envío y la política de cambios. Mientras tanto se enseñan los productos sin botón de compra.', 'Para vender en línea.'))

def todo(): return parte('socio', 'Portal, app y tienda', 'Lo que ve la persona cuando ya es socia.', portal(), tienda())
