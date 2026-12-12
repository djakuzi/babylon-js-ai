import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {interpret,lockedManifest,knownViteFindings,canonicalScopes}=createRequire(import.meta.url)('./security-audit.cjs');
const empty=()=>({auditReportVersion:2,vulnerabilities:{},metadata:{vulnerabilities:{info:0,low:0,moderate:0,high:0,critical:0,total:0}}});
const report=severity=>{const p=empty();p.vulnerabilities.fixture={name:'fixture',severity,via:[],nodes:['node_modules/fixture']};p.metadata.vulnerabilities[severity]=1;p.metadata.vulnerabilities.total=1;return p;};
test('clean and moderate audit reports pass high threshold',()=>{assert.equal(interpret(empty(),0).passed,true);assert.equal(interpret(report('moderate'),0).passed,true);});
test('high and critical findings block publication',()=>{for(const severity of ['high','critical'])assert.equal(interpret(report(severity),1).passed,false);});
test('malformed report, registry failure and contradictory exit fail closed',()=>{
 for(const [p,status] of [[{},0],[{error:{code:'E503'}},1],[empty(),1],[empty(),2],[report('high'),0]])assert.throws(()=>interpret(p,status));
 const p=report('high');p.metadata.vulnerabilities.high=0;p.metadata.vulnerabilities.low=1;assert.throws(()=>interpret(p,1));
});
const lock=()=>({name:'fixture',version:'1.0.0',lockfileVersion:3,packages:{'':{name:'fixture',version:'1.0.0',dependencies:{lib:'1.2.3'}},'node_modules/lib':{version:'1.2.3',integrity:'sha512-fixture'}}});
test('exact manifest and registry integrity required',()=>{
 assert.deepEqual(lockedManifest(lock(),{dependencies:{lib:'1.2.3'}}).dependencies,{lib:'1.2.3'});
 assert.throws(()=>lockedManifest(lock(),{dependencies:{lib:'1.2.4'}}));
 const p=lock();p.packages['node_modules/lib'].version='1.2.4';assert.throws(()=>lockedManifest(p));
 const q=lock();delete q.packages['node_modules/lib'].integrity;assert.throws(()=>lockedManifest(q));
 const r=lock();r.packages[''].dependencies.lib='^1.2.3';assert.throws(()=>lockedManifest(r));
});

test('known Vite advisory is independent of registry audit',()=>{
 for(const version of ['4.0.0','5.4.21','6.4.5','7.2.2','7.3.7','8.0.0','8.1.6','8.2.4','8.3.6'])assert.equal(knownViteFindings({packages:{'node_modules/vite':{version}}}).length,1,version);
 for(const version of ['6.4.6','7.3.8','8.1.7','8.2.5','8.3.7','8.4.0'])assert.deepEqual(knownViteFindings({packages:{'node_modules/vite':{version}}}),[],version);
 assert.equal(knownViteFindings({packages:{'node_modules/other/node_modules/vite':{version:'7.2.2'}}}).length,1);
 assert.throws(()=>knownViteFindings({packages:{'node_modules/vite':{version:'7.3.8-beta.1'}}}));
});


test('canonical override policy survives isolated locked audit manifest',()=>{
 const overrides={parent:{child:'2.1.2'},other:'0.8.3'};
 const expected={dependencies:{lib:'1.2.3'},overrides};
 assert.deepEqual(lockedManifest(lock(),expected).overrides,overrides);
 assert.equal(lockedManifest(lock()).overrides,undefined);
 for(const invalid of [null,[],true,'2.1.2'])assert.throws(()=>lockedManifest(lock(),{...expected,overrides:invalid}));
 assert.throws(()=>lockedManifest(lock(),{...expected,dependencies:{lib:'2.0.0'}}));
});

test('all four canonical projects have distinct locked audit scopes',()=>{
 assert.deepEqual(canonicalScopes,[
  ['documentation','apps/academy'],
  ['technical-documentation','apps/documentation'],
  ['first-scene','courses/babylon/examples/first-scene'],
  ['lunar-outpost','courses/babylon/examples/lunar-outpost'],
 ]);
 assert.equal(new Set(canonicalScopes.map(([name])=>name)).size,4);
 assert.equal(new Set(canonicalScopes.map(([,dir])=>dir)).size,4);
});
