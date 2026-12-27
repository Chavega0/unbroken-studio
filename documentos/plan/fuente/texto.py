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
A['élite queda'] = 18000 - 800 - 720 - fee(18000, .0349 + .0769)
A['fundador queda'] = 2498 - 800 - 2498*.04 - fee(2498, .0349)
esp = {
 '$432,000': 12*1800*20, '$259,200': 12*1800*12, '$720,000': 12*1800/.03, '$14,141': A['élite queda'], '$1,492': A['fundador queda'],
 '$17,267': 18000 - fee(18000,.0349), '$15,661': 18000 - fee(18000,.1118), '$2,339': fee(18000,.1118), '$106': fee(2498,.0349),
 '$2,498': 699+1799, '$302': 2800-2498, '$1,570': .4*1800+.35*1500+.25*1300, '$78,500': 50*1570, '$15,700': 50*1570*.2,
 '$29,976': 12*2498, '$76,482': 9*2498+3*18000, '$122,988': 6*2498+6*18000, '$14,400': 18*800, '$2,400': 18000-15600, '$45,000': 18*2500, '$21,600': 12*1800, '$1,892': A['fundador queda']+400, '$12,441': A['élite queda']-1700, '$14,541': A['élite queda']+400,
}
mal = [(k, round(v)) for k, v in esp.items() if f'${v:,.0f}' != k or k not in t]
print('cuentas revisadas', len(esp), 'fallas', mal)
S = lambda r: sum(r**k for k in range(12)); N = lambda r: 12*(1-r**24)/(1-r)
print('mensualidades', [round(S(r),1) for r in (.9,.95,.97)], 'socios mes 24', [round(N(r)) for r in (.9,.95,.97)], 'equilibrio', [math.ceil(120000/p) for p in (1300,1500,1570,1800)])
print('HITs 2/sem', [math.ceil(x/24) for x in (100,500,1000)], '3/sem', [math.ceil(x/36) for x in (100,500,1000)], 'min/sem', 50*2, 20*2, round(100/13*3), round(5*10/4.33))
print('−$208', round(A['fundador queda'] - 1700), '−$208' in t)
for n, c, f, k, cl in (('conservador', 200, (.6,.55,.6,.4), 2500, 1000), ('moderado', 110, (.7,.6,.65,.5), 800, 400), ('optimista', 80, (.85,.68,.7,.5), 400, 200)):
    x = 1; v = []
    for q in f: x *= q; v.append(round(x*100, 1))
    m = 1
    while (10000//k) * (1-.95**m)/.05 < 50: m += 1
    print(n, 'embudo', v, 'por socio', round(c/x), 'dice', k, '| por clase', round(c/(v[2]/100)), 'dice', cl, '| socios', 6000//k, 10000//k, '| 50 socios en el mes', m)
print('enero y febrero conservador', (6000+10000)/2500, '· 12 meses', 21600/2500, '· moderado', round(110/.14), '· Two-Brain', round(84/420*60.9, 1), '% · enero', round(140*1.35), round(140*1.55))
ids = set(re.findall(r'id="([^"]+)"', h)); print('anclas rotas', [a for a in re.findall(r'href="#([^"]+)"', h) if a not in ids], 'ids repetidos', [i for i in ids if h.count(f'id="{i}"') > 1])
m = re.search(r'<meta name="claude:search" content="([^"]*)"', h); print('search', len(m.group(1)), m.group(1)); print(re.search(r'<title>.*?</title>', h).group(0))
