import json, re, pathlib, subprocess, tempfile, hashlib, urllib.request, threading, functools, http.server
from html.parser import HTMLParser
from zipfile import ZipFile
base=pathlib.Path(__file__).resolve().parent.parent
preview=base/'preview'
class Scripts(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=False);self.current=None;self.items=[]
 def handle_starttag(self, tag, attrs):
  if tag=='script': self.current=[dict(attrs),'']
 def handle_endtag(self, tag):
  if tag=='script' and self.current is not None:self.items.append(self.current);self.current=None
 def handle_data(self,data):
  if self.current is not None:self.current[1]+=data
def scripts(p):
 x=Scripts();x.feed(p.read_text());return x.items
def check(v,msg):assert v,msg; print('PASS:',msg)
for name in ['index.html','keep-going.html','core-personal.html','prompt-vn/index.html','prompt-vn/workspace.html','prompt-vn/golden.html','prompt-vn/golden-control-original.html']:
 p=preview/name
 for i,(attr,js) in enumerate(scripts(p)):
  if attr.get('src') or attr.get('type','') not in ('','module','text/javascript','application/javascript'):continue
  if not js.strip():continue
  with tempfile.NamedTemporaryFile(suffix='.mjs' if attr.get('type')=='module' else '.js',mode='w') as f:
   f.write(js);f.flush();subprocess.run(['node','--check',f.name],check=True,capture_output=True)
 check(True,name+' inline JS parse')
for n in ['unified-navigation.js','keep-going-owner.js','core-personal.js']:
 subprocess.run(['node','--check',str(preview/n)],check=True);check(True,n+' JS parse')
data=json.loads(next(s for a,s in scripts(preview/'keep-going.html') if a.get('id')=='dataset'))
check(len(data)==911,'911 historical records')
check(len({x['id'] for x in data})==911,'911 distinct IDs')
check(len({x['url'] for x in data})==911,'911 distinct URLs')
old=json.loads(next(s for a,s in scripts(preview/'road5000.html') if a.get('id')=='dataset'))
check(len(old)==306,'original native catalog preserved')
g=json.loads((preview/'prompt-vn/graph.json').read_text())
check((len(g['nodes']),len(g['edges']),len(g['sources']))==(695,417,30),'original graph counts')
a=(preview/'index.html').read_text()
check('data-src="keep-going.html"' in a and 'data-src="prompt-vn/workspace.html"' in a and 'data-src="core-personal.html"' in a,'three integrated routes')
check('id="skill-tree"' in a and 'id="view-map"' in a and 'id="view-lesson"' in a,'historical learning views retained')
check('id="view-projects"' in a and 'data-demo="landing"' in a,'historical projects retained')
from sys import path
path.insert(0,str(base))
from run_local import Handler
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(preview)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
for p in ['','keep-going.html','core-personal.html','unified-navigation.js','prompt-vn/workspace.html','prompt-vn/index.html?atlas=1','prompt-vn/graph.json','prompt-vn/golden.html','prompt-vn/roadmap-50.json','prompt-vn/versions/rc16/index.html','prompt-vn/beta/SKILL.md']:
 with urllib.request.urlopen(url+p) as r:check(r.status==200 and len(r.read())>0,'HTTP local '+(p or 'index'))
for p in ['../methodology/MASTER_CONSOLIDATED.md','/prompt-vn/standards/']:
 try:urllib.request.urlopen(url+p.lstrip('/'));raise AssertionError(p+' exposed')
 except urllib.error.HTTPError as e:check(e.code in (403,404),'server blocks '+p)
server.shutdown()
refs=set(re.findall(r'["\']((?:\./)?(?:print|labs|starter-kits)/[^"\'<>\s]+\.(?:pdf|zip))["\']',a))
missing={pathlib.Path(p).name for p in refs if not (preview/p).is_file()}
manifest=json.loads((base/'docs/RESTORED_RESOURCES_20261230.json').read_text())
guard=json.loads(re.search(r'const missing=new Set\((\[[^]]*\])\);',a).group(1))
check(missing==set(manifest['missing'])==set(guard) and len(missing)==11,'missing original PDF guard exact')
check(all(hashlib.sha256((base/e['target']).read_bytes()).hexdigest()==e['sha256'] for e in manifest['matches']) and len({e['target'] for e in manifest['matches']})==17,'17 original restored files SHA256')
