# átirányított cikkcímek a hiányzó válogatott játékosokhoz: a névhez és születési évhez tartozó Wikidata-elem (vagy kézi adat)
import json,sys
sys.path.insert(0,'.')
from sq import D,nz
I=json.load(open('data/info.json'))
A={'Andy King':('Andy King',1988,'CM'),'Ben Davies':('Ben Davies',1993,'LB CB'),'Bilal El Khannous':('Bilal El Khannouss',2004,'CM'),'Danny Ward':('Danny Ward',1993,'GK'),'Dimas Teixeira':('Dimas',1969,'LB'),'Egidio Arévalo Ríos':('Egidio Arévalo Ríos',1982,'CM'),'Elliot Anderson (footballer)':('Elliot Anderson',2002,'CM'),'Ignacio María González':('Ignacio González',1982,'CM'),'Jens Stryger Larsen':('Jens Stryger Larsen',1991,'RB'),'Juan Guillermo Castillo':('Juan Castillo',1978,'GK'),'Kim Tae-young (footballer born 1970)':('Kim Tae-young',1970,'CB'),'Maicon Sisenando':('Maicon',1981,'RB'),'Mario Gómez':('Mario Gómez',1985,'ST'),'Nicolás González (footballer, born 1998)':('Nicolás González',1998,'LW'),'Rafa Silva (footballer, born 1993)':('Rafa Silva',1993,'LW'),'Victor Leandro Bagy':('Victor',1983,'GK'),'Yahia Attiyat Allah':('Yahya Attiyat Allah',1995,'LB'),'Youssouf Fofana (French footballer)':('Youssouf Fofana',1999,'CM')}
al=[x for d in D.values() for rs in d.values() for x in rs]+list(I.values())
for a,(n,b,po) in A.items():
    h=[x for x in al if x.get('b','')[:4]==str(b) and nz(n) in (nz(x.get('n','')),nz(x.get('t','')).split(' footballer')[0])]
    if h: x=h[0];I[a]=dict(t=n,p=x['p'],b=x['b'],l=x['l'],po=x.get('po',''))
    else: I[a]=dict(t=n,p='man/'+n,b=f'{b}-01-01',l='30',po={'GK':'Q201330','CB':'Q336286','RB':'Q90173132','LB':'Q90173132','CM':'Q193592','ST':'Q280658','LW':'Q8025128'}[po.split()[0]])
    print(n,bool(h),end='; ')
json.dump(I,open('data/info.json','w'))
