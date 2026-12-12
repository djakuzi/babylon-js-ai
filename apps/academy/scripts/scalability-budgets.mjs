// F10 limits recorded in Issue #6 before the first completed load report.
export const limits = Object.freeze({
  buildMs: 900000, buildRatio: 8, buildBytes: 150*1048576,
  searchBytes: 6*1048576, searchGzip: 1048576, catalogBytes: 1048576,
  initialGzip: 2*1048576, initialGrowth: 256*1024,
  readyMs: 10000, indexReadyMs: 3000, queryMs: 500,
});

export function evaluateBudgets(build, baseline, synthetic) {
  const checks=[];
  const check=(id,actual,expected,pass)=>checks.push({id,actual:actual??null,expected,pass:pass===true});
  const eq=(id,actual,expected)=>check(id,actual,expected,actual===expected);
  const max=(id,actual,limit)=>check(id,actual,limit,Number.isFinite(actual)&&actual>=0&&actual<=limit);
  const positive=(id,actual)=>check(id,actual,'positive finite number',Number.isFinite(actual)&&actual>0);
  const rows=x=>Array.isArray(x)?x:[];
  const b=build?.baseline,s=build?.synthetic;
  eq('build.schema',build?.schemaVersion,1);
  check('build.sha',build?.sha,'40 lowercase hex digits',typeof build?.sha==='string'&&/^[a-f0-9]{40}$/.test(build.sha));
  eq('build.mode',build?.mode,'isolated-cold-builds');
  eq('build.success',build?.success,true);
  eq('publication.blocked',build?.publicationBlocked,true);
  eq('baseline.lessons',b?.lessons,72);eq('synthetic.lessons',s?.lessons,572);
  eq('baseline.levels',b?.levels,1);eq('synthetic.levels',s?.levels,6);
  check('baseline.routes',b?.routeCount,'positive integer',Number.isSafeInteger(b?.routeCount)&&b.routeCount>0);
  eq('route.growth',Number.isSafeInteger(s?.routeCount)&&Number.isSafeInteger(b?.routeCount)?s.routeCount-b.routeCount:null,1010);
  positive('baseline.buildMs',b?.buildMs);
  positive('synthetic.buildMs.positive',s?.buildMs);
  max('synthetic.buildMs',s?.buildMs,limits.buildMs);
  max('synthetic.buildRatio',b?.buildMs>0?s?.buildMs/b.buildMs:null,limits.buildRatio);
  for(const [id,value,limit] of [
    ['synthetic.buildBytes',s?.buildBytes,limits.buildBytes],
    ['synthetic.searchBytes',s?.learnerSearch?.bytes,limits.searchBytes],
    ['synthetic.searchGzip',s?.learnerSearch?.gzipBytes,limits.searchGzip],
    ['synthetic.catalogBytes',s?.catalogSnapshot?.bytes,limits.catalogBytes],
  ]){positive(id+'.positive',value);max(id,value,limit);}
  const samples=['desktop','mobile'].flatMap(mode=>['home','beginner','lesson'].map(page=>mode+'/'+page));
  const baselineInitial=rows(baseline?.initial);
  const initialKey=r=>r?.mode+'/'+r?.page;
  for(const [name,report,count,levelIds] of [
    ['baseline',baseline,72,['beginner']],
    ['synthetic',synthetic,572,['beginner','junior','middle','senior','expert','boss']],
  ]){
    eq(name+'.schema',report?.schemaVersion,1);
    eq(name+'.sha',report?.sha,build?.sha);
    eq(name+'.success',report?.success,true);
    eq(name+'.lessons',report?.lessons,count);
    eq(name+'.levels',report?.levels,levelIds.length);
    check(name+'.chromium',report?.chromium,'nonempty browser version',typeof report?.chromium==='string'&&report.chromium.length>0);
    check(name+'.errors',report?.errors,[],Array.isArray(report?.errors)&&report.errors.length===0);
    const initial=rows(report?.initial);
    check(name+'.initial.coverage',initial.map(initialKey),samples,initial.length===samples.length&&samples.every(k=>initial.filter(r=>initialKey(r)===k).length===1));
    for(const k of samples){
      const row=initial.find(r=>initialKey(r)===k);
      const old=baselineInitial.find(r=>initialKey(r)===k);
      const files=row?.javascript?.files;
      check(name+'.'+k+'.files',Array.isArray(files)?files.length:null,'nonempty unique JS paths',Array.isArray(files)&&files.length>0&&new Set(files).size===files.length&&files.every(f=>typeof f==='string'&&f.endsWith('.js')));
      positive(name+'.'+k+'.gzip.positive',row?.javascript?.gzipBytes);
      max(name+'.'+k+'.gzip',row?.javascript?.gzipBytes,limits.initialGzip);
      max(name+'.'+k+'.readyMs',row?.readyMs,limits.readyMs);
      if(name==='synthetic')check(name+'.'+k+'.growth',Number.isFinite(row?.javascript?.gzipBytes)&&Number.isFinite(old?.javascript?.gzipBytes)?row.javascript.gzipBytes-old.javascript.gzipBytes:null,limits.initialGrowth,Number.isFinite(row?.javascript?.gzipBytes)&&Number.isFinite(old?.javascript?.gzipBytes)&&row.javascript.gzipBytes-old.javascript.gzipBytes<=limits.initialGrowth);
    }
    const search=rows(report?.search);
    check(name+'.search.coverage',search.map(r=>r?.level),levelIds,search.length===levelIds.length&&levelIds.every(k=>search.filter(r=>r?.level===k).length===1));
    for(const level of levelIds){
      const row=search.find(r=>r?.level===level);
      max(name+'.'+level+'.indexReadyMs',row?.indexReadyMs,limits.indexReadyMs);
      max(name+'.'+level+'.queryMs',row?.queryMs,limits.queryMs);
      check(name+'.'+level+'.results',row?.resultCount,level==='beginner'?'positive integer':1,Number.isSafeInteger(row?.resultCount)&&(level==='beginner'?row.resultCount>0:row.resultCount===1));
    }
    for(const k of ['legacyPreserved','allLevelsUpdated','reloadPreserved','resetPreservedOtherLevels'])eq(name+'.progress.'+k,report?.progress?.[k],true);
    eq(name+'.progress.remainingEntries',report?.progress?.remainingEntries,levelIds.length);
  }
  eq('browser.sameVersion',synthetic?.chromium,baseline?.chromium);
  return {schemaVersion:1,sha:build?.sha??null,limits,checks,success:checks.every(c=>c.pass)};
}
