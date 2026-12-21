"""Validate generated portfolio links, source evidence and project structure."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
 def __init__(self,text):
  super().__init__();self.links=[];self.ids=set();self.h1=0;self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.add(a['id'])
  if tag=='h1':self.h1+=1
  for key in ['src','href']:
   if a.get(key):self.links.append(a[key])
errors=[]
paths=[ROOT/'index.html',*ROOT.glob('cases/*/index.html')]
for f in paths:
 p=Page(f.read_text())
 if p.h1!=1:errors.append(f'{f}: expected one main title')
 for url in p.links:
  u=urlsplit(url)
  if u.scheme or u.netloc:continue
  dest=(f.parent/unquote(u.path)).resolve() if u.path else f
  if dest.is_dir():dest=dest/'index.html'
  if not dest.exists():errors.append(f'{f.relative_to(ROOT)}: missing {url}')
  elif u.fragment and dest.suffix=='.html' and u.fragment not in Page(dest.read_text()).ids:errors.append(f'{f.relative_to(ROOT)}: missing anchor {url}')
cases=json.loads((ROOT/'content/cases.json').read_text())
assert [x['slug'] for x in cases]==['ud-study','shu-uemura','zhangxiaomi','la-prairie','moon','siematic']
assert '熟练使用灵犀、千瓜' in (ROOT/'index.html').read_text()
assert len(list((ROOT/'assets/research').glob('*.webp')))==24
assert not list((ROOT/'assets/research').glob('*.pdf')) and not list((ROOT/'assets/research').glob('*.pptx'))
if errors:raise SystemExit('\n'.join(errors))
print(f'PASS: {len(paths)} pages; local links/anchors; six case order; tools; 24 paired source excerpts.')
