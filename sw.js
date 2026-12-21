const V='tudoquitado-v39',CORE=['./','index.html','app.html','privacidade.html','app-contas.webmanifest','icone-quito-180.png','icone-quito-192.png','icone-quito-512.png'];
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
  const pg=x=>x&&x.id&&x.ym?x.id+'~'+x.ym:null;
  if(H.length)return{title:H.length===1?H[0].t+' vence hoje':H.length+' contas vencem hoje',body:lista(H)+(A.length?'. Amanhã: '+A.length+(A.length===1?' conta':' contas'):''),pg:H.length===1&&!A.length?pg(H[0]):null};
  if(A.length)return{title:A.length===1?A[0].t+' vence amanhã':A.length+' contas vencem amanhã',body:lista(A),pg:A.length===1?pg(A[0]):null};
  return{title:'Tudo Quitado',body:'Tem conta vencendo. Abra para conferir.'}}
const API='https://tudoquitado-api.joseigorfartura.workers.dev';
/* aviso da família: o servidor manda só quem pagou e o id; o nome e o valor saem dos dados deste aparelho */
async function msgsFam(){try{const sub=await self.registration.pushManager.getSubscription();if(!sub)return[];
  const r=await fetch(API+'/push/msg',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ep:sub.endpoint})});const j=await r.json();return Array.isArray(j.msgs)?j.msgs:[]}catch(e){return[]}}
async function mostrar(){const ms=await msgsFam();
  if(ms.length){const l=await idbGet('lemb'),it=(l&&l.itens)||[];
    return Promise.all(ms.map(m=>{const x=it.find(z=>z.id===m.id&&z.ym===m.ym),q=String(m.quem||'').slice(0,30)||'Alguém da família';
      return self.registration.showNotification(x?q+' pagou '+x.t:q+' marcou uma conta como paga',{body:x?brl(x.v)+' · já está como paga no Tudo Quitado':'Toque para ver as contas.',icon:'icone-quito-192.png',badge:'icone-quito-192.png',tag:'tq-fam-'+m.id+'-'+m.ym,data:{url:'app.html#contas'}})}))}
  const m=await textoLemb(),o={body:m.body,icon:'icone-quito-192.png',badge:'icone-quito-192.png',tag:'tq-lembrete',renotify:true,data:{url:'app.html#avisos'}};
  if(m.pg){o.data={url:'app.html#pagar='+m.pg,pg:m.pg};o.actions=[{action:'pago',title:'Paguei'},{action:'ver',title:'Ver contas'}]}
  return self.registration.showNotification(m.title,o)}
self.addEventListener('push',e=>{e.waitUntil(mostrar())});
self.addEventListener('notificationclick',e=>{e.notification.close();const dt=e.notification.data||{};let u=dt.url||'app.html';if(dt.pg&&e.action==='pago')u='app.html#pagar='+dt.pg+'~ok';else if(e.action==='ver')u='app.html#avisos';const url=new URL(u,self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.startsWith(self.registration.scope)&&'focus' in c){if('navigate' in c)c.navigate(url).catch(()=>{});return c.focus()}}return clients.openWindow(url)}))});
