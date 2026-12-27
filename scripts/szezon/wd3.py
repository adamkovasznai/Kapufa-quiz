# klubonként: játékos, enwiki cím, születés, kezdet/vég pontossággal, meccs, sitelink, poszt
import json,sys,time,urllib.request,urllib.parse,os
sys.path.insert(0,'.')
from teams import C
UA={'User-Agent':'quiz-research/1.0'};k,m=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('data/cm',exist_ok=True)
for n in sorted(C)[k::m]:
    f='data/cm/'+n.replace(' ','_')+'.json'
    if os.path.exists(f): continue
    s='''SELECT ?p ?t ?n ?s ?sp ?e ?a ?l ?b (GROUP_CONCAT(DISTINCT ?q;separator=",") AS ?po) WHERE{<https://en.wikipedia.org/wiki/%s> schema:about ?c. ?st ps:P54 ?c. ?p p:P54 ?st; wikibase:sitelinks ?l; rdfs:label ?n. FILTER(LANG(?n)="mul") FILTER NOT EXISTS{?p rdfs:label ?en. FILTER(LANG(?en)="en")} ?st pqv:P580 [wikibase:timeValue ?s; wikibase:timePrecision ?sp]. OPTIONAL{?st pq:P582 ?e} OPTIONAL{?st pq:P1350 ?a} OPTIONAL{?p wdt:P569 ?b} OPTIONAL{?p wdt:P413 ?q0. BIND(STRAFTER(STR(?q0),"entity/") AS ?q)} OPTIONAL{?u schema:about ?p; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t} FILTER(!BOUND(?e)||YEAR(?e)>=1999)} GROUP BY ?p ?t ?n ?s ?sp ?e ?a ?l ?b'''%urllib.parse.quote(C[n][0],safe="()',")
    for i in range(4):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(s),headers=UA),timeout=70))['results']['bindings'];break
        except Exception as e: r=None;time.sleep(8*(i+1))
    if r is None: print('HIBA',n);continue
    json.dump([{a:v['value'] for a,v in x.items()} for x in r],open(f,'w'));time.sleep(1)
