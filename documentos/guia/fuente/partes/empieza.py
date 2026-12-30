from piezas import *
import datos as D

def caja(x, y, w, h, titulo, lineas, clase='c'):
    if not lineas: return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" class="{clase}"/><text x="{x + w / 2}" y="{y + h / 2 + 5}" text-anchor="middle" class="tt {clase}-t">{titulo}</text>'
    r = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" class="{clase}"/><text x="{x + 16}" y="{y + 28}" class="tt {clase}-t">{titulo}</text>'
    return r + ''.join(f'<text x="{x + 16}" y="{y + 50 + i * 19}" class="tx {clase}-t">{l}</text>' for i, l in enumerate(lineas))
def flecha(d, doble=False): return f'<path d="{d}" class="fl" marker-end="url(#pta)"{" marker-start=" + chr(34) + "url(#ptb)" + chr(34) if doble else ""}/>'
def rot(x, y, lineas, ancla='middle'): return ''.join(f'<text x="{x}" y="{y + i * 16}" text-anchor="{ancla}" class="rt">{l}</text>' for i, l in enumerate(lineas))

def mapa():
    s = '<defs><marker id="pta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z"/></marker><marker id="ptb" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M10 0L0 5L10 10z"/></marker></defs>'
    s += '<rect x="244" y="104" width="428" height="290" rx="12" class="fondo"/><text x="260" y="136" class="tt">Go High Level</text>'
    s += caja(2, 196, 168, 130, 'La persona', ['Llega por Instagram,', 'un anuncio, la', 'fachada o alguien', 'que la recomienda'])
    s += caja(260, 156, 160, 130, 'La página', ['Conoce el estudio,', 'aparta su clase,', 'se inscribe y ve', 'su cuenta'], 'n')
    s += caja(504, 156, 152, 212, 'El CRM', ['Contactos', 'Calendarios', 'Embudos', 'Cobros', 'Mensajes', 'Automatizaciones', 'Puntos y ranking', 'Tableros'])
    s += caja(744, 196, 120, 130, 'El equipo', ['Recepción', 'Ventas', 'Coaches', 'Dirección'])
    s += caja(246, 14, 188, 54, 'WhatsApp y correo', [])
    s += caja(260, 452, 160, 78, 'La app de socios', ['El apoyo'], 'p')
    s += caja(504, 452, 152, 78, 'Mercado Pago', ['Cobra los packs'])
    s += flecha('M170 236H256') + rot(207, 212, ['Conoce', 'y aparta'])
    s += flecha('M420 220H500') + rot(460, 196, ['Cuenta,', 'cita y pago'])
    s += flecha('M656 236H740') + rot(708, 212, ['Qué hacer', 'hoy'])
    s += flecha('M744 290H660') + rot(708, 310, ['Quién', 'llegó'])
    s += flecha('M580 156V41H438') + rot(510, 32, ['Avisos y recordatorios'])
    s += flecha('M246 41H86V192') + rot(98, 90, ['Le llegan a su celular'], 'start')
    s += flecha('M86 326V491H256') + rot(98, 410, ['Cuando ya', 'es socio'], 'start')
    s += flecha('M424 491H462V330H500', True) + rot(452, 418, ['Las mismas', 'clases y puntos'], 'end')
    s += flecha('M580 372V448', True) + rot(592, 426, ['Cobros'], 'start')
    return mapa_cel() + f'<div class="ancho solo-g"><svg viewBox="0 4 866 534" class="mapa" role="img" aria-label="La persona conoce el estudio y aparta en la página. La página y el CRM viven en Go High Level. El CRM manda avisos por WhatsApp y correo, cobra con Mercado Pago, comparte clases y puntos con la app y le dice al equipo qué hacer hoy.">{s}</svg></div>'

def mapa_cel():
    s = '<defs><marker id="ptd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>'
    fl = lambda d: f'<path d="{d}" class="fl" marker-end="url(#ptd)"/>'
    s += caja(16, 2, 268, 76, 'La persona', ['Llega por Instagram, un anuncio,', 'la fachada o una recomendación'])
    s += '<rect x="0" y="114" width="300" height="334" rx="12" class="fondo"/><text x="16" y="141" class="tt">Go High Level</text>'
    s += caja(16, 156, 268, 78, 'La página', ['Conoce el estudio, aparta su', 'clase, se inscribe y ve su cuenta'], 'n')
    s += caja(16, 284, 268, 148, 'El CRM', ['Contactos y embudos', 'Calendarios y cobros', 'Mensajes y automatizaciones', 'Puntos y ranking', 'Tableros'])
    s += fl('M150 78V152') + rot(162, 101, ['Conoce y aparta'], 'start') + fl('M150 234V280') + rot(162, 263, ['Cuenta, cita y pago'], 'start')
    ramas = [('WhatsApp y correo', 'Avisos y recordatorios', 'c'), ('Mercado Pago', 'Cobra los packs', 'c'), ('El equipo', 'Qué hacer hoy y quién llegó', 'c'), ('La app de socios', 'El apoyo: mismas clases y puntos', 'p')]
    for i, (a, b, k) in enumerate(ramas):
        y = 468 + i * 74
        s += caja(40, y, 260, 62, a, [b], k) + fl(f'M18 {448 if i == 0 else y - 43}V{y + 31}H36')
    return f'<svg viewBox="-1 0 302 754" class="mapa cel solo-c" role="img" aria-label="La persona conoce el estudio y aparta en la página. La página y el CRM viven en Go High Level. Del CRM salen los avisos, los cobros, lo que hace el equipo y lo que se ve en la app.">{s}</svg>'

