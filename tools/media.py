"""Reproducible, fail-closed Commons importer. Only consume Wikidata P18/P154 claims."""
from pathlib import Path
from urllib.parse import urlencode, quote, urlsplit
from urllib.request import Request, urlopen
from PIL import Image,ImageOps
from io import BytesIO
from html import unescape
import json,re,time
out=Path('public/media')
out.mkdir(exist_ok=True)
ua='BallKnowledge/3.0 (https://github.com/yagomodril2004-art/ballknowledge; educational football quiz)'
def get(url):
    for delay in (1,5,12):
        time.sleep(.28)
        try:
            with urlopen(Request(url,headers={'User-Agent':ua}),timeout=16) as res:return res.read(8000000)
        except Exception as e:
            print(url[:75],e,flush=True); errors.append([urlsplit(url).netloc, str(e)[:80]])
            if getattr(e,'code',0) in (400,403,404): break
            time.sleep(delay)
    return b''
def api(host,**kwargs):
    payload=get('https://'+host+'/w/api.php?'+urlencode(dict(format='json',**kwargs)))
    data=json.loads(payload or '{}')
    if 'error' in data:print(data['error'])
    return data
def batch(seq,n):
    for i in range(0,len(seq),n):yield seq[i:i+n]
def claims(entity,key):
    return [s['mainsnak']['datavalue']['value'] for s in entity.get('claims',{}).get(key,[]) if s['rank']!='deprecated' and 'datavalue' in s['mainsnak']]
def sources():
    for kind,subjects in enumerate(json.load(open('tools/subjects.json'))):
        lookup={v:k for k,v in subjects.items()}
        for chunk in batch(list(lookup),16):
            data=api('www.wikidata.org',action='wbgetentities',sites='enwiki',titles='|'.join(chunk),props='claims|sitelinks',sitefilter='enwiki')
            for q,e in data.get('entities',{}).items():
                title=e.get('sitelinks',{}).get('enwiki',{}).get('title')
                if title not in lookup:continue
                if not kind and not any(v.get('id')=='Q5' for v in claims(e,'P31')):continue
                values=claims(e,'P154' if kind else 'P18')
                if values:yield 'File:'+values[0].replace('_',' '),(lookup[title],q,kind)
            print(chunk[0],len(data.get('entities',{})),flush=True)
def clean(value):
    return ' '.join(unescape(re.sub('<[^>]+>',' ',value)).split())
def download(info,subject):
    name,q,kind=subject
    if not re.fullmatch('Q[0-9]+',q):return
    meta=info.get('extmetadata',{})
    def attr(key):return clean(meta.get(key,{}).get('value',''))
    license=attr('LicenseShortName')
    author=attr('Artist')
    if not author and license=='Public domain':author='Public domain'
    if not author or not re.fullmatch(r'CC BY(-SA)? [1-4]\.0|CC BY(-SA)? 2\.5|CC0|Public domain',license):return
    if 'copyrighted' in license.lower() or attr('Restrictions') and 'noncommercial' in attr('Restrictions').lower():return
    terms=attr('LicenseUrl').replace('http://','https://')
    if license=='Public domain':terms='https://commons.wikimedia.org/wiki/Commons:Public_domain'
    elif license=='CC0':terms='https://creativecommons.org/publicdomain/zero/1.0/'
    if not terms.startswith('https://creativecommons.org/') and license!='Public domain':return
    url=info.get('thumburl','')
    summary.setdefault('examples',{})[name]=[url[:200],author[:60]]
    source=info.get('url','')
    if not url.startswith('https://upload.wikimedia.org/wikipedia/commons/') and source.startswith('https://upload.wikimedia.org/wikipedia/commons/'):
        filename=source.split('/')[-1]
        url=source.replace('/commons/','/commons/thumb/')+'/250px-'+filename+('.png' if filename.lower().endswith('.svg') else '')
    if urlsplit(url).hostname!='upload.wikimedia.org':return
    data=get(url)
    if not data:return
    img=Image.open(BytesIO(data))
    if img.width*img.height>20000000:return
    if not kind and img.width>img.height*1.52:return
    img=ImageOps.exif_transpose(img).convert('RGBA')
    img.thumbnail((160,160) if kind else (220,330))
    img.save(out/(q+'.webp'),quality=85)
    result[name]=dict(id=q,club=kind,file=info['descriptionurl'],artist=author,license=license,terms=terms,credit=attr('Attribution'))
    print(name,q,license,flush=True)
errors=[]; summary={}
result={}
def articles():
    for kind,subjects in enumerate(json.load(open('tools/subjects.json'))):
        if kind:continue
        for chunk in batch(list(subjects),40):
            data=api('en.wikipedia.org',action='query',titles='|'.join(subjects[n] for n in chunk),prop='pageimages|pageprops',piprop='name',pilicense='free',ppprop='wikibase_item|disambiguation')
            lookup={subjects[n]:n for n in chunk}
            for p in data.get('query',{}).get('pages',{}).values():
                props=p.get('pageprops',{})
                if p['title'] in lookup and p.get('pageimage') and 'wikibase_item' in props and 'disambiguation' not in props:
                    yield 'File:'+p['pageimage'].replace('_',' '),(lookup[p['title']],props['wikibase_item'],kind)
todo=dict(articles())
summary['wiki']=len(todo)
wd=dict(sources())
summary['wikidata']=len(wd)
todo.update(wd)
summary['claims']=todo
summary['files']={}
summary['errors']=errors
print('Claims',len(todo))
for chunk in batch(list(todo),15):
    data=api('commons.wikimedia.org',action='query',titles='|'.join(chunk),prop='imageinfo',iiprop='url|extmetadata|size',iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|Attribution|Restrictions',iiurlwidth=250)
    for page in data.get('query',{}).get('pages',{}).values():
        summary['files'][page['title']]=[page.get('imageinfo',[{}])[0].get('extmetadata',{}).get(k,{}).get('value','') for k in ('LicenseShortName','LicenseUrl')]
        if page['title'] in todo and 'imageinfo' in page and todo[page['title']][0] not in result:
            try:download(page['imageinfo'][0],todo[page['title']])
            except Exception as err:errors.append(str(err)[:120])
    (out/'credits.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
print('Imported',len(result))
(out/'review.json').write_text(json.dumps(summary,ensure_ascii=False,indent=1))
