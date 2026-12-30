from piezas import *
import datos as D, pathlib, re
RAIZ = pathlib.Path(__file__).resolve().parents[4]

def logo(clase=''):
    s = (RAIZ / 'app/marca/logo.svg').read_text(); cuerpo = re.sub(r'(fill|stroke)="#fff"', r'\1="currentColor"', re.search(r'<svg[^>]*>(.*)</svg>', s, re.S)[1]); vb = re.search(r'viewBox="([^"]+)"', s)[1]
    return f'<svg class="logo {clase}" viewBox="{vb}" role="img" aria-label="UBKN Unbroken Studio">{cuerpo}</svg>'

def marca():
    ficha = '<dl class="ficha">' + ''.join(f'<div><dt>{t(a)}</dt><dd>{t(b)}</dd></div>' for a, b in D.FICHA) + '</dl>'
    return seccion('marca', 'La marca y cómo habla', 'Unbroken es un estudio aspiracional: se compara con Commando, Síclo o HYROX. Lo que escribas en la página, los mensajes y los formularios sigue estas reglas.',
        f'<div class="logos"><div class="oscuro">{logo()}</div><div>{logo()}</div></div>', ficha,
        h3('Las frases'), tabla(['Para', 'Frase', 'Dónde va'], D.FRASES), h3('Las palabras'), '<ul class="dice">' + ''.join(f'<li><b>{t(a)}</b><span>no «{t(b)}»</span></li>' for a, b in D.DICE) + '</ul>', h3('El tono'), lista(D.TONO),
        nota('Colores, letras, íconos, fotos y acomodo están en [El diseño de la página](#portada).', 'Cómo se ve.'))

def packs():
    c = ''
    for x in D.PACKS:
        c += f'<li class="{"negro" if x.get("negro") else ""}"><b class="pack-n">{t(x["n"])}</b><p class="precio"><strong>{x["p"]}</strong> {t(x["c"])}</p><p>{t(x["r"])}</p>{lista(x["l"])}{f"<p class={chr(34)}duda{chr(34)}>{est("D", "Por definir")} {t(x["d"])}</p>" if x.get('d') else ""}</li>'
    reglas = [(a, b, Html(regla(e))) for a, b, e in D.REGLAS]
    return seccion('packs', 'Packs, precios y pagos', 'Son cinco packs, en pesos mexicanos y con todos los precios terminados en 99.',
        f'<ul class="packs">{c}</ul>',
        h3('Lo que se paga al entrar'), p('El primer pago junta la inscripción y el primer mes. El socio fundador no paga inscripción; quien regresa paga $499.'),
        tabla(['Pack', 'Socio fundador', 'Con inscripción', 'Al volver', 'Cada mes, después'], D.ENTRADA, 'cifras'),
        nota('«Ven ocho veces en tus primeras cuatro semanas. Si el sistema no es para ti, te devolvemos tu primer mes.»', 'La garantía de socio fundador, con su texto exacto:'),
        h3('Las reglas'), tabla(['Tema', 'Cómo funciona', 'Estado'], reglas),
        nota('Una liga de pago cobra cada mes el día en que la persona se inscribió. Para cobrar a todos del 1 al 5, recepción crea la suscripción desde el contacto y elige la fecha de inicio. Mientras el estudio decide, usa las ligas.', 'Cobrar del 1 al 5.'))

def dia():
    x0, px = 96, 45.8
    X = lambda h: x0 + (h - 6) * px
    s = '<defs><pattern id="raya" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#161616"/><rect width="2.4" height="7" fill="#7a7a7a"/></pattern></defs>'
    for h in range(6, 24):
        if h > 22: break
        n = h if h <= 12 else h - 12
        s += f'<line x1="{X(h)}" x2="{X(h)}" y1="34" y2="196" class="reja"/><text x="{X(h)}" y="24" text-anchor="middle" class="rt">{n} {"am" if h < 12 else "pm"}</text>'
    def b(y, a, z, txt, c, sub=''):
        w = (z - a) * px - 3; cx = X(a) + 1.5 + w / 2
        return f'<rect x="{X(a) + 1.5}" y="{y}" width="{w}" height="54" rx="5" class="b-{c}"/>' + (f'<text x="{cx}" y="{y + (32 if not sub else 25)}" text-anchor="middle" class="bt b-{c}-t">{txt}</text>' if txt else '') + (f'<text x="{cx}" y="{y + 41}" text-anchor="middle" class="bs b-{c}-t">{sub}</text>' if sub else '')
    s += '<text x="0" y="66" class="tt">Lunes a</text><text x="0" y="84" class="tt">viernes</text><text x="0" y="162" class="tt">Sábado</text>'
    for h in (6, 7, 8, 9): s += b(48, h, h + 1, '12', 'h', 'HITTS')
    s += b(48, 10, 11, '', 'q') + f'<text x="{X(10.5)}" y="{48 + 34}" text-anchor="middle" class="bt b-h-t" style="paint-order:stroke;stroke:#161616;stroke-width:5px">?</text>'
    s += b(48, 11, 12.5, 'Fighters', 'f') + b(48, 16, 17, '12', 'k', 'Kids')
    for h in (17, 18, 19, 20): s += b(48, h, h + 1, '12', 'h', 'HITTS')
    s += b(48, 21, 22.5, 'Fighters', 'f') + b(130, 8, 10, 'Fighters', 'f')
    s += f'<text x="{(X(12.5) + X(16)) / 2}" y="79" text-anchor="middle" class="rt">Cerrado</text>'
    return dia_cel() + f'<div class="ancho solo-g"><svg viewBox="0 0 866 204" class="dia" role="img" aria-label="Lunes a viernes hay 12 HITTS de 6 a 11 de la mañana y de 5 a 9 de la noche, Fighters a las 11 y a las 9, y 12 Kids a las 4. Sábado, Fighters de 8 a 10 de la mañana.">{s}</svg></div>'