def construir():
    piezas = [
        ('La página', 'Lo principal', 'Donde la persona conoce el estudio, aparta su primera clase, se inscribe y ve su cuenta.', 'pagina'),
        ('El CRM', 'Donde trabaja el equipo', 'Contactos, calendarios, cobros, mensajes, puntos y tableros, en un solo lugar.', 'cuenta'),
        ('La app de socios', 'El apoyo', 'Sus clases, sus puntos y su carta en el celular. Ya está hecha y no detiene nada de esta guía.', 'portal'),
    ]
    tarjetas = ''.join(f'<a class="pieza" href="#{h}"><span class="chico">{t(b)}</span><b>{t(a)}</b><span>{t(c)}</span></a>' for a, b, c, h in piezas)
    return seccion('construir', 'Lo que vas a construir', 'Una persona descubre Unbroken, aparta su primera clase en la página, llega, se inscribe, paga con Mercado Pago, junta puntos y la acompañamos. Todo queda registrado en Go High Level.',
        f'<div class="piezas">{tarjetas}</div>', figura(mapa(), 'La página y el CRM viven en Go High Level'),
        nota('Si otro documento dice algo distinto, vale esta guía.'))

def hoy():
    filas = [(Html(f'<a href="#{d}">{t(a)}</a>'), Html(est(e)), h, f) for a, e, h, f, d in D.HOY]
    leyenda = '<p class="leyenda">' + ''.join(est(k) for k in 'LACDP') + '</p>'
    pasos = ''.join(f'<li><b>{t(a)}</b><span>{t(b)}</span></li>' for a, b in D.PASOS)
    return seccion('hoy', 'Cómo está hoy y qué falta', 'La base de Go High Level ya está creada. Falta ponerle los packs y el horario de esta guía, conectar los cobros y los mensajes, y hacer la página.',
        leyenda, tabla(['Parte', 'Estado', 'Hoy', 'Lo que sigue'], filas), h3('En qué orden conviene hacerlo'), f'<ol class="orden">{pasos}</ol>', p('Cada paso está desglosado, con sus casillas, en [Plan de trabajo](#trabajo).'))

def primer_dia():
    cols = ''.join(f'<div>{h3(k)}{casillas("pide-" + ("a" if k == "Accesos" else "d"), v)}</div>' for k, v in D.PIDE.items())
    cuida = '<ul class="cuida">' + ''.join(f'<li><b>{t(a)}</b> {t(b)}</li>' for a, b in D.CUIDA) + '</ul>'
    return seccion('primer-dia', 'Pide esto el primer día', 'Son los accesos y datos que solo el estudio puede darte.', '<p class="no-imprime">Marca lo que ya tengas: se guarda solo en este navegador.</p>', f'<div class="dos">{cols}</div>', h3('Cuida esto'), cuida)

def camino():
    def fila(nombre, xs, desde):
        c = ''.join(f'<li><b>{t(a)}</b><p>{t(b)}</p><dl><dt>El sistema</dt><dd>{t(s)}</dd><dt>Sigue</dt><dd>{t(q)}</dd></dl></li>' for a, b, s, q, _ in xs)
        return f'<div class="tramo"><p class="tramo-t">Embudo «{nombre}»</p><ol start="{desde}">{c}</ol></div>'
    v, m = [x for x in D.CAMINO if x[4] == 'Ventas'], [x for x in D.CAMINO if x[4] == 'Miembros']
    return seccion('camino', 'El camino de una persona', 'Son ocho etapas: cuatro para vender y cuatro para cuidar. Todo lo que construyas sirve a una de ellas.',
        figura(fila('Ventas', v, 1) + fila('Miembros', m, 5), 'En cada etapa el sistema hace algo y alguien sigue', clase='camino'),
        h3('Quién hace qué en el equipo'), tabla(['Quién', 'Cada día', 'Cada semana', 'Cada mes'], D.ROLES),
        detalle('La plática de ventas, en seis pasos', tabla(['Paso', 'Qué se pregunta o se dice', 'Dónde se anota'], D.PLATICA) + p('Los packs se ofrecen en este orden: ' + ', '.join(D.OFERTA[:-1]) + ' y, si todavía no decide, una fecha para volver a platicar.')),
        detalle('Palabras que vas a leer', '<dl class="glosario">' + ''.join(f'<div><dt>{t(a)}</dt><dd>{t(b)}</dd></div>' for a, b in D.GLOSARIO) + '</dl>'))

def todo(): return parte('empieza', 'Empieza aquí', 'Qué se construye, cómo está hoy y por dónde empezar.', construir(), hoy(), primer_dia(), camino())
