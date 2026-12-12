/* Generated release metadata above this template. Academy only. */
/* global RELEASE */
const scope=new URL(self.registration.scope);
// Retain the historical namespace; the exact scope pathname isolates the
// old Pages deployment, the current deployment and other applications.
const prefix='babylon-academy-offline-v1:'+scope.pathname+':';
const cacheName=prefix+RELEASE.version;
const marker=new URL('pwa/offline-complete',scope).href;
const urls=new Map(RELEASE.entries.map(entry=>[new URL(entry.route,scope).href,entry]));
let downloading=false,removing=false,activating=false;
const busy=()=>downloading||removing||activating;
const busyMessage='Дождитесь окончания операции с офлайн-пакетом или обновления.';
let completePromise;
const complete=()=>completePromise??=(async()=>{
  if(!await caches.has(cacheName))return false;
  const cache=await caches.open(cacheName);
  return Boolean(await cache.match(marker))&&(await cache.keys()).length===urls.size+1;
})().catch(()=>false);
const inside=url=>url.origin===scope.origin&&url.pathname.startsWith(scope.pathname)&&!url.pathname.startsWith(scope.pathname+'docs/');
self.addEventListener('install',()=>{}); // updates wait until approved or all old clients close
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
async function download(port){
  if(busy()){port.postMessage({type:'error',message:busyMessage});return;}
  downloading=true;
  try{
    if(await complete()){port.postMessage({type:'complete'});return;}
    await caches.delete(cacheName);
    const cache=await caches.open(cacheName);
    let count=0;
    const entries=[...urls];
    // Small batches limit parallel requests and memory. Verify each response against the build.
    for(let i=0;i<entries.length;i+=4){
      const batch=await Promise.allSettled(entries.slice(i,i+4).map(async([url,entry])=>{
        const response=await fetch(url,{cache:'no-store',redirect:'error'});
        if(!response.ok)throw Error('HTTP '+response.status);
        const bytes=await response.clone().arrayBuffer();
        const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
        if(digest!==entry.hash)throw Error('Версия сайта изменилась во время загрузки.');
        await cache.put(url,response);
        port.postMessage({type:'progress',done:++count,total:urls.size});
      }));
      const failed=batch.find(result=>result.status==='rejected');
      if(failed)throw failed.reason;
    }
    await cache.put(marker,new Response('complete'));
    completePromise=Promise.resolve(true);
    port.postMessage({type:'complete'});
  }catch(error){
    completePromise=undefined;
    await caches.delete(cacheName).catch(()=>{});
    port.postMessage({type:'error',message:error?.message||'Не удалось сохранить офлайн-пакет.'});
  }finally{downloading=false;}
}
self.addEventListener('message',event=>{
  const type=event.data?.type,port=event.ports[0];
  if(type==='ACTIVATE_UPDATE'){event.waitUntil(self.skipWaiting());return;}
  if(!port)return;
  // Revalidate on explicit status requests: Cache Storage may be evicted
  // while this worker remains alive. Do not scan on each resource fetch.
  if(type==='STATUS'&&!busy())completePromise=undefined;
  if(type==='STATUS')event.waitUntil(complete().then(ready=>port.postMessage({type:'status',ready,files:RELEASE.files,bytes:RELEASE.bytes,version:RELEASE.version,updateProtocol:2})));
  if(type==='DOWNLOAD')event.waitUntil(download(port));
  if(type==='REMOVE')event.waitUntil((async()=>{
    if(busy()){port.postMessage({type:'error',message:busyMessage});return;}
    removing=true;
    try{
      await caches.delete(cacheName);
      completePromise=undefined;
      port.postMessage({type:'removed'});
    }catch(error){
      completePromise=undefined;
      port.postMessage({type:'error',message:error?.message||'Не удалось удалить офлайн-пакет.'});
    }finally{removing=false;}
  })());
  // Ask the active worker first. It owns offline operations for all tabs.
  // After handing over to the waiting worker, reject new cache mutations.
  if(type==='REQUEST_UPDATE')event.waitUntil((async()=>{
    if(busy()){port.postMessage({type:'error',message:busyMessage});return;}
    const waiting=self.registration.waiting;
    if(!waiting){port.postMessage({type:'error',message:'Новая версия пока недоступна.'});return;}
    activating=true;
    try{
      waiting.postMessage({type:'ACTIVATE_UPDATE'});
      port.postMessage({type:'updating'});
    }catch(error){
      activating=false;
      port.postMessage({type:'error',message:error?.message||'Не удалось обновить приложение.'});
    }
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  // Never intercept technical docs, other origins, query/version checks or non-GET traffic.
  if(request.method!=='GET'||!inside(url)||url.search||url.pathname===scope.pathname+'release-info.json'||url.pathname===scope.pathname+'academy-sw.js'||url.pathname===scope.pathname+'pwa/inventory.json')return;
  // Fragments are client-side navigation state, never part of a cached resource key.
  url.hash='';
  const key=url.href;
  if(!urls.has(key)&&request.mode!=='navigate')return;
  event.respondWith((async()=>{
    if(urls.has(key)&&await complete()){
      const cached=await (await caches.open(cacheName)).match(key);
      if(cached)return cached;
      // A browser may evict resources after the snapshot was marked complete.
      // Never keep reporting a missing snapshot as fully available.
      completePromise=undefined;
      await (await caches.open(cacheName)).delete(marker);
    }
    try{return await fetch(request);}
    catch(error){
      if(request.mode!=='navigate')throw error;
      return new Response('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Нет соединения</title><body style="font:1rem system-ui;background:#111820;color:#e7edf5;padding:2rem"><h1>Нет подключения к интернету</h1><p>Эта страница не сохранена. Подключитесь к сети и загрузите Академию для офлайн-работы на главной странице.</p><a style="color:#6cd9b4" href="'+scope.pathname+'">На главную</a></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
    }
  })());
});
