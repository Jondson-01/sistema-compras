const C='compras-v4.4';
const ARQUIVOS=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 // Só arquivos do próprio app: nunca interceptar APIs (IA/Firebase) nem POST
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 const ehHTML=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
 if(ehHTML){
  // HTML: rede primeiro (atualização chega ao app instalado), cache é o offline
  e.respondWith(fetch(e.request).then(resp=>{
   if(resp.ok){const copia=resp.clone();caches.open(C).then(c=>c.put('index.html',copia));return resp;}
   return caches.match('index.html').then(c=>c||resp);
  }).catch(()=>caches.match('index.html')));
  return;
 }
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(resp=>{
  if(resp.ok){const copia=resp.clone();caches.open(C).then(c=>c.put(e.request,copia));}
  return resp;
 }).catch(()=>caches.match('index.html'))));
});
