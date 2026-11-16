import test from "node:test";
import assert from "node:assert/strict";
import {resolveDiscoveryRoute,configureResearchPreferences,prioritizeReviewQueue,
 integrationReadiness,previewDiscoveryImport,selectRoadPilot} from "../src/discovery/orchestration.mjs";
test("routes require feature flag and preserve native fallback",()=>{
 assert.equal(resolveDiscoveryRoute("/learn/library").handled,false);
 assert.equal(resolveDiscoveryRoute("/learn/library?topic=ai",{enabled:true}).section,"library");
 assert.equal(resolveDiscoveryRoute("/not-found",{enabled:true}).fallback,"native");
 assert.equal(resolveDiscoveryRoute("/__proto__",{enabled:true}).handled,false);
});
test("research opt-in is explicit and never implies remote fetch",()=>{
 const p=configureResearchPreferences({enabled:true,sources:["instagram","telegram","instagram","unsafe"],
 topics:["AI","AI","coding"],languages:["ru","xx"]});
 assert.deepEqual(p.sources,["instagram","telegram"]);assert.deepEqual(p.topics,["AI","coding"]);
 assert.deepEqual(p.languages,["ru"]);assert.equal(p.allowRemoteFetch,false);
 assert.deepEqual(configureResearchPreferences({sources:["tiktok"]}).sources,[]);
});
test("editorial queue only pending and flags missing evidence/rights",()=>{
 const q=prioritizeReviewQueue([{id:"b",review_status:"approved"},{id:"a",review_status:"pending",
 evidence_status:"unverified",license_status:"unknown",risk_flags:["claim"]}]);
 assert.equal(q.length,1);assert.equal(q[0].id,"a");assert.equal(q[0].flagged,true);
 assert.equal(q[0].needs_rights,true);
});
test("integration status requires auth, healthcheck and verified scope",()=>{
 const r=integrationReadiness({instagram:{authorized:true,healthcheck:"passed"},
 telegram:{authorized:true,healthcheck:"passed",permission_scope_verified:true}});
 assert.equal(r.find(x=>x.id==="instagram").can_ingest,false);
 assert.equal(r.find(x=>x.id==="telegram").can_ingest,true);
 assert.equal(r.find(x=>x.id==="google_drive").status,"not_connected");
});
test("import preview never overwrites conflicts or writes progress",()=>{
 const input=JSON.stringify({schema:"atlas-discovery-export-v1",progress:{
 "road-001":{status:"completed",favorite:true,note:"yes"},
 "road-002":{status:"in_progress",favorite:false,note:"new"},
 "other":{status:"completed"}}});
 const r=previewDiscoveryImport(input,{"road-001":{status:"in_progress"}});
 assert.equal(r.changes.length,1);assert.equal(r.conflicts.length,1);
 assert.deepEqual(r.ignored,["other"]);assert.equal(r.writesPerformed,0);
 assert.throws(()=>previewDiscoveryImport('{"schema":"wrong","progress":{}}'));
});
test("pilot returns at most five distinct valid records without approval claims",()=>{
 const rows=Array.from({length:7},(_,i)=>({id:`road-${String(i+1).padStart(3,"0")}`,
 title:"Lesson",source_url:`https://example.com/${i}`}));
 rows.push({...rows[0]});rows.push({id:"road-008",source_url:"http://example.com"});
 const r=selectRoadPilot(rows);
 assert.equal(r.length,5);assert.equal(r[0].id,"road-001");
 assert.ok(r.every(x=>x.review_status==="pending"));
});
