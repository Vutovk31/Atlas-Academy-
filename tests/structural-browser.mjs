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
   const m=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,overflow:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>document.documentElement.clientWidth+1||r.left< -1)}).slice(0,15).map(e=>({tag:e.tagName,id:e.id,classes:String(e.className).slice(0,90)}))}));
   report.checks.push({width,zoom,pass:m.scrollWidth<=m.clientWidth,...m});
  }
 }catch(e){report.errors.push({width,error:String(e)});}finally{await page.close();}
}
await browser.close();
await writeFile('artifacts/structural/metrics.json',JSON.stringify(report,null,2));
const failures=report.checks.filter(x=>!x.pass);
for(const x of failures){console.log('STRUCTURAL_FAIL '+JSON.stringify({width:x.width,zoom:x.zoom,scrollWidth:x.scrollWidth,clientWidth:x.clientWidth,delta:x.scrollWidth-x.clientWidth,offenders:x.overflow}));}
if(!failures.length)console.log('STRUCTURAL_PASS: no document overflow in 24 width/zoom combinations');
console.log(JSON.stringify({checks:report.checks.length,failures:failures.length,errors:report.errors.length,failedChecks:failures,errorsDetail:report.errors},null,2));
if(process.env.GITHUB_STEP_SUMMARY){const {appendFileSync}=await import('node:fs');appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## Structural browser QA baseline\n\nChecks: '+report.checks.length+'; failed: '+failures.length+'; errors: '+report.errors.length+'\n\n| Width | Zoom | scrollWidth | clientWidth | Result |\n|---:|---:|---:|---:|---|\n'+report.checks.map(x=>'| '+x.width+' | '+x.zoom+' | '+x.scrollWidth+' | '+x.clientWidth+' | '+(x.pass?'PASS':'FAIL')+' |').join('\n')+'\n');}
if(failures.length||report.errors.length||report.checks.length!==24)process.exitCode=1;
