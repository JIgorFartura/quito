const V='tudoquitado-v13',CORE=['./','index.html','app.html','privacidade.html','app-contas.webmanifest','icone-quito-180.png','icone-quito-192.png','icone-quito-512.png'];
const chave=u=>{const n=new URL(u).pathname.split('/').pop();return n||'index.html'};
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==='navigate'){const k=chave(r.url);e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(k,c));return res}).catch(()=>caches.match(k).then(m=>m||caches.match('app.html'))));return}
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)));return}
  if(/fonts\.(googleapis|gstatic)\.com$|cdnjs\.cloudflare\.com$/.test(u.host))e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));
});
