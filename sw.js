/* Keeps a copy of the game on the device, so that it opens without internet.
   Online, it always asks the site for the newest version first. */
const PREFIX='listening-dragon-',CACHE=PREFIX+'69227a1314';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Other sites of the same GitHub user share this storage, so only remove this game's old copies.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PREFIX)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const page=r.mode==='navigate';
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),kept=()=>c.match(page?'./':r,{ignoreSearch:true}),stop=new AbortController(),t=setTimeout(()=>stop.abort(),4000);
    try{
      const a=await fetch(page?r.url:r,{cache:'no-cache',signal:stop.signal});
      if(a.ok){const home=page&&[self.registration.scope,self.registration.scope+'index.html'].includes(r.url.split(/[?#]/)[0]);if(home)e.waitUntil(c.put('./',a.clone()));return a}
      return await kept()||a;
    }catch(x){return await kept()||Response.error()}finally{clearTimeout(t)}
  })());
});
