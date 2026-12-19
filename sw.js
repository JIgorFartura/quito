const V='tudoquitado-v37',CORE=['./','index.html','app.html','privacidade.html','app-contas.webmanifest','icone-quito-180.png','icone-quito-192.png','icone-quito-512.png'];
const chave=u=>{const n=new URL(u).pathname.split('/').pop();return n||'index.html'};
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==='navigate'){const k=chave(r.url);e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(k,c));return res}).catch(()=>caches.match(k).then(m=>m||caches.match('app.html'))));return}
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)));return}
  if(/fonts\.(googleapis|gstatic)\.com$|cdnjs\.cloudflare\.com$/.test(u.host))e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));
});
/* lembretes no celular: o servidor só avisa "tem lembrete"; o texto sai dos dados deste aparelho */
const idbGet=k=>new Promise(r=>{try{const o=indexedDB.open('tq',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onsuccess=()=>{try{const q=o.result.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>{o.result.close();r(q.result)};q.onerror=()=>r(null)}catch(e){r(null)}};o.onerror=()=>r(null)}catch(e){r(null)}});
const idbDel=k=>new Promise(r=>{try{const o=indexedDB.open('tq',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onsuccess=()=>{try{const tx=o.result.transaction('kv','readwrite');tx.objectStore('kv').delete(k);tx.oncomplete=()=>{o.result.close();r()}}catch(e){r()}};o.onerror=()=>r()}catch(e){r()}});
const dStr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const brl=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
async function textoLemb(){
  const t=await idbGet('teste');if(t&&Date.now()-t<5*60000){await idbDel('teste');return{title:'Lembretes ativados',body:'É assim que o Tudo Quitado vai te avisar das contas.'}}
  const l=await idbGet('lemb'),it=(l&&l.itens)||[],h=new Date(),hj=dStr(h),am=dStr(new Date(h.getFullYear(),h.getMonth(),h.getDate()+1));
  const H=it.filter(x=>x.d===hj),A=it.filter(x=>x.d===am),lista=xs=>xs.slice(0,3).map(x=>x.t+' '+brl(x.v)).join(' · ')+(xs.length>3?' e mais '+(xs.length-3):'');
  if(H.length)return{title:H.length===1?H[0].t+' vence hoje':H.length+' contas vencem hoje',body:lista(H)+(A.length?'. Amanhã: '+A.length+(A.length===1?' conta':' contas'):'')};
  if(A.length)return{title:A.length===1?A[0].t+' vence amanhã':A.length+' contas vencem amanhã',body:lista(A)};
  return{title:'Tudo Quitado',body:'Tem conta vencendo. Abra para conferir.'}}
self.addEventListener('push',e=>{e.waitUntil(textoLemb().then(m=>self.registration.showNotification(m.title,{body:m.body,icon:'icone-quito-192.png',badge:'icone-quito-192.png',tag:'tq-lembrete',renotify:true,data:{url:'app.html#avisos'}})))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'app.html',self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.startsWith(self.registration.scope)&&'focus' in c){if('navigate' in c)c.navigate(url).catch(()=>{});return c.focus()}}return clients.openWindow(url)}))});
