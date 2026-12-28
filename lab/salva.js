'use strict'
;(()=>{
 const active=new WeakSet()
 const zone=new URL('./',document.currentScript.src).href+'corso/'
 async function copy(href){
  const pipe=new MessageChannel()
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{pipe.port1.close();reject(Error('timeout'))},120000)
   pipe.port1.onmessage=e=>{
    clearTimeout(timer);pipe.port1.close()
    if(e.data instanceof Blob)resolve(e.data)
    else reject(Error('file'))
   }
   navigator.serviceWorker.controller.postMessage({file:href},[pipe.port2])
  })
 }
 document.addEventListener('click',async e=>{
  const a=e.target.closest?.('a[download]')
  if(!a||e.defaultPrevented||!a.href.startsWith(zone))return
  e.preventDefault()
  if(active.has(a))return
  active.add(a)
  const file=a.download||decodeURIComponent(new URL(a.href).pathname.split('/').pop())
  a.setAttribute('aria-busy','true')
  const note=document.createElement('span')
  note.setAttribute('role','status');note.textContent=' Preparo il file…';a.after(note)
  try{
   const blob=await copy(a.href)
   const link=document.createElement('a')
   link.download=file;link.href=URL.createObjectURL(blob);document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(link.href),90000)
   note.remove()
  }catch{
   note.textContent=' Download interrotto. Controlla la connessione e riprova.'
   setTimeout(()=>note.remove(),10000)
  }finally{a.removeAttribute('aria-busy');active.delete(a)}
 })
})()
