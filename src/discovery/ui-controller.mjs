/* Atlas Academy discovery: browser-safe UI controller, opt-in and isolated.
   Mounts only inside a supplied existing Academy element. No native progress writes. */
import {createCandidate,filterResources,updateLearningState} from "./domain.mjs";
import {selectRoadPilot,previewDiscoveryImport} from "./orchestration.mjs";
const KEY="atlas-discovery-preview-v2";
const SECTIONS=["library","skills","routes","inbox","notes"];
const LABELS={library:"Библиотека",skills:"Полезные навыки",routes:"Учебный маршрут",inbox:"Источники",notes:"Мои заметки"};
export function safeText(value,max=300){return String(value??"").trim().slice(0,max)}
export function loadPreview(storage){
  try {const data=JSON.parse(storage.getItem(KEY)||"{}");
    return {progress:data.progress&&typeof data.progress==="object"&&!Array.isArray(data.progress)?data.progress:{},
      inbox:Array.isArray(data.inbox)?data.inbox:[],section:SECTIONS.includes(data.section)?data.section:"library"}}
  catch{return {progress:{},inbox:[],section:"library"}}
}
export function savePreview(storage,state){
  const payload=JSON.stringify({progress:state.progress,inbox:state.inbox,section:state.section});
  if(payload.length>500000)throw Error("Preview quota exceeded");
  storage.setItem(KEY,payload);return payload.length;
}
export function createDiscoveryController({root,storage,catalog=[],onNavigate}){
  if(!root||typeof root.replaceChildren!=="function")throw Error("Existing Academy mount required");
  if(!storage||typeof storage.getItem!=="function")throw Error("Storage required");
  const state=loadPreview(storage);let query="";let notice="";
  const el=(tag,text)=>{const n=root.ownerDocument.createElement(tag);if(text!==undefined)n.textContent=safeText(text,4096);return n};
  const button=(text,action)=>{const b=el("button",text);b.type="button";b.addEventListener("click",action);return b};
  function persist(){savePreview(storage,state)}
  function transact(mutator){const before=JSON.stringify(state);try{mutator();persist()}catch(error){Object.assign(state,JSON.parse(before));throw error}}
  function setSection(section){if(!SECTIONS.includes(section))return false;transact(()=>{state.section=section});notice="";render();onNavigate?.(section);return true}
  function addUrl(url){const candidate=createCandidate({url},state.inbox);transact(()=>state.inbox.push(candidate));notice="Ссылка добавлена на проверку";render();return candidate}
  function learn(id,action,note){transact(()=>{state.progress=updateLearningState(state.progress,{resourceId:id,action,note})});notice="Прогресс сохранён";render()}
  function drawResults(list,rows){list.replaceChildren();for(const r of rows){const article=el("article");article.append(el("h3",r.title));
    const link=el("a","Открыть источник");try{const u=new URL(r.source_url);if(u.protocol!=="https:"||u.username||u.password)throw Error("unsafe");link.href=u.href}catch{link.removeAttribute("href");link.textContent="Источник недоступен"}link.target="_blank";link.rel="noopener noreferrer";article.append(link);
    const favorite=state.progress[r.id]?.favorite===true;article.append(button(favorite?"Убрать из избранного":"В избранное",()=>learn(r.id,favorite?"unfavorite":"favorite")));
    article.append(button("Пройдено",()=>learn(r.id,"complete")));list.append(article)}}
  function render(){
    root.replaceChildren();
    const nav=el("nav");nav.setAttribute("aria-label","Разделы обучения");
    for(const section of SECTIONS){const b=button(LABELS[section],()=>setSection(section));b.setAttribute("aria-current",state.section===section?"page":"false");nav.append(b)}root.append(nav);
    const main=el("section");main.setAttribute("aria-label",LABELS[state.section]);root.append(main);
    const feedback=el("p",notice);feedback.setAttribute("role","status");main.append(feedback);
    if(state.section==="library"||state.section==="skills"){
      const search=el("input");search.type="search";search.placeholder="Поиск материалов и навыков";search.setAttribute("aria-label","Поиск материалов");
      search.value=query;search.addEventListener("input",()=>{query=search.value;const rows=filterResources(catalog,{query}).slice(0,100);const count=main.querySelector("[data-result-count]");if(count)count.textContent="Показано: "+rows.length;const list=main.querySelector("[data-results]");if(list)drawResults(list,rows)});main.append(search);
      const rows=filterResources(catalog,{query}).slice(0,100);const summary=el("p","Показано: "+rows.length);summary.setAttribute("data-result-count","");main.append(summary);
      const list=el("div");list.setAttribute("data-results","");main.append(list);drawResults(list,rows)
    }else if(state.section==="routes"){
      const pilot=selectRoadPilot(catalog);main.append(el("h2","Первые пять материалов"));
      for(const r of pilot){const article=el("article");article.append(el("h3",r.title));const completed=state.progress[r.id]?.status==="completed";article.append(el("p",completed?"Пройдено":"Не пройдено"));article.append(button(completed?"Пройдено":"Отметить пройденным",()=>learn(r.id,"complete")));main.append(article)}
    }else if(state.section==="inbox"){
      const form=el("form");const field=el("input");field.type="url";field.required=true;field.placeholder="https://...";field.setAttribute("aria-label","Ссылка на материал");
      const status=el("p");status.setAttribute("role","status");const submit=button("Добавить ссылку",()=>{});submit.type="submit";form.append(field,submit,status);
      form.addEventListener("submit",event=>{event.preventDefault();try{addUrl(field.value)}catch(e){status.textContent=e.message}});
      main.append(form);for(const item of state.inbox)main.append(el("p",item.source_platform+" · "+item.source_url+" · pending"));
    }else if(state.section==="notes"){
      for(const [id,p] of Object.entries(state.progress)){const article=el("article",id+" · "+p.status);
        const note=el("textarea");note.value=p.note||"";note.setAttribute("aria-label","Заметка "+id);
        article.append(note,button("Сохранить заметку",()=>learn(id,"note",note.value)));main.append(article)}
    }
  }
  return {state,setSection,addUrl,learn,render,previewImport:(json)=>previewDiscoveryImport(json,state.progress)};
}
