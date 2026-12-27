import json,urllib.request,urllib.parse,time,re
W=json.load(open('/home/user/kapufa-quiz/lib/data.json'))['who']
def api(**k):
    k.update(format='json',formatversion=2,maxlag=5)
    for t in range(6):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php',data=urllib.parse.urlencode(k).encode(),headers={'User-Agent':'quiz-data-check/1.0'}),timeout=60))
            if 'query' in r: return r
            print(str(r)[:200])
        except Exception as e: print(e)
        time.sleep(3*(t+1))
def get(titles):
    out={}
    for i in range(0,len(titles),50):
        b=titles[i:i+50]; r=api(action='query',prop='revisions|description',rvprop='content',rvslots='main',rvsection=0,redirects=1,titles='|'.join(b))
        q=r['query']; m={}
        for x in q.get('normalized',[])+q.get('redirects',[]): m[x['from']]=x['to']
        P={p['title']:p for p in q['pages']}
        for t in b:
            u=t
            for _ in range(3): u=m.get(u,u)
            p=P.get(u)
            if p and 'revisions' in p: out[t]=dict(title=u,desc=p.get('description',''),tx=p['revisions'][0]['slots']['main']['content'])
        time.sleep(.3)
    return out
if __name__=='__main__':
    names=[re.sub(r' \(.*','',p['n']) if 'Naz' not in p['n'] else 'Ronaldo (Brazilian footballer)' for p in W]
    isf=lambda d:d and re.search('infobox football biography',d['tx'],re.I)
    g={k:v for k,v in get(names).items() if isf(v)}
    for suf in [' (footballer)',' (soccer)']:
        miss=[n for n in names if n not in g]; print(suf,len(miss))
        for k,v in get([n+suf for n in miss]).items():
            if isf(v): g[k[:-len(suf)]]=v
    miss=[n for n in names if n not in g]; print(len(miss),miss)
    # fallback: search
    for n in miss:
        r=api(action='query',list='search',srsearch=n+' footballer',srlimit=3)
        ts=[x['title'] for x in r['query']['search']]
        for t,v in get(ts).items():
            if isf(v): g[n]=v; v['fb']=1; print(n,'->',t,v['desc']); break
        time.sleep(.3)
    json.dump(g,open('wp.json','w'),ensure_ascii=False)
    print(len(g))
