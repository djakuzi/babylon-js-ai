// Review concrete npm advisory roots; severity gate remains independently mandatory.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {interpret,canonicalScopes}=require('./security-audit.cjs');
const names=[...canonicalScopes.map(([name])=>name),'inspector'];
const scopes=['all','production'];
const digest=/^[a-f0-9]{64}$/;
function rootFindings(payload){
 const records=payload.vulnerabilities,roots=new Map(),edges=new Map();
 for(const [name,v] of Object.entries(records)){
  assert.ok(v.via.length&&v.nodes.length&&v.nodes.every(n=>typeof n==='string'&&n.length),'Missing advisory ancestry or nodes: '+name);
  const links=[],direct=[];
  for(const a of v.via){
   if(typeof a==='string'){
    assert.ok(Object.hasOwn(records,a),'Missing upstream advisory: '+a);
    links.push(a);
   }else{
    assert.ok(a&&Number.isSafeInteger(a.source)&&a.source>0&&['info','low','moderate','high','critical'].includes(a.severity),'Invalid advisory record: '+name);
    for(const k of ['name','dependency','url','range'])assert.ok(typeof a[k]==='string'&&a[k].length,'Missing advisory '+k);
    assert.ok(/^https:\/\//.test(a.url),'Invalid advisory URL');
    direct.push({package:name,source:a.source,name:a.name,dependency:a.dependency,url:a.url,severity:a.severity,range:a.range,nodes:[...new Set(v.nodes)].sort()});
   }
  }
  roots.set(name,direct);
  edges.set(name,links);
 }
 // Every cascade must have a path to a concrete advisory, including cycles.
 for(const name of roots.keys()){
  const seen=new Set(),pending=[name];let found=false;
  while(pending.length){
   const next=pending.pop();if(seen.has(next))continue;seen.add(next);
   if(roots.get(next).length)found=true;
   pending.push(...edges.get(next));
  }
  assert.ok(found,'Unresolved advisory cascade: '+name);
 }
 return [...roots.values()].flat();
}
function fingerprint(x){return JSON.stringify([x.tree,x.scope,x.lockSha256,x.package,x.source,x.name,x.dependency,x.url,x.severity,x.range,x.nodes]);}
function evaluate(report,read,policy,sha){
 assert.ok(/^[a-f0-9]{40}$/.test(sha||'')&&report.sha===sha&&report.passed===true&&report.threshold==='high','Invalid security report identity or failed severity gate');
 assert.ok(policy.schemaVersion===1&&Array.isArray(policy.approvals),'Invalid advisory review policy');
 const approvals=new Map();
 for(const a of policy.approvals){
  assert.ok(names.includes(a.tree)&&scopes.includes(a.scope)&&digest.test(a.lockSha256)&&Number.isSafeInteger(a.source)&&a.source>0&&['info','low','moderate'].includes(a.severity),'Invalid approval scope/severity');
  for(const k of ['package','name','dependency','url','range','rationale','evidence'])assert.ok(typeof a[k]==='string'&&a[k].trim(),'Incomplete approval: '+k);
  assert.ok(/^https:\/\//.test(a.url)&&/^https:\/\//.test(a.evidence)&&Array.isArray(a.nodes)&&a.nodes.length&&a.nodes.every(n=>typeof n==='string'&&n.length),'Invalid approval evidence');
  assert.deepEqual(a.nodes,[...new Set(a.nodes)].sort(),'Approval nodes must be unique and sorted');
  const key=fingerprint(a);assert.ok(!approvals.has(key),'Duplicate advisory approval');approvals.set(key,a);
 }
 assert.ok(Array.isArray(report.rows)&&report.rows.length===names.length,'Incomplete dependency trees');
 const findings=[];
 for(const tree of names){
  const rows=report.rows.filter(r=>r.name===tree);
  assert.equal(rows.length,1,'Missing or duplicate tree '+tree);
  const row=rows[0];
  assert.ok(row.passed===true&&digest.test(row.lockSha256)&&Array.isArray(row.knownUpstream)&&row.knownUpstream.length===0&&Array.isArray(row.checks)&&row.checks.length===2,'Invalid tree '+tree);
  for(const scope of scopes){
   const matches=row.checks.filter(c=>c.scope===scope);
   assert.equal(matches.length,1,'Missing or duplicate scope');
   const c=matches[0],file=tree+'-'+scope+'.json';
   assert.equal(c.file,file,'Unexpected raw report filename');
   const payload=read(file),result=interpret(payload,c.exit);
   assert.ok(result.passed&&c.passed===true,'Failed severity gate');
   assert.deepEqual(result.counts,c.counts,'Raw report counts mismatch');
   for(const root of rootFindings(payload))findings.push({tree,scope,lockSha256:row.lockSha256,...root});
  }
 }
 const unreviewed=findings.filter(f=>!approvals.has(fingerprint(f)));
 return {schemaVersion:1,sha,findings,unreviewed,passed:unreviewed.length===0};
}
function main(){
 const dir=process.env.SECURITY_DIR,sha=process.env.GITHUB_SHA;
 assert.ok(dir&&sha,'Missing security evidence location/identity');
 const read=file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
 const policy=require('../release/advisory-review.json');
 const manifest=require('../release/manifest.json');
 assert.equal(typeof manifest.publicationApproved,'boolean');
 const required=manifest.publicationApproved||process.env.REQUIRE_RELEASE_REVIEW==='true';
 const result=evaluate(read('security.json'),read,policy,sha);
 fs.writeFileSync(path.join(dir,'advisory-review.json'),JSON.stringify({...result,required},null,2)+'\n');
 console.log(JSON.stringify({required,findings:result.findings.length,unreviewed:result.unreviewed,passed:result.passed},null,2));
 if(required&&!result.passed)process.exitCode=1;
}
if(require.main===module)main();
module.exports={rootFindings,evaluate,fingerprint};
