const cacheName="canette-1.0.2"
const files=['./','index.html','app.js','style.css','archives.js','dessins.js','app.webmanifest','bobine.svg','icon.png','icon192.png','icon.png?v=bobine-2','icon192.png?v=bobine-2','apple-touch-icon.png','apple-touch-icon.png?v=bobine-2','400Regular.woff','700Bold.woff','cabas-A4.pdf','cabas-A3.pdf']
const paths=files.map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('canette-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!paths.includes(e.request.url))return
 e.respondWith(fetch(e.request).then(resp=>{if(!resp.ok)throw Error();return resp}).catch(()=>caches.open(cacheName).then(c=>c.match(e.request))))
})
