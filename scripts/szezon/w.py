import urllib.request,urllib.parse,time,os,re
UA={'User-Agent':'quiz-research/1.0'}
os.makedirs('data/w',exist_ok=True)
def raw(t):
    f='data/w/'+re.sub(r'[^\w]','_',t)
    if os.path.exists(f): return open(f).read()
    s=''
    for k in range(4):
        try:
            s=urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/index.php?action=raw&title='+urllib.parse.quote(t.replace(' ','_')),headers=UA),timeout=60).read().decode();break
        except urllib.error.HTTPError as e:
            if e.code==404: s='';break
            time.sleep(15*(k+1))
        except Exception: time.sleep(5)
    time.sleep(1.2)
    m=re.match(r'\s*#REDIRECT\s*\[\[([^\]|#]+)',s,re.I)
    if m: s=raw(m[1])
    open(f,'w').write(s);return s
