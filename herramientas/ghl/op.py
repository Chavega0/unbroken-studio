import json,sys
f=sys.argv[1]; d=json.load(open(f))
def ref(s):
    while isinstance(s,dict) and '$ref' in s:
        p=s['$ref'].split('/')[1:]; x=d
        for k in p: x=x[k]
        s=x
    return s
def show(s,ind=0,seen=()):
    s=ref(s); pad='  '*ind
    if not isinstance(s,dict): return
    if 'allOf' in s:
        for x in s['allOf']: show(x,ind,seen)
    for k in('oneOf','anyOf'):
        if k in s:
            for i,x in enumerate(s[k]): print(pad+f'<{k} {i}>'); show(x,ind+1,seen)
    if s.get('type')=='array': 
        print(pad+'[]'); show(s.get('items',{}),ind+1,seen); return
    req=set(s.get('required',[]) or [])
    for n,p in (s.get('properties') or {}).items():
        q=ref(p); t=q.get('type','?'); en=q.get('enum'); it=ref(q['items']) if t=='array' and 'items' in q else {}
        de=(p.get('description') or q.get('description') or '').replace('\n',' ')[:230]
        ex=p.get('example',q.get('example'))
        print(f"{pad}{n}{'*' if n in req else ''}: {t}{('<'+str(it.get('type','obj'))+'>') if t=='array' else ''} {('enum='+json.dumps(en or it.get('enum'))) if (en or it.get('enum')) else ''} {de} {('ex='+json.dumps(ex)[:110]) if ex is not None else ''}".rstrip())
        if ind<int(DEPTH) and (q.get('properties') or 'allOf' in q or 'oneOf' in q or 'anyOf' in q): show(q,ind+1,seen)
        elif ind<int(DEPTH) and t=='array' and (it.get('properties') or 'allOf' in it): show(it,ind+1,seen)
DEPTH=sys.argv[2]
for a in sys.argv[3:]:
    m,p=a.split(' ',1); o=d['paths'][p][m.lower()]
    print('\n#####',m,p,'|',o.get('summary')); print((o.get('description') or '')[:900])
    for x in o.get('parameters',[]):
        x=ref(x); s=ref(x.get('schema',{})); print('  param',x['in'],x['name'],'*' if x.get('required') else '',s.get('type'),s.get('enum') or '',(x.get('description') or '')[:260].replace('\n',' '),'ex=',json.dumps(x.get('example',s.get('example')))[:80])
    b=o.get('requestBody')
    if b:
        b=ref(b); print('  BODY')
        for ct,c in b['content'].items(): print('  ',ct); show(c.get('schema',{}),2)
    for code,r in o.get('responses',{}).items():
        if code[0]=='2':
            r=ref(r); print('  RESP',code,r.get('description','')[:100])
            for ct,c in (r.get('content') or {}).items(): show(c.get('schema',{}),2)
