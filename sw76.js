/* V76 — Service worker des notifications iPhone.
   Volontairement SANS gestion du cache (pas d'écouteur fetch) : il ne peut pas
   servir une ancienne version de l'app ni toucher aux données enregistrées. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let m={};try{m=e.data?e.data.json():{}}catch{m={body:e.data?.text()}}
  const title=String(m.title||'APS Study').slice(0,80),body=String(m.body||'').slice(0,240);
  e.waitUntil(self.registration.showNotification(title,{body,tag:String(m.tag||m.key||'aps'),icon:'./icon76-192.png',badge:'./icon76-192.png',data:{url:String(m.url||'./')}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL(e.notification.data?.url||'./',self.registration.scope);
  if(url.origin!==self.location.origin)return;
  e.waitUntil((async()=>{
    const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of all){if(c.url.startsWith(self.registration.scope)){await c.focus();c.postMessage({aps76:'open',url:url.href});return}}
    await self.clients.openWindow(url.href);
  })());
});
