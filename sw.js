/* 작업일보를 인터넷이 없어도 열기 위한 파일.
   앱을 열 때 인터넷이 되면 언제나 최신 파일을 받고 한 벌을 휴대폰에 둔다. 안 되거나 5초 넘게 늦으면 둔 것으로 연다.
   적은 기록은 여기 들어 있지 않다(휴대폰 저장소에 따로 있다). 여는 화면과 아이콘 말고는 아무것도 건드리지 않는다 */
const BOX='worklog-app-1',HOME=new URL('./',self.location).href,ICO=['manifest.json','icon-192.png','icon-512.png'].map(f=>HOME+f);
const isApp=u=>u.origin+u.pathname===HOME||u.origin+u.pathname===HOME+'index.html';
/* 통째로 잘 받은 앱 파일만 둔다. 잘린 것이나 다른 화면(와이파이 로그인 화면 따위)은 두지 않는다 */
const keep=async r=>{const t=await r.text();if(!/const VER='/.test(t)||!/<\/html>\s*$/.test(t))return;const b=await caches.open(BOX);await b.put(HOME,new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}))};
const load=()=>fetch(HOME,{cache:'no-cache'});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{try{const r=await load();if(r.ok)await keep(r)}catch(x){}const b=await caches.open(BOX);await Promise.all(ICO.map(u=>b.add(u).catch(()=>{})))})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('worklog-app-')&&k!==BOX)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(q.mode==='navigate'&&isApp(u)){const net=load(),save=net.then(r=>r.ok?keep(r.clone()):0).catch(()=>{});e.waitUntil(save);
  e.respondWith((async()=>{const old=await caches.open(BOX).then(b=>b.match(HOME)).catch(()=>undefined);if(!old)return net;
   const late=new Promise(f=>setTimeout(()=>f(null),5000));const r=await Promise.race([net.catch(()=>null),late]);return r&&r.ok?r:old})());return}
 if(ICO.includes(u.origin+u.pathname))e.respondWith(fetch(q).catch(async()=>await(await caches.open(BOX)).match(u.origin+u.pathname)||Response.error()))});
