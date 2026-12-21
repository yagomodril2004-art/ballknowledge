import csv,json,sys,re,random
from pathlib import Path
from collections import Counter,defaultdict
from itertools import combinations
root=Path(sys.argv[1])
def rows(f):
 return list(csv.DictReader((root/(f+'.csv')).open()))
def name(r):
 return (r['given_name'].replace('not applicable','')+' '+r['family_name']).strip()
players={r['player_id']:name(r) for r in rows('players')}
managers={r['manager_id']:[name(r),r['country_name']] for r in rows('managers')}
matches={r['match_id']:r for r in rows('matches')}
flags={r['alpha_3']:r['alpha_2'] for r in json.load(open('/usr/share/iso-codes/json/iso_3166-1.json'))['3166-1']}
flags.update(ENG='🏴󠁧󠁢󠁥󠁮󠁧󠁿',SCO='🏴󠁧󠁢󠁳󠁣󠁴󠁿',WAL='🏴󠁧󠁢󠁷󠁬󠁳󠁿')
def flag(c):
 code=flags.get(c,c)
 return ''.join(chr(127397+ord(x)) for x in code) if len(code)==2 else code
teams=defaultdict(list)
stats=defaultdict(Counter)
country={}
mates=defaultdict(dict)
for r in rows('player_appearances'):
 if "Men's" not in r['tournament_name']:continue
 p,t,y=r['player_id'],r['team_name'],r['match_date'][:4]
 country[p]=flag(r['team_code'])
 for scope in ['★',t]:
  for period in [y,'1970–2022',str(int(y)//10*10)+'–'+str(min(2022,int(y)//10*10+9))]:
   stats[scope,period,0][p]+=1
   if r['starter']=='1':stats[scope,period,1][p]+=1
 if r['starter']=='1':teams[r['match_id'],t].append([p,r['position_code']])
pitch=[]
for (mid,t),xi in teams.items():
 m=matches[mid]
 assert len(set(x[0] for x in xi))==11
 for (a,_),(b,_) in combinations(xi,2):mates[a][b]=mates[b][a]=t+' · '+m['match_date']
 if all(x[1] not in ['MF','DF','FW'] for x in xi):
  pitch.append([t,m['match_name'],m['match_date'],m['stage_name'],xi,m['score']])
clips=[]
for r in rows('goals'):
 if r['goal_id'] in ['G-1939','G-2840','G-2884','G-2972','G-3004','G-3276']:
  m=matches[r['match_id']]
  clips.append([r['player_id'],m['match_name'],m['match_date'],m['score'],r['minute_label']])
 if "Men's" in r['tournament_name'] and r['own_goal']=='0' and r['match_date']>='1970':
  country[r['player_id']]=flag(r['team_code'])
  for scope in ['★',r['team_name']]:
   for period in [r['match_date'][:4],'1970–2022']:stats[scope,period,2][r['player_id']]+=1
rank=[]
for k,v in stats.items():
 if len(v)<11 or len(set(v.values()))<3:continue
 ids=sorted(v,key=lambda p:(-v[p],players[p],p))
 if len(set(players[p] for p in ids[:11]))<11:continue
 rank.append([*k,[[p,v[p],country[p]] for p in ids[:10]]])
random.seed(12)
links=[]
for p,f in mates.items():
 if len(f)<16:continue
 seen=set()
 for _ in range(90):
  group=random.sample(list(f),5)
  if tuple(sorted(group)) not in seen and set.intersection(*(set(mates[x]) for x in group))=={p}:
   links.append([p,[[x,f[x]] for x in group]])
   seen.add(tuple(sorted(group)))
   if len(seen)>=10:break
clubs={}
for file in sorted(root.glob('clubs-master/*/*/*.clubs.txt')):
 key=None
 for line in file.read_text().splitlines():
  line=line.split('#')[0].strip()
  if line.startswith('|'):
   if key:clubs[key]+=' '+line[1:]
   continue
  key=None
  if ',' in line and re.match(r'^[A-ZÀ-Ž0-9]',line) and ')' not in line.split(',')[0]:
   key=line.split(',')[0].strip()
   clubs[key]=''
data=dict(players=players,managers=managers,clubs=clubs,pitch=pitch,rank=rank,links=links,clips=clips)
print({k:len(v) for k,v in data.items()},len(set(x[2]+x[1] for x in pitch)))
Path('public/db.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
