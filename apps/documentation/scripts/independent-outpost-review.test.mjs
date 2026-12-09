import test from 'node:test';
import assert from 'node:assert/strict';
import review from '../tests/review-independent-outpost.cjs';
const {evaluateReview}=review;
const sha='a'.repeat(40),other='b'.repeat(40),hasFile=()=>true;
test('missing runtime evidence cannot pass',()=>{
 const r=evaluateReview({report:{sha,cases:[]},expectedSha:sha,hasFile});
 assert.equal(r.score,0);assert.equal(r.accepted,false);assert.equal(r.technicalGate,false);
});
test('mismatched SHA cannot be evidence',()=>{
 const r=evaluateReview({report:{sha:other,cases:[{id:'independent-lunar-outpost',errors:[]}]},expectedSha:sha,hasFile});
 assert.equal(r.gates.find(g=>g.id==='identity').status,'unverified');assert.equal(r.accepted,false);
});
test('perfect self-ratings without runtime remain partial',()=>{
 const criteria=Object.fromEntries(['geometry','transforms','camera','light','material','lifecycle','diagnostics'].map(id=>[id,{rating:2,fact:'Claim',files:['proof'],recheck:'Claim'}]));
 const r=evaluateReview({report:{sha,cases:[]},expectedSha:sha,manifest:{sha,reviewer:'Reviewer',criteria},hasFile});
 assert.equal(r.score,50);assert.equal(r.numericThreshold,false);assert.equal(r.accepted,false);
});
test('missing files or stale review have no credit',()=>{
 const manifest={sha,reviewer:'Reviewer',criteria:{geometry:{rating:2,fact:'Claim',files:['missing'],recheck:'Claim'}}};
 assert.equal(evaluateReview({report:{sha,cases:[]},expectedSha:sha,manifest,hasFile:()=>false}).score,0);
 assert.equal(evaluateReview({report:{sha,cases:[]},expectedSha:sha,manifest:{...manifest,sha:other},hasFile}).score,0);
});
test('failed case cannot satisfy production',()=>{
 const row={id:'independent-lunar-outpost',failed:true,errors:[],buildFiles:['index.js'],productionBuild:'ok',cleanInstall:'ok',sourceArtifact:'source'};
 const r=evaluateReview({report:{sha,typechecked:[row.id],cases:[row]},expectedSha:sha,hasFile});
 assert.equal(r.gates.find(g=>g.id==='production').status,'unverified');assert.equal(r.accepted,false);
});