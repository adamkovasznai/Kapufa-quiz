import json,re,sys
sys.path.insert(0,'.')
from sq import nz
from asm import clean
from build_teams import T,W,XI
P,S=json.load(open('data/asm.json'));R=json.load(open('data/rate.json'))
rank={p for p in R}
# azonos játékosok összevonása
def by(n,b=None):
    h=[p for p in P if nz(P[p]['n'])==nz(n) and (b is None or P[p]['b'][:4]==str(b))]
    return h
for n,b in (('Eric García',2001),('Danilo Pereira',1991),('Guti',1976)):
    h=sorted(by(n,b),key=lambda p:p.startswith('man'))
    for x in h[1:]:
        for k in S.values():
            if x in k: k.remove(x);k.append(h[0]) if h[0] not in k else None
        if x in R and h[0] not in R: R[h[0]]=R[x]
        P[h[0]]['xp']+=P[x]['xp'];P[h[0]].setdefault('xn',P[x].get('xn') or P[h[0]]['n'])
def one(n): 
    h=[p for p in P if nz(P[p]['n'])==nz(n) or nz(P[p].get('xn',''))==nz(n) or nz(clean(P[p]['t']))==nz(n)]
    return max(h,key=lambda p:P[p]['l'])
for n,ks in {'Raúl':['Real Madrid|2008'],'Guti':['Real Madrid|2008'],'Pepe':['Real Madrid|2008','Real Madrid|2014'],'Mikel John Obi':['Chelsea|2015'],'Dida':['AC Milan|2004'],'Kakha Kaladze':['AC Milan|2004'],'Rodri':['Manchester City|2021','Manchester City|2022','Manchester City|2023','Manchester City|2024'],'Jan Oblak':['Atlético Madrid|2021'],'Virgil van Dijk':['Liverpool|2020','Liverpool|2022','Liverpool|2025'],'Jamie Carragher':['Liverpool|2007'],'Serge Gnabry':['Bayern München|2026']}.items():
    p=one(n)
    for k in ks:
        if p not in S[k]: S[k].append(p);print('+',P[p]['n'],k)
for n,ks in {'Mickaël Landreau':['Nantes|2001']}.items():
    p=one(n)
    for k in ks: S[k].append(p) if p not in S[k] else None
P['x1']=dict(n='Geoffrey Jourdren',t='Geoffrey Jourdren',b='1986-02-04',l=14,po=['Q201330'],xp=[],k=[]);S['Montpellier|2012'].append('x1');R['x1']=dict(r=80,pos=['GK'])
for n,q in (('Gianluca Zambrotta','RW'),('Ewerthon','LW')): R.setdefault(one(n),dict(r=84,pos=['ST']))['pos'].append(q)
XM={'GK':'GK','RB':'RB','RWB':'RB','LB':'LB','LWB':'LB','CB':'CB','SW':'CB','DM':'CM','CM':'CM','AM':'CM','MF':'CM','RM':'RW','RW':'RW','RF':'RW','LM':'LW','LW':'LW','LF':'LW','CF':'ST','SS':'ST','FW':'ST'}
QM={'Q201330':['GK'],'Q1317534':['GK'],'Q172964':['GK'],'Q336286':['CB','RB','LB'],'Q268258':['CB'],'Q1489923':['CB'],'Q90173132':['RB','LB'],'Q107213256':['LB'],'Q65658786':['LB'],'Q193592':['CM'],'Q6008848':['CM'],'Q90326494':['CM'],'Q18691898':['CM'],'Q1109563':['CM'],'Q124355618':['CM'],'Q904289':['CM'],'Q8025128':['RW','LW'],'Q11681748':['RW','LW'],'Q1369558':['RW','LW'],'Q114358158':['LW'],'Q16501245':['RW','LW'],'Q114358123':['CM'],'Q114358150':['RW'],'Q280658':['ST'],'Q9731197':['ST'],'Q6037916':['ST'],'Q1642283':['ST'],'Q1201458':['CM','LW','RW']}
nop=[]
for p,v in P.items():
    if p in R: r=R[p]['r'];pos=list(R[p]['pos'])
    else:
        r=min(77,round(60+v['l']*.42));pos=[]
        for q in v['po']:
            for x in QM.get(q,[]): pos.append(x) if x not in pos else None
        if 'RB' in pos and 'CB' in pos and 'Q90173132' in v['po'] and 'Q268258' not in v['po']: pos.remove('CB')
        if 'GK' in pos: pos=['GK']
    for x in v['xp']:
        x=XM.get(x)
        if x in('LW','RW') and p in R and pos and pos[0]=='CM': continue # a döntőben szélre írt középpályás nem szélső
        if x and x not in pos and not('GK' in pos): pos.append(x)
    if not pos: nop.append(p);pos=['CB','RB','LB','CM','RW','LW','ST']
    v['r']=r;v['pos']=pos
    nm=v.get('xn') or clean(v['t']) or v['n'];al=[x for x in {v['n'],clean(v['t'])} if nz(x)!=nz(nm)]
    v['nm']=nm.replace('Αrda','Arda');v['al']=[a.replace('Αrda','Arda') for a in al]
