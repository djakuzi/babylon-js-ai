import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const registry=JSON.parse(readFileSync(new URL('../../../docs/project/curriculum/beginner.json',import.meta.url),'utf8'));
const base=new URL(process.env.PUBLIC_URL||'https://djakuzi.github.io/babylon-js-ai/');
const sha=process.env.EXPECTED_SHA;
assert.match(sha??'',/^[a-f0-9]{40}$/);
const routes=['','beginner/','roadmap/','learn/','labs/transform/',...registry.modules.flatMap(m=>m.lessons.map(l=>'learn/beginner/'+l.id+'/'))];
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
assert.equal(index.version,1);assert.equal(Object.keys(index.lessons).length,72);
for(let start=0;start<routes.length;start+=6){
 await Promise.all(routes.slice(start,start+6).map(async route=>{
  const response=await get(route);
  const html=await response.text();
  assert.match(html,/<h1(?:\s|>)/i,route+' missing heading');
  assert.match(html,/babylon-js-ai\//,route+' missing project base path');
 }));
}
console.log('Public release verified: '+sha+', '+routes.length+' routes, search index.');
