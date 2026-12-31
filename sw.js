// Thalasseri Vaa: what the phone has fetched once it keeps, so that the next visit starts at once.
// The page itself always comes from the net. When its build number is a new one, every file is asked for anew (an unchanged one costs next to nothing);
// with the same number the kept files are used, and looked over in the background once in an hour.
const C='tlv2',root=new URL('./',self.location).pathname,HEAVY=/\.(json|bin|webp|jpg|png|woff2)$|^lib\//,SKIP=/^(go\/|brand\/go-|brand\/share|share\.jpg|app\.webmanifest|world\/)/;let mode=Promise.resolve('net');
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})()));
const meta=async(k,v)=>{const c=await caches.open(C),u=root+'__'+k;if(v===undefined)return(await(await c.match(u))?.text())||'';await c.put(u,new Response(v))};
const mine=u=>{if(u.origin!==self.location.origin||!u.pathname.startsWith(root))return 0;const p=u.pathname.slice(root.length);return u.searchParams.has('v')&&/\.(js|css|webp)$/.test(p)?1:!u.search&&HEAVY.test(p)&&!SKIP.test(p)?2:0};
// a request that gets no answer must not hold up the whole game: ask again, and if need be take the kept one
const net=(u,o={},ms=12000)=>{const a=new AbortController(),t=setTimeout(()=>a.abort(),ms);return fetch(u,{...o,signal:a.signal}).finally(()=>clearTimeout(t))};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.headers.has('range'))return;const u=new URL(q.url);
 if(q.mode==='navigate'){if(u.origin!==self.location.origin)return;e.respondWith(fetch(q.url,{cache:'no-cache',credentials:'same-origin',redirect:'manual'}).then(r=>{const t=r.clone().text();mode=t.then(async t=>{const v=(t.match(/game\.js\?v=(\w+)/)||[])[1];if(!v)return'net';if(await meta('ver')===v)return'keep';await meta('ver',v);const c=await caches.open(C);for(const k of await c.keys()){const x=new URL(k.url).searchParams.get('v');if(x&&x!==v)c.delete(k)}return'new'}).catch(()=>'net');return r}));return}
 if(!mine(u))return;e.respondWith((async()=>{const m=await mode;if(m==='net')return net(u.href);const c=await caches.open(C);if(m==='keep'||mine(u)===1){const h=await c.match(u.href);if(h)return h}const o=m==='new'&&mine(u)===2?{cache:'no-cache'}:{},r=await net(u.href,o).catch(()=>net(u.href,o,20000)).catch(async e=>{const h=await c.match(u.href);if(h)return h;throw e});if(r.status===200)c.put(u.href,r.clone()).catch(()=>{});return r})().catch(()=>fetch(q)))});
self.addEventListener('message',e=>{if(!Array.isArray(e.data?.l))return;e.waitUntil((async()=>{const c=await caches.open(C),now=Date.now();
 for(const s of e.data.l.slice(0,500))try{const u=new URL(s);if(!mine(u)||await c.match(u.href))continue;const r=await fetch(u.href,{cache:'force-cache'});if(r.status===200)await c.put(u.href,r)}catch{}
 if(now-(+await meta('seen')||0)>36e5){await meta('seen',String(now));for(const k of await c.keys())try{const u=new URL(k.url);if(!mine(u))continue;const r=await fetch(u.href,{cache:'no-cache'});if(r.status===200)await c.put(u.href,r);else if(r.status===404)await c.delete(k)}catch{}}})())});
