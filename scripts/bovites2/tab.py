import re
def clean(c):
    c=re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->','',c,flags=re.S)
    c=re.sub(r'\{\{(?:nowrap|small|nobr|abbr)\|([^{}|]*)[^{}]*\}\}',r'\1',c,flags=re.I)
    c=re.sub(r'\{\{efn.*?\}\}|\{\{#tag.*?\}\}|\{\{refn.*?\}\}|\{\{sup.*?\}\}','',c,flags=re.S|re.I)
    c=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',c)
    return re.sub(r"'''?|<br ?/?>|</?small>",' ',c).strip()
def cells(line,hd):
    line=line[1:]
    # sablonon/linken belüli | védelme
    p=re.sub(r'\[\[[^\]]*\]\]|\{\{[^{}]*\}\}',lambda m:m.group().replace('|','\x01'),line)
    parts=re.split(r'\|\||!!' if hd else r'\|\|',p); out=[]
    for x in parts:
        a='';
        if '|' in x: a,x=x.split('|',1)
        rs=re.search(r'rowspan\s*=\s*"?\s*(\d+)',a);cs=re.search(r'colspan\s*=\s*"?\s*(\d+)',a)
        out.append((clean(x.replace('\x01','|')),int(rs[1]) if rs else 1,int(cs[1]) if cs else 1))
    return out
def grid(t):
    t=re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->','',t,flags=re.S)
    rows=[];cur=[]
    for l in t.split('\n')[1:]:
        l=l.strip()
        if l.startswith('|}'): break
        if l.startswith('|-'):
            rows.append(cur);cur=[]
        elif l.startswith('|+'): continue
        elif l.startswith('!'): cur+=cells(l,True)
        elif l.startswith('|'): cur+=cells(l,False)
    rows.append(cur); rows=[r for r in rows if r]
    G=[];sp={}
    for r in rows:
        g=[];c=0;it=iter(r);nx=next(it,None)
        while nx is not None or c in sp:
            if c in sp:
                v,n=sp[c];g.append(v)
                if n<=1: del sp[c]
                else: sp[c]=(v,n-1)
                c+=1;continue
            v,rs,cs=nx
            for k in range(cs):
                g.append(v)
                if rs>1: sp[c]=(v,rs-1)
                c+=1
            nx=next(it,None)
        G.append(g)
    return G
def num(x):
    m=re.match(r'^\D{0,3}(\d+)',x); return int(m[1]) if m else 0
LGN=[('GB1',r'^(fa )?premier(ship| league)$|premier league|fa premiership'),('ES1',r'^la liga$|primera divisi|^la liga'),('IT1',r'^serie a'),('L1',r'^(fu.ball-)?bundesliga$|^bundesliga(?! 2|.*austria)'),('FR1',r'ligue 1|division 1$|french division 1')]
def lgof(x):
    x=x.lower().strip()
    if '2' in x or 'second' in x or 'segunda' in x or 'russia' in x or 'argent' in x or 'uruguay' in x or 'chile' in x: return None
    for k,r in LGN:
        if re.search(r,x): return k
def season_goals(tx):
    """-> {(évkezdet, liga): gól}  a klubtáblázat(ok)ból, vagy None"""
    out={};ok=False
    for m in re.finditer(r'\{\|[^\n]*wikitable.*?\n\|\}',tx,re.S):
        G=grid(m.group())
        hi=None
        for i,g in enumerate(G[:4]):
            low=[c.lower() for c in g]
            if any(c=='season' for c in low) and any(re.search('league|division',c) for c in low): hi=i;break
        if hi is None: continue
        h=[c.lower() for c in G[hi]]; h2=[c.lower() for c in G[hi+1]] if hi+1<len(G) else []
        si=h.index('season')
        li=next((i for i in range(len(h2)) if i<len(h) and re.search(r'^(league|division)$',h2[i]) and i!=si),None)
        if li is None: li=next((i for i,c in enumerate(h) if c in('league','division') and i!=si),None)
        gi=next((i for i,c in enumerate(h2) if re.search('goals|gls',c) and i<len(h) and re.search('league|division|domestic',h[i]) and i!=li),None)
        if gi is None: gi=next((i for i,c in enumerate(h2) if re.search('goals|gls',c)),None)
        if gi is None: continue
        ci=next((i for i,c in enumerate(h) if c in('club','team')),None)
        for g in G[hi+2:]:
            if len(g)<=max(si,gi): continue
            y=re.match(r'^\D{0,3}(\d{4})',g[si])
            if not y or 'total' in ' '.join(g[:3]).lower(): continue
            l=lgof(g[li]) if li is not None else None
            ok=True
            if li is None: l='?'
            if l: 
                k=(int(y[1]),l,g[ci] if ci is not None else ''); out[k]=out.get(k,0)+num(g[gi])
    return out if ok else None
