import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateBudgets,limits} from './scalability-budgets.mjs';
function fixture(){
  const sha='a'.repeat(40);
  const build={schemaVersion:1,sha,mode:'isolated-cold-builds',success:true,publicationBlocked:true,
    baseline:{lessons:72,levels:1,routeCount:113,buildMs:112500},
    synthetic:{lessons:572,levels:6,routeCount:1123,buildMs:limits.buildMs,
      buildBytes:limits.buildBytes,learnerSearch:{bytes:limits.searchBytes,gzipBytes:limits.searchGzip},
      catalogSnapshot:{bytes:limits.catalogBytes}}};
  const browser=ids=>({schemaVersion:1,sha,chromium:'145.0',success:true,
    lessons:ids.length===1?72:572,levels:ids.length,errors:[],
    initial:['desktop','mobile'].flatMap(mode=>['home','beginner','lesson'].map(page=>({
      mode,page,readyMs:limits.readyMs,javascript:{files:['main.js'],gzipBytes:ids.length===1?limits.initialGzip-limits.initialGrowth:limits.initialGzip}}))),
    search:ids.map(level=>({level,indexReadyMs:limits.indexReadyMs,queryMs:limits.queryMs,resultCount:1})),
    progress:{legacyPreserved:true,allLevelsUpdated:true,reloadPreserved:true,resetPreservedOtherLevels:true,remainingEntries:ids.length}});
  return [build,browser(['beginner']),browser(['beginner','junior','middle','senior','expert','boss'])];
}
test('F10 exact budget boundaries pass without rounding',()=>assert.equal(evaluateBudgets(...fixture()).success,true));
test('F10 rejects one-byte or one-millisecond excesses',()=>{
  for(const mutate of [
    ([b])=>b.synthetic.buildMs++,
    ([b])=>b.synthetic.buildBytes++,
    ([b])=>b.synthetic.learnerSearch.bytes++,
    ([b])=>b.synthetic.learnerSearch.gzipBytes++,
    ([b])=>b.synthetic.catalogSnapshot.bytes++,
    ([b])=>b.baseline.buildMs--,
    ([,,s])=>s.initial[0].javascript.gzipBytes++,
    ([,b])=>b.initial[0].javascript.gzipBytes--,
    ([,,s])=>s.initial[0].readyMs++,
    ([,,s])=>s.search[0].indexReadyMs++,
    ([,,s])=>s.search[0].queryMs++,
  ]){const args=fixture();mutate(args);assert.equal(evaluateBudgets(...args).success,false);}
});
test('F10 fails closed on incomplete or mismatched evidence',()=>{
  assert.equal(evaluateBudgets().success,false);
  for(const mutate of [
    ([b])=>b.sha='not-a-sha',
    ([,,s])=>s.sha='b'.repeat(40),
    ([b])=>b.publicationBlocked=false,
    ([b])=>b.synthetic.routeCount--,
    ([b])=>b.synthetic.buildMs=NaN,
    ([b])=>b.synthetic.learnerSearch.bytes=-1,
    ([,,s])=>s.initial.pop(),
    ([,,s])=>s.initial[1]=s.initial[0],
    ([,,s])=>s.search.pop(),
    ([,,s])=>s.search[1].resultCount=2,
    ([,,s])=>s.progress.resetPreservedOtherLevels=false,
    ([,,s])=>s.errors.push('pageerror'),
    ([,,s])=>s.success=false,
  ]){const args=fixture();mutate(args);assert.equal(evaluateBudgets(...args).success,false);}
});
