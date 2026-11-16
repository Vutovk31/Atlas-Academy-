/* Atlas Academy discovery extension — isolated domain functions.
 * No network, persistence, credentials, auth or progress writes.
 */
import {normalizeSourceUrl,identifyPlatform} from "./domain.mjs";
const STATES=new Set(["pending","approved","rejected"]);
const RIGHTS=new Set(["unknown","permission_granted","public_domain","licensed","restricted"]);
const clean=(v,n=300)=>String(v??"").trim().slice(0,n);
export function validateRoadCatalog(records,{max=1000}={}){
 if(!Array.isArray(records)||records.length>max)throw Error("Invalid catalog");
 const ids=new Set(),issues=[],accepted=[];
 for(const [index,r] of records.entries()){
  if(!r||typeof r!=="object"||Array.isArray(r)){issues.push({index,reason:"invalid_record"});continue}
  const id=clean(r.id,100);
  if(!/^road-\d{3,4}$/.test(id)||ids.has(id)){issues.push({index,reason:"invalid_or_duplicate_id"});continue}
  ids.add(id);
  if(!clean(r.title)||!r.source_url){issues.push({index,id,reason:"missing_title_or_source"});continue}
  let source_url;try{source_url=normalizeSourceUrl(r.source_url)}catch{issues.push({index,id,reason:"unsafe_url"});continue}
  accepted.push({id,title:clean(r.title),source_url,source_platform:identifyPlatform(source_url),
   topic:clean(r.topic,120),language:clean(r.language,12)||"und",
   evidence_status:"unverified",license_status:"unknown",review_status:"pending"});
 }
 return {accepted,issues,accepted_count:accepted.length,rejected_count:issues.length};
}
export function transitionCandidate(candidate,{decision,editorId,evidence,rights}={}){
 if(!candidate||!STATES.has(candidate.review_status)||candidate.review_status!=="pending")throw Error("Not pending");
 if(!["approved","rejected"].includes(decision)||!clean(editorId,100))throw Error("Invalid decision");
 if(decision==="approved"&&!(evidence==="verified"&&RIGHTS.has(rights)&&!["unknown","restricted"].includes(rights)))throw Error("Evidence and rights required");
 return {...candidate,review_status:decision,evidence_status:evidence==="verified"?"verified":"unverified",
 license_status:RIGHTS.has(rights)?rights:"unknown",reviewed_by:clean(editorId,100),reviewed_at:new Date().toISOString()};
}
export function buildSkillPath(resources,{skill,level="beginner",limit=5}={}){
 const s=clean(skill,120).toLowerCase();if(!s||!Number.isInteger(limit)||limit<1||limit>30)throw Error("Invalid skill path");
 const rows=resources.filter(r=>r.review_status==="approved"&&r.evidence_status==="verified"&&
 ["licensed","public_domain","permission_granted"].includes(r.license_status)&&
 [r.skill,r.topic,r.title].some(v=>clean(v).toLowerCase().includes(s)));
 rows.sort((a,b)=>Number(b.level===level)-Number(a.level===level)||String(a.id).localeCompare(String(b.id)));
 return {skill:s,level,steps:rows.slice(0,limit).map((r,i)=>({order:i+1,resource_id:r.id,title:r.title,source_url:r.source_url})),
 missing:rows.length===0};
}
export function mergeInbox(current,incoming){
 if(!Array.isArray(current)||!Array.isArray(incoming))throw Error("Invalid inbox");
 const urls=new Set(current.map(x=>normalizeSourceUrl(x.source_url))),added=[],duplicates=[],invalid=[];
 for(const [index,item] of incoming.entries()){
  try{const url=normalizeSourceUrl(item.source_url);if(urls.has(url)){duplicates.push(index);continue}
   urls.add(url);added.push({id:"src:"+url,source_url:url,source_platform:identifyPlatform(url),
   title:clean(item.title),creator:clean(item.creator,160),topic:clean(item.topic,120),
   review_status:"pending",evidence_status:"unverified",license_status:"unknown",risk_flags:[]});
  }catch{invalid.push(index)}
 }
 return {items:[...current,...added],added,duplicates,invalid};
}
export function exportDiscoveryData({resources=[],inbox=[],progress={}}={}){
 const safeProgress={};
 for(const [id,v] of Object.entries(progress)){
  if(!/^[\w-]{3,100}$/.test(id)||!v||typeof v!=="object")continue;
  safeProgress[id]={status:["not_started","in_progress","completed"].includes(v.status)?v.status:"not_started",
  favorite:v.favorite===true,note:clean(v.note,5000)};
 }
 return JSON.stringify({schema:"atlas-discovery-export-v1",resources:resources.map(r=>({id:clean(r.id,100),title:clean(r.title),source_url:clean(r.source_url,4096)})),
 inbox:inbox.map(r=>({source_url:clean(r.source_url,4096),title:clean(r.title)})),progress:safeProgress},null,2);
}
