/* Atlas Academy discovery — isolated UX orchestration, no native progress writes.
 * Pure functions; user-controlled input is untrusted. No network or external APIs.
 */
import {normalizeSourceUrl, identifyPlatform} from "./domain.mjs";
const LEVELS=new Set(["beginner","intermediate","advanced"]);
const CHANNELS=new Set(["instagram","telegram","tiktok","youtube","github","web"]);
const MAX=1000;
const str=(v,n=200)=>String(v??"").trim().slice(0,n);
const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);

/** 1. Feature-safe route registry: unknown/disabled routes resolve to native fallback. */
export function resolveDiscoveryRoute(path,{enabled=false}={}){
 const routes=Object.freeze({"/learn/better":"improve","/learn/library":"library",
  "/learn/skills":"skills","/learn/routes":"routes","/learn/inbox":"inbox",
  "/learn/notes":"notes","/learn/integrations":"integrations"});
 const normalized=typeof path==="string"?path.split(/[?#]/,1)[0].replace(/\/$/,""):"";
 const section=own(routes,normalized)?routes[normalized]:null;
 return {handled:Boolean(enabled&&section),section:enabled?section:null,fallback:"native"};
}
/** 2. Opt-in per-source preferences: deny by default, never activate remote ingestion. */
export function configureResearchPreferences(input={}){
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Invalid preferences");
 const enabled=input.enabled===true;
 const sources=Array.isArray(input.sources)?[...new Set(input.sources.filter(x=>CHANNELS.has(x)))]:[];
 const topics=Array.isArray(input.topics)?[...new Set(input.topics.map(x=>str(x,80)).filter(Boolean))].slice(0,30):[];
 const languages=Array.isArray(input.languages)?[...new Set(input.languages.filter(x=>["ru","en","und"].includes(x)))]:[];
 return {schema:"atlas-research-preferences-v1",enabled,sources:enabled?sources:[],topics,languages,
  allowRemoteFetch:false,allowAutoPublish:false,driveSync:false};
}
/** 3. Build editorial inbox queue, deterministic ordering, with explicit gates. */
export function prioritizeReviewQueue(items,{limit=50}={}){
 if(!Array.isArray(items)||!Number.isInteger(limit)||limit<1||limit>MAX)throw Error("Invalid queue");
 return items.filter(x=>x&&x.review_status==="pending").map(x=>({
  id:str(x.id,4096),source_url:str(x.source_url,4096),platform:str(x.source_platform,32),
  needs_source:x.evidence_status!=="verified",needs_rights:!["licensed","permission_granted","public_domain"].includes(x.license_status),
  flagged:Array.isArray(x.risk_flags)&&x.risk_flags.length>0
 })).sort((a,b)=>Number(b.flagged)-Number(a.flagged)||Number(b.needs_source)-Number(a.needs_source)||
  a.id.localeCompare(b.id)).slice(0,limit);
}
/** 4. Honest availability map; a configured connector is not an authenticated API. */
export function integrationReadiness(connectors={}){
 if(!connectors||typeof connectors!=="object"||Array.isArray(connectors))throw Error("Invalid connectors");
 return ["instagram","telegram","tiktok","youtube","google_drive","global_tool_radar","double_drive"].map(id=>{
  const x=own(connectors,id)&&connectors[id]&&typeof connectors[id]==="object"?connectors[id]:{};
  const verified=x.authorized===true&&x.healthcheck==="passed"&&x.permission_scope_verified===true;
  return {id,status:verified?"verified":"not_connected",can_ingest:verified,reason:verified?"verified_connection":"authorization_healthcheck_scope_required"};
 });
}
/** 5. Scoped, non-destructive import preview; never merge into native Progress v24. */
export function previewDiscoveryImport(payload,current={}){
 if(typeof payload!=="string"||payload.length>2_000_000)throw Error("Invalid import size");
 let parsed;try{parsed=JSON.parse(payload)}catch{throw Error("Invalid JSON")}
 if(!parsed||parsed.schema!=="atlas-discovery-export-v1"||!parsed.progress||typeof parsed.progress!=="object"||
  Array.isArray(parsed.progress))throw Error("Unsupported schema");
 if(!current||typeof current!=="object"||Array.isArray(current))throw Error("Invalid current state");
 const changes=[],conflicts=[],ignored=[];
 for(const [id,record] of Object.entries(parsed.progress)){
  if(!/^road-\d{3,4}$/.test(id)||!record||typeof record!=="object"||Array.isArray(record)||
    !["not_started","in_progress","completed"].includes(record.status)){ignored.push(id);continue}
  const safe={status:record.status,favorite:record.favorite===true,note:str(record.note,5000)};
  if(own(current,id)){conflicts.push({id,existing:current[id],incoming:safe});continue}
  changes.push({id,value:safe});
 }
 return {schema:"atlas-discovery-import-preview-v1",changes,conflicts,ignored,
  requiresConfirmation:true,writesPerformed:0};
}
/** 6. Five-item pilot contract: no claims that records are approved or available. */
export function selectRoadPilot(catalog,{count=5}={}){
 if(!Array.isArray(catalog)||!Number.isInteger(count)||count<1||count>5)throw Error("Invalid pilot");
 const seen=new Set();
 return catalog.filter(r=>{
  if(!r||!/^road-\d{3,4}$/.test(r.id)||seen.has(r.id))return false;
  try{normalizeSourceUrl(r.source_url)}catch{return false}
  seen.add(r.id);return true;
 }).sort((a,b)=>a.id.localeCompare(b.id)).slice(0,count).map(r=>({
  id:r.id,title:str(r.title,300),source_url:normalizeSourceUrl(r.source_url),
  source_platform:identifyPlatform(r.source_url),review_status:"pending",pilot:true
 }));
}
