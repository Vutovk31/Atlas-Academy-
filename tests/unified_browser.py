import json, threading, http.server, functools, pathlib, sys, re
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent.parent/'preview'
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
results=[]; errors=[]
def test(name,fn):
 try: detail=fn(); results.append({'name':name,'pass':True,'detail':detail}); print('PASS',name,detail,flush=True)
 except Exception as e: results.append({'name':name,'pass':False,'detail':str(e)[:600]}); print('FAIL',name,str(e)[:250],flush=True)
def check(v,msg='assertion'):
 assert v,msg
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 ctx=b.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) or route.request.url.startswith(('data:','blob:')) else route.abort())
 page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(origin+'/#tree',wait_until='domcontentloaded')
 test('original Atlas course skill tree',lambda:(page.locator('#view-tree').wait_for(state='visible'),check(page.locator('#skill-tree').inner_text()!='')))
 cf=page.frame_locator('#unified-core')
 def core():
  cf.locator('input[name=title]').fill('QA personal skill');cf.locator('button#submit').click();cf.get_by_text('QA personal skill',exact=True).wait_for();page.reload();cf.get_by_text('QA personal skill',exact=True).wait_for();return 'create and reload'
 test('personal Core skill survives reload',core)
 page.goto(origin+'/#road5000',wait_until='domcontentloaded');f=page.frame_locator('#unified-keep-going')
 def kg():
  f.locator('#metric-total').wait_for();f.locator('#metric-total').get_attribute('id'); frame=page.frame(url=re.compile('keep-going.html'))
  data=frame.evaluate("JSON.parse(document.querySelector('#dataset').textContent)");check(len(data)==911);check(len({x['id'] for x in data})==911);check(len({x['url'] for x in data})==911)
  check(f.locator('#metric-total').inner_text().replace(' ','').replace('\u00a0','')=='911',f.locator('#metric-total').inner_text());return len(data)
 test('canonical 911 unique records rendered',kg)
 def search():
  f.locator('#search').fill('Виды мышления');f.locator('#cards').get_by_text('Виды мышления',exact=True).first.wait_for();check(f.locator('#cards .material-card').count()>=1);return f.locator('#filter-count').inner_text()
 test('search original material',search)
 def fav():
  frame=page.frame(url=re.compile('keep-going.html')); card=f.locator('#cards .material-card').first
  print('CARD BUTTONS',card.locator('button').evaluate_all('(els)=>els.map(e=>[e.outerHTML.slice(0,220)])'),flush=True)
  frame.evaluate("toggleSaved('url:3fd980c6bb486e5ef982');toggleDone('url:3fd980c6bb486e5ef982')")
  page.reload();f.locator('#metric-total').wait_for();frame=page.frame(url=re.compile('keep-going.html'));check(frame.evaluate("JSON.parse(localStorage.getItem('atlas_road5000_progress_v2'))['url:3fd980c6bb486e5ef982'].saved===true"));check(frame.evaluate("JSON.parse(localStorage.getItem('atlas_road5000_progress_v2'))['url:3fd980c6bb486e5ef982'].done===true"));return 'saved and done'
 test('favorite and completed persist',fav)
 def personal():
  f.locator('#atlas-add input[name=title]').fill('QA book');f.locator('#atlas-add input[name=url]').fill('https://example.com/qa-book');f.locator('#atlas-add select[name=format]').select_option('book');f.locator('#atlas-add button').click();f.locator('#metric-total').wait_for();f.locator('#search').fill('QA book');f.locator('#cards').get_by_text('QA book',exact=True).wait_for();return 'book saved and searchable after reload'
 test('add personal book',personal)
 def skill_link():
  frame=page.frame(url=re.compile('keep-going.html'));frame.evaluate("modalOpen('url:3fd980c6bb486e5ef982')");f.locator('#atlas-skill-link select').wait_for();f.locator('#atlas-skill-link select').select_option(label='QA personal skill');check(frame.evaluate("!!JSON.parse(localStorage.getItem('atlas_core_material_links_v1'))['url:3fd980c6bb486e5ef982']"));return 'manual association'
 test('material links to personal Core skill',skill_link)
 def backup():
  frame=page.frame(url=re.compile('keep-going.html'));frame.evaluate('modalClose()')
  with page.expect_download() as dl:f.locator('#atlas-personal-export').click()
  data=json.load(open(dl.value.path()));check(data['schema']=='atlas-personal-v1');check(len(data['materials'])==1);check(len(data['links'])==1);return 'personal export'
 test('personal export download',backup)
 page.goto(origin+'/#projects',wait_until='domcontentloaded');pf=page.frame_locator('#unified-prompt')
 test('Prompt VN original workspace connected',lambda: (pf.locator('body').wait_for(),check('PROMPT VN' in pf.locator('body').inner_text())))
 def graph():
  page.goto(origin+'/prompt-vn/index.html?atlas=1',wait_until='domcontentloaded');page.wait_for_timeout(1200); data=page.evaluate("fetch('./graph.json').then(r=>r.json())");check(len(data['nodes'])==695);check(len(data['edges'])==417);return [len(data['nodes']),len(data['edges']),len(data['sources'])]
 test('original architecture graph data',graph)
 for width in [390,768,1440]:
  page.set_viewport_size({'width':width,'height':850});page.goto(origin+'/#road5000',wait_until='domcontentloaded');f.locator('#metric-total').wait_for()
  test('responsive Academy '+str(width),lambda:check(page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')))
 test('no browser JavaScript exceptions',lambda:check(not errors,str(errors)))
 b.close()
server.shutdown()
report={'results':results,'errors':errors,'pass':sum(x['pass'] for x in results),'fail':sum(not x['pass'] for x in results)}
pathlib.Path('unified-browser-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False),flush=True)
sys.exit(1 if report['fail'] else 0)
