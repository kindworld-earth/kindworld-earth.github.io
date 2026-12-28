"""Generate RSS from the public edition, without executing any page scripts."""
import json, re, html, sys
from pathlib import Path
from datetime import datetime, timezone, timedelta
from email.utils import format_datetime
from xml.etree import ElementTree as X

root = 'https://kindworld.earth/'
atom = 'http://www.w3.org/2005/Atom'
X.register_namespace('atom', atom)
now = datetime.now(timezone(timedelta(hours=8)))
today = now.date().isoformat()
page = Path('index.html').read_text(encoding='utf8')
rows = json.JSONDecoder().raw_decode(page, re.search(r'^\s*records\s*=\s*(?=\[\{)', page, re.M).end())[0]
mapping = json.JSONDecoder().raw_decode(page, page.index('chinese=[')+8)[0][0]
def tc(value):
    return ''.join(mapping.get(c,c) for c in value)
def live(r):
    return (r.get('kind') in ('news','feature') and r.get('title') and r.get('body')
            and not r.get('draft') and not r.get('hidden') and r.get('published') is not False
            and r.get('status','published') in ('published','public','live')
            and (r.get('publishDate') or '')[:10] <= today)
stories = {r['id']:r for r in rows if live(r)}
if not stories or not all(re.fullmatch('[a-zA-Z0-9_-]+', key) for key in stories):
    raise ValueError('Check public article records before rebuilding RSS')
statefile = Path('.github/feed-state.json')
bootstrap = '--init' in sys.argv
if bootstrap:
    if statefile.exists():
        raise ValueError('Already initialized')
    state = dict(seen={}, pending=[], issues=[])
else:
    state = json.loads(statefile.read_text())
seen = state['seen']
pending = state['pending']
issues = state['issues']
for key in stories:
    if key not in seen:
        seen[key] = None if bootstrap else now.isoformat(timespec='seconds')
        if not bootstrap:
            pending.insert(0,key)
pending[:] = [k for k in pending if k in stories]
featured = next((s['refs'] for r in rows if r['id']=='homepage'
                 for s in r.get('sections',[]) if s.get('key')=='featured'),[])
if bootstrap:
    picks = ['nov-full-18','nov-full-22','nov-2','nov-full-2','nov-full-20']
    issues.append(dict(id='welcome', date=None, picks=picks))
elif '--weekly' in sys.argv and pending:
    sunday = (now.date()-timedelta(days=(now.weekday()+1)%7)).isoformat()
    if not any(i['id']==sunday for i in issues):
        picks = list(dict.fromkeys([k for k in featured if k in pending]+pending))[:5]
        issues.insert(0,dict(id=sunday, date=now.isoformat(timespec='seconds'),picks=picks))
        pending.clear()

def rss(file, name, entries):
    doc = X.Element('rss',version='2.0')
    channel = X.SubElement(doc,'channel')
    def field(node, tag, value, **attrs):
        X.SubElement(node,tag,**attrs).text = value
    field(channel,'title','有善報 · '+name)
    field(channel,'link',root)
    field(channel,'description','讓世界看見有善地 ｜ '+name)
    field(channel,'language','zh-TW')
    X.SubElement(channel,'{'+atom+'}link',href=root+file,rel='self',type='application/rss+xml')
    for guid,date,title,url,description in entries:
        item = X.SubElement(channel,'item')
        field(item,'title',title)
        field(item,'link',url)
        field(item,'guid','urn:kindworld:'+guid,isPermaLink='false')
        if date:
            field(item,'pubDate',format_datetime(datetime.fromisoformat(date).astimezone(timezone.utc), usegmt=True))
        field(item,'description',description)
    X.indent(doc)
    Path(file).write_bytes(X.tostring(doc,encoding='utf-8',xml_declaration=True)+b'\n')

def link(k):
    return root+'#read/'+k
def news():
    for k in sorted(stories, key=lambda k:seen[k] or '', reverse=True)[:80]:
        r=stories[k]
        line=(r.get('summary') or r['body']).strip().splitlines()[0]
        if len(line)>130:
            line=line[:130]+'…'
        yield 'article:'+k,seen[k],tc(r['title']),link(k),html.escape(tc(line))
def weekly():
    for issue in issues[:14]:
        picks=[k for k in issue['picks'] if k in stories]
        if not picks:
            continue
        title='每週精選 ｜ '+issue['id'] if issue['date'] else '編輯精選 ｜ 從鯨鯊救援到安第斯山區種樹'
        desc=''.join('<p><a href="'+link(k)+'">'+html.escape(tc(stories[k]['title']))+'</a></p>' for k in picks)
        yield 'weekly:'+issue['id'],issue['date'],title,root+'weekly.html#week-'+issue['id'],desc
rss('feed.xml','每篇更新',news())
rss('weekly.xml','每週精選',weekly())
statefile.write_text(json.dumps(state,ensure_ascii=False,indent=2)+'\n', encoding='utf-8')
print(len(stories),'public articles,',len(pending),'pending for weekly edition')
archive = """<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>每週精選 · 有善報</title>
<style>body{background:#fffbf3;color:#50271e;font:18px/1.7 system-ui;margin:5vh auto;max-width:680px;padding:0 1rem}
a{color:#8f2931;text-underline-offset:5px}section{border-top:1px solid #e1b8a7;margin:2rem 0;padding-top:1rem}
h1,h2{font-family:serif}h2{font-size:24px}section p{margin:1.4em 0}</style></head>
<body><header><a href="/">有善報 · Kind World</a><h1>每週精選</h1></header><main>"""
for _,_,title,url,description in weekly():
    archive+='<section id="'+url.split('#')[1]+'"><h2>'+html.escape(title)+'</h2>'+description+'</section>'
archive+='</main><footer><a href="/?follow=1">關注有善報</a></footer></body></html>\n'
Path('weekly.html').write_text(archive, encoding='utf-8')
