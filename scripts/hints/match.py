import csv,glob,json,re,unicodedata,collections
M=json.load(open('/home/user/kapufa-quiz/lib/modes-data.json'))
def norm(t): t=unicodedata.normalize('NFD',t); t=''.join(c for c in t if not unicodedata.combining(c)); return re.sub(r'[^a-z0-9]+',' ',t.lower()).strip()
PP={}
for r in csv.DictReader(open('/tmp/fdx/pp.csv',encoding='utf-8')): PP[r['player_id']]=r
ppname=collections.defaultdict(list)
for pid,r in PP.items(): ppname[norm(re.sub(r'\s*\(\d+\)$','',r['player_name']))].append(pid)
T=[]
for f in glob.glob('/tmp/tmd/*/*.csv'):
    for r in csv.DictReader(open(f,encoding='utf-8')): T.append(r)
tname=collections.defaultdict(list); clubs=collections.defaultdict(set); tpos={}; tnat={}
for r in T:
    tname[norm(r['player_name'])].append(r); clubs[r['player_id']]|={norm(r['club']),norm(r['dealing_club'])}
    tpos[r['player_id']]=r['position']; tnat[r['player_id']]=r['nationality']
def yr(r): return int(r['season'])+(1 if r['window']=='winter' else 0)
out={}; skip=[]
def rec(pid, nat=None, pos=None):
    p=PP.get(pid,{})
    dob=p.get('date_of_birth','') or ''
    na=nat or (p.get('citizenship','').split('  ')[0] if p else '')
    po=pos or tpos.get(pid) or (p.get('position','').split(' - ')[-1] if p else '')
    return dict(na=na, po=po, b=int(dob[:4]) if re.match(r'\d{4}',dob) else None)
for k in ['tr','tp']:
  for s in M[k]:
    L=out.setdefault(s['id'],{})
    for row in s['rows']:
      c=tname.get(norm(row['n']),[]); c2=[r for r in c if abs(yr(r)-row['y'])<=1] or c
      ids={r['player_id'] for r in c2}
      if len(ids)>1:
        c3=[r for r in c2 if r['fee'] and abs(float(r['fee'])/1e6-row['fee'])<1]; ids={r['player_id'] for r in c3} or ids
      if len(ids)!=1: skip.append((s['id'],row['n'])); continue
      pid=ids.pop(); rr=[r for r in c2 if r['player_id']==pid][0]
      L[row['n']]=rec(pid, rr['nationality'], rr['position'])
for s in M['nat']:
    L=out.setdefault(s['id'],{})
    # country of list = most common citizenship among unique matches
    rows=s['rows']; cand={row['n']:ppname.get(norm(row['n']),[]) for row in rows}
    cc=collections.Counter(PP[ids[0]]['citizenship'].split('  ')[0] for ids in cand.values() if len(ids)==1)
    ctry=cc.most_common(1)[0][0] if cc else None
    for row in rows:
      ids=cand[row['n']]
      if len(ids)>1: ids=[i for i in ids if ctry in PP[i]['citizenship'].split('  ')]
      if len(ids)>1:
        rc={norm(x) for x in row['c'].split(',')}
        sc=[(sum(any(a in b or b in a for b in clubs.get(i,())) for a in rc),i) for i in ids]; sc.sort(reverse=True)
        if sc[0][0]>0 and (len(sc)==1 or sc[0][0]>sc[1][0]): ids=[sc[0][1]]
      if len(ids)!=1:
        # fallback: eordo by name + club overlap
        c=tname.get(norm(row['n']),[]); rc={norm(x) for x in row['c'].split(',')}
        pids={r['player_id'] for r in c if r['nationality']==ctry}
        if len(pids)==1: ids=list(pids)
      if len(ids)!=1: skip.append((s['id'],row['n'])); continue
      L[row['n']]=rec(ids[0], ctry)
json.dump(out,open('/tmp/hb/hints_raw.json','w'),ensure_ascii=False)
print('skip',len(skip),skip)
print(sorted(collections.Counter(v['na'] for L in out.values() for v in L.values()).items()))
print(sorted(collections.Counter(v['po'] for L in out.values() for v in L.values()).items()))
print('no b',sum(1 for L in out.values() for v in L.values() if not v['b']))
