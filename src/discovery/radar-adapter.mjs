/* Atlas Academy / Global Tool Radar G02.226 — read-only review boundary.
   No network, SSOT writes, installation, score or Connect authorization. */
const repo=/^https:\/\/github\.com\/([a-z0-9_.-]+)\/([a-z0-9_.-]+)$/i;
export function prepareRadarReview(payload){
 if(!payload||payload.schema!=="radar-g02-226-review-v1"||!Array.isArray(payload.items)||payload.items.length>50)throw Error("INVALID_RADAR_PAYLOAD");
 const seen=new Set(),cards=[];
 const allowed=new Set(["repo_identity_hint","canonical_url","title","source_provenance","summary","published_at_unverified","evidence_level","integration_status","adoption","synapse_score","review_required","ssot_eligible","github_immutable_id"]);
 for(const x of payload.items){
  if(!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).some(k=>!allowed.has(k)))throw Error("UNTRUSTED_FIELDS");
  const m=typeof x.canonical_url==="string"&&repo.exec(x.canonical_url);
  if(!m||[".",".."].includes(m[1])||[".",".."].includes(m[2])||m[2].endsWith(".git"))throw Error("INVALID_REPOSITORY");
  const id=m[1].toLowerCase()+"/"+m[2].toLowerCase();
  if(x.repo_identity_hint!==id||x.evidence_level!=="UNKNOWN"||x.integration_status!=="BLOCKED"||x.adoption!=="WATCH"||x.synapse_score!==null||x.review_required!==true||x.ssot_eligible!==false||x.github_immutable_id!==null)throw Error("PRIVILEGE_ESCALATION");
  if(typeof x.source_provenance!=="string"||x.source_provenance.length>500||typeof x.title!=="string"||!x.title.trim()||x.title.length>160||typeof x.summary!=="string"||x.summary.length>1000)throw Error("INVALID_CONTENT");
  let origin;try{origin=new URL(x.source_provenance)}catch{throw Error("INVALID_PROVENANCE")}
  if(origin.protocol!=="https:"||origin.username||origin.password||origin.hash||origin.port||/^(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(origin.hostname))throw Error("INVALID_PROVENANCE");
  if(seen.has(id))continue;seen.add(id);
  cards.push(Object.freeze({id,title:x.title,url:x.canonical_url,summary:x.summary,provenance:x.source_provenance,evidence:"UNKNOWN",integration:"BLOCKED",adoption:"WATCH",score:null,connectPreparationAllowed:false,requiresReview:true}));
 }
 return Object.freeze({schema:"atlas-radar-review-v1",source:"Global Tool Radar Explorer G02.226",cards:Object.freeze(cards),count:cards.length,verifiedSsot:false,canConnect:false,writesPerformed:0});
}
