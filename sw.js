// Luu san vo web tren may de mo lai la hien ngay. Khong bao gio luu du lieu tai khoan hay video.
const K='web-3',HOME=new URL('./',self.location).pathname;
const sach=async r=>r.redirected?new Response(await r.blob(),{status:r.status,headers:r.headers}):r;
const dung=(r,u)=>r&&r.ok&&(/\.html|\/$/.test(u.pathname)||!/text\/html/.test(r.headers.get('content-type')||'')||!/\.\w+$/.test(u.pathname));
async function cat(c,u,r){await c.put(u.href,await sach(r));
  for(const q of await c.keys()){const x=new URL(q.url);if(x.pathname===u.pathname&&x.search!==u.search)await c.delete(q)}}
// Lay trang moi; chi doi sang ban moi khi moi tep cua no da tai xong
async function moi(c,cu){
  const r=await fetch(HOME,{cache:'no-cache'});if(!r.ok)return;const t=await r.text();
  if(!t.includes('id="app"')||t===cu)return;
  const ds=[...t.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css|png|webmanifest)\?v=\w+)"/g)].map(m=>new URL(m[1],self.location));
  const g=[];for(const u of ds){if(await c.match(u.href))continue;const a=await fetch(u.href);if(!dung(a,u))return;g.push([u,a])}
  for(const[u,a]of g)await c.put(u.href,await sach(a));
  await c.put(HOME,new Response(t,{headers:{'content-type':'text/html; charset=utf-8'}}));
  const giu=new Set(ds.map(u=>u.href)),ten=new Set(ds.map(u=>u.pathname));
  for(const q of await c.keys())if(ten.has(new URL(q.url).pathname)&&!giu.has(q.url))await c.delete(q);
  if(cu)for(const w of await self.clients.matchAll())w.postMessage('ban-moi')}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(K).then(c=>moi(c,null)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==K&&k.startsWith('web-'))await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==self.location.origin||q.headers.has('range'))return;
  if(q.mode==='navigate'&&u.pathname===HOME){
    e.respondWith((async()=>{const c=await caches.open(K),h=await c.match(HOME);if(!h){e.waitUntil(moi(c,null).catch(()=>{}));return fetch(q)}
      const t=await h.clone().text();e.waitUntil(moi(c,t).catch(()=>{}));return h})());return}
  const phong=u.pathname.endsWith('.woff2');if(!phong&&!/^\?v=\w+$/.test(u.search))return;
  e.respondWith((async()=>{const c=await caches.open(K),h=await c.match(u.href),cfg=u.pathname.endsWith('/config.js');
    const lay=async()=>{const r=await fetch(q);if(r.type!=='opaqueredirect'&&dung(r,u))await cat(c,u,r.clone());return r};
    if(h){if(cfg)e.waitUntil(fetch(u.href,{cache:'no-cache'}).then(r=>dung(r,u)?c.put(u.href,r):0).catch(()=>{}));return h}
    return lay()})())});

// Trang mo lau thi thinh thoang hoi xem co ban moi khong
self.addEventListener('message',e=>{if(e.data==='xem')e.waitUntil((async()=>{const c=await caches.open(K),h=await c.match(HOME);await moi(c,h?await h.text():null)})().catch(()=>{}))});

// ===== Thong bao day ve may =====
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){}e.waitUntil((async()=>{
  // dang mo web ngay truoc mat thi web tu bao, khong hien them (tru luc gui thu)
  if(!d.f){const w=await self.clients.matchAll({type:'window',includeUncontrolled:true});if(w.some(c=>c.visibilityState==='visible'&&c.focused))return}
  await self.registration.showNotification(String(d.t||'Đặt lịch học').slice(0,100),{body:String(d.b||'').slice(0,240),icon:'icon-192.png?v=32',badge:'thong-bao.png',tag:d.g||undefined,renotify:!!d.g,vibrate:[120,60,120],data:{u:String(d.u||'')}})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=/^[\w:-]{1,60}$/.test(e.notification.data?.u||'')?e.notification.data.u:'home';e.waitUntil((async()=>{
  const w=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>new URL(c.url).pathname===HOME);
  if(w.length){const c=w.find(x=>x.focused)||w[0];c.postMessage({mo:u});try{await c.focus();return}catch(_){}}
  await self.clients.openWindow(HOME+'#mo='+u)})())});
