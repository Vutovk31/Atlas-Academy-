// KEEP GOING RC3: validate the exact local QA report contract. Does not authenticate evidence.
// Run: node road5000/qa/verify_rc3_acceptance.mjs RC3_LOCAL_ACCEPTANCE.json
import {readFileSync,statSync} from 'node:fs';
const CONTRACT={
  "schema": "keep-going-local-acceptance/v1",
  "commit": "bf0bdc2e1dc51771a68111b09b011e5be6377db6",
  "blob": "ce3190e95895d2c41f496683f0e50d99d55ab032",
  "checks": [
    "Exact Git blob",
    "Catalog total",
    "All records visible",
    "Cards rendered",
    "Unique IDs",
    "Language filter",
    "Reset filters",
    "Modal opens",
    "No phantom progress",
    "Progress and favorite",
    "Reload persistence",
    "Daily journal",
    "Analytics",
    "Candidate route",
    "Backup schema",
    "Backup restore",
    "Idempotent restore",
    "Second-tab update",
    "Stale tab rejected",
    "No stale overwrite",
    "Reload after conflict",
    "Mobile search",
    "Mobile width",
    "No uncaught page errors"
  ]
};
function gate(r){
 const issues=[],out=(status)=>({schema:"keep-going-acceptance-gate/v1",status,issues,requiredChecks:CONTRACT.checks.length,reportedChecks:Array.isArray(r?.checks)?r.checks.length:0,trust:"self_report_not_independently_verified",productionAuthorized:false,externalPlayback:"NOT_RUN"});
 if(!r||typeof r!=="object"||Array.isArray(r)) {issues.push("Expected JSON object");return out("INVALID_REPORT")}
 if(r.schema!==CONTRACT.schema||r.release_commit!==CONTRACT.commit||r.expected_blob!==CONTRACT.blob){issues.push("Report schema or pinned release mismatch");return out("INVALID_REPORT")}
 if(!["PASS","VERIFIED_ONLY","BLOCKED","FAIL","NOT_RUN"].includes(r.status)){issues.push("Unknown run status");return out("INVALID_REPORT")}
 if(r.status!=="PASS"){issues.push("Full browser run did not report PASS");return out("HOLD_"+r.status)}
 if(r.actual_blob!==CONTRACT.blob)issues.push("Actual Git blob mismatch");
 if(typeof r.chromium!=="string"||!r.chromium.trim())issues.push("Missing Chromium version");
 if(r.external_playback!=="NOT_RUN")issues.push("Unexpected playback claim");
 if(!Array.isArray(r.page_errors)||r.page_errors.length!==0)issues.push("Page errors absent or nonempty");
 if("error" in r||"traceback" in r||"error_type" in r)issues.push("PASS report includes error evidence");
 const start=Date.parse(r.started_at),finish=Date.parse(r.finished_at);
 if(!Number.isFinite(start)||!Number.isFinite(finish)||finish<start)issues.push("Invalid run time");
 if(!Array.isArray(r.checks)||r.checks.length!==CONTRACT.checks.length||CONTRACT.checks.some((name,i)=>r.checks[i]?.name!==name||r.checks[i]?.status!=="PASS"))issues.push("Missing, extra, reordered or failed checks");
 return out(issues.length?"INVALID_PASS_REPORT":"REPORTED_PASS_REVIEW_REQUIRED");
}
try{const path=process.argv[2];if(!path||statSync(path).size>1000000)throw Error('Provide JSON report under 1 MB');const result=gate(JSON.parse(readFileSync(path,'utf8')));console.log(JSON.stringify(result,null,2));process.exitCode=result.status==='REPORTED_PASS_REVIEW_REQUIRED'?0:2}catch(e){console.error(e.message);process.exitCode=2}
