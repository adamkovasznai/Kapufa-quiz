import csv,glob,json,re
rows=[]
for f in glob.glob('/tmp/tm/*/*.csv'):
    with open(f,encoding='utf-8') as fh: rows+=list(csv.DictReader(fh))
LG={'Premier League':'Premier League','LaLiga':'La Liga','Laliga':'La Liga','Bundesliga':'Bundesliga','Serie A':'Serie A','Ligue 1':'Ligue 1'}
print(set(r['league'] for r in rows))
def yr(r): return int(r['season'])+(1 if r['window']=='winter' else 0)
def fee(r):
    try: return float(r['fee'])
    except: return 0
perm=[r for r in rows if r['is_loan']=='0' and fee(r)>0]
# dedupe a transfer: key player_id + year + buyer
T={}
for r in perm:
    if r['movement']=='in': buyer,seller=r['club'],r['dealing_club']
    else: buyer,seller=r['dealing_club'],r['club']
    k=(r['player_id'],yr(r),buyer)
    t=T.setdefault(k,dict(pid=r['player_id'],n=r['player_name'],buyer=buyer,seller=seller,y=yr(r),fee=fee(r),inlg=None,outlg=None,nat=r['nationality'],pos=r['pos'],win=r['window'],s=r['season']))
    t['fee']=max(t['fee'],fee(r))
    if r['movement']=='in': t['inlg']=r['league']
    else: t['outlg']=r['league']
json.dump(list(T.values()),open('/tmp/build/transfers.json','w'),ensure_ascii=False)
print(len(T))
