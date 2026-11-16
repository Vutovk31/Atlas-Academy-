/* Atlas Academy — discovery domain primitives, side-effect free.
 * Stage: feature branch only; not wired to production, auth or Progress v24.
 * All external data is untrusted. No media downloading or API access.
 */
export const SOURCE_PLATFORMS = Object.freeze(["instagram","tiktok","telegram","youtube","github","web"]);
export const REVIEW_STATES = Object.freeze(["pending","approved","rejected"]);
export const LICENSE_STATES = Object.freeze(["unknown","permission_granted","public_domain","licensed","restricted"]);
const HOSTS = Object.freeze({
  instagram:["instagram.com"], tiktok:["tiktok.com"], telegram:["t.me","telegram.me"],
  youtube:["youtube.com","youtu.be"], github:["github.com"]
});
function hostMatches(host,domain){return host===domain || host.endsWith("."+domain)}
export function normalizeSourceUrl(raw){
  if(typeof raw!=="string" || raw.length>4096) throw new Error("Invalid URL");
  let u; try{u=new URL(raw.trim())}catch{throw new Error("Invalid URL")}
  if(u.protocol!=="https:" || u.username || u.password || u.port) throw new Error("HTTPS URL required");
  const host=u.hostname.toLowerCase().replace(/\.$/,"");
  if(host==="localhost" || host.endsWith(".local") || /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(":")) throw new Error("Unsafe host");
  u.hostname=host;u.hash="";
  for(const key of [...u.searchParams.keys()]) if(/^utm_|^(fbclid|gclid|igshid)$/i.test(key)) u.searchParams.delete(key);
  u.searchParams.sort();
  return u.toString();
}
export function identifyPlatform(url){
  const host=new URL(normalizeSourceUrl(url)).hostname;
  for(const [platform,domains] of Object.entries(HOSTS)) if(domains.some(d=>hostMatches(host,d))) return platform;
  return "web";
}
export function createCandidate({url,title="",creator="",topic="",language="und"},existing=[]){
  const source_url=normalizeSourceUrl(url);
  if(existing.some(x=>normalizeSourceUrl(x.source_url)===source_url)) throw new Error("Duplicate source");
  const source_platform=identifyPlatform(source_url);
  return {id:"src:"+source_url,source_platform,source_url,title:String(title).slice(0,300),
    creator:String(creator).slice(0,160),topic:String(topic).slice(0,120),language,
    evidence_status:"unverified",license_status:"unknown",review_status:"pending",
    risk_flags:[],added_at:new Date().toISOString()};
}
export function filterResources(items,{query="",topic="",language="",format="",status=""}={}){
  const q=String(query).trim().toLocaleLowerCase();
  return items.filter(x=>(!topic||x.topic===topic)&&(!language||x.language===language)&&
    (!format||x.format===format)&&(!status||x.status===status)&&
    (!q||[x.title,x.creator,x.topic,x.description,x.skill].some(v=>String(v??"").toLocaleLowerCase().includes(q))));
}
export function recommendRoute(items,{skill,level="beginner",limit=5}={}){
  if(!skill || !Number.isInteger(limit) || limit<1 || limit>30) throw new Error("Invalid route request");
  const term=skill.toLocaleLowerCase();
  return items.filter(x=>x.review_status==="approved" && x.license_status!=="restricted" &&
    [x.skill,x.topic,x.title].some(v=>String(v??"").toLocaleLowerCase().includes(term)))
    .sort((a,b)=>Number(b.level===level)-Number(a.level===level) || String(a.id).localeCompare(String(b.id))).slice(0,limit);
}
export function editorialDecision(candidate,{decision,editorId,sourceChecked=false,rightsChecked=false}){
  if(!REVIEW_STATES.includes(decision) || decision==="pending" || !editorId) throw new Error("Invalid decision");
  if(decision==="approved" && (!sourceChecked || !rightsChecked || candidate.license_status==="unknown" ||
    candidate.license_status==="restricted" || candidate.evidence_status!=="verified")) throw new Error("Review gates unmet");
  return {...candidate,review_status:decision,reviewed_by:editorId,reviewed_at:new Date().toISOString()};
}
export function updateLearningState(state,{resourceId,action,note}){
  if(!/^[a-zA-Z0-9_-]{3,100}$/.test(resourceId)) throw new Error("Invalid resource");
  if(!["start","favorite","unfavorite","complete","note"].includes(action)) throw new Error("Invalid action");
  const previous=state[resourceId]||{status:"not_started",favorite:false,note:""};
  const next={...previous};
  if(action==="start" && next.status==="not_started")next.status="in_progress";
  if(action==="complete")next.status="completed";
  if(action==="favorite")next.favorite=true;
  if(action==="unfavorite")next.favorite=false;
  if(action==="note")next.note=String(note??"").slice(0,5000);
  return {...state,[resourceId]:next};
}
