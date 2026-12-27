import json,re,glob,sys,unicodedata,html
sys.path.insert(0,'.')
from teams import C
from build_teams import T,XI,W,title
from w import raw
nz=lambda s:' '.join(re.sub('[^a-z ]',' ',''.join(c for c in unicodedata.normalize('NFD',s.lower().replace('ø','o').replace('đ','d').replace('ı','i').replace('ł','l').replace('ß','ss').replace('æ','ae').replace('ð','d')) if not unicodedata.combining(c))).split())
D={}
for n in C:
    m={}
    for x in json.load(open('data/c/'+n.replace(' ','_')+'.json'))+json.load(open('data/cm/'+n.replace(' ','_')+'.json')):
        m.setdefault(x['p'],[]).append(x)
    D[n]=m
def links(s): return {html.unescape(a).replace('_',' ').strip() for a in re.findall(r'\[\[([^\]|#]+)',s)}
def tpl(s):  # keret-sablonok nevei
    out=set()
    for t in re.findall(r'\{\{\s*(?:[Ee]?fs player|[Ff]ootball squad player|[Ee]xtended football squad player|[Ee]fs player)[^\n]*',s): out|=links(t)
    return out
def squad(n,y,nl=False):
    s='' if nl else raw(title(n,y));L={nz(a) for a in links(s)};tp={nz(a) for a in tpl(s)};out={}
    for p,rs in D[n].items():
        for x in rs:
            a=int(x['s'][:4]);am=int(x['s'][5:7]) if int(x['sp'])>=10 else 0;b=int(x['e'][:4]) if 'e' in x else 2027
            keys={nz(x.get('t','~')),nz(x['n'])};inl=not L or bool(keys&L);intp=bool(keys&tp)
            full=a<=y-1 and b>=y
            winter=a==y and ((am in(1,2)) or intp) 
            left=b==y-1 and a<=y-1 and intp
            if (full or winter or left) and inl: out[p]=dict(x,tp=intp,full=full)
    if len(out)<17 and not nl: return squad(n,y,True) # hiányos szezoncikk: csak a Wikidata
    return out,len(tp)
if __name__=='__main__':
    tot=miss=0
    for (n,y),k in sorted(T.items()):
        q,tn=squad(n,y);v=[nz(x['n']) for x in q.values()]+[nz(x.get('t','')) for x in q.values()]
        ms=[]
        for p,_ in XI.get(('bl',n,y),[]):
            tot+=1;w=nz(p).split()
            if not any(set(w)<=set(z.split()) or (w[-1] in z.split()) for z in v): ms.append(p)
        miss+=len(ms)
        print(n,y,len(q),'tpl',tn,'M' if ms else '',ms)
    print(tot,miss)
