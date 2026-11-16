import test from "node:test";
import assert from "node:assert/strict";
import {normalizeSourceUrl,identifyPlatform,createCandidate,filterResources,recommendRoute,editorialDecision,updateLearningState} from "../src/discovery/domain.mjs";
test("normalizes HTTPS tracking and identifies exact platform domain",()=>{
 assert.equal(normalizeSourceUrl("https://www.instagram.com/reel/a/?utm_source=x#fragment"),"https://www.instagram.com/reel/a/");
 assert.equal(identifyPlatform("https://fakeinstagram.com/reel/a"),"web");
 assert.throws(()=>normalizeSourceUrl("http://instagram.com/a"));
 assert.throws(()=>normalizeSourceUrl("https://localhost/a"));
});
test("candidate intake refuses duplicates and starts unverified",()=>{
 const c=createCandidate({url:"https://tiktok.com/@a/video/123"});
 assert.equal(c.review_status,"pending");assert.equal(c.license_status,"unknown");
 assert.throws(()=>createCandidate({url:c.source_url},[c]),/Duplicate/);
});
test("catalog query combines filters",()=>{
 const rows=[{title:"Python basics",topic:"code",language:"ru",format:"video"},{title:"Python advanced",topic:"code",language:"en",format:"article"}];
 assert.deepEqual(filterResources(rows,{query:"python",language:"ru",format:"video"}),[rows[0]]);
});
test("routes include approved relevant material only",()=>{
 const rows=[{id:"a",skill:"python",review_status:"approved",license_status:"licensed",level:"beginner"},
 {id:"b",skill:"python",review_status:"pending",license_status:"licensed",level:"beginner"}];
 assert.deepEqual(recommendRoute(rows,{skill:"python"}).map(x=>x.id),["a"]);
});
test("editor cannot approve without evidence and rights",()=>{
 const c=createCandidate({url:"https://youtu.be/test"});
 assert.throws(()=>editorialDecision(c,{decision:"approved",editorId:"ed",sourceChecked:true,rightsChecked:true}));
 const approved=editorialDecision({...c,evidence_status:"verified",license_status:"licensed"},
 {decision:"approved",editorId:"ed",sourceChecked:true,rightsChecked:true});
 assert.equal(approved.review_status,"approved");
});
test("learning state immutable and scoped by resource",()=>{
 const a=updateLearningState({}, {resourceId:"road-001",action:"start"});
 const b=updateLearningState(a,{resourceId:"road-001",action:"note",note:"Practice"});
 const c=updateLearningState(b,{resourceId:"road-001",action:"complete"});
 assert.equal(a["road-001"].status,"in_progress");
 assert.equal(c["road-001"].status,"completed");
 assert.equal(c["road-001"].note,"Practice");
});
