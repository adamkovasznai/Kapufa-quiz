import json,time,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'quiz-research/1.0'}
EN={'Franciaország':'France','Görögország':'Greece','Spanyolország':'Spain','Portugália':'Portugal','Olaszország':'Italy','Brazília':'Brazil','Németország':'Germany','Argentína':'Argentina','Hollandia':'Netherlands','Csehország':'Czech Republic','Oroszország':'Russia','Törökország':'Turkey','Wales':'Wales','Anglia':'England','Dánia':'Denmark','Dél-Korea':'South Korea','Uruguay':'Uruguay','Horvátország':'Croatia','Belgium':'Belgium','Marokkó':'Morocco'}
def q(s):
    for i in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql?format=json',data=urllib.parse.urlencode({'query':s}).encode(),headers=UA),timeout=60))['results']['bindings']
        except Exception as e: time.sleep(6*(i+1))
    return []
def info(ch):
    s='''SELECT ?t ?p ?l ?b (GROUP_CONCAT(DISTINCT ?q;separator=",") AS ?po) WHERE{VALUES ?t {%s} ?u schema:name ?t; schema:isPartOf <https://en.wikipedia.org/>; schema:about ?p. ?p wikibase:sitelinks ?l. OPTIONAL{?p wdt:P569 ?b} OPTIONAL{?p wdt:P413 ?q0. BIND(STRAFTER(STR(?q0),"entity/") AS ?q)}} GROUP BY ?t ?p ?l ?b'''%' '.join('"%s"@en'%a for a in ch)
    return [{k:v['value'] for k,v in x.items()} for x in q(s)]
def go(need):
    with ThreadPoolExecutor(2) as ex: R=sum(ex.map(info,[need[i:i+120] for i in range(0,len(need),120)]),[])
    return {x['t']:x for x in R}
