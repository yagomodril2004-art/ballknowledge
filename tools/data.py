"""Import men's World Cup facts since 1998 for the curated player pool."""
import csv, json, sys, random
from collections import Counter, defaultdict
from itertools import combinations
from pathlib import Path

root = Path(sys.argv[1])
def rows(f):
    with (root / (f + '.csv')).open() as stream:
        yield from csv.DictReader(stream)

def name(r):
    return (r['given_name'].replace('not applicable','')+' '+r['family_name']).strip()

def relevant(r):
    return "Men's" in r['tournament_name'] and '1998' <= r['match_date'][:4] <= '2022'

tiers = {}
for line in Path('tools/roster.txt').read_text().splitlines():
    level, player = line.split('|')
    assert player not in tiers, player
    tiers[player] = int(level)
all_names = {r['player_id']:name(r) for r in rows('players')}
all_names['P-77335']='Son Heung-min'
all_names['P-61703']='Samuel Eto’o'
matches = {r['match_id']:r for r in rows('matches') if relevant(r)}
flags = {r['alpha_3']:r['alpha_2'] for r in json.load(open('/usr/share/iso-codes/json/iso_3166-1.json'))['3166-1']}
flags.update(ENG='🏴󠁧󠁢󠁥󠁮󠁧󠁿',SCO='🏴󠁧󠁢󠁳󠁣󠁴󠁿',WAL='🏴󠁧󠁢󠁷󠁬󠁳󠁿')
def flag(c):
    code=flags.get(c,c)
    return ''.join(chr(127397+ord(x)) for x in code) if len(code)==2 else code

teams=defaultdict(list)
stats=defaultdict(Counter)
country={}
mates=defaultdict(dict)
def count(r,metric):
    y=r['match_date'][:4]
    p=r['player_id']
    # Use only Atlético's Juanfran, Lyon's Fred and Barcelona's Pedro.
    if p in {'P-29082', 'P-74941', 'P-15197'}: return
    if all_names[p] not in tiers: return
    country[p]=flag(r['team_code'])
    for scope in ['★',r['team_name']]:
        for period in [y,'1998–2022','1998–2006' if y<'2010' else '2010–2022']:
            stats[scope,period,metric][p]+=1

for r in rows('player_appearances'):
    if not relevant(r):continue
    count(r,0)
    if r['starter']=='1':
        count(r,1)
        teams[r['match_id'],r['team_name']].append([r['player_id'],r['position_code']])
pitch=[]
groups=[]
for (mid,t),xi in teams.items():
    m=matches[mid]
    assert len(set(x[0] for x in xi))==11
    for (a,_),(b,_) in combinations(xi,2):
        mates[a][b]=mates[b][a]=t+' · '+m['match_date']
    selected=[x for x in xi if x[0] in country]
    row=[t,m['match_name'],m['match_date'],m['stage_name'],selected,m['score']]
    if len(selected)>=4: groups.append(row)
    if len(selected)==11 and all(x[1] not in ['MF','DF','FW'] for x in xi):
        pitch.append(row)
clips=[]
for r in rows('goals'):
    if not relevant(r):continue
    if r['goal_id'] in ['G-1939','G-2840','G-2884','G-2972','G-3004','G-3276']:
        m=matches[r['match_id']]
        clips.append([r['player_id'],m['match_name'],m['match_date'],m['score'],r['minute_label']])
    if r['own_goal']=='0':count(r,2)
assert len(clips)==6
players={p:all_names[p] for p in country}
by_name={v:k for k,v in players.items()}
assert len(by_name)==len(players),[x for x,n in Counter(players.values()).items() if n>1]
# Search-only additions (e.g. Haaland) never become invented World Cup participants.
players={by_name.get(n,'club-'+n):n for n in tiers}
rank=[]
for k,v in stats.items():
    if len(v)<11 or len(set(v.values()))<3:continue
    ids=sorted(v,key=lambda p:(-v[p],players[p],p))
    rank.append([*k,[[p,v[p],country[p]] for p in ids[:10]]])
rng=random.Random(12)
links=[]
for p,f in mates.items():
    if p not in country:continue
    candidates=[x for x in f if x in country]
    if len(candidates)<5:continue
    seen=set()
    for _ in range(100):
        group=rng.sample(candidates,5)
        # Check uniqueness against ALL starters, even those outside the search pool.
        if tuple(sorted(group)) not in seen and set.intersection(*(set(mates[x]) for x in group))=={p}:
            links.append([p,[[x,f[x]] for x in group]])
            seen.add(tuple(sorted(group)))
            if len(seen)>=12:break
clubs=Path('tools/clubs.txt').read_text().strip().split('|')
data=dict(players=players,levels={p:tiers[n] for p,n in players.items()},clubs=clubs,pitch=pitch,groups=groups,rank=rank,links=links,clips=clips)
print({k:len(v) for k,v in data.items()})
Path('public/db.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
