# 8–10. mód adatai: átigazolások posztonként (tp), klubok kezdőbetű szerint (abc), feleletválasztós kvíz (mc),
# és a Bajnokság napi átigazolás-listáinak sorrendje (daypool). A meglévő lib/modes-data.json-t bővíti.
import json, random, os
H=os.path.dirname(os.path.abspath(__file__)); B=H+'/data'  # mk_pos.py és mk_abc.py kimenete
D=json.load(open(H+'/../../lib/modes-data.json'))
tp=json.load(open(B+'/tp_sets.json'))
TPNOTE='Forrás: Transfermarkt (bónuszokkal együtt, euróban), csak a top 5 bajnokságba érkezők. A poszt az átigazoláskori fő poszt (Transfermarkt), néhány esetben kézzel javítva (pl. Neymar, Dembélé: szélső). Időszak: 1992 nyarától 2026 januárjáig.'
for s in tp:
    s['note']=TPNOTE
    for r in s['rows']:
        if r['n']=='Lucas Hernández': r['a']='középhátvédként is játszott'
D['tp']=tp
a=json.load(open(B+'/abc.json'))
from collections import defaultdict
by=defaultdict(list)
for i,c in enumerate(a['clubs']): by[c['k']].append(i)
LGS=['Premier League','La Liga','Serie A','Bundesliga','Ligue 1']
sets=[]
for k in sorted(by): sets.append(dict(id='abc_'+k,letter=k,lg=None,ix=by[k]))
for lg in LGS:
    for k in sorted(by):
        m=[i for i in by[k] if a['clubs'][i]['lg']==lg]
        if m and m!=by[k]: sets.append(dict(id=f'abc_{k}_{lg.replace(" ","").lower()}',letter=k,lg=lg,ix=m))
D['abc']=dict(clubs=a['clubs'],sets=sets)
ns={}; exec(open(H+'/mc.py').read(),ns)
D['mc']={lv:[dict(q=q,a=c,w=w,x=x) for q,c,w,x in L] for lv,L in ns['MC'].items()}
ids=[s['id'] for s in D['tr']+tp]; random.Random(20261211).shuffle(ids); D['daypool']=ids
D['names']=sorted(set(D['names'])|{r['n'] for s in tp for r in s['rows']}|{n for s in tp for n in s['next']})
json.dump(D,open(H+'/../../lib/modes-data.json','w'),ensure_ascii=False)
print('tp',len(tp),'abc',len(sets),'mc',{k:len(v) for k,v in D['mc'].items()},'pool',len(ids),'names',len(D['names']))
