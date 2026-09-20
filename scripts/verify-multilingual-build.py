from pathlib import Path
from html.parser import HTMLParser
import json,hashlib,xml.etree.ElementTree as ET
from urllib.parse import urlparse
class Page(HTMLParser):
 def __init__(self,s):
  super().__init__();self.meta={};self.links=[];self.anchors=[];self.lang=None;self.title='';self.inTitle=False;self.visible=[];self.skip=0;self.feed(s)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='html':self.lang=a.get('lang')
  if tag=='meta':self.meta[a.get('name') or a.get('property')]=a.get('content')
  if tag=='link':self.links.append(a)
  if tag=='a':self.anchors.append(a)
  if tag=='title':self.inTitle=True
  if tag in ['script','style']:self.skip+=1
 def handle_endtag(self,tag):
  if tag=='title':self.inTitle=False
  if tag in ['script','style']:self.skip-=1
 def handle_data(self,s):
  if self.inTitle:self.title+=s
  if not self.skip:self.visible.append(s)
 def canonical(self):return next(x['href'] for x in self.links if x.get('rel')=='canonical')
base=Path('.next-production-e2e/server/app'); baseline=json.loads(Path('docs/MULTILINGUAL-ENGLISH-BASELINE-2026-09-13.json').read_text());pages={}
langs={'en':'en','zh':'zh-CN','es':'es','ru':'ru','ko':'ko','ja':'ja'}
for lang,tag in langs.items():
 # Ignore runtime-cached 404 files created by the E2E negative-route checks.
 files=[base / (lang + urlparse(page['canonical']).path + '.html') for page in baseline['englishPages']]
 assert len(files)==13,(lang,len(files))
 for f in files:
  p=Page(f.read_text());can=p.canonical();assert p.lang==tag,(f,p.lang)
  assert p.meta['robots']=='index, follow',(f,p.meta['robots'])
  path=f.relative_to(base).as_posix()[:-5];expected='https://iphoneduo.io'+('/'+path[3:] if path.startswith('en/') else '' if path=='en' else '/'+path)
  assert can==expected,(f,can,expected)
  alt={x['hreflang']:x['href'] for x in p.links if x.get('hreflang')}
  assert set(alt)=={*langs.values(),'x-default'},(f,alt)
  tail=urlparse(can).path
  if lang!='en':tail=tail[len(lang)+1:]
  for k,v in langs.items():
   target='https://iphoneduo.io'+('' if k=='en' else '/'+k)+tail
   assert alt[v]==target,(f,v,alt[v],target)
  assert alt['x-default']=='https://iphoneduo.io'+tail
  for link in p.anchors:
   href=link.get('href','')
   if lang not in ['en','zh'] and href.startswith('/') and not link.get('lang'):
    assert href=='/'+lang or href.startswith('/'+lang+'/'),(f,'cross-language internal link',href)
  pages[can]=p
for old in baseline['englishPages']:
 p=pages[old['canonical']]
 assert p.title==old['title'],('title changed',p.title,old['title'])
 assert p.meta['description']==old['description'],('description changed',old['canonical'])
for f,sha in baseline['englishSourceSha256'].items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==sha,f
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','x':'http://www.w3.org/1999/xhtml'}
sitemap=ET.fromstring((base/'sitemap.xml.body').read_text());urls=sitemap.findall('s:url',ns)
assert len(urls)==78
for u in urls:
 loc=u.find('s:loc',ns).text
 assert loc.rstrip('/') in pages,loc
 assert len(u.findall('x:link',ns))==7,loc
# All full-body translations physically exist, without relying on fallback.
for source in baseline['englishSourceSha256']:
 p=Path(source)
 for lang in ['es','ru','ko','ja']:
  q=p.with_name(p.stem+'.'+lang+'.mdx');assert q.exists(),q
  assert q.read_text()!=p.read_text(),q
print('PASS: 78 HTML pages: lang, indexability, self canonical, 7 reciprocal alternates. Sitemap 78 URLs. All 40 translated MDX present. 13 English titles/descriptions and 10 source hashes unchanged.')

