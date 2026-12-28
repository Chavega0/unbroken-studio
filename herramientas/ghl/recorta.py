# Saca de la documentación oficial solo las rutas que usa la app y lo que esas rutas mencionan.
import json,sys
A,OUT=sys.argv[1],sys.argv[2]
USA={'contacts':[('/contacts/','post'),('/contacts/{contactId}','get'),('/contacts/{contactId}','put'),('/contacts/{contactId}','delete'),('/contacts/search/duplicate','get'),('/contacts/search','post'),('/contacts/{contactId}/tags','post'),('/contacts/{contactId}/tags','delete'),('/contacts/{contactId}/tasks','post'),('/contacts/{contactId}/notes','post'),('/contacts/{contactId}/appointments','get')],
'calendars':[('/calendars/','get'),('/calendars/','post'),('/calendars/{calendarId}/free-slots','get'),('/calendars/schedules/search','get'),('/calendars/schedules','post'),('/calendars/events','get'),('/calendars/events/appointments','post'),('/calendars/events/appointments/{eventId}','put')],
'users':[('/users/{userId}','get'),('/users/','get')],'products':[('/products/','get'),('/products/','post'),('/products/{productId}/price','get'),('/products/{productId}/price','post'),('/products/{productId}','put'),('/products/{productId}/price/{priceId}','put')],'v3/workflows-v3':[('/workflows/step-types','get'),('/workflows/definition/validate','post'),('/workflows/search','post'),('/workflows/','post')],'locations':[('/locations/{locationId}/customFields','get'),('/locations/{locationId}/customFields','post'),('/locations/{locationId}/customValues','get'),('/locations/{locationId}/customValues','post'),('/locations/{locationId}/tags','get'),('/locations/{locationId}/tags','post')],
'payments':[('/payments/subscriptions','get'),('/payments/transactions','get')],'conversations':[('/conversations/messages','post')],'forms':[('/forms/upload-custom-files','post')]}
def limpia(x):
    if isinstance(x,dict): return {k:limpia(v) for k,v in x.items() if k not in('description','example','examples','summary','title','x-codeSamples') or not isinstance(v,(str,list,int,float,bool)) and k not in('example','examples')}
    if isinstance(x,list): return [limpia(v) for v in x]
    return x
rutas,esq={}, {}
for f,items in USA.items():
    d=json.load(open(f'{A}/{f}.json')); S=d['components']['schemas']
    def junta(x):
        if isinstance(x,dict):
            r=x.get('$ref')
            if isinstance(r,str) and r.startswith('#/components/schemas/'):
                n=r.split('/')[-1]; k=f'{f}.{n}'; x['$ref']=k
                if k not in esq and n in S: esq[k]=None; y=limpia(json.loads(json.dumps(S[n]))); junta(y); esq[k]=y
            for v in x.values(): junta(v)
        elif isinstance(x,list):
            for v in x: junta(v)
    for p,m in items:
        o=limpia(json.loads(json.dumps(d['paths'][p][m]))); junta(o)
        rutas[f'{m.upper()} {p}']={'parametros':[{'name':q['name'],'in':q['in'],'required':q.get('required',False),'schema':q.get('schema',{})} for q in o.get('parameters',[])],'cuerpo':(o.get('requestBody',{}).get('content',{}).get('application/json',{}) or {}).get('schema'),'respuestas':{k:(v.get('content',{}).get('application/json',{}) or {}).get('schema') for k,v in o['responses'].items() if k.startswith('2')},'permisos':[s for x in o.get('security',[]) for v in x.values() for s in v]}
json.dump({'rutas':rutas,'esquemas':esq},open(OUT,'w'),ensure_ascii=False,indent=0)
print(len(rutas),len(esq)); print(sorted({s for r in rutas.values() for s in r['permisos']}))
