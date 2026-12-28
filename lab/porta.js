'use strict'
const labBase=new URL('./',self.location.href)
const labPath=new URL('corso/',labBase)
const labHours=12*60*60*1000
const labId='wl-preview-037'
function access(save){
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open(labId,1)
  r.onupgradeneeded=()=>r.result.createObjectStore('accesso')
  r.onerror=()=>reject(r.error)
  r.onsuccess=()=>{
   const db=r.result
   const tx=db.transaction('accesso','readwrite'), store=tx.objectStore('accesso')
   let out=null
   tx.oncomplete=()=>{db.close();resolve(out)}
   tx.onabort=()=>{db.close();reject(tx.error)}
   if(save)store.put(save,'visita')
   else{
    const q=store.get('visita')
    q.onsuccess=()=>{
     if(q.result?.until>Date.now())out=q.result
     else if(q.result)store.delete('visita')
    }
   }
  }
 })
}
async function readPart(key,name,fresh=false){
 const r=await fetch(new URL('d/'+name+'.bin',labBase),{credentials:'omit',referrerPolicy:'no-referrer',cache:fresh?'reload':'force-cache'})
 if(!r.ok)throw Error('Rete '+r.status)
 const b=new Uint8Array(await r.arrayBuffer())
 return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode(name)},key,b.subarray(12))
}
async function contents(key){
 const data=await readPart(key,'indice',true)
 return JSON.parse(new TextDecoder().decode(data))
}
