/* Atlas Academy / ROAD 5000 — native integration.
   Canonical dataset: ./road5000.html#dataset and #taxonomy. No catalog copy.
   Progress key intentionally matches ROAD 5000 Warm Beta for backward compatibility.
   Does not modify Atlas 100-practice learning state. */
(() => {
'use strict';
const ROOT='view-road5000';
const STORAGE='atlas_road5000_progress_v2';
const $=id=>document.getElementById(id);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>Number(x||0).toLocaleString('ru-RU');
const text=s=>String(s??'').trim();
const safeUrl=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
const fmt={audio_likely:'Можно слушать',screen_preferred:'Лучше смотреть',mixed:'Видео / аудио'};
let catalog=[],taxonomy=[],byId=new Map(),progress=Object.create(null),page='library',ready=false,loading=null,storageBlocked=false;
let shown=12,lastFocus=null,activeId=null;
const filter={q:'',topic:'all',group:'all',level:'all',platform:'all',format:'all',sort:'priority',unseen:false,ru:false};
function showMessage(message,isError=false){const target=$('road-feedback');if(!target)return;target.textContent=message;target.dataset.error=String(isError)}
function readProgress(){
 try{const raw=localStorage.getItem(STORAGE);if(!raw){progress=Object.create(null);storageBlocked=false;return}const parsed=JSON.parse(raw);if(!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw Error('Неправильный формат сохранённого прогресса');progress=Object.assign(Object.create(null),parsed);storageBlocked=false}
 catch{storageBlocked=true;showMessage('Сохранённый прогресс ROAD 5000 повреждён или недоступен. Изменения заблокированы, чтобы не перезаписать данные. Скачай резервную копию из старой версии.',true)}
}
function persist(){
 if(storageBlocked){showMessage('Сохранение заблокировано: сперва восстанови хранилище.',true);return false}
 try{localStorage.setItem(STORAGE,JSON.stringify(progress));showMessage('Прогресс ROAD 5000 сохранён в этом браузере.');return true}
 catch{showMessage('Браузер запретил сохранение. Экспортируй прогресс перед закрытием вкладки.',true);return false}
}
function record(id){const item=progress[id];return item&&typeof item==='object'&&!Array.isArray(item)?item:{}}
function updateRecord(id,changes){
 if(storageBlocked||!byId.has(id)){showMessage('Не удалось обновить прогресс.',true);return}
 progress[id]={...record(id),...changes,updatedAt:new Date().toISOString()};
 persist();render();if(activeId===id)renderDialog(id);
}
async function load(){
 if(ready)return;
 if(loading)return loading;
 showMessage('Загружаю исходный каталог ROAD 5000…');
 loading=(async()=>{
  const response=await fetch('./road5000.html',{cache:'no-store'});
  if(!response.ok)throw Error('Каталог недоступен: HTTP '+response.status);
  const html=await response.text(),doc=new DOMParser().parseFromString(html,'text/html');
  const source=doc.getElementById('dataset'),topics=doc.getElementById('taxonomy');
  if(!source||!topics)throw Error('Не найден исходный JSON-каталог');
  const records=JSON.parse(source.textContent),taxonomyRecords=JSON.parse(topics.textContent);
  if(!Array.isArray(records)||records.length!==306||new Set(records.map(x=>x.id)).size!==306)throw Error('Нарушена целостность оригинального каталога (306 записей)');
  if(!Array.isArray(taxonomyRecords))throw Error('Некорректная таксономия');
  catalog=records;taxonomy=taxonomyRecords;byId=new Map(records.map(x=>[x.id,x]));
  readProgress();ready=true;setupFilters();render();showMessage('Загружено '+n(catalog.length)+' материалов из оригинального ROAD 5000.');
 })().catch(e=>{loading=null;ready=false;showMessage('ROAD 5000 не загрузился: '+e.message+'. Доступен исходный HTML по резервной ссылке ниже.',true);throw e});
 return loading;
}
function setupFilters(){
 const top=new Set(catalog.map(x=>x.topic).filter(Boolean));
 const topics=[...top].sort((a,b)=>a.localeCompare(b,'ru'));
 $('road-topic').innerHTML='<option value="all">Все тематики</option>'+topics.map(x=>'<option value="'+escape(x)+'">'+escape(x)+'</option>').join('');
 const platforms=[...new Set(catalog.map(x=>x.platform).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
 $('road-platform').innerHTML='<option value="all">Все источники</option>'+platforms.map(x=>'<option value="'+escape(x)+'">'+escape(x)+'</option>').join('');
}
function filtered(){
 let a=catalog.filter(x=>(!filter.q||[x.title,x.author,x.topic,x.description,x.platform].some(t=>text(t).toLocaleLowerCase('ru').includes(filter.q)))&&(filter.topic==='all'||x.topic===filter.topic)&&(filter.group==='all'||(x.sourceCategory||x.topic)===filter.group)&&(filter.level==='all'||String(x.level)===filter.level)&&(filter.platform==='all'||x.platform===filter.platform)&&(filter.format==='all'||(filter.format==='onroad'?x.format==='audio_likely':x.format===filter.format))&&(!filter.unseen||!record(x.id).done)&&(!filter.ru||x.language==='RU')&&(page!=='saved'||record(x.id).saved));
 if(filter.sort==='name')a.sort((x,y)=>x.title.localeCompare(y.title,'ru'));
 else if(filter.sort==='easy')a.sort((x,y)=>(Number(x.level)||3)-(Number(y.level)||3));
 else if(filter.sort==='hard')a.sort((x,y)=>(Number(y.level)||3)-(Number(x.level)||3));
 else if(filter.sort==='new')a.sort((x,y)=>String(y.date||'').localeCompare(String(x.date||'')));
 else a.sort((x,y)=>(Number(y.editorialPriority)||0)-(Number(x.editorialPriority)||0));
 return a;
}
function card(x,index){
 const done=!!record(x.id).done,saved=!!record(x.id).saved;
 return '<article class="road-card" data-id="'+escape(x.id)+'">'+
 '<div class="road-cover road-cover-'+(index%6)+'" aria-hidden="true"><span>'+String(index+1).padStart(2,'0')+'</span><i>'+escape(x.sourceCategory||x.topic||'ROAD 5000')+'</i></div>'+
 '<div class="road-card-main"><div class="road-card-meta"><span>'+escape(x.platform||'Источник')+'</span><span>Уровень '+escape(x.level||'—')+' / 5</span></div>'+
 '<h3>'+escape(x.title)+'</h3><p class="road-author">'+escape(x.author||'Автор не указан')+'</p>'+
 '<p class="road-card-description">'+escape(x.description||'Материал в каталоге ROAD 5000')+'</p>'+
 '<div class="road-tagline"><span>'+escape(x.topic||'Без темы')+'</span><span>'+escape(fmt[x.format]||'Формат неизвестен')+'</span></div>'+
 '<div class="road-card-actions">'+
 '<button type="button" data-road="open" data-id="'+escape(x.id)+'" class="road-action road-action-primary">Подробнее</button>'+
 '<button type="button" data-road="saved" data-id="'+escape(x.id)+'" class="road-action" aria-pressed="'+saved+'">'+(saved?'★ В избранном':'☆ Сохранить')+'</button>'+
 '<button type="button" data-road="done" data-id="'+escape(x.id)+'" class="road-action" aria-pressed="'+done+'">'+(done?'✓ Изучено':'○ Отметить')+'</button>'+
 '</div></div></article>';
}
function renderStats(){
 const done=catalog.reduce((sum,x)=>sum+!!record(x.id).done,0),saved=catalog.reduce((sum,x)=>sum+!!record(x.id).saved,0);
 $('road-total').textContent=n(catalog.length);$('road-topic-count').textContent=n(taxonomy.length);
 $('road-done-count').textContent=n(done);$('road-saved-count').textContent=n(saved);
 $('road-done-meter').style.width=(done/catalog.length*100).toFixed(1)+'%';
 $('road-done-percent').textContent=Math.round(done/catalog.length*100)+'%';
 const teaser=$('atlas-road-progress');if(teaser)teaser.textContent=done+'/'+catalog.length+' изучено';
}
function render(){
 if(!ready)return;
 renderStats();
 for(const btn of document.querySelectorAll('[data-road-tab]')){const selected=btn.dataset.roadTab===page;btn.setAttribute('aria-pressed',String(selected));btn.classList.toggle('active',selected)}
 $('road-topic').value=filter.topic;
 $('road-level').value=filter.level;$('road-platform').value=filter.platform;
 $('road-format').value=filter.format;$('road-sort').value=filter.sort;
 $('road-unseen').checked=filter.unseen;$('road-russian').checked=filter.ru;
 $('road-library-panel').hidden=!['library','saved'].includes(page);
 $('road-routes-panel').hidden=page!=='routes';$('road-topics-panel').hidden=page!=='topics';
 if(page==='routes'){renderRoutes();return}if(page==='topics'){renderTopics();return}
 const matches=filtered();
 $('road-result-meta').textContent='Найдено '+n(matches.length)+' из '+n(catalog.length)+' материалов'+(page==='saved'?' · избранное':'')+(filter.group!=='all'?' · '+filter.group:'');
 $('road-cards').innerHTML=matches.slice(0,shown).map(card).join('');
 $('road-empty').hidden=matches.length>0;
 $('road-load-more').hidden=shown>=matches.length;
 $('road-more-count').textContent=n(Math.min(shown,matches.length))+' / '+n(matches.length);
}
function chooseTopic(topic){page='library';filter.topic=topic;filter.group='all';filter.q='';shown=12;$('road-search').value='';render();$('road-library-panel').scrollIntoView({block:'start',behavior:'smooth'})}
function chooseGroup(group){page='library';filter.group=group;filter.topic='all';filter.q='';shown=12;$('road-search').value='';render();$('road-library-panel').scrollIntoView({block:'start',behavior:'smooth'})}
function renderRoutes(){
 const groups=[...new Set(catalog.map(x=>x.sourceCategory||x.topic).filter(Boolean))].map(name=>({name,items:catalog.filter(x=>(x.sourceCategory||x.topic)===name)})).filter(g=>g.items.length>=2).sort((a,b)=>b.items.length-a.items.length).slice(0,24);
 $('road-routes').innerHTML=groups.map((g,i)=>'<button type="button" class="road-route" data-road-route="'+escape(g.name)+'"><span class="road-route-number">'+String(i+1).padStart(2,'0')+'</span><strong>'+escape(g.name)+'</strong><small>'+n(g.items.length)+' материалов · выбрать тему</small><span aria-hidden="true">↗</span></button>').join('');
}
function renderTopics(){
 $('road-topics').innerHTML=taxonomy.map(t=>{const count=catalog.filter(x=>x.topic===t.name).length;return '<button type="button" data-road-topic="'+escape(t.name)+'" class="road-topic-tile"><strong>'+escape(t.name)+'</strong><small>'+escape(t.group||'')+' · '+n(count)+' материалов</small></button>'}).join('');
}
function setTab(tab){if(!['library','routes','topics','saved'].includes(tab))return;page=tab;shown=12;render()}
function download(filename,value){
 const blob=new Blob([JSON.stringify(value,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function dialogContents(x){
 const item=record(x.id),url=safeUrl(x.url);
 const status=x.status==='historical_catalog_unchecked'?'Ссылка и воспроизведение не перепроверялись':'Воспроизведение без авторизации не подтверждено';
 const notes=$('road-note');notes.value=String(item.note||'').slice(0,1000);
 $('road-modal-title').textContent=x.title;
 $('road-modal-meta').textContent=[x.author,x.platform,x.topic,'Сложность '+(x.level||'—')+'/5'].filter(Boolean).join(' · ');
 $('road-modal-description').textContent=x.description||'Описание не предоставлено';
 $('road-modal-verification').textContent=status;
 $('road-open-original').href=url||'#';
 $('road-open-original').hidden=!url;
 $('road-modal-saved').textContent=item.saved?'★ В избранном':'☆ В избранное';
 $('road-modal-done').textContent=item.done?'✓ Изучено':'○ Отметить изученным';
 $('road-note-count').textContent=notes.value.length+'/1000';
}
function renderDialog(id){const x=byId.get(id);if(x)dialogContents(x)}
function openDialog(id){
 const x=byId.get(id);if(!x)return;
 activeId=id;lastFocus=document.activeElement;renderDialog(id);
 const dlg=$('road-dialog');if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
 $('road-modal-title').focus({preventScroll:true});
}
function closeDialog(){const dlg=$('road-dialog');if(dlg.open&&typeof dlg.close==='function')dlg.close();else dlg.removeAttribute('open');activeId=null;lastFocus?.focus?.({preventScroll:true})}
function routeClick(e){
 const button=e.target.closest('[data-road]');
 if(button){const action=button.dataset.road,id=button.dataset.id;if(!byId.has(id))return;if(action==='open')openDialog(id);if(action==='saved')updateRecord(id,{saved:!record(id).saved});if(action==='done')updateRecord(id,{done:!record(id).done});return}
 const route=e.target.closest('[data-road-route]');if(route){const group=route.dataset.roadRoute;chooseGroup(group);return}
 const topic=e.target.closest('[data-road-topic]');if(topic)chooseTopic(topic.dataset.roadTopic);
}
async function importFile(file){
 if(!file)return;
 if(file.size>2*1024*1024){showMessage('Максимальный размер файла 2 МБ.',true);return}
 try{const parsed=JSON.parse(await file.text()),records=parsed.progress??parsed;if(!records||Array.isArray(records)||typeof records!=='object')throw Error('Неверная структура');
 let count=0;const incoming=Object.create(null);
 for(const [id,item] of Object.entries(records)){if(!byId.has(id)||!item||typeof item!=='object'||Array.isArray(item))continue;
 incoming[id]={...record(id),done:!!item.done,saved:!!item.saved,note:String(item.note||'').slice(0,1000),updatedAt:new Date().toISOString()};count++}
 if(!count)throw Error('Совпадающих записей не найдено');
 if(storageBlocked)throw Error('Повреждённое хранилище нельзя перезаписывать');
 const result=Object.assign(Object.create(null),progress,incoming);
 localStorage.setItem(STORAGE,JSON.stringify(result));progress=result;render();showMessage('Импортировано '+count+' записей. Каталог не изменён.');
 }catch(e){showMessage('Импорт не выполнен: '+e.message,true)}
}
function init(){
 const root=$(ROOT);if(!root||root.dataset.roadInit)return;root.dataset.roadInit='1';
 root.addEventListener('click',routeClick);
 document.querySelectorAll('[data-road-tab]').forEach(el=>el.addEventListener('click',()=>setTab(el.dataset.roadTab)));
 const inputs=[['road-topic','topic'],['road-level','level'],['road-platform','platform'],['road-format','format'],['road-sort','sort']];
 for(const [id,key] of inputs)$(id).addEventListener('change',e=>{filter[key]=e.target.value;if(key==='topic')filter.group='all';shown=12;render()});
 $('road-search').addEventListener('input',e=>{filter.q=e.target.value.trim().toLocaleLowerCase('ru');shown=12;render()});
 $('road-unseen').addEventListener('change',e=>{filter.unseen=e.target.checked;shown=12;render()});
 $('road-russian').addEventListener('change',e=>{filter.ru=e.target.checked;shown=12;render()});
 $('road-reset').addEventListener('click',()=>{Object.assign(filter,{q:'',topic:'all',group:'all',level:'all',platform:'all',format:'all',sort:'priority',unseen:false,ru:false});$('road-search').value='';shown=12;render()});
 $('road-car-mode').addEventListener('click',()=>{page='library';filter.format='onroad';shown=12;render();$('road-library-panel').scrollIntoView({block:'start',behavior:'smooth'})});
 $('road-load-more').addEventListener('click',()=>{shown+=12;render()});
 $('road-export-progress').addEventListener('click',()=>download('ROAD5000_progress.json',{version:2,exportedAt:new Date().toISOString(),progress}));
 $('road-export-catalog').addEventListener('click',()=>download('ROAD5000_catalog_306.json',catalog));
 $('road-import-progress').addEventListener('click',()=>$('road-progress-file').click());
 $('road-progress-file').addEventListener('change',async e=>{await importFile(e.target.files?.[0]);e.target.value=''});
 $('road-modal-close').addEventListener('click',closeDialog);
 $('road-dialog').addEventListener('click',e=>{if(e.target===$('road-dialog'))closeDialog()});
 $('road-dialog').addEventListener('close',()=>{activeId=null;lastFocus?.focus?.({preventScroll:true})});
 $('road-modal-saved').addEventListener('click',()=>{if(activeId)updateRecord(activeId,{saved:!record(activeId).saved})});
 $('road-modal-done').addEventListener('click',()=>{if(activeId)updateRecord(activeId,{done:!record(activeId).done})});
 $('road-note').addEventListener('input',e=>{const value=e.target.value.slice(0,1000);$('road-note-count').textContent=value.length+'/1000';if(activeId)updateNote(activeId,value)});
 window.addEventListener('storage',e=>{if(e.key===STORAGE){readProgress();render()}});
 document.addEventListener('atlas:road5000:show',()=>{load().catch(()=>{})});
 if(location.hash==='#road5000')load().catch(()=>{});
}
let noteBuffer=null;
function updateNote(id,value){
 if(storageBlocked){showMessage('Заметка не сохранена: хранилище недоступно.',true);return}
 progress[id]={...record(id),note:value,updatedAt:new Date().toISOString()};
 try{localStorage.setItem(STORAGE,JSON.stringify(progress));showMessage('Заметка сохранена.')}catch{showMessage('Заметка только в текущей вкладке. Экспортируй прогресс.',true)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();