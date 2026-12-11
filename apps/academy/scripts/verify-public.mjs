import {loadRouteManifest,availableSearchIds} from './route-manifest.mjs';
import assert from 'node:assert/strict';
import {listProjectDocs} from './project-doc-routes.mjs';
const base=new URL(process.env.PUBLIC_URL||'https://djakuzi.github.io/babylon-js-ai/');
const sha=process.env.EXPECTED_SHA;
assert.match(sha??'',/^[a-f0-9]{40}$/);
const manifest=loadRouteManifest();
const routes=manifest.map(r=>r.url);
async function get(path){
 const url=new URL(path,base);
 // Cache bust deployment checks, particularly the build marker.
 url.searchParams.set('sha',sha);
 const res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});
 assert.equal(res.status,200,url.pathname+' HTTP '+res.status);
 return res;
}
let lastError;
for(let attempt=0;attempt<8;attempt++){
 try{const marker=await (await get('release-info.json')).json();assert.equal(marker.sha,sha,'Deployed commit differs');lastError=undefined;break;}
 catch(error){lastError=error;if(attempt<7)await new Promise(r=>setTimeout(r,15000));}
}
if(lastError)throw lastError;
const index=await (await get('search-index.json')).json();
assert.equal(index.version,1);assert.deepEqual(Object.keys(index.lessons).sort(),availableSearchIds(manifest));
assert.ok(Object.values(index.lessons).every(value=>typeof value==='string'),'Invalid search index entry');
for(let start=0;start<routes.length;start+=6){
 await Promise.all(routes.slice(start,start+6).map(async route=>{
  const response=await get(route);
  const html=await response.text();
  assert.match(html,/<h1(?:\s|>)/i,route+' missing heading');
  assert.match(html,/babylon-js-ai\//,route+' missing project base path');
 }));
}
// Old public project routes and downloadable sources must no longer exist.
const retired=['docs/search/','project-search.json',...listProjectDocs().flatMap(r=>[r.url,'project-sources/'+r.source])];
for(let start=0;start<retired.length;start+=6){
 await Promise.all(retired.slice(start,start+6).map(async route=>{
  const url=new URL(route,base);url.searchParams.set('sha',sha);
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,404,'Retired project resource still public: '+route);
 }));
}
console.log('Public release verified: '+sha+', '+routes.length+' routes, search index.');
