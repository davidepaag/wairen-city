'use strict'
;(()=>{
 if(/^#k=/i.test(location.hash))history.replaceState(null,'',location.pathname+location.search)
 const scope=new URL('./corso/',location.href).href
 try{indexedDB.deleteDatabase('wl-preview-037')}catch{}
 if(!('serviceWorker' in navigator))return
 navigator.serviceWorker.getRegistration(scope).then(async r=>{
  if(!r||r.scope!==scope)return
  try{await r.update()}catch{await r.unregister()}
 }).catch(()=>{})
})()
