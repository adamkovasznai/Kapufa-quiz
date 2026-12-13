import json
T=[t for t in json.load(open('/tmp/build/transfers.json')) if t['y']>=2000]  # 2026-12-13 (Ádám): csak a 2000 nyarától kötött átigazolások
exec(open('/tmp/build/mk_tr.py').read().split("SETS=[")[0].split("T=json.load")[1].split('\n',1)[1])  # CN, cn
PM={'GK':'kapus','CB':'középhátvéd','SW':'középhátvéd','LB':'szélső hátvéd','RB':'szélső hátvéd','DM':'középpályás','CM':'középpályás','AM':'középpályás','LM':'középpályás','RM':'középpályás','LW':'szélső','RW':'szélső','CF':'középcsatár','SS':'középcsatár'}
OV=json.load(open('/tmp/build/pos_ov.json')) if __import__('os').path.exists('/tmp/build/pos_ov.json') else {}
def pos(t): return OV.get(f"{t['n']}|{t['y']}", PM.get(t['pos']))
POS=[('gk','kapus','Kapusok'),('cb','középhátvéd','Középhátvédek'),('fb','szélső hátvéd','Szélső hátvédek'),('mf','középpályás','Középpályások'),('w','szélső','Szélsők'),('cf','középcsatár','Középcsatárok')]
SC=[('all','minden idők, top 5 bajnokság',lambda t:True,'könnyű'),('pl','Premier League',lambda t:t['inlg']=='Premier League','közepes'),('laliga','La Liga',lambda t:t['inlg']=='Laliga','közepes'),('seriea','Serie A',lambda t:t['inlg']=='Serie A','nehéz'),('bl','Bundesliga',lambda t:t['inlg']=='Bundesliga','nehéz'),('l1','Ligue 1',lambda t:t['inlg']=='Ligue 1','nehéz'),('d00','2000–2009, top 5 bajnokság',lambda t:2000<=t['y']<=2009,'nehéz'),('d10','2010–2019, top 5 bajnokság',lambda t:2010<=t['y']<=2019,'közepes'),('d20','2020–2026, top 5 bajnokság',lambda t:t['y']>=2020,'közepes')]
out=[]
import sys
for pid,pn,pt in POS:
  for sid,sn,f,d in SC:
    L=sorted([t for t in T if t['inlg'] and pos(t)==pn and f(t)],key=lambda t:(-t['fee'],t['y']))
    top=L[:10]
    while len(L)>len(top) and L[len(top)]['fee']==top[-1]['fee']: top.append(L[len(top)])
    if len(top)<10: print('SHORT',pid,sid); continue
    rows=[];rk=0;prev=None
    for i,t in enumerate(top):
      if t['fee']!=prev: rk=i+1; prev=t['fee']
      rows.append(dict(r=rk,n=t['n'],po=pn,y=t['y'],fee=round(t['fee']/1e6,1),**{'from':cn(t['seller']),'to':cn(t['buyer'])}))
    names={r['n'] for r in rows}; nxt=[]
    for t in L[len(top):]:
      if t['n'] not in names and t['n'] not in nxt: nxt.append(t['n'])
      if len(nxt)>=5: break
    if pid=='gk' and d=='könnyű': d='közepes'
    out.append(dict(id=f'tp_{pid}_{sid}',title=f'{pt} · {sn}',sub='legdrágább érkezők posztonként',d=d,rows=rows,next=nxt))
    if 'show' in sys.argv: print('==',pt,sn); [print(f"   {r['n']:24} {r['y']} {r['fee']}") for r in rows]
json.dump(out,open('/tmp/build/tp_sets.json','w'),ensure_ascii=False)
print(len(out))
