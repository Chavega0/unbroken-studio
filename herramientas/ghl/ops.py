import json,sys,os
B=sys.argv[1]
for f in sys.argv[2:]:
    d=json.load(open(os.path.join(B,f+'.json')))
    print('==',f, d.get('servers'))
    for p,ms in d['paths'].items():
        for m,o in ms.items():
            if m in('get','post','put','delete','patch'):
                sec=[ (list(s.keys())[0], list(s.values())[0]) for s in o.get('security',[])]
                print(f"{m.upper():6} {p}  | {o.get('summary','')} | {sec}")
