import json,re
r=json.load(open('uel.json'))
TM={'Internazionale':'Inter','Athletic Bilbao':'Athletic Bilbao','CSKA Moscow':'CSZKA Moszkva','Shakhtar Donetsk':'Sahtar Doneck','Zenit Saint Petersburg':'Zenit','Dnipro Dnipropetrovsk':'Dnyipro','Dnipro':'Dnyipro','Atlético Madrid':'Atlético Madrid','Rapid Wien':'Rapid Wien','Milan':'AC Milan','Mallorca':'Mallorca','Zaragoza':'Real Zaragoza','Marseille':'Marseille','Sevilla':'Sevilla'}
def name(c):
    m=re.search(r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]",c)
    if m: return re.sub(r' \(.*?\)','',(m[2] or m[1])).strip()
    m=re.search(r'\{\{(?:ill|interlanguage link)\|([^|}]+)',c); 
    return re.sub(r' \(.*?\)','',m[1]).strip() if m else None
out=[];res=[]
for k,v in r.items():
    t=v['tx']; y=k[:4]; c='kk' if 'Winners' in k else 'el'
    t=re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->','',t,flags=re.S).replace('&nbsp;',' ')
    teams=[]
    P=re.split(r"\n\|\s*GK\s*\|\|",t)
    st=[i.start() for i in re.finditer(r"\n\|\s*GK\s*\|\|",t)]
    subs=[i.start() for i in re.finditer(r"Substitutes?:?'''",t)]
    used=[]
    for s in st:
        if any(u<s<e for u,e in used) : continue
        nx=[x for x in subs if x>s]; 
        if not nx: continue
        e=nx[0]
        if any(x<s and not re.search(r"(Manager|Head coach|Coach)",t[x:s]) for x in subs if x<s and x>(used[-1][0] if used else 0)): continue
        xi=[(p.strip(),name(x)) for p,x in re.findall(r"\n\|\s*([A-Z]{2,3})\s*\|\|(.*)",t[s:e])]
        m=re.search(r"(?:Manager|Head coach|Coach|coach)s?:?'''(.*?)\n\|\}",t[e:],re.S)
        co=name(m[1]) if m else None
        used.append((s,e)); teams.append((xi,co))
    tt=[re.sub(r"[\[\]']",'',x.split('|')[-1] if '[[' in x else x).strip() for x in re.findall(r"\| *title *= *(.*)",t)]
    ib={f:(re.search(r'\| *'+f+r' *= *(.*)',t) or [0,''])[1] for f in('team1','team1score','team2','team2score','details','date','stadium','city')}
    print(k,'|',tt[:2],[ (len(x),c) for x,c in teams],{a:re.sub(r'\{\{.*?\}\}','',b)[:60] for a,b in ib.items()})
    for x,co in teams:
        bad=[z for z in x if z[1] is None or z[0] not in 'GK SW CB RB LB DM CM RM LM RWB LWB MF AM RW LW CF SS RF LF FW'.split()]
        if bad: print('   BAD',bad)
    out.append((c,y,tt[:2],teams))
json.dump(out,open('uel_p.json','w'),ensure_ascii=False)