def dia_cel():
    px, y0 = 36, 34
    Y = lambda h: y0 + (h - 6) * px if h <= 12.5 else y0 + 6.5 * px + 34 + (h - 16) * px
    s = '<defs><pattern id="rayb" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#161616"/><rect width="2.4" height="7" fill="#5c5c5c"/></pattern></defs>'
    s += '<text x="128" y="18" text-anchor="middle" class="tt">Lunes a viernes</text><text x="254" y="18" text-anchor="middle" class="tt">Sábado</text>'
    for h in (6, 7, 8, 9, 10, 11, 12, 16, 17, 18, 19, 20, 21, 22):
        s += f'<line x1="50" x2="300" y1="{Y(h)}" y2="{Y(h)}" class="reja"/><text x="42" y="{Y(h) + 5}" text-anchor="end" class="rt">{h if h <= 12 else h - 12} {"am" if h < 12 else "pm"}</text>'
    def b(x, w, a, z, txt, c):
        y, h = Y(a) + 1.5, (z - a) * px - 3
        return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" class="b-{c}"/><text x="{x + w / 2}" y="{y + h / 2 + 5}" text-anchor="middle" class="bt b-{c}-t">{txt}</text>'
    for h in (6, 7, 8, 9, 17, 18, 19, 20): s += b(56, 144, h, h + 1, '12 HITTS', 'h')
    s += b(56, 144, 10, 11, '12 HITTS o Fighter', 'q') + b(56, 144, 11, 12.5, 'Fighters', 'f') + b(56, 144, 16, 17, '12 Kids', 'k') + b(56, 144, 21, 22.5, 'Fighters', 'f') + b(208, 92, 8, 10, 'Fighters', 'f')
    s += f'<text x="128" y="{Y(12.5) + 22}" text-anchor="middle" class="rt">Cerrado</text>'
    return f'<svg viewBox="0 0 301 {Y(22.5) + 4:.0f}" class="dia cel solo-c" role="img" aria-label="Lunes a viernes hay 12 HITTS de 6 a 11 de la mañana y de 5 a 9 de la noche, Fighters a las 11 y a las 9, y 12 Kids a las 4. Sábado, Fighters de 8 a 10 de la mañana.">{s}</svg>'

def horario():
    clases = [
        ('12 HITTS', 'Lunes a viernes', '6:00, 7:00, 8:00, 9:00 y 10:00 am; 5:00, 6:00, 7:00 y 8:00 pm', '60 min', '45'),
        ('Fighters', 'Lunes a viernes', '11:00 am y 9:00 pm', '90 min', '10'), ('Fighters', 'Sábado', '8:00 am', '2 horas', '1'), ('12 Kids', 'Lunes a viernes', '4:00 pm', '60 min', '5'),
    ]
    assert sum(int(c[4]) for c in clases) == 61
    datos = ''.join(f'<li><b>{a}</b><span>{t(b)}</span></li>' for a, b in (('61', 'clases a la semana'), ('10', 'lugares por clase'), ('610', 'lugares a la semana'), ('2', 'clases al día, como máximo; en 12 Kids, una')))
    return seccion('horario', 'Horario', 'De lunes a viernes, de 6:00 am a 12:30 pm y de 4:00 a 10:30 pm. El sábado, de 8:00 a 10:00 am.',
        figura(dia(), 'Un día entre semana tiene doce clases; el sábado, una', 'La hora rayada, de 10:00 a 11:00 am, está en el horario como 12 HITTS. Falta confirmar si es de Fighter.'),
        f'<ul class="cifras-g">{datos}</ul>', tabla(['Clase', 'Días', 'Empieza', 'Dura', 'Por semana'], clases),
        nota('En el horario, 12 HITTS suma 45 horas por semana y Fighter 17. El estudio pide 40 y 22: sale exacto si la hora de 10:00 a 11:00 am es de Fighter. Mientras se confirma, déjala en 12 HITTS.', 'La hora de 10:00 a 11:00 am.'))

def todo(): return parte('estudio', 'El estudio', 'La marca, los packs y el horario. Todo lo demás se construye con estos datos.', marca(), packs(), horario())
