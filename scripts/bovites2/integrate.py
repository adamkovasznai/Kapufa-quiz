import json,re,subprocess
R='/home/user/kapufa-quiz/'
for f in('lib/data.json','lib/modes-data.json','lib/engine.js','lib/finals.js','lib/hints-data.json'):
    open(R+f,'wb').write(subprocess.check_output(['git','-C',R,'show','HEAD:'+f]))
J=lambda p:json.load(open(p))
def W(p,o): open(p,'w').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
D=J(R+'lib/data.json');M=J(R+'lib/modes-data.json')
# hármasok
S={s['id']:s for s in D['sets']}
def addrow(sid,row):
    s=S[sid]; out=s['rows'][-1]['n']; s['rows']=sorted(s['rows'][:-1]+[row],key=lambda r:-r['t']); s['next']=[out]+s['next'][:3]
    for i,r in enumerate(s['rows']): r['r']=1+sum(x['t']>r['t'] for x in s['rows'])
addrow('x_fioremanint',{'r':2,'n':'Gabriel Batistuta','a':{'Fiorentina':331,'Inter':12},'t':343,'f':'Wikipédia karrier-táblázat (összes tétmeccs)'})
addrow('x_lyonmanrom',{'r':8,'n':'Ludovic Giuly','a':{'Lyon':131,'Roma':48},'t':179,'f':'Wikipédia karrier-táblázat (összes tétmeccs)'})
D['sets']=[s for s in D['sets'] if s['id']!='x_laziochefio']+J('n_sets.json')
D['k3']+=[{k:q[k] for k in('lv','club','players','clubs')} for q in J('n_k3.json')]
W(R+'lib/data.json',D)
# listák
tr=[{k:v for k,v in x.items() if k!='k'} for x in J('n_tr.json')]
old,drop,new=J('n_nat.json'); bad=set(drop)|{'nat_brazil_fr1','nat_mali_fr1','nat_colomb_gb1'}
fix={x['id']:{k:v for k,v in x.items() if k!='k'} for x in old}
M['tr']+=tr
M['nat']=[fix.get(x['id'],x) for x in M['nat'] if x['id'] not in bad]+[{k:v for k,v in x.items() if k!='k'} for x in new if x['id'] not in bad]
M['daypool']+=[x['id'] for x in sorted(tr,key=lambda x:__import__('hashlib').md5(x['id'].encode()).hexdigest()) if x['d'] in('könnyű','közepes') and not x['id'].startswith('tr_y')]
for l,q in J('n_mc.json').items(): M['mc'][l]+=q
for t,L in J('n_mct.json').items():
    for l,q in L.items(): M['mct'][t]['lv'][l]+=q
have=set(M['names'])
for L in M['tr']+M['nat']:
    for r in L['rows']:
        for n in [r['n']]:
            if n not in have: have.add(n); M['names'].append(n)
    for n in L.get('next',[]):
        if n not in have: have.add(n); M['names'].append(n)
W(R+'lib/modes-data.json',M)
# engine: országok, becenevek
e=open(R+'lib/engine.js').read()
EN='🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia';DE='🇩🇪 Németország';ES='🇪🇸 Spanyolország';IT='🇮🇹 Olaszország';FR='🇫🇷 Franciaország'
C={c:EN for c in['Crystal Palace','Wolverhampton Wanderers','Southampton','Fulham','Sunderland','Blackburn Rovers','Brighton & Hove Albion','Leeds United']}|{c:DE for c in['Eintracht Frankfurt','VfL Wolfsburg','RB Leipzig','Borussia Mönchengladbach','VfB Stuttgart','Hamburger SV']}|{c:ES for c in['Real Sociedad','Athletic Bilbao','Deportivo La Coruña']}|{c:FR for c in['Lille','Rennes','Nice']}|{c:IT for c in['Torino','Sampdoria','Genoa','Bologna']}|{'Rangers':'🏴󠁧󠁢󠁳󠁣󠁴󠁿 Skócia','Olympiakosz':'🇬🇷 Görögország','Red Bull Salzburg':'🇦🇹 Ausztria','Ferencváros':'🇭🇺 Magyarország'}
i=e.index("const CTRY = "); j=e.index(" };",i); have=e[i:j]
add=''.join(f", '{c}': '{v}'" for c,v in C.items() if f"'{c}'" not in have); e=e[:j]+add+e[j:]
A={'Wolverhampton Wanderers':['wolves','wolverhampton'],'Borussia Mönchengladbach':['gladbach','mgladbach','monchengladbach'],'Deportivo La Coruña':['depor','la coruna','deportivo'],'Ferencváros':['fradi','ftc'],'RB Leipzig':['leipzig'],'Brighton & Hove Albion':['brighton'],'Eintracht Frankfurt':['frankfurt','eintracht'],'VfL Wolfsburg':['wolfsburg'],'VfB Stuttgart':['stuttgart'],'Hamburger SV':['hamburg','hsv'],'Athletic Bilbao':['bilbao','athletic'],'Red Bull Salzburg':['salzburg','rb salzburg'],'Leeds United':['leeds'],'Blackburn Rovers':['blackburn'],'Rangers':['glasgow rangers'],'Crystal Palace':['palace']}
i=e.index("const CALIAS = "); j=e.index(" };",i)
e=e[:j]+''.join(f", '{c}': {json.dumps(v)}".replace('"',"'") for c,v in A.items())+e[j:]
open(R+'lib/engine.js','w').write(e)
# döntők
P=J('uel_p.json'); r=J('uel.json')
TM={'Internazionale':'Inter','Inter Milan':'Inter','CSKA Moscow':'CSZKA Moszkva','Zenit Saint Petersburg':'Zenit','Shakhtar Donetsk':'Sahtar Doneck','Dnipro Dnipropetrovsk':'Dnyipro','Zaragoza':'Real Zaragoza','VfB Stuttgart':'VfB Stuttgart'}
PEN={2000,2007,2014,2021,2022,2023}; GG={2001:'aranygól',2003:'ezüstgól'}
lines=[];RS={'el':[],'kk':[]}
for (c,y,tt,teams),(k,v) in zip(P,r.items()):
    if k.startswith('1998 UEFA Cup W'): continue
    t=v['tx']; g=lambda f:(re.search(r'\| *'+f+r' *= *(.*)',t) or ['',''])[1]
    nm=[re.sub(r'.*\[\[(?:[^\]|]*\|)?([^\]]*)\]\].*',r'\1',g(f)) for f in('team1','team2')]; nm=[TM.get(n,n) for n in nm]
    s=[int(re.search(r'\d+',g(f))[0]) for f in('team1score','team2score')]; Y=int(y)
    et='extra time' in g('details') or 'vertime' in g('details')
    if Y in PEN:
        m=re.search(r'penaltyscore *= *(\d+)\D+(\d+)',t); p=(int(m[1]),int(m[2])); w=0 if p[0]>p[1] else 1
        res=f'{s[0]}–{s[1]}, tizenegyesekkel'
        assert s[0]==s[1]
    else:
        assert s[0]!=s[1],k; w=0 if s[0]>s[1] else 1; res=f'{max(s)}–{min(s)}'+(f' ({GG[Y]})' if Y in GG and c=='el' else ' (h.u.)' if et else '')
    RS[c].append([y,nm[w],res,nm[1-w]]); L=[]
    for n,(xi,co) in zip(nm,teams):
        co={'Germán Burgos':'Diego Simeone'}.get(co,co); xi=[({'RCB':'CB','LCB':'CB'}.get(a,a),b) for a,b in xi]
        assert len({b for a,b in xi}|{co})==12,(k,n)
        L.append(f"{n}|{co}|"+';'.join(f'{a}={b}' for a,b in xi))
    lines.append(f'{c}{y}#'+'#'.join(L))
