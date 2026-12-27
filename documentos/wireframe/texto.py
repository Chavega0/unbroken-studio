# Saca el texto visible de cada hoja. Uso: python3 texto.py [hoja...]
import re, sys, os, html, glob
R = os.path.dirname(os.path.abspath(__file__))
def texto(h):
    t = open(f'{R}/project/{h}.dc.html').read()
    c = re.search(r'</helmet>(.*?)</x-dc>', t, re.S)[1]
    c = re.sub(r'<svg[^>]*aria-label="([^"]*)"[^>]*>.*?</svg>', r' [\1] ', c, flags=re.S)
    c = re.sub(r'<svg.*?</svg>', ' ', c, flags=re.S)
    c = re.sub(r'<span role="img" aria-label="([^"]*)"[^>]*>', r' [\1] <span>', c)
    c = re.sub(r'</(td|th)>', ' | ', c)
    c = re.sub(r'</(p|h1|h2|h3|li|tr|div|section|header|label|a|button|dt|dd|caption|legend|option|b)>|<br>', '\n', c)
    c = html.unescape(re.sub(r'<[^>]+>', ' ', c)).replace('\xa0', ' ')
    return '\n'.join(x for x in (re.sub(r'\s+', ' ', l).strip(' ') for l in c.split('\n')) if x and x != '|')
if __name__ == '__main__':
    for h in sys.argv[1:] or sorted(os.path.basename(f)[:-8] for f in glob.glob(f'{R}/project/*.dc.html')):
        print(f'=== {h}'); print(texto(h).replace('\n', ' / '))
