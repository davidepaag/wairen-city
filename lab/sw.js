// Lab 04.3 - indice per argomento, indice aggiornato per le sessioni aperte
'use strict'
importScripts('./porta.js')
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(clients.claim()))
let current=null,pending=null
async function state(){
 if(current && current.until>Date.now())return current
 if(!pending)pending=(async()=>{
  const session=await access()
  if(!session)return null
  const list=await contents(session.key)
  current={...session,list}
  return current
 })().finally(()=>{pending=null})
 return pending
}
function partial(range,n){
 const m=/^bytes=(\d*)-(\d*)$/.exec(range)
 if(!m||(!m[1]&&!m[2]))return null
 const a=m[1]?Number(m[1]):Math.max(0,n-Number(m[2]))
 const b=m[2]&&m[1]?Math.min(n-1,Number(m[2])):n-1
 return a<=b&&a<n?[a,b]:null
}
async function deliver(req,download=false){
 const url=new URL(req.url)
 let file=decodeURIComponent(url.pathname.slice(labPath.pathname.length))
 if(!file||file.endsWith('/'))file+='index.html'
 const active=await state()
 if(!active)return req.mode==='navigate'?Response.redirect(labBase.href,302):new Response('',{status:403})
 const {list,key}=active
 if(!Object.hasOwn(list,file))return new Response('',{status:404})
 const {n,parts,mime,gz,chunk}=list[file]
 const headers=new Headers({'Content-Type':mime,'Cache-Control':'no-store, private','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow, noarchive'})
 const range=req.headers.get('range')
 const limits=range?partial(range,n):[0,n-1]
 if(!limits)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}})
 const [a,b]=limits
 if(range)headers.set('Content-Range','bytes '+a+'-'+b+'/'+n)
 headers.set('Content-Length',String(b-a+1))
 const info={status:range?206:200,headers}
 if(req.method==='HEAD')return new Response(null,info)
 if(parts.length===1){
  let buf=await readPart(key,parts[0])
  if(gz)buf=await new Response(new Response(buf).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  if(!download&&!range&&/^(?:(?:collegamenti|lezioni|percorso|server|workshop)\/)?index\.html$/.test(file)){
   const page=new TextDecoder().decode(buf).replace(/<\/head>/i,'<script defer src="'+(file==='index.html'?'../':'../../')+'salva.js"></script></head>')
   headers.delete('Content-Length')
   return new Response(page,info)
  }
  return new Response(new Uint8Array(buf,a,b-a+1),info)
 }
 let first=Math.floor(a/chunk),last=Math.floor(b/chunk),done=false
 const body=new ReadableStream({
  async pull(c){
   const i=first++, offset=i*chunk
   const data=await readPart(key,parts[i])
   if(done)return
   const from=Math.max(a-offset,0),to=Math.min(b+1-offset,data.byteLength)
   c.enqueue(new Uint8Array(data,from,to-from))
   if(i===last)c.close()
  },
  cancel(){done=true}
 })
 return new Response(body,info)
}
self.addEventListener('fetch',e=>{
 const r=e.request
 if(!r.url.startsWith(labPath.href)||!['GET','HEAD'].includes(r.method))return
 e.respondWith(deliver(r).catch(()=>new Response('Connessione interrotta. Riapri il link completo dalla chat.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})))
})
self.addEventListener('message',e=>{
 const href=e.data?.file,port=e.ports[0]
 if(!port||!e.source?.url?.startsWith(labPath.href)||typeof href!=='string'||!new URL(href).href.startsWith(labPath.href))return
 e.waitUntil((async()=>{
  try{
   const response=await deliver(new Request(href),true)
   port.postMessage(response.ok?await response.blob():null)
  }catch{port.postMessage(null)}
 })())
})
