'use strict'
const statusLab=document.getElementById('info'),again=document.getElementById('again')
const raw=new URLSearchParams(location.hash.slice(1)).get('k')
function stopHere(text,retry=true){
 statusLab.textContent=text
 document.getElementById('bar').hidden=true
 again.hidden=!retry
}
again.onclick=()=>location.reload()
async function entry(){
 if(!raw || !/^[A-Za-z0-9_-]{43}$/.test(raw))return stopHere('Per vedere questa anteprima apri il link completo che hai ricevuto in chat.',false)
 if(!('serviceWorker' in navigator)||!self.crypto?.subtle||!self.indexedDB||!self.DecompressionStream)
  return stopHere('Apri il link completo in Safari o Chrome aggiornato, fuori dall’anteprima della chat.',false)
 const bytes=Uint8Array.from(atob(raw.replaceAll('-','+').replaceAll('_','/')+'='),v=>v.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',bytes,{name:'AES-GCM'},false,['decrypt'])
 try{await contents(key)}catch(e){
  if(e.name==='OperationError')return stopHere('Il link è incompleto o non è più valido. Riapri quello originale dalla chat.',false)
  throw e
 }
 const reg=await navigator.serviceWorker.register(new URL('sw.js',labBase),{scope:labPath.href,updateViaCache:'none'})
 const started=reg.installing||reg.waiting||reg.active
 if(started.state!=='activated')await new Promise((ok,fail)=>{
  const timer=setTimeout(fail,18000)
  function check(){
   if(!['activated','redundant'].includes(started.state))return
   clearTimeout(timer)
   started.removeEventListener('statechange',check)
   if(started.state==='activated')ok();else fail()
  }
  started.addEventListener('statechange',check)
  check()
 })
 await access({key,until:Date.now()+labHours})
 const test=await access()
 if(!test)throw Error('Accesso')
 location.replace(new URL('index.html',labPath).href)
}
entry().catch(()=>stopHere('Non riesco ad aprire il corso. Controlla la connessione e riprova dal link completo in Safari o Chrome.'))
