import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {verifyPublic} from './verify-composed-public.mjs';
const sha='a'.repeat(40),base='https://example.test/babylon-js-ai/';
function fixture(){
 const learnerRoutes=[{id:'home',url:''},{id:'lesson',url:'learn/lesson/',source:'lesson.mdx'}];
 const projectRoutes=[{url:'docs/',source:'index.md'},{url:'docs/architecture/',source:'architecture.md'}];
 const html='<h1>Test</h1><a href="/babylon-js-ai/">Home</a>';
 const data=new Map([['index.html',html],['learn/lesson/index.html',html],['docs/index.html',html],['docs/architecture/index.html',html],['docs/search/index.html',html],['release-info.json',JSON.stringify({sha})],['docs/release-info.json',JSON.stringify({sha})],['search-index.json',JSON.stringify({version:1,lessons:{lesson:'text'}})],['search/courses/babylon/search-index.json',JSON.stringify({version:2,courseId:'babylon',lessons:{lesson:'text'}})],['docs/project-search.json',JSON.stringify({version:1,mode:'build',entries:projectRoutes.map(r=>({url:r.url,title:'Doc',heading:'',anchor:'',text:'text'}))})]]);
 const evidence={schemaVersion:1,sha,files:[...data].map(([file,text])=>({file,sha256:createHash('sha256').update(text).digest('hex')}))};
 const request=async url=>{
  assert.equal(url.origin,'https://example.test');assert.equal(url.searchParams.get('sha'),sha);
  let name=url.pathname.slice(new URL(base).pathname.length);
  if(!name||name.endsWith('/'))name+='index.html';
  return data.has(name)?new Response(data.get(name)):new Response('',{status:404});
 };
 return {data,options:{base,sha,evidence,learnerRoutes,projectRoutes,request}};
}
test('both applications, exact HTML and indexes pass with retired resources absent',async()=>{
 const {options}=fixture();
 assert.deepEqual(await verifyPublic(options),{sha,learnerRoutes:2,technicalRoutes:3,searchEntries:2,retired:12});
});
test('stale documentation marker or changed HTML fails closed',async()=>{
 const {data,options}=fixture();
 data.set('docs/release-info.json',JSON.stringify({sha:'b'.repeat(40)}));
 await assert.rejects(verifyPublic(options),/bytes differ/);
 data.set('docs/release-info.json',JSON.stringify({sha}));data.set('docs/architecture/index.html','<h1>Changed</h1>');
 await assert.rejects(verifyPublic(options),/bytes differ/);
});
test('published learner/technical index isolation and route coverage are mandatory',async()=>{
 const {data,options}=fixture();
 data.set('project-search.json','{}');
 await assert.rejects(verifyPublic(options),/unexpected HTTP status/);
 data.delete('project-search.json');
 data.delete('docs/search/index.html');
 await assert.rejects(verifyPublic(options),/unexpected HTTP status/);
});

test('temporary working plan must not be a public route',async()=>{
 const {data,options}=fixture();
 data.set('docs/project/workflow/product-finalization/index.html','<h1>Working plan</h1>');
 await assert.rejects(verifyPublic(options),/unexpected HTTP status/);
});
