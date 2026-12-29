const base=self.registration.scope, name='fl-portfolio-'+base+'-1';
const home=new URL('index.html',base).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name);
 await c.add(new Request(home,{cache:'reload'}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(base))return;
 const path=req.url.slice(base.length).split('?')[0];
 const page=req.mode==='navigate'&&(path===''||path==='index.html');
 if(!page&&!/^(detail\d+\.avif|shot\d+\.(png|jpeg))$/.test(path))return;
 const key=page?home:base+path;
 const hit=caches.open(name).then(c=>c.match(key)).catch(()=>null);
 const remote=(async()=>{
 if(!page&&await hit)return null;
 const response=await fetch(req);
 if(response.status===200&&!response.redirected&&response.headers.get('content-type')?.startsWith(page?'text/html':'image/')){
 const copy=response.clone();
 await caches.open(name).then(c=>c.put(key,copy)).catch(()=>{});
 }
 return response;
 })();
 e.waitUntil(remote.then(()=>{},()=>{}));
 e.respondWith(hit.then(cached=>cached||remote));
});
