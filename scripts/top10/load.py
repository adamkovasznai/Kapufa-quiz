import csv,collections,re,json,pickle
P={}
for r in csv.DictReader(open('/tmp/fd/datalake/transfermarkt/player_profiles/player_profiles.csv',encoding='utf-8')):
    P[r['player_id']]=re.sub(r'\s*\(\d+\)$','',r['player_name'])
A=collections.defaultdict(lambda:collections.Counter()); TN={}; LAST=collections.defaultdict(int); ACT=collections.defaultdict(set)
def y0(s):
    a=int(s[:2]); return 1900+a if a>=50 else 2000+a
for r in csv.DictReader(open('/tmp/perf.csv',encoding='utf-8')):
    n=int(float(r['nb_on_pitch'] or 0))
    if n<=0: continue
    p=r['player_id']; t=r['team_id']; TN[t]=r['team_name']
    A[p][t]+=n; y=y0(r['season_name']); LAST[p]=max(LAST[p],y)
    if y>=2025: ACT[p].add(t)
pickle.dump(dict(P=P,A={k:dict(v) for k,v in A.items()},TN=TN,LAST=dict(LAST),ACT={k:list(v) for k,v in ACT.items()}),open('/tmp/t3/db.pkl','wb'))
print(len(A))
