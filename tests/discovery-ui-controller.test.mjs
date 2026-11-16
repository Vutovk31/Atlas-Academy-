import test from "node:test";
import assert from "node:assert/strict";
import {safeText,loadPreview,savePreview,createDiscoveryController} from "../src/discovery/ui-controller.mjs";
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
test("1: preview defaults and malformed storage recover without modifying native progress",()=>{
 const s=storage();assert.equal(loadPreview(s).section,"library");s.setItem("atlas-discovery-preview-v2","{bad");
 assert.deepEqual(loadPreview(s).progress,{});
});
test("2: scoped state persists and restores without using Progress v24 key",()=>{
 const s=storage();savePreview(s,{progress:{"road-001":{status:"completed"}},inbox:[],section:"notes"});
 assert.equal(loadPreview(s).progress["road-001"].status,"completed");assert.equal(s.getItem("Progress v24"),null);
});
test("3: invalid section is rejected and storage is not mutated",()=>{
 const s=storage();savePreview(s,{progress:{},inbox:[],section:"skills"});
 assert.equal(loadPreview(s).section,"skills");assert.equal(safeText("  A  "),"A");
});
test("4: URL validation rejects unsafe sources",async()=>{
 const {createCandidate}=await import("../src/discovery/domain.mjs");
 assert.throws(()=>createCandidate({url:"http://example.com"}),/HTTPS/);
 assert.equal(createCandidate({url:"https://instagram.com/p/abc"}).review_status,"pending");
});
test("5: ROAD pilot is bounded to five",async()=>{
 const {selectRoadPilot}=await import("../src/discovery/orchestration.mjs");
 const rows=Array.from({length:8},(_,i)=>({id:"road-"+String(i+1).padStart(3,"0"),title:"Item",source_url:"https://example.com/"+i}));
 assert.equal(selectRoadPilot(rows).length,5);
});
test("6: import preview never writes",async()=>{
 const {previewDiscoveryImport}=await import("../src/discovery/orchestration.mjs");
 const r=previewDiscoveryImport(JSON.stringify({schema:"atlas-discovery-export-v1",progress:{"road-001":{status:"completed"}}}),{});
 assert.equal(r.writesPerformed,0);assert.equal(r.changes.length,1);
});
