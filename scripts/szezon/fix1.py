import json,re,sys
sys.path.insert(0,'.')
import wd4_f as F
from sq import *
from concurrent.futures import ThreadPoolExecutor
I=json.load(open('data/info.json'));NAT=json.load(open('data/nat.json'))
for c,n,y in W:
    s=raw(f'{"UEFA Euro "+str(y) if c=="eb" else str(y)+" FIFA World Cup"} squads')
    m=re.search(r'\n===?=?\s*(?:\{\{[^}]*\}\}\s*)?'+F.EN[n]+r'\s*===?=?\s*\n(.*?)(?=\n==)',s,re.S)
    L=[]
    for t in re.findall(r'\{\{\s*(?:nat fs g? ?player|national football squad player)[^\n]*',m[1],re.I):
        a=re.search(r'\|\s*name\s*=\s*\[\[([^\]|]+)',t);p=re.search(r'\|\s*pos\s*=\s*(\w+)',t)
        b=re.search(r'\{\{sortname\|([^|]*)\|([^|}]*)',t);d=re.search(r'\{\{sort\|[^|]*\|\[\[([^|\]]+)',t)
        if b: L.append(((b[1]+' '+b[2]).strip().replace('Rafa Silva','Rafa Silva (footballer, born 1993)'),p[1]))
        elif d: L.append((d[1],p[1]))
        elif a: L.append((a[1],p[1] if p else '?'))
        else: print('??',t[:150])
    NAT[f'{c}|{n}|{y}']=L;print(n,y,len(L))
M=['Raúl (footballer)','Jan Oblak','Reece James (footballer, born 1999)','Jamie Carragher','Virgil van Dijk','Vitinha (footballer, born February 2000)','Carlos Alberto (footballer, born 1984)','Pepe (footballer, born 1983)','Guti (footballer, born 1976)','Guti (Spanish footballer)','Myles Lewis-Skelly','Serge Gnabry','Luis Díaz (footballer, born 1997)','Pedro (footballer, born 1987)','Antonio Rüdiger','Rodri (footballer, born 1996)','Marcos (footballer, born 1973)','Xavi','Lionel Messi','Pepe Reina']
need=[a for L in NAT.values() for a,_ in L]+M
need=sorted({a for a in need if a not in I});print(len(need))
R=F.go(need);I.update(R);left=[a for a in need if a not in R];print('átirányítás',left)
MAN={'Carlos Alberto (footballer, born 1984)':1984,'Cristian Romero (footballer, born 1998)':1998,'Daniel Güiza':1980,'Daniel Vivian (footballer)':1999,'Danilo Pereira (Portuguese footballer)':1991,'Edílson':1971,'Eric García (footballer, born 2001)':2001,'Frank Lebœuf':1968,'Guti (Spanish footballer)':1976,'José Kléberson':1979,'Marcos Roberto Silveira Reis':1973,'Pepe (footballer, born 1983)':1983,'Raúl (footballer)':1977,'Reece James (footballer, born 1999)':1999,'Rodri (footballer, born 1996)':1996,'Vitinha (footballer, born February 2000)':2000,'Yéremy Pino':2002,'Eder (Portuguese footballer)':1987}
NM={'José Kléberson':'Kléberson','Marcos Roberto Silveira Reis':'Marcos'}
for a in left:
    if a in MAN: I[a]=dict(t=NM.get(a,a),p='man/'+a,b=str(MAN[a]),l='50',po='')
    else: print('nincs',a)
json.dump(I,open('data/info.json','w'));json.dump(NAT,open('data/nat.json','w'))
