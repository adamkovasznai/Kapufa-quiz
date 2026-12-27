import json,sys,time,urllib.request,urllib.parse,os,re
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'.')
import sq
from sq import *
UA={'User-Agent':'quiz-research/1.0'}
def q(s):
    for i in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql?format=json',data=urllib.parse.urlencode({'query':s}).encode(),headers=UA),timeout=60))['results']['bindings']
        except Exception as e: time.sleep(6*(i+1))
    print('HIBA');return []
def nostart(n):
    s='''SELECT DISTINCT ?p ?t ?l WHERE{<https://en.wikipedia.org/wiki/%s> schema:about ?c. ?st ps:P54 ?c. ?p p:P54 ?st; wikibase:sitelinks ?l. FILTER NOT EXISTS{?st pq:P580 ?x} FILTER(?l>12) ?u schema:about ?p; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t}'''%urllib.parse.quote(C[n][0],safe="()',")
    return n,[x['t']['value'] for x in q(s)]
with ThreadPoolExecutor(3) as ex: NS=dict(ex.map(nostart,C))
json.dump(NS,open('data/ns.json','w'));print({k:len(v) for k,v in NS.items()})
# országos keretek + klubsablonok hiányzói + döntős kezdők: enwiki cím szerint
need=set(sum(NS.values(),[]))
EN={'Franciaország':'France','Görögország':'Greece','Spanyolország':'Spain','Portugália':'Portugal','Olaszország':'Italy','Brazília':'Brazil','Németország':'Germany','Argentína':'Argentina','Hollandia':'Netherlands','Csehország':'Czech Republic','Oroszország':'Russia','Törökország':'Turkey','Wales':'Wales','Anglia':'England','Dánia':'Denmark','Dél-Korea':'South Korea','Uruguay':'Uruguay','Horvátország':'Croatia','Belgium':'Belgium','Marokkó':'Morocco'}
NAT={}
for c,n,y in W:
    s=raw(f'{"UEFA Euro "+str(y) if c=="eb" else str(y)+" FIFA World Cup"} squads')
    m=re.search(r'\n===?=?\s*(?:\{\{[^}]*\}\}\s*)?'+EN[n]+r'\s*===?=?\s*\n(.*?)(?=\n==)',s,re.S)
    L=[]
    for t in re.findall(r'\{\{\s*nat fs g? ?player[^\n]*',m[1] if m else '',re.I):
        a=re.search(r'\[\[([^\]|]+)',t);p=re.search(r'pos\s*=\s*(\w+)',t);L.append((a[1],p[1] if p else '?'))
    NAT[f'{c}|{n}|{y}']=L;need|={a for a,_ in L};print(c,n,y,len(L))
json.dump(NAT,open('data/nat.json','w'))
I0=json.load(open('data/info.json')) if os.path.exists('data/info.json') else {}
for (n,y) in T:
    k,_=squad(n,y);v={nz(x['n']) for x in k.values()}|{nz(x.get('t','')) for x in k.values()}
    need|={a for a in tpl(raw(title(n,y))) if nz(a) not in v}
need=sorted(a for a in need if a and '\n' not in a and '"' not in a and ':' not in a and a not in I0);print(len(need))
def info(ch):
    s='''SELECT ?t ?p ?l ?b (GROUP_CONCAT(DISTINCT ?q;separator=",") AS ?po) WHERE{VALUES ?t {%s} ?u schema:name ?t; schema:isPartOf <https://en.wikipedia.org/>; schema:about ?p. ?p wdt:P106 wd:Q937857; wikibase:sitelinks ?l. OPTIONAL{?p wdt:P569 ?b} OPTIONAL{?p wdt:P413 ?q0. BIND(STRAFTER(STR(?q0),"entity/") AS ?q)}} GROUP BY ?t ?p ?l ?b'''%' '.join('"%s"@en'%a for a in ch)
    return [{k:v['value'] for k,v in x.items()} for x in q(s)]
with ThreadPoolExecutor(3) as ex: R=sum(ex.map(info,[need[i:i+120] for i in range(0,len(need),120)]),[])
json.dump({**I0,**{x['t']:x for x in R}},open('data/info.json','w'));print(len(R))
