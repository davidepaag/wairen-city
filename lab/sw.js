'use strict'
// Sostituisce il lettore della vecchia anteprima nelle sole schede del Lab.
const scoped=self.registration.scope,entry=new URL('../',scoped).href
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true})
 await Promise.allSettled(tabs.filter(t=>t.url.startsWith(scoped)).map(t=>t.navigate(entry)))
 try{self.indexedDB.deleteDatabase('wl-preview-037')}catch{}
 await self.registration.unregister()
})()))
self.addEventListener('fetch',e=>{
 if(!e.request.url.startsWith(scoped))return
 e.respondWith(e.request.mode==='navigate'?Response.redirect(entry,302):new Response(null,{status:410,headers:{'Cache-Control':'no-store'}}))
})
