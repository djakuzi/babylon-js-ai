import test from 'node:test';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import plugin from '../plugins/academy-pwa.cjs';
import {deployment} from '../../../scripts/platform/deployment.mjs';
import evidence from './release-artifact-evidence.cjs';
test('PWA inventory, manifest and PNG icons are scoped and deterministic',async t=>{
  const outDir=mkdtempSync(join(tmpdir(),'academy-pwa-'));t.after(()=>rmSync(outDir,{recursive:true,force:true}));
  mkdirSync(join(outDir,'learn'));mkdirSync(join(outDir,'docs'));
  writeFileSync(join(outDir,'index.html'),'home');writeFileSync(join(outDir,'learn/index.html'),'lesson');
  writeFileSync(join(outDir,'docs/index.html'),'technical');writeFileSync(join(outDir,'release-info.json'),'{}');
  assert.deepEqual(plugin.inventory(outDir).map(e=>e.route),['','learn/']);
  assert.equal(plugin.manifest('/course/').display,'standalone');
  assert.equal(plugin.manifest('/course/').id,'/course/');
  assert.equal(new URL(plugin.manifest().scope,'https://example.test/course/pwa/manifest.webmanifest').pathname,'/course/');
  for(const size of [192,512]){const png=plugin.icon(size);assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);assert.deepEqual(png,plugin.icon(size));}
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  assert.ok(plugin.inventory(outDir).some(e=>e.route==='pwa/icon-512.png'));
  assert.ok(!plugin.inventory(outDir).some(e=>e.route==='academy-sw.js'));
  assert.equal(readFileSync(join(outDir,'academy-sw.js'),'utf8'),plugin.buildWorker(outDir).worker);
});

test('Pages rename preserves manifest identity while start and scope follow the new deployment',()=>{
 const old=plugin.manifest(deployment.legacyBasePath),next=plugin.manifest(deployment.basePath);
 assert.equal(old.id,deployment.legacyBasePath);
 assert.equal(next.id,old.id);
 assert.equal(next.name,deployment.name);assert.equal(next.short_name,deployment.name);
 assert.equal(old.name,next.name);
 assert.equal(plugin.manifest().id,old.id);
 const oldLocation=new URL('pwa/manifest.webmanifest',deployment.origin+deployment.legacyBasePath);
 assert.equal(new URL(old.start_url,oldLocation).pathname,deployment.legacyBasePath);
 assert.equal(new URL(old.scope,oldLocation).pathname,deployment.legacyBasePath);
 const location=new URL('pwa/manifest.webmanifest',deployment.publicUrl);
 assert.equal(new URL(next.start_url,location).href,deployment.publicUrl);
 assert.equal(new URL(next.scope,location).href,deployment.publicUrl);
});

test('release evidence verifies generated worker separately without exempting arbitrary JS',async t=>{
  const outDir=mkdtempSync(join(tmpdir(),'academy-pwa-evidence-'));t.after(()=>rmSync(outDir,{recursive:true,force:true}));
  const sha='a'.repeat(40);
  writeFileSync(join(outDir,'index.html'),'home');
  writeFileSync(join(outDir,'main.js'),'client');
  writeFileSync(join(outDir,'release-info.json'),JSON.stringify({sha}));
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  const graph={sha,chunkCount:1,matched:[],chunks:[{files:['main.js'],moduleIdentifiers:['source'],selectorPackages:[]}],assetHashes:[{file:'main.js',sha256:evidence.hash(Buffer.from('client'))}]};
  assert.ok(evidence.capture(outDir,graph,sha).files.some(f=>f.file==='academy-sw.js'));
  writeFileSync(join(outDir,'academy-sw.js'),'tampered');
  assert.throws(()=>evidence.capture(outDir,graph,sha),/service worker differs/);
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  writeFileSync(join(outDir,'unexpected.js'),'not in graph');
  await plugin({baseUrl:'/course/'}).postBuild({outDir});
  assert.throws(()=>evidence.capture(outDir,graph,sha),/graph does not cover/);
});

