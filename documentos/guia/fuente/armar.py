"""Arma la guía: python3 fuente/armar.py deja index.html junto a esta carpeta."""
import sys, pathlib, re
AQUI = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
from piezas import t
from partes import empieza, estudio, diseno, pagina, crm, portal, entrega

cuerpo = '\n'.join(m.todo() for m in (empieza, estudio, diseno, pagina, crm, portal, entrega))
# El índice sale de las secciones: parte, y sus títulos.
idx = ''
for bloque in re.split(r'(?=<div class="parte" id=")', cuerpo)[1:]:
    ligas = ''.join(f'<a href="#{i}">{h}</a>' for i, h in re.findall(r'<section id="([\w-]+)"><h2>(.*?)</h2>', bloque))
    idx += f'<div><b>{re.search(r"cinta-t.>(.*?)</p>", bloque)[1]}</b>{ligas}</div>'
ids = re.findall(r'\sid="([^"]+)"', cuerpo); assert len(ids) == len(set(ids)), [x for x in ids if ids.count(x) > 1]
for h in re.findall(r'href="#([^"]+)"', cuerpo + idx): assert h in ids, 'liga rota: ' + h
for f in re.findall(r'(?:src|poster)="(img/[^"]+)"', cuerpo): assert (AQUI.parent / f).exists(), f
busca = 'Guía para construir el CRM de Unbroken Studio en Go High Level y su página web: qué ya existe, packs y precios, horario, diseño, contenido y reglas de la página, cobros con Mercado Pago, calendarios, campos, embudos, 32 automatizaciones con sus mensajes, puntos y ranking, tableros, permisos, plan de trabajo, pruebas, lo que falta decidir y las 70 respuestas del estudio.'
assert len(busca) < 600
pag = f'''<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<title>Guía para construir Unbroken</title>
<meta name="claude:search" content="{busca}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;650;700&family=Montserrat:wght@700;800&display=swap">
<style>
{(AQUI / "estilo.css").read_text()}</style>
</head>
<body>
<header class="portada"><div>{estudio.logo()}<h1>Guía para construir&nbsp;&#8203;Unbroken</h1><p>Todo lo que necesitas para hacer el CRM en Go High Level y la página web: qué ya existe, qué falta y cómo debe quedar.</p><p class="sello">Estado al 30 de diciembre de 2026</p></div></header>
<div class="hoja">
<nav class="indice" aria-label="Índice"><div class="idx">{idx}</div></nav>
<main>
<details class="indice-m"><summary>Índice</summary><div class="idx">{idx}</div></details>
{cuerpo}
<footer class="fin">Unbroken Studio. Hoy le ganas al de ayer.</footer>
</main>
</div>
<script>
{(AQUI / "guion.js").read_text()}</script>
</body>
</html>
'''
(AQUI.parent / 'index.html').write_text(pag)
print('index.html', len(pag.encode()) // 1024, 'k;', cuerpo.count('<section'), 'secciones;', cuerpo.count('<figure'), 'figuras;', cuerpo.count('<table'), 'tablas;', cuerpo.count('auto-d'), 'automatizaciones;', cuerpo.count('data-casilla'), 'casillas')
