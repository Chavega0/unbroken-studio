import sys, pathlib, re
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import s1, s2, s3, s4, s5, s6, s7
here = pathlib.Path(__file__).parent
css = (here / 'style.css').read_text()
js = (here / 'app.js').read_text()
hot = (here / 'hot.html').read_text().strip()
search = ("Plan de marketing de Unbroken Studio para su apertura en División del Norte 3396, Coyoacán: mercado y comparativa con estudios aspiracionales como Commando, Síclo y HYROX, rentas e ingresos de la zona, cliente, marca y oferta con plan anual, contenido, ads, ventas y CRM, "
          "Customer Experience con el ciclo de vida del cliente, datos e IA, calendario y decisiones. Documento largo en blanco y negro con muchos gráficos y una calculadora de punto de equilibrio.")
assert len(search) < 600
body = '\n'.join([s1.resumen(), s1.mercado(), s2.cliente(), s3.marca(), s4.organico(), s4.ads(), s5.ventas(), s6.experiencia(), s7.datos(), s7.cierre()])
# Espacio duro entre cifra y unidad para que no se separen al final del renglón
NB = '\u00a0'
def duro(t):
    t = re.sub(r'(\d) (km|m|m²|min|mil|s|HITs)(?![\wáéíóúñ])', r'\1' + NB + r'\2', t)
    t = re.sub(r'\b(HIT|ICP|parte|ep\.) (\d)', r'\1' + NB + r'\2', t)
    return t.replace('EE. UU.', 'EE.' + NB + 'UU.')
body = ''.join(x if x.startswith('<') else duro(x) for x in re.split(r'(<[^>]+>)', body))
html = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Unbroken Studio plan de marketing 2027</title>
<meta name="claude:search" content="{search}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=Montserrat:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<style>
{css}</style>
</head>
<body>
<header class="cover">
  <div class="wrap">
    <div class="mark"><img src="logo.jpg" alt="UBKN Unbroken Studio"></div>
    <h1>Plan de marketing 2027</h1>
    <p>Documento para socios · Av. División del Norte 3396, Coyoacán · 28 de diciembre de 2026</p>
    <div class="values"><span>Striking fitness</span><span>El sistema</span><span>Comunidad</span><span>Inquebrantable</span></div>
  </div>
</header>
<main class="wrap">

{body}
</main>
<footer><div class="wrap"><span>UBKN · Unbroken Studio</span><span>Plan de marketing 2027</span></div></footer>
<div id="tip" role="status"></div>
<script>
{js}</script>
{hot}
</body>
</html>
'''
import os; out = pathlib.Path(os.environ.get("SALIDA", str(here.parent / "index.html")))
out.write_text(html)
print(out, len(html.encode()), 'bytes', html.count('<figure'), 'figuras', html.count('class="tw'), 'tablas')