test('live service worker rechecks explicit status after browser cache eviction',async()=>{
 const scope='https://example.test/course/',name='babylon-academy-offline-v1:/course/:test',marker=scope+'pwa/offline-complete';
 const listeners=new Map();
 const makeEntries=()=>new Map([[scope,{}],[scope+'lesson/',{}],[marker,{}]]);
 const storage=new Map([[name,makeEntries()]]);
 const caches={
  has:async key=>storage.has(key),
  open:async key=>{
   if(!storage.has(key))storage.set(key,new Map());
   const entries=storage.get(key);
   return {match:async url=>entries.get(url),keys:async()=>[...entries.keys()]};
  }
 };
 const self={registration:{scope},addEventListener:(type,fn)=>listeners.set(type,fn)};
 const RELEASE={version:'test',entries:[{route:''},{route:'lesson/'}],files:2,bytes:8};
 runInNewContext(readFileSync(new URL('../plugins/academy-worker.js',import.meta.url),'utf8'),{RELEASE,self,caches,URL});
 async function status(){
  let pending,reply;
  listeners.get('message')({data:{type:'STATUS'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:promise=>{pending=promise;}});
  await pending;return reply.ready;
 }
 assert.equal(await status(),true);
 storage.get(name).delete(scope+'lesson/');
 assert.equal(await status(),false,'partial eviction must invalidate cached ready status');
 storage.set(name,makeEntries());
 assert.equal(await status(),true,'a complete restored snapshot is detected');
 storage.delete(name);
 assert.equal(await status(),false,'whole cache eviction must invalidate cached ready status');
});

test('offline navigation uses the verified resource key independent of the fragment',async()=>{
 const scope='https://example.test/course/',route='learn/old/',canonical='courses/babylon/learn/new/';
 const listeners=new Map(),stored=new Map([[scope+route,'legacy HTML'],[scope+canonical,'canonical HTML'],[scope+'pwa/offline-complete','complete']]);
 const self={registration:{scope},addEventListener:(type,fn)=>listeners.set(type,fn)};
 const caches={has:async()=>true,open:async()=>({match:async key=>stored.get(key),keys:async()=>[...stored.keys()]})};
 const RELEASE={version:'test',entries:[{route},{route:canonical}],files:2,bytes:8};
 let network=0;
 runInNewContext(readFileSync(new URL('../plugins/academy-worker.js',import.meta.url),'utf8'),{RELEASE,self,caches,URL,fetch:async()=>{network++;throw Error('offline');}});
 async function navigate(path){
  let pending;
  listeners.get('fetch')({request:{method:'GET',mode:'navigate',url:scope+path},respondWith:promise=>{pending=promise;}});
  return pending?await pending:undefined;
 }
 assert.equal(await navigate(route+'#offline-bookmark'),'legacy HTML');
 assert.equal(await navigate(canonical+'#offline-bookmark'),'canonical HTML');
 assert.equal(await navigate(route+'?version=1#offline-bookmark'),undefined,'query policy remains unchanged');
 assert.equal(await navigate('docs/#section'),undefined,'technical context remains excluded');
 assert.equal(network,0);
});

test('activation and removal affect only the exact deployment cache namespace',async()=>{
 const path=deployment.basePath,scope=deployment.origin+path;
 const prefix='babylon-academy-offline-v1:'+path+':';
 const current=prefix+'current',obsolete=prefix+'obsolete';
 const untouched=[
  'babylon-academy-offline-v1:'+deployment.legacyBasePath+':previous',
  'babylon-academy-offline-v1:'+path+'docs/:technical',
  'other-app:cache',
 ];
 const storage=new Set([current,obsolete,...untouched]),listeners=new Map();
 let claimed=false;
 const caches={keys:async()=>Array.from(storage),delete:async key=>storage.delete(key)};
 const self={registration:{scope},clients:{claim:async()=>{claimed=true;}},addEventListener:(type,fn)=>listeners.set(type,fn)};
 const RELEASE={version:'current',entries:[],files:0,bytes:0};
 runInNewContext(readFileSync(new URL('../plugins/academy-worker.js',import.meta.url),'utf8'),{RELEASE,self,caches,URL});
 let pending;
 listeners.get('activate')({waitUntil:promise=>{pending=promise;}});await pending;
 assert.equal(claimed,true);
 assert.deepEqual(Array.from(storage).sort(),[current,...untouched].sort());
 let reply;
 listeners.get('message')({data:{type:'REMOVE'},ports:[{postMessage:value=>{reply=value;}}],waitUntil:promise=>{pending=promise;}});
 await pending;
 assert.equal(reply.type,'removed');
 assert.deepEqual(Array.from(storage).sort(),untouched.sort());
});

test('worker serializes cache mutation and explicit update requests across clients',async()=>{
 const listeners=new Map(),scope='https://example.test/course/';
 let deletionResolve,deletionReject,blockedDeletion=true,activationMessages=0;
 const caches={
  delete:()=>blockedDeletion?new Promise((resolve,reject)=>{deletionResolve=resolve;deletionReject=reject;}):Promise.resolve(true),
  has:async()=>false,
 };
 const self={registration:{scope,waiting:{postMessage:message=>{assert.equal(message.type,'ACTIVATE_UPDATE');activationMessages++;}}},addEventListener:(type,fn)=>listeners.set(type,fn)};
 const RELEASE={version:'test',entries:[],files:0,bytes:0};
 runInNewContext(readFileSync(new URL('../plugins/academy-worker.js',import.meta.url),'utf8'),{RELEASE,self,caches,URL});
 function send(type){
  let pending;const replies=[];
  listeners.get('message')({data:{type},ports:[{postMessage:value=>replies.push(value)}],waitUntil:promise=>{pending=promise;}});
  return Promise.resolve(pending).then(()=>replies.at(-1));
 }
 const deletion=send('REMOVE');
 assert.equal((await send('REQUEST_UPDATE')).type,'error');
 assert.equal((await send('DOWNLOAD')).type,'error');
 assert.equal((await send('REMOVE')).type,'error');
 assert.equal(activationMessages,0);
 deletionReject(Error('Storage denied'));
 assert.equal((await deletion).message,'Storage denied');
 const retry=send('REMOVE');deletionResolve(true);
 assert.equal((await retry).type,'removed');
 blockedDeletion=false;
 assert.equal((await send('STATUS')).updateProtocol,2);
 assert.equal((await send('REQUEST_UPDATE')).type,'updating');
 assert.equal(activationMessages,1);
 assert.equal((await send('DOWNLOAD')).type,'error');
 assert.equal((await send('REMOVE')).type,'error');
 assert.equal((await send('REQUEST_UPDATE')).type,'error');
 assert.equal(activationMessages,1);
});

test('failed download discards partial snapshot and a subsequent download can succeed',async()=>{
 const scope='https://example.test/course/',name='babylon-academy-offline-v1:/course/:test';
 const bytes=Buffer.from('fixture'),digest=(await import('node:crypto')).createHash('sha256').update(bytes).digest('hex');
 const {webcrypto}=await import('node:crypto');
 const listeners=new Map(),storage=new Map();
 let corrupt=true;
 const caches={
  has:async key=>storage.has(key),
  delete:async key=>storage.delete(key),
  open:async key=>{
   if(!storage.has(key))storage.set(key,new Map());
   const entries=storage.get(key);
   return {match:async url=>entries.get(url),keys:async()=>Array.from(entries.keys()),put:async(url,response)=>entries.set(url,response)};
  }
 };
 const self={registration:{scope},addEventListener:(type,fn)=>listeners.set(type,fn)};
 const RELEASE={version:'test',entries:[{route:'',hash:digest},{route:'lesson/',hash:digest}],files:2,bytes:bytes.length*2};
 runInNewContext(readFileSync(new URL('../plugins/academy-worker.js',import.meta.url),'utf8'),{RELEASE,self,caches,URL,Response,crypto:webcrypto,fetch:async url=>new Response(corrupt&&url.endsWith('lesson/')?'wrong':bytes)});
 async function send(type){
  let pending;const replies=[];
  listeners.get('message')({data:{type},ports:[{postMessage:value=>replies.push(value)}],waitUntil:promise=>{pending=promise;}});
  await pending;return replies;
 }
 const failed=await send('DOWNLOAD');
 assert.equal(failed.at(-1).type,'error');
 assert.equal(storage.has(name),false);
 assert.equal((await send('STATUS')).at(-1).ready,false);
 corrupt=false;
 const success=await send('DOWNLOAD');
 assert.equal(success.at(-1).type,'complete');
 assert.equal(success.filter(reply=>reply.type==='progress').length,2);
 assert.equal((await send('STATUS')).at(-1).ready,true);
 assert.equal(storage.get(name).size,3);
});