SE={}
for l in open('season.txt'):
    m=re.match(r'(.*?) (\d{4}=.*)',l.strip());p=one(m[1])
    for s in m[2].split(';'): y,r=s.split('=');SE[(p,int(y))]=int(r)
def rat(p,y):
    if (p,y) in SE: return SE[(p,y)]
    v=P[p];r=v['r']
    if not v['b']: return r
    a=y-int(v['b'][:4])
    if v['pos']==['GK']: d=-6 if a<=20 else -3 if a<=23 else 0 if a<38 else -2 if a<40 else -4
    else: d={18:-7,19:-5,20:-3,21:-2,22:-1,33:-1,34:-2,35:-3,36:-4,37:-5,38:-6}.get(a,-10 if a<18 else -7 if a>38 else 0)
    return max(55,r+d)
DN={'AC Milan':'Milan','Tottenham Hotspur':'Tottenham','Leicester City':'Leicester','Paris Saint-Germain':'PSG','Bayer Leverkusen':'Leverkusen','Borussia Dortmund':'Dortmund','Werder Bremen':'Werder Bremen'}
COL={'Real Madrid':'#FFFFFF','Valencia':'#FFFFFF,#111111,v','Bayern München':'#DC052D','Bayer Leverkusen':'#E32221,#111111','AC Milan':'#D61F2C,#161616','Juventus':'#FFFFFF,#161616','Porto':'#1F4FA3,#FFFFFF','Monaco':'#E51B22,#FFFFFF,h','Liverpool':'#C8102E','Barcelona':'#A50044,#1B4FA0','Arsenal':'#EF0107,#FFFFFF,s','Manchester United':'#DA291C','Chelsea':'#1B4DB1','Inter':'#1267B1,#161616','Borussia Dortmund':'#FDE100','Atlético Madrid':'#CB3524,#FFFFFF','Tottenham Hotspur':'#FFFFFF','Paris Saint-Germain':'#0B2A5B,#DA291C,c','Manchester City':'#6CABDD','Leicester City':'#1D54B5','Napoli':'#12A0D7','Lyon':'#FFFFFF,#1B3F94,c','Roma':'#8E1F2F','Werder Bremen':'#1D9053','Stuttgart':'#FFFFFF,#E32219,h','Wolfsburg':'#65B32E','Nantes':'#FCD405','Bordeaux':'#1B2A4E','Marseille':'#FFFFFF','Lille':'#D8232A','Montpellier':'#1C3F7C','Franciaország':'#21409A','Görögország':'#FFFFFF','Spanyolország':'#D0202E','Portugália':'#A6192E','Olaszország':'#1D5BBF','Brazília':'#FFDB2E','Németország':'#FFFFFF','Argentína':'#75AADB,#FFFFFF'}
RARE={'Nantes','Bordeaux','Montpellier','Lille','Wolfsburg','Stuttgart','Marseille'}
FAM={'Lyon','Werder Bremen','Monaco','Porto','Bayer Leverkusen','Leicester City','Valencia','Roma','Görögország'}
win={}
for l in re.findall(r"\['(\d{4})', '([^']+)', '[^']*', '[^']+'\]",open('../../lib/finals.js').read().split('eb: [[')[0]): win[int(l[0])]=l[1]
for k in S: S[k]=[p for p in S[k] if not (p in nop and P[p]['l']<22)]
use=sorted(set(sum(S.values(),[])),key=lambda p:-P[p]['l']);idx={p:i for i,p in enumerate(use)}
out={'p':[[P[p]['nm'],P[p]['pos'] and ' '.join(P[p]['pos'])]+([P[p]['al']] if P[p]['al'] else []) for p in use],'t':[]}
for k in sorted(S):
    n,y,*c=k.split('|');y=int(y)
    if c: tag='világbajnok' if c[0]=='vb' else 'Európa-bajnok';yy=2021 if c[0]=='eb' and y==2020 else y
    else:
        s=T[(n,y)];tag=[];yy=y
        if win.get(y)==n: tag.append('BL-győztes')
        elif 'd' in s: tag.append('BL-döntős')
        if 'b' in s: tag.append('bajnok')
        tag=', '.join(tag)
    pl=sorted(((idx[p],rat(p,y)) for p in S[k]),key=lambda z:-z[1])
    out['t'].append([DN.get(n,n),yy,tag,COL[n],2 if n in RARE else 6 if n in FAM else 10,[a for z in pl for a in z],1 if c else 0])
