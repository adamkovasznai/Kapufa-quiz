import re,unicodedata
def nrm(s):
    s=s.replace('ø','o').replace('ł','l').replace('ı','i').replace('đ','d').replace('ß','ss')
    s=''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)).lower()
    return re.sub(r'[^a-z0-9 ]',' ',s).strip()
def spells(tx):
    tx=re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->','',tx,flags=re.S)
    t2=re.sub(r'\[\[[^\]]*\]\]|\{\{(?!Infobox)[^{}]*\}\}',lambda m:m.group().replace('|','\x01'),tx)
    f=dict((k.lower(),v.replace('\x01','|').strip()) for k,v in re.findall(r'\|\s*([A-Za-z_]+\d+)\s*=\s*([^|\n]*)',t2))
    out=[]
    for i in range(1,45):
        c=f.get(f'clubs{i}'); y=f.get(f'years{i}','')
        if not c: continue
        loan='→' in c or 'loan' in c.lower()
        m=re.search(r'\[\[([^\]|]+)(?:\|([^\]]+))?\]\]',c)
        if m: tgt,lab=m.group(1).strip(),(m.group(2) or m.group(1)).strip()
        else: tgt=lab=re.sub(r"[→']|\(loan\)|\{\{.*?\}\}",'',c).strip()
        ys=re.findall(r'\d{4}',y); 
        a=int(ys[0]) if ys else None
        b=int(ys[1]) if len(ys)>1 else (None if re.search(r'\d{4}\s*(–|-|—|&ndash;|\{\{)',y) else a)
        cp=re.search(r'\d+',f.get(f'caps{i}','')); 
        out.append(dict(t=tgt,l=lab,loan=loan,a=a,b=b,caps=int(cp.group()) if cp else None))
    return out