f=open(R+'lib/finals.js').read()
f=f.replace("\n`;\n","\n"+'\n'.join(lines)+"\n`;\n",1)
q=lambda x:"'"+x.replace("'","\\'")+"'"
rs=''.join(f"  {c}: [" + ',\n    '.join(', '.join('['+', '.join(map(q,z))+']' for z in RS[c][i:i+4]) for i in range(0,len(RS[c]),4))+"],\n" for c in RS)
f=f.replace("\n};\nconst COMP",'\n'+rs+"};\nconst COMP",1)
f=f.replace("vb: { name: 'VB', of: 'vb-döntő' } };","vb: { name: 'VB', of: 'vb-döntő' }, el: { name: 'EL', of: 'Európa-liga-döntő' }, kk: { name: 'KEK', of: 'KEK-döntő' } };\n// 2009-ig UEFA-kupa volt a sorozat neve\nconst ofName = (c, y) => c === 'el' && +y < 2010 ? 'UEFA-kupa-döntő' : COMP[c].of;")
f=f.replace("esc(C.of)","esc(ofName(f.c, f.y))").replace("COMP[o.f.c].of}","ofName(o.f.c, o.f.y)}")
f=f.replace("c === 'bl' ? `","c === 'bl' || c === 'el' || c === 'kk' ? `")
f=f.replace("['vb', 'VB'], ['mix'","['vb', 'VB'], ['el', 'UEFA-kupa / EL'], ['kk', 'KEK'], ['mix'")
f=f.replace("BL-, EB- és vb-döntők 1992-től.","BL-, EB- és vb-döntők 1992-től, 2026-12-27 óta UEFA-kupa/EL (1998-tól) és KEK (1992–1999) is.\n// Az 1998-as KEK-döntő kimarad: Vialli játékos-edzőként kezdett is, így csak 23 név lenne.")
open(R+'lib/finals.js','w').write(f)
print(len(lines),[x[:3]+x[3:] for x in RS['el']+RS['kk']])
print(len(D['sets']),len(D['k3']),len(M['tr']),len(M['nat']),len(M['daypool']),len(M['names']),{l:len(q) for l,q in M['mc'].items()})

import csv
X=open(R+'scripts/hints/to_hu.py').read(); ns={}
i=X.index("C={"); exec(X[i:X.index("out={}")],ns); C,Pz=ns['C'],ns['P']
if __import__('sys').argv[1:]==['h']:
    subprocess.run(['python3',R+'scripts/hints/match.py'],check=True,stdout=subprocess.DEVNULL)
    H=J('/tmp/hb/hints_raw.json'); O=J(R+'lib/hints-data.json'); ids={x['id'] for x in tr+M['nat'] if x['id'] not in O or x['id'] in fix}
    for i in list(O):
        if i in bad: del O[i]
    for i in ids: O[i]={n:[' '.join(C[v['na']]),Pz[v['po']],v['b'] or 0] for n,v in H[i].items() if v['na'] in C and v['po'] in Pz}
    W(R+'lib/hints-data.json',O)
    tot=sum(len(x['rows']) for x in tr+M['nat'] if x['id'] in ids); print('hints',len(ids),tot,sum(len(O[i]) for i in ids))
