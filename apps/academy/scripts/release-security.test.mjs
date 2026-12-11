import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import evidence from './release-artifact-evidence.cjs';
import review from './release-advisory-review.cjs';
const sha='a'.repeat(40),lock='b'.repeat(64);
test('artifact graph binds exact files and fails on modification, missing/extra JS or forbidden modules',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'release-evidence-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 fs.writeFileSync(path.join(dir,'release-info.json'),JSON.stringify({sha}));
 fs.writeFileSync(path.join(dir,'a.js'),'sample');
 const graph={sha,chunkCount:1,matched:[],chunks:[{files:['a.js'],moduleIdentifiers:['/app/src/x.ts'],selectorPackages:[]}],assetHashes:[{file:'a.js',sha256:evidence.hash('sample')}]};
 const proof=evidence.capture(dir,graph,sha);
 evidence.verify(dir,graph,proof,sha);
 for(const mutate of [g=>g.sha='c'.repeat(40),g=>g.chunks[0].files=[],g=>g.chunks[0].moduleIdentifiers.push('/app/node_modules/css-what/index.js'),g=>g.assetHashes[0].sha256='c'.repeat(64)]){
  const copy=structuredClone(graph);mutate(copy);assert.throws(()=>evidence.verify(dir,copy,proof,sha));
 }
 fs.writeFileSync(path.join(dir,'extra.js'),'extra');assert.throws(()=>evidence.verify(dir,graph,proof,sha));fs.unlinkSync(path.join(dir,'extra.js'));
 fs.writeFileSync(path.join(dir,'a.js'),'changed');assert.throws(()=>evidence.verify(dir,graph,proof,sha));fs.writeFileSync(path.join(dir,'a.js'),'sample');
 fs.writeFileSync(path.join(dir,'extra.html'),'extra');assert.throws(()=>evidence.verify(dir,graph,proof,sha));
});
const empty=()=>({auditReportVersion:2,vulnerabilities:{},metadata:{vulnerabilities:{info:0,low:0,moderate:0,high:0,critical:0,total:0}}});
const raw=()=>{const p=empty();p.vulnerabilities.lib={name:'lib',severity:'moderate',nodes:['node_modules/lib'],via:[{source:123,name:'lib',dependency:'lib',url:'https://example.test/advisory',severity:'moderate',range:'<2'}]};p.vulnerabilities.parent={name:'parent',severity:'moderate',nodes:['node_modules/parent'],via:['lib']};p.metadata.vulnerabilities.moderate=2;p.metadata.vulnerabilities.total=2;return p;};
const fixture=()=>{const files={};const report={sha,passed:true,threshold:'high',rows:['documentation','technical-documentation','first-scene','lunar-outpost','inspector'].map(name=>({name,passed:true,lockSha256:lock,knownUpstream:[],checks:['all','production'].map(scope=>{const file=name+'-'+scope+'.json';const p=name==='documentation'&&scope==='all'?raw():empty();files[file]=p;return {file,scope,exit:0,passed:true,counts:p.metadata.vulnerabilities};})}))};return {files,report};};
test('advisory approval is exact scope, lock, identity, severity, range and nodes; cascades are not counted as roots',()=>{
 const {files,report}=fixture(),read=f=>files[f],policy={schemaVersion:1,approvals:[]};
 const initial=review.evaluate(report,read,policy,sha);assert.equal(initial.findings.length,1);assert.equal(initial.passed,false);
 policy.approvals=[{...initial.findings[0],rationale:'fixture',evidence:'https://example.test/review'}];
 assert.equal(review.evaluate(report,read,policy,sha).passed,true);
 for(const [k,v] of [['source',124],['range','<3'],['severity','low'],['nodes',['node_modules/other']],['scope','production'],['lockSha256','c'.repeat(64)]]){
  const p=structuredClone(policy);p.approvals[0][k]=v;assert.equal(review.evaluate(report,read,p,sha).passed,false,k);
 }
 assert.throws(()=>review.evaluate(report,read,policy,'d'.repeat(40)));
});
test('advisory review fails closed on malformed roots, missing scope and inconsistent report',()=>{
 const {files,report}=fixture(),read=f=>files[f],policy={schemaVersion:1,approvals:[]};
 const p=files['documentation-all.json'];
 p.vulnerabilities.lib.via=['parent'];assert.throws(()=>review.evaluate(report,read,policy,sha),/Unresolved/);
 p.vulnerabilities.lib.via=['missing'];assert.throws(()=>review.evaluate(report,read,policy,sha),/Missing upstream/);
 files['documentation-all.json']=raw();report.rows.pop();assert.throws(()=>review.evaluate(report,read,policy,sha),/Incomplete/);
});

test('technical Documentation is mandatory and cannot inherit an Academy approval',()=>{
 const {files,report}=fixture(),read=f=>files[f],policy={schemaVersion:1,approvals:[]};
 const initial=review.evaluate(report,read,policy,sha);
 policy.approvals=[{...initial.findings[0],rationale:'fixture',evidence:'https://example.test/review'}];
 assert.equal(review.evaluate(report,read,policy,sha).passed,true);
 const docs=report.rows.find(row=>row.name==='technical-documentation');
 const check=docs.checks.find(c=>c.scope==='all');
 const payload=raw();files[check.file]=payload;check.counts=payload.metadata.vulnerabilities;
 // Deliberately use the same lock digest and advisory identity to prove tree isolation.
 const next=review.evaluate(report,read,policy,sha);
 assert.equal(next.findings.length,2);
 assert.equal(next.unreviewed.length,1);
 assert.equal(next.unreviewed[0].tree,'technical-documentation');
 assert.equal(next.passed,false);
 policy.approvals.push({...next.unreviewed[0],rationale:'independent fixture review',evidence:'https://example.test/docs-review'});
 assert.equal(review.evaluate(report,read,policy,sha).passed,true);
 const missing=structuredClone(report);missing.rows=missing.rows.filter(row=>row.name!=='technical-documentation');
 assert.throws(()=>review.evaluate(missing,read,policy,sha),/Incomplete dependency trees/);
 delete files['technical-documentation-production.json'];
 assert.throws(()=>review.evaluate(report,read,policy,sha),/Missing or invalid npm audit/);
});
