import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';

const root=resolve('preview');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webp':'image/webp'};
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1'),path=decodeURIComponent(url.pathname);
  const full=resolve(root,'.'+(path==='/'?'/index.html':path));
  if(!full.startsWith(root+sep)){res.writeHead(403).end('Forbidden');return}
  const bytes=await readFile(full);
  res.writeHead(200,{'Content-Type':types[extname(full)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});
  res.end(bytes);
 }catch{res.writeHead(404).end('Not found')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const addr=server.address(),origin='http://127.0.0.1:'+addr.port;
const widths=[320,390,768,1024,1440,1920],zooms=[1,1.25,1.5,2];
let browser;
const report={source:'Atlas native ROAD5000 integration',checks:[],steps:[],errors:[]};
const step=(name,pass,details)=>{report.steps.push({name,pass,details});console.log('ROAD_CHECK: '+JSON.stringify({name,pass,details}));if(!pass)report.errors.push(name+': '+JSON.stringify(details))};
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('pageerror',error=>report.errors.push('Browser error: '+String(error)));
 await page.goto(origin+'/#road5000',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelectorAll('#road-cards .road-card').length===12,{timeout:15000});
 const initial=await page.evaluate(()=>{
  const data=document.querySelectorAll('#road-cards .road-card').length;
  return {cards:data,stats:document.getElementById('road-total')?.textContent,topics:document.getElementById('road-topic-count')?.textContent,visible:document.getElementById('view-road5000')?.classList.contains('active'),panel:document.getElementById('road-library-panel')?.hidden,link:document.querySelector('.atlas-road-teaser')?.getAttribute('href')}
 });
 step('native-route-and-canonical-data',initial.visible&&initial.cards===12&&initial.stats==='306'&&initial.topics==='53'&&!initial.panel&&initial.link==='#road5000',initial);

 // Confirm the first source record is present, not a fabricated placeholder.
 const provenance=await page.evaluate(async()=>{
  const html=await (await fetch('./road5000.html')).text();
  const doc=new DOMParser().parseFromString(html,'text/html');
  const arr=JSON.parse(doc.getElementById('dataset').textContent);
  return {count:arr.length,ids:new Set(arr.map(x=>x.id)).size,firstTitle:arr[0].title}
 });
 step('single-canonical-dataset-306',provenance.count===306&&provenance.ids===306&&provenance.firstTitle==='Виды мышления',provenance);

 await page.locator('#road-search').fill('Мария Фаликман');
 const searchResult=await page.evaluate(()=>({count:document.querySelectorAll('#road-cards .road-card').length,text:document.getElementById('road-result-meta').textContent,matching:[...document.querySelectorAll('.road-card')].every(x=>x.textContent.toLocaleLowerCase('ru').includes('мария фаликман'))}));
 step('search',searchResult.count>0&&searchResult.matching,searchResult);
 await page.locator('#road-reset').click();
 await page.locator('#road-car-mode').click();
 const car=await page.evaluate(()=>({format:document.getElementById('road-format').value,count:document.querySelectorAll('#road-cards .road-card').length}));
 step('on-road-format',car.format==='onroad'&&car.count>0,car);
 await page.locator('#road-reset').click();

 await page.locator('[data-road="saved"]').first().click();
 const favStored=await page.evaluate(()=>({hasSaved:Object.values(JSON.parse(localStorage.getItem('atlas_road5000_progress_v2')||'{}')).some(x=>x.saved===true)}));
 await page.locator('[data-road-tab="saved"]').first().click();
 const favCount=await page.locator('#road-cards .road-card').count();
 step('favourites-shared-storage',favStored.hasSaved&&favCount===1,{favStored,favCount});

 await page.locator('[data-road="open"]').first().click();
 await page.locator('#road-note').fill('Тестовая заметка: сохраняется в ROAD5000 v2');
 await page.locator('#road-modal-done').click();
 const isDialogOpen=await page.locator('#road-dialog').evaluate(el=>el.open);
 await page.locator('#road-modal-close').click();
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelectorAll('#road-cards .road-card').length>0);
 await page.locator('[data-road-tab="saved"]').first().click();
 await page.locator('[data-road="open"]').first().click();
 const persisted=await page.evaluate(()=>({note:document.getElementById('road-note').value,done:document.getElementById('road-done-count').textContent,href:document.getElementById('road-open-original').getAttribute('href'),rel:document.getElementById('road-open-original').rel}));
 step('notes-completion-persist-on-reload',isDialogOpen&&persisted.note.includes('Тестовая заметка')&&persisted.done==='1'&&persisted.href.startsWith('https://')&&persisted.rel.includes('noopener'),persisted);
 await page.locator('#road-modal-close').click();

 await page.locator('[data-road-tab="routes"]').first().click();
 const routes=await page.locator('[data-road-route]').count();
 await page.locator('[data-road-route]').first().click();
 const selected=await page.evaluate(()=>({tab:document.querySelector('[data-road-tab="library"]').getAttribute('aria-pressed'),count:document.querySelectorAll('#road-cards .road-card').length,result:document.getElementById('road-result-meta').textContent,topic:document.getElementById('road-topic').value}));
 step('route-group-into-library',routes>0&&selected.tab==='true'&&selected.count>0&&selected.topic!=='all',{routes,...selected});

 await page.locator('[data-road-tab="topics"]').first().click();
 const topics=await page.locator('[data-road-topic]').count();
 await page.locator('[data-road-topic]').first().click();
 const chosen=await page.locator('#road-topic').inputValue();
 step('taxonomy-navigation',topics===53&&chosen!=='all',{topics,chosen});
 // Route integrity across Academy modules.
 await page.goto(origin+'/#launch',{waitUntil:'domcontentloaded'});
 const launch=await page.locator('#view-launch').evaluate(x=>x.classList.contains('active'));
 await page.goto(origin+'/#map',{waitUntil:'domcontentloaded'});
 const map=await page.locator('#view-map').evaluate(x=>x.classList.contains('active'));
 step('academy-core-routes-unchanged',launch&&map,{launch,map});
 await page.close();
 
 await mkdir('artifacts/road5000',{recursive:true});
 for(const width of widths){
  const p=await browser.newPage({viewport:{width,height:900}});
  try{
   await p.goto(origin+'/#road5000',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>document.querySelectorAll('#road-cards .road-card').length===12,{timeout:15000});
   if(width===390||width===1440)await p.screenshot({path:'artifacts/road5000/'+width+'.png',fullPage:true});
   for(const zoom of zooms){
    await p.evaluate(z=>{document.documentElement.style.zoom=String(z)},zoom);
    const metrics=await p.evaluate(()=>{const d=document.documentElement;const width=d.clientWidth;const nodes=[...document.querySelectorAll('#view-road5000 *')];const offenders=nodes.map(e=>{const r=e.getBoundingClientRect();return {el:e.tagName+(e.id?'#'+e.id:''),cls:typeof e.className==='string'?e.className.slice(0,48):'',left:Math.round(r.left),right:Math.round(r.right)}}).filter(e=>e.right>width+1||e.left< -1).slice(0,8);const scrollNodes=nodes.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>({el:e.tagName+(e.id?'#'+e.id:''),cls:typeof e.className==='string'?e.className.slice(0,48):'',scrollWidth:e.scrollWidth,clientWidth:e.clientWidth})).sort((a,b)=>(b.scrollWidth-b.clientWidth)-(a.scrollWidth-a.clientWidth)).slice(0,8);return {scrollWidth:d.scrollWidth,clientWidth:width,offenders,scrollNodes}});
    let isolation=[];
    if(metrics.scrollWidth>metrics.clientWidth){
     isolation=await p.evaluate(()=>{
      const groups=['.road-hero','.road-stats','.road-progress','.road-tabs','.road-controls','.road-resultbar','.road-cards','.road-data-tools','.road-feedback','.road-disclaimer','.top','.footer'];
      const old=document.documentElement.scrollWidth,results=[];
      for(const selector of groups){const nodes=[...document.querySelectorAll(selector)].filter(e=>getComputedStyle(e).display!=='none');const display=nodes.map(e=>e.style.display);nodes.forEach(e=>e.style.display='none');const now=document.documentElement.scrollWidth;nodes.forEach((e,i)=>e.style.display=display[i]);results.push({selector,delta:old-now});}
      return results.sort((a,b)=>b.delta-a.delta);
     });
    }
    const check={width,zoom,delta:metrics.scrollWidth-metrics.clientWidth,pass:metrics.scrollWidth<=metrics.clientWidth,...metrics,isolation};
    report.checks.push(check);
    if(!check.pass)console.log('ROAD_OVERFLOW: '+JSON.stringify(check));
   }
  }catch(e){report.errors.push(width+'px: '+String(e))}
  finally{await p.close()}
 }
 // Beta B1: audit actual local downloads in the shipped repository, not just hash routes.
 // Missing resources are diagnostics, not falsely counted as ROAD functional PASS.
 const {readdir,stat}=await import('node:fs/promises');
 const {resolve:resolvePath}=await import('node:path');
 const html=await readFile(resolve(root,'index.html'),'utf8');
 const localRefs=[...new Set([...html.matchAll(/<a\\b[^>]*href=(["'])(.*?)\\1/gi)].map(m=>m[2].split('#')[0]).filter(x=>x&&!x.startsWith('#')&&!/^(?:https?:|mailto:|tel:|javascript:|data:|\\$\\{)/i.test(x)))];
 const missing=[];
 for(const href of localRefs){
  try{
   const pathname=decodeURIComponent(href.split('?')[0]);
   const target=resolvePath(root,pathname);
   if(!target.startsWith(root+'/')){missing.push({href,reason:'outside-preview-root'});continue}
   if(!(await stat(target)).isFile())missing.push({href,reason:'not-a-file'});
  }catch{missing.push({href,reason:'missing-file'})}
 }
 report.localResources={total:localRefs.length,missing};
 console.log('ATLAS_LOCAL_RESOURCES: '+JSON.stringify(report.localResources));
 const failures=report.checks.filter(x=>!x.pass);
 console.log('ROAD_REPORT: checks='+report.checks.length+' passed='+(report.checks.length-failures.length)+' failures='+failures.length+' steps='+report.steps.length+' errors='+report.errors.length);
 await writeFile('artifacts/road5000/road-report.json',JSON.stringify(report,null,2));
 if(process.env.GITHUB_STEP_SUMMARY){const {appendFile}=await import('node:fs/promises');await appendFile(process.env.GITHUB_STEP_SUMMARY,
 '\n### Atlas ROAD 5000 native integration\n- 306 original records, 53 topics, local progress v2\n- Browser: '+(report.checks.length-failures.length)+'/24 width × zoom checks\n- Functional: '+report.steps.filter(x=>x.pass).length+'/'+report.steps.length+' acceptance checks\n- Errors: '+report.errors.length+'\n\n'+failures.map(x=>'- Overflow '+x.width+'px/'+x.zoom+' zoom: +'+x.delta+'px '+JSON.stringify(x.offenders.slice(0,2))).join('\n')+'\n');}
 if(report.errors.length||failures.length||report.steps.some(x=>!x.pass)||report.checks.length!==24)process.exitCode=1;
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
