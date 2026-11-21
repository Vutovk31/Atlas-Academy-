import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const widths=[320,390,768,1024,1440,1920], zooms=[1,1.25,1.5,2];
await mkdir('artifacts/structural',{recursive:true});
const browser=await chromium.launch({headless:true});
const report={source:'preview/index.html',runAt:new Date().toISOString(),checks:[],errors:[]};
for(const width of widths){
 const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
 try{
  await page.goto('file://'+process.cwd()+'/preview/index.html',{waitUntil:'domcontentloaded',timeout:30000});
  await page.screenshot({path:`artifacts/structural/${width}.png`,fullPage:true});
  for(const zoom of zooms){
   await page.evaluate(z=>{document.documentElement.style.zoom=String(z)},zoom);
   const m=await page.evaluate(()=>{const root=document.documentElement, vw=root.clientWidth; const candidates=[...document.querySelectorAll('body *')].map(e=>{const r=e.getBoundingClientRect(), cs=getComputedStyle(e);return {tag:e.tagName,id:e.id,classes:typeof e.className==='string'?e.className.slice(0,90):'',text:(e.innerText||'').trim().slice(0,90),parent:e.parentElement?{tag:e.parentElement.tagName,id:e.parentElement.id,classes:typeof e.parentElement.className==='string'?e.parentElement.className.slice(0,90):''}:null,grandparent:e.parentElement?.parentElement?{tag:e.parentElement.parentElement.tagName,id:e.parentElement.parentElement.id,classes:typeof e.parentElement.parentElement.className==='string'?e.parentElement.parentElement.className.slice(0,90):''}:null,left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),position:cs.position,overflowX:cs.overflowX,display:cs.display};}).filter(x=>x.width>0 && (x.right>vw+1||x.left< -1));const body=document.body;const inspect=e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,id:e.id,classes:typeof e.className==='string'?e.className.slice(0,60):'',scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,offsetWidth:e.offsetWidth,left:Math.round(b.left),right:Math.round(b.right),width:Math.round(b.width),overflowX:c.overflowX,minWidth:c.minWidth,zoom:c.zoom}};const scrollNodes=[root,body,...document.querySelectorAll('body *')].filter(e=>e.scrollWidth>e.clientWidth+2).sort((a,b)=>(b.scrollWidth-b.clientWidth)-(a.scrollWidth-a.clientWidth)).slice(0,15).map(inspect);return {scrollWidth:root.scrollWidth,clientWidth:vw,overflow:candidates.sort((a,b)=>b.right-a.right).slice(0,20),root:inspect(root),body:inspect(body),scrollNodes};});
   report.checks.push({width,zoom,pass:m.scrollWidth<=m.clientWidth,...m});
   if(m.scrollWidth>m.clientWidth){await page.screenshot({path:`artifacts/structural/fail-${width}-${Math.round(zoom*100)}.png`,fullPage:false});}
  }
 }catch(e){report.errors.push({width,error:String(e)});}finally{await page.close();}
}
// S13-S15: inspect actual dropdown geometry and keyboard behaviour at desktop widths.
report.menuChecks=[];
for(const width of [1024,1440,1920]){
 for(const zoom of [1,1.25,1.5,2]){
 const page=await browser.newPage({viewport:{width,height:900}});
 try{
  await page.goto('file://'+process.cwd()+'/preview/index.html',{waitUntil:'domcontentloaded'});
  await page.evaluate(z=>{document.documentElement.style.zoom=String(z)},zoom);
  const details=page.locator('#nav-more'), summary=details.locator('summary'), list=details.locator('.nav-more-list');
  await summary.focus();
  await page.keyboard.press('Enter');
  const opened=await details.evaluate(e=>e.open);
  const metrics=await list.evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,display:s.display,zIndex:s.zIndex,visible:r.width>0&&r.height>0}});
  const inBounds=metrics.left>=-1&&metrics.right<=width+1&&metrics.top>=-1&&metrics.bottom<=900+1;
  // S13-S15: detect real clipping ancestors and hit-test the opened dropdown.
  const occlusion=await list.evaluate(e=>{
   const r=e.getBoundingClientRect(),ancestors=[];let p=e.parentElement;
   while(p&&p!==document.documentElement){
    const c=getComputedStyle(p),b=p.getBoundingClientRect();
    if(['hidden','clip','scroll','auto'].includes(c.overflowX)||['hidden','clip','scroll','auto'].includes(c.overflowY)){
     ancestors.push({tag:p.tagName,id:p.id,overflowX:c.overflowX,overflowY:c.overflowY,
      left:b.left,right:b.right,top:b.top,bottom:b.bottom,
      clips:r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1});
    }
    p=p.parentElement;
   }
   const links=[...e.querySelectorAll('a')].filter(a=>{const b=a.getBoundingClientRect();return b.width>0&&b.height>0});
   const hits=links.map(a=>{a.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});const b=a.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth-1,b.left+b.width/2)),y=Math.max(0,Math.min(innerHeight-1,b.top+b.height/2));
    const top=document.elementFromPoint(x,y);return {text:(a.textContent||'').trim().slice(0,40),x,y,hit:!!top&&(top===a||a.contains(top)),topTag:top?.tagName,topId:top?.id};});
   return {ancestors,hits,clipped:ancestors.some(a=>a.clips),occluded:hits.some(h=>!h.hit),testedLinks:hits.length};
  });
  // Keyboard sequence: first Tab must enter the visible dropdown, not skip its links.
  await page.keyboard.press('Tab');
  const firstLinkFocused=await list.locator('a').first().evaluate(e=>document.activeElement===e);
  const firstLinkVisible=await list.locator('a').first().isVisible();
  await page.keyboard.press('Shift+Tab');
  const summaryRefocused=await summary.evaluate(e=>document.activeElement===e);
  await page.keyboard.press('Escape');
  const closed=!(await details.evaluate(e=>e.open));
  const focusReturned=await summary.evaluate(e=>document.activeElement===e);
  const check={width,zoom,opened,closed,focusReturned,firstLinkFocused,firstLinkVisible,summaryRefocused,inBounds,metrics,occlusion,pass:opened&&closed&&focusReturned&&firstLinkFocused&&firstLinkVisible&&summaryRefocused&&inBounds&&metrics.visible&&!occlusion.clipped&&!occlusion.occluded&&occlusion.testedLinks>0};
  report.menuChecks.push(check);
  console.log('MENU_CHECK: '+JSON.stringify(check));
 }catch(e){report.menuChecks.push({width,zoom,pass:false,error:String(e)});console.log('MENU_ERROR: '+width+' '+String(e));}
 finally{await page.close();}
 }
}
// S47/S48: inspect fixed overlays and touch targets without altering account state.
report.interactionChecks=[];
for(const width of [320,390,768,1024,1440,1920]){
 const page=await browser.newPage({viewport:{width,height:900},isMobile:false,hasTouch:true});
 try{
  await page.goto('file://'+process.cwd()+'/preview/index.html',{waitUntil:'domcontentloaded'});
  const result=await page.evaluate(()=>{
   const vw=document.documentElement.clientWidth,vh=innerHeight;
   const visible=e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&Number(c.opacity)>0&&r.width>0&&r.height>0&&r.bottom>0&&r.top<vh&&r.right>0&&r.left<vw};
   const info=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {tag:e.tagName,id:e.id,classes:typeof e.className==='string'?e.className.slice(0,60):'',width:Math.round(r.width),height:Math.round(r.height),left:Math.round(r.left),right:Math.round(r.right),top:Math.round(r.top),bottom:Math.round(r.bottom),position:c.position,zIndex:c.zIndex,text:(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,90),href:e.tagName==='A'?e.getAttribute('href'):null,parent:e.parentElement?{tag:e.parentElement.tagName,id:e.parentElement.id,classes:typeof e.parentElement.className==='string'?e.parentElement.className.slice(0,70):''}:null}};
   const targets=[...document.querySelectorAll('a,button,summary,input,select,textarea,[role="button"]')].filter(visible);
   const small=targets.filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).map(info);
   const fixed=[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e);return (c.position==='fixed'||c.position==='sticky')&&visible(e)}).map(info);
   const offscreen=fixed.filter(e=>e.left< -1||e.right>vw+1);
   return {visibleTargets:targets.length,smallTargetCount:small.length,smallTargets:small.slice(0,12),fixed,offscreen};
  });
  report.interactionChecks.push({width,...result,pass:result.offscreen.length===0});
  console.log('INTERACTION_CHECK: '+JSON.stringify({width,...result,pass:result.offscreen.length===0}));
 }catch(e){report.interactionChecks.push({width,pass:false,error:String(e)});console.log('INTERACTION_ERROR: '+width+' '+String(e));}
 finally{await page.close();}
}
// Non-mutating functional smoke: verify the two hero links still route to visible views.
report.routeChecks=[];
for(const [hash,view] of [['#mission','#view-mission'],['#map','#view-map']]){
 const page=await browser.newPage({viewport:{width:390,height:900}});
 try{
  await page.goto('file://'+process.cwd()+'/preview/index.html',{waitUntil:'domcontentloaded'});
  const link=page.locator('#view-home .hero-secondary a[href="'+hash+'"]');
  const count=await link.count();
  if(count!==1)throw Error('Expected exactly one home hero-secondary link to '+hash+'; found '+count);
  await link.click();
  await page.waitForTimeout(120);
  const state=await page.evaluate(sel=>{const e=document.querySelector(sel);return {hash:location.hash,exists:!!e,active:!!e?.classList.contains('active'),display:e?getComputedStyle(e).display:null}},view);
  const pass=state.hash===hash&&state.exists&&state.active&&state.display!=='none';
  report.routeChecks.push({hash,view,pass,...state});
  console.log('ROUTE_CHECK: '+JSON.stringify({hash,view,pass,...state}));
 }catch(e){report.routeChecks.push({hash,view,pass:false,error:String(e)});console.log('ROUTE_ERROR: '+hash+' '+String(e));}
 finally{await page.close();}
}
// Learning journey smoke: exercise real hash navigation without changing saved progress.
report.learningChecks=[];
{
 const page=await browser.newPage({viewport:{width:390,height:900}});
 try{
  await page.goto('file://'+process.cwd()+'/preview/index.html',{waitUntil:'domcontentloaded'});
  const steps=[1,27,100];
  for(const id of steps){
   await page.evaluate(id=>{location.hash='step-'+id},id);
   await page.waitForTimeout(150);
   const state=await page.evaluate(()=>({hash:location.hash,visible:!!document.querySelector('#view-lesson.active')&&getComputedStyle(document.querySelector('#view-lesson')).display!=='none',bodyText:document.querySelector('#lesson-body')?.innerText?.trim().length||0}));
   const check={kind:'lesson-route',id,...state,pass:state.hash==='#step-'+id&&state.visible&&state.bodyText>80};
   report.learningChecks.push(check);console.log('LEARNING_CHECK: '+JSON.stringify(check));
  }
  await page.evaluate(()=>{location.hash='map'});
  await page.waitForTimeout(150);
  const map=await page.evaluate(()=>({active:!!document.querySelector('#view-map.active'),search:!!document.querySelector('#search'),levelCount:document.querySelectorAll('#home-levels > *').length}));
  const check={kind:'curriculum',...map,pass:map.active&&map.search&&map.levelCount===10};
  report.learningChecks.push(check);console.log('LEARNING_CHECK: '+JSON.stringify(check));
 }catch(e){report.learningChecks.push({kind:'learning-journey',pass:false,error:String(e)});console.log('LEARNING_ERROR: '+String(e));}
 finally{await page.close();}
}
// Skill W next-practice browser acceptance: isolated learner, keyboard navigation and target.
{
 const page=await browser.newPage({viewport:{width:390,height:900}});
 try{
  await page.goto('file://'+process.cwd()+'/preview/index.html',{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>{location.hash='map'});
  const link=page.getByRole('link',{name:/Открыть следующую доступную практику/});
  await link.waitFor({state:'visible',timeout:10000});
  const count=await link.count();
  if(count!==1)throw new Error('Expected exactly one next-practice link; got '+count);
  const href=await link.getAttribute('href');
  const bounds=await link.boundingBox();
  const visible=await link.isVisible();
  const target=href&&/^#step-(?:[1-9]|[1-9][0-9]|100)$/.test(href);
  const size=!!bounds&&bounds.height>=44;
  const check={kind:'skill-w-next-practice',href,visible,size,pass:visible&&!!target&&size};
  report.learningChecks.push(check);console.log('LEARNING_CHECK: '+JSON.stringify(check));
  await link.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  const state=await page.evaluate(()=>({hash:location.hash,visible:!!document.querySelector('#view-lesson.active'),content:document.querySelector('#lesson-body')?.innerText?.trim().length||0}));
  const nav={kind:'skill-w-keyboard-navigation',...state,pass:state.hash===href&&state.visible&&state.content>80};
  report.learningChecks.push(nav);console.log('LEARNING_CHECK: '+JSON.stringify(nav));
 }catch(e){report.learningChecks.push({kind:'skill-w-next-practice',pass:false,error:String(e)});console.log('LEARNING_ERROR: '+String(e));}
 finally{await page.close();}
}
// Isolated persistence smoke: never reuse an actual learner profile or account.
report.persistenceChecks=[];
{
 const context=await browser.newContext({viewport:{width:390,height:900}});
 const page=await context.newPage();
 try{
  await page.goto('file://'+process.cwd()+'/preview/index.html',{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>{location.hash='step-1'});
  await page.waitForTimeout(150);
  const before=await page.locator('#lesson-status').innerText();
  if(!before.toLocaleLowerCase('ru').includes('не начато'))throw Error('Expected fresh isolated profile, got '+before);
  await page.locator('#mark-done').click();
  const marked=await page.locator('#lesson-status').innerText();
  const saved=await page.evaluate(()=>localStorage.getItem('gpt-codex-atlas-academy-v24')!==null);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForTimeout(150);
  const after=await page.locator('#lesson-status').innerText();
  const check={kind:'isolated-progress-reload',before,marked,after,saved,pass:saved&&marked.toLocaleLowerCase('ru').includes('отмечено пройденным')&&after.toLocaleLowerCase('ru').includes('отмечено пройденным')};
  report.persistenceChecks.push(check);console.log('PERSISTENCE_CHECK: '+JSON.stringify(check));
 }catch(e){report.persistenceChecks.push({kind:'isolated-progress-reload',pass:false,error:String(e)});console.log('PERSISTENCE_ERROR: '+String(e));}
 finally{await context.close();}
}
await browser.close();
await writeFile('artifacts/structural/metrics.json',JSON.stringify(report,null,2));
const failures=report.checks.filter(x=>!x.pass);
const esc=(value)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const htmlRows=report.checks.map(x=>'<tr class="'+(x.pass?'pass':'fail')+'"><td>'+x.width+'</td><td>'+Math.round(x.zoom*100)+'%</td><td>'+x.scrollWidth+'</td><td>'+x.clientWidth+'</td><td>'+(x.pass?'PASS':'FAIL')+'</td><td><pre>'+esc(JSON.stringify(x.overflow.slice(0,5),null,2))+'</pre></td></tr>').join('');
const htmlReport='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Atlas Structural Browser QA</title><style>body{font:14px system-ui,sans-serif;margin:2rem;background:#101523;color:#f2f4ff}table{border-collapse:collapse;width:100%}td,th{border:1px solid #566078;padding:9px;text-align:left;vertical-align:top}.fail{background:#52282f}.pass{background:#173d32}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-width:500px}a{color:#a5d4ff}</style></head><body><h1>Atlas Structural Browser QA</h1><p>Source: '+esc(report.source)+'; checks: '+report.checks.length+'; failures: '+failures.length+'; browser errors: '+report.errors.length+'</p><table><thead><tr><th>Width</th><th>Zoom</th><th>scrollWidth</th><th>clientWidth</th><th>Result</th><th>Offenders (top 5)</th></tr></thead><tbody>'+htmlRows+'</tbody></table><h2>Browser errors</h2><pre>'+esc(JSON.stringify(report.errors,null,2))+'</pre></body></html>';
await writeFile('artifacts/structural/report.html',htmlReport);
console.log('STRUCTURAL_REPORT: artifacts/structural/report.html; checks='+report.checks.length+' failures='+failures.length+' errors='+report.errors.length);
for(const x of failures){console.log('STRUCTURAL_FAIL '+JSON.stringify({width:x.width,zoom:x.zoom,scrollWidth:x.scrollWidth,clientWidth:x.clientWidth,delta:x.scrollWidth-x.clientWidth,offenders:x.overflow,root:x.root,body:x.body,scrollNodes:x.scrollNodes}));}
if(!failures.length)console.log('STRUCTURAL_PASS: no document overflow in 24 width/zoom combinations');
console.log(JSON.stringify({checks:report.checks.length,failures:failures.length,errors:report.errors.length,failedChecks:failures,errorsDetail:report.errors},null,2));
if(process.env.GITHUB_STEP_SUMMARY){const {appendFileSync}=await import('node:fs');appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## Structural browser QA baseline\n\nChecks: '+report.checks.length+'; failed: '+failures.length+'; errors: '+report.errors.length+'\n\n| Width | Zoom | scrollWidth | clientWidth | Result |\n|---:|---:|---:|---:|---|\n'+report.checks.map(x=>'| '+x.width+' | '+x.zoom+' | '+x.scrollWidth+' | '+x.clientWidth+' | '+(x.pass?'PASS':'FAIL')+' |').join('\n')+'\n');}
if(process.env.GITHUB_STEP_SUMMARY){
 const {appendFileSync}=await import('node:fs');
 const lines=['','### Overflow offender diagnostics',''];
 for(const x of failures){
  lines.push('#### '+x.width+'px at '+Math.round(x.zoom*100)+'%: overflow '+(x.scrollWidth-x.clientWidth)+'px');
  lines.push('| Element | Left | Right | Width | Position | overflow-x |','|---|---:|---:|---:|---|---|');
  for(const e of x.overflow.slice(0,5)){
   const name=[e.tag,e.id?'#'+e.id:'',e.classes?'.'+e.classes.trim().split(/\s+/).join('.'):''].join('').replaceAll('|','/');
   lines.push('| '+name+' | '+e.left+' | '+e.right+' | '+e.width+' | '+e.position+' | '+e.overflowX+' |');
  }
  if(!x.overflow.length)lines.push('No element bounding box matched; inspect root sizing.');
  lines.push('');
 }
 for(const e of report.errors)lines.push('Browser error at '+e.width+'px: '+e.error.replaceAll('\n',' '));
 appendFileSync(process.env.GITHUB_STEP_SUMMARY,lines.join('\n')+'\n');
}
if(failures.length||report.errors.length||report.checks.length!==24||report.menuChecks.some(x=>!x.pass)||report.interactionChecks.some(x=>!x.pass)||report.routeChecks.some(x=>!x.pass)||report.learningChecks.some(x=>!x.pass)||report.persistenceChecks.some(x=>!x.pass))process.exitCode=1;
