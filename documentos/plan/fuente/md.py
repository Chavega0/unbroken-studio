# Versión de texto del plan, para buscar y copiar: python3 fuente/md.py
import re, subprocess
from pathlib import Path
D = Path(__file__).resolve().parent.parent
h = re.sub(r'<(script|style)\b.*?</\1>', '', (D / 'index.html').read_text(), flags=re.S)
def grafico(m):
    a = re.search(r'aria-label="([^"]+)"', m.group(0)[:600])
    return f'<p><em>Gráfico: {a.group(1)}</em></p>' if a else ' '
h = re.sub(r'<svg\b.*?</svg>', grafico, h, flags=re.S)
h = re.sub(r'<nav\b.*?</nav>', '', h, flags=re.S)
h = re.sub(r'<img\b[^>]*>', '', h)
en = r'(?:b|span|strong|em|small|a|i|u|mark)'
h = re.sub(rf'(</{en}>)(?=<{en}\b)', r'\1 ', h)
h = re.sub(rf'(</{en}>)(?=[A-ZÁÉÍÓÚÑ¿¡0-9$])', r'\1 ', h)
h = re.sub(rf'(?<=[a-záéíóúñ.%])(<{en}\b)', r' \1', h)
h = re.sub(rf'([\d%]</{en}>)(?=[a-záéíóúñ])', r'\1 ', h)
md = subprocess.run(['pandoc', '-f', 'html', '-t', 'gfm-raw_html', '--wrap=none'], input=h, capture_output=True, text=True, check=True).stdout
md = re.sub(r'\[([^\]]*)\]\(#[^)]*\)', r'\1', md)
md = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', md)
md = re.sub(r'\\\$', '$', md)
md = '\n'.join(l.rstrip() for l in md.splitlines())
md = re.sub(r'\n{3,}', '\n\n', md).strip()
(D / 'Plan de marketing.md').write_text(f'> Versión de texto, para buscar y copiar. Con gráficos: [PDF](Unbroken-Studio-plan-de-marketing-2027.pdf).\n\n{md}\n')
