import sys; sys.path.insert(0,'/tmp/w')
import f,json,inspect
exec(inspect.getsource(f.get).replace("rvsection=0,","").replace("range(0,len(titles),50)","range(0,len(titles),10)").replace("i:i+50","i:i+10"),f.__dict__)
T=[f'{y} UEFA Cup final' for y in range(1998,2010)]+[f'{y} UEFA Europa League final' for y in range(2010,2027)]+[f'{y} {"European" if y<1995 else "UEFA"} Cup Winners\' Cup final' for y in range(1992,2000)]
r=f.get(T); json.dump(r,open('uel.json','w'),ensure_ascii=False); print(len(r),[t for t in T if t not in r])
