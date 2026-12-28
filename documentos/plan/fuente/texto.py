# Palabras que no deben salir y cuentas del documento, contra el HTML final
import re, html, pathlib, math
h = pathlib.Path('/home/user/unbroken-plan/index.html').read_text()
cuerpo = re.sub(r'<(script|style)\b.*?</\1>', ' ', h, flags=re.S)
t = html.unescape(re.sub(r'<[^>]+>', ' ', cuerpo)).replace('\xa0', ' ').replace('\xad', '')
t = re.sub(r'\s+', ' ', t); attrs = ' '.join(re.findall(r'(?:data-t|aria-label|alt|content|title)="([^"]*)"', h))
todo = t + ' ' + html.unescape(attrs)
print('palabras', len(t.split()))
for w in ['reunión','reunion','minuta','según el video','en el video','ponente','Fight','Rebel','Aquí nadie te pega','te pega','te pegue','te peguen','no combates','combate contigo','sin combatir','sin contacto','sin golpes','sin pelear','de cada 100 personas que ya','se van','Tu única pelea','Claude','Opus','GPT','Anthropic','gmail','iPhone','gimnasio anterior','cambio de nombre','se cambió','antes se llamaba','45 minutos','round','Nadie te pega','darse de baja','bajas mensuales','TODO','lorem','undefined','NaN','None']:
    for m in re.finditer(re.escape(w), todo, flags=0 if w[0].isupper() else re.I):
        print(' ·', w, '→', todo[max(0, m.start()-45):m.end()+45])
E = 1.16
fee = lambda m, r: (m * r + 4) * E
A = {}
A['élite queda'] = 17999 - 800 - 17999*.04 - fee(17999, .0349 + .0769)
A['fundador queda'] = 1799 - 800 - 1799*.04 - fee(1799, .0349)
MIX = .4*1799 + .35*17999/12 + .25*1299
HOGAR = 116197/3
esp = {
 '$431,760': 12*1799*20, '$259,056': 12*1799*12, '$719,600': 12*1799/.03, '$14,140': A['élite queda'], '$850': A['fundador queda'],
 '$17,266': 17999 - fee(17999,.0349), '$15,660': 17999 - fee(17999,.1118), '$2,339': fee(17999,.1118), '$77': fee(1799,.0349),
 '$2,798': 999+1799, '$999': 2798-1799, '$1,569': MIX, '$78,500': round(50*MIX, -2), '$15,700': round(10*MIX, -2),
 '$21,588': 12*1799, '$70,188': 9*1799+3*17999, '$118,788': 6*1799+6*17999, '$14,400': 18*800, '$45,000': 18*2500, '$1,250': A['fundador queda']+400, '$12,440': A['élite queda']-1700, '$14,540': A['élite queda']+400,
 '$59,967': 1799/.03, '$35,980': 1799*20, '$17,990': 1799*10, '$38,700': round(HOGAR, -2), '$59,600': round(17876/.3, -2), '$701': 2500-1799, '$57,000': round(26*14/2*MIX*.2, -3),
}
mal = [(k, round(v)) for k, v in esp.items() if f'${v:,.0f}' != k or k not in t]
print('cuentas revisadas', len(esp), 'fallas', mal)
por = {'4.6%': 1799/HOGAR, '31%': 1-1799/2599, '40%': 1-1799/2999, '28%': 1-1799/2500, '46%': 17876/HOGAR, '3.0%': 1799/(17876/.3), '49%': 116197/77864-1, '3.4%': 1299/HOGAR, '6.7%': 2599/HOGAR, '12.2%': 4720/HOGAR}
print('porcentajes', [(k, round(v*100, 1)) for k, v in por.items() if (f'{v*100:.1f}%' if '.' in k else f'{v*100:.0f}%') != k or k not in t] or 'bien')
print('socios por renta', [math.ceil(m*420/.2/MIX) for m in (100,150,200,250)], '50 m²', round(50*420/.2/MIX), 'caben', 26*14//2, 'metros', round(26*14/2*MIX*.2/420), '· HYROX', round(13500/2800, 1))
viejo = [w for w in ('$1,800', '$1,300', '$18,000', '$2,498', '$699', '$1,570', '$21,600', 'cuarta alcaldía', 'devolvemos la inscripción') if w in todo.replace('$1,300 a $1,400', '')]
print('precios de antes', viejo or 'ninguno')
S = lambda r: sum(r**k for k in range(12)); N = lambda r: 12*(1-r**24)/(1-r)
print('mensualidades', [round(S(r),1) for r in (.9,.95,.97)], 'socios mes 24', [round(N(r)) for r in (.9,.95,.97)], 'equilibrio', [math.ceil(120000/p) for p in (1299,1500,1569,1799)])
print('HITs 2/sem', [math.ceil(x/24) for x in (100,500,1000)], '3/sem', [math.ceil(x/36) for x in (100,500,1000)], 'min/sem', 50*2, 20*2, round(100/13*3), round(5*10/4.33))
print('−$850', round(A['fundador queda'] - 1700), '−$850' in t)
for n, c, f, k, cl in (('conservador', 200, (.6,.55,.6,.4), 2500, 1000), ('moderado', 110, (.7,.6,.65,.5), 800, 400), ('optimista', 80, (.85,.68,.7,.5), 400, 200)):
    x = 1; v = []
    for q in f: x *= q; v.append(round(x*100, 1))
    m = 1
    while (10000//k) * (1-.95**m)/.05 < 50: m += 1
    print(n, 'embudo', v, 'por socio', round(c/x), 'dice', k, '| por clase', round(c/(v[2]/100)), 'dice', cl, '| socios', 6000//k, 10000//k, '| 50 socios en el mes', m)
print('enero y febrero conservador', (6000+10000)/2500, '· 12 meses', 21588/2500, '· moderado', round(110/.14), '· Two-Brain', round(84/420*60.9, 1), '% · enero', round(140*1.35), round(140*1.55))
ids = set(re.findall(r'id="([^"]+)"', h)); print('anclas rotas', [a for a in re.findall(r'href="#([^"]+)"', h) if a not in ids], 'ids repetidos', [i for i in ids if h.count(f'id="{i}"') > 1])
m = re.search(r'<meta name="claude:search" content="([^"]*)"', h); print('search', len(m.group(1)), m.group(1)); print(re.search(r'<title>.*?</title>', h).group(0))
