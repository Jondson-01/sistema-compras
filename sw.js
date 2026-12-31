const C='compras-v3.1';
const ARQUIVOS=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 // Só arquivos do próprio app: nunca interceptar APIs de IA nem POST
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(resp=>{
  if(resp.ok){const copia=resp.clone();caches.open(C).then(c=>c.put(e.request,copia));}
  return resp;
 }).catch(()=>caches.match('index.html'))));
});
