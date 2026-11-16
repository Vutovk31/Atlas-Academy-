/* Atlas Academy discovery: browser-safe UI controller, opt-in and isolated.
   Mounts only inside a supplied existing Academy element. No native progress writes. */
import {createCandidate,filterResources,updateLearningState} from "./domain.mjs";
import {selectRoadPilot,previewDiscoveryImport} from "./orchestration.mjs";
const KEY="atlas-discovery-preview-v2";
const SECTIONS=["library","skills","routes","inbox","notes"];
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
  const state=loadPreview(storage);let query="";
  const el=(tag,text)=>{const n=root.ownerDocument.createElement(tag);if(text!==undefined)n.textContent=safeText(text,4096);return n};
  const button=(text,action)=>{const b=el("button",text);b.type="button";b.addEventListener("click",action);return b};
  function persist(){savePreview(storage,state)}
  function setSection(section){if(!SECTIONS.includes(section))return false;state.section=section;persist();render();onNavigate?.(section);return true}
  function addUrl(url){const candidate=createCandidate({url},state.inbox);state.inbox.push(candidate);persist();render();return candidate}
  function learn(id,action,note){state.progress=updateLearningState(state.progress,{resourceId:id,action,note});persist();render()}
  function render(){
    root.replaceChildren();
    const nav=el("nav");nav.setAttribute("aria-label","Разделы обучения");
    for(const section of SECTIONS){const b=button(section,()=>setSection(section));b.setAttribute("aria-current",state.section===section?"page":"false");nav.append(b)}root.append(nav);
    const main=el("section");main.setAttribute("aria-label",state.section);root.append(main);
    if(state.section==="library"||state.section==="skills"){
      const search=el("input");search.type="search";search.placeholder="Поиск материалов и навыков";search.setAttribute("aria-label","Поиск материалов");
      search.value=query;search.addEventListener("change",()=>{query=search.value;render()});main.append(search);
      const rows=filterResources(catalog,{query}).slice(0,100);const summary=el("p","Найдено: "+rows.length);main.append(summary);
      for(const r of rows){const article=el("article");article.append(el("h3",r.title));
        const link=el("a","Открыть источник");try{link.href=new URL(r.source_url).protocol==="https:"?r.source_url:"#"}catch{link.href="#"}link.target="_blank";link.rel="noopener noreferrer";article.append(link);
        article.append(button("В избранное",()=>learn(r.id,"favorite")));
        article.append(button("Пройдено",()=>learn(r.id,"complete")));main.append(article)}
    }else if(state.section==="routes"){
      const pilot=selectRoadPilot(catalog);main.append(el("h2","Первые пять материалов"));
      for(const r of pilot)main.append(el("p",r.id+" — "+r.title));
    }else if(state.section==="inbox"){
      const form=el("form");const field=el("input");field.type="url";field.required=true;field.placeholder="https://...";field.setAttribute("aria-label","Ссылка на материал");
      const status=el("p");status.setAttribute("role","status");form.append(field,button("Добавить ссылку",()=>{}),status);
      form.addEventListener("submit",event=>{event.preventDefault();try{addUrl(field.value);status.textContent="Добавлено на проверку"}catch(e){status.textContent=e.message}});
      main.append(form);for(const item of state.inbox)main.append(el("p",item.source_platform+" · "+item.source_url+" · pending"));
    }else if(state.section==="notes"){
      for(const [id,p] of Object.entries(state.progress)){const article=el("article",id+" · "+p.status);
        const note=el("textarea");note.value=p.note||"";note.setAttribute("aria-label","Заметка "+id);
        article.append(note,button("Сохранить заметку",()=>learn(id,"note",note.value)));main.append(article)}
    }
  }
  return {state,setSection,addUrl,learn,render,previewImport:(json)=>previewDiscoveryImport(json,state.progress)};
}