# további írásmódok (a names.json más alakban ismeri ugyanazt a játékost)
AL={'Dani Carvajal':['Daniel Carvajal'],'Andy Robertson':['Andrew Robertson'],'Alexander Hleb':['Aleksandr Hleb'],'Daniel Vivian':['Dani Vivian'],'Daniel Güiza':['Dani Güiza'],'Abou Diaby':['Aboudramane Diaby'],'Alejandro Balde':['Álex Balde'],'Álex Grimaldo':['Alejandro Grimaldo'],'Mame Biram Diouf':['Mame Diouf'],'Mohamed Sissoko':['Mohamadou Sissoko'],'Dani Osvaldo':['Daniel Osvaldo','Pablo Daniel Osvaldo'],'Kakha Kaladze':['Kakhaber Kaladze'],'Carlos Alberto':['Carlos Alberto Gomes'],'Mamadou Niang':['Mame Niang'],'Javier Hernández':['Chicharito'],'Vicente Rodríguez':['Vicente']}
for p in out['p']:
    if p[0] in AL:
        a=(p[2] if len(p)>2 else [])+[x for x in AL[p[0]] if len(p)<3 or x not in p[2]]
        p[2:]=[a]
json.dump(out,open('../../lib/szezon-data.json','w'),ensure_ascii=False,separators=(',',':'))
import os
print(len(out['p']),len(out['t']),os.path.getsize('../../lib/szezon-data.json'),'poszt nélkül',len(nop))
def show(n,y):
    for t in out['t']:
        if t[0]==n and t[1]==y: print(n,y,t[2],[f"{out['p'][t[5][i]][0]} {t[5][i+1]} {out['p'][t[5][i]][1]}" for i in range(0,min(len(t[5]),48),2)])
for a in (('Milan',2007),('Real Madrid',2002),('Montpellier',2012),('Leicester',2016),('Arsenal',2026),('Görögország',2004),('Nantes',2001),('PSG',2025)): show(*a)
# minden csapatban van-e minden poszt
SL=['GK','RB','CB','LB','CM','RW','ST','LW']
for t in out['t']:
    m=[s for s in SL if sum(s in out['p'][t[5][i]][1].split() for i in range(0,len(t[5]),2))<(2 if s in('CB','CM') else 1)]
    if m: print('hiányzik',t[0],t[1],m)
