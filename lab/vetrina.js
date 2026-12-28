'use strict'
;(()=>{
const q=s=>document.querySelector(s),each=s=>Array.from(document.querySelectorAll(s))
const dialog=q('#contents'), search=q('#query')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const refresh=[]
for(const shelf of each('.shelf,.feature,#dotazione,.works14')){
 const rail=shelf.querySelector('.rail,.posters,.pac-rail'),arrows=shelf.querySelector('.arr'),buttons=arrows.querySelectorAll('button')
 const update=()=>{
  arrows.hidden=rail.scrollWidth<=rail.clientWidth+3
  buttons[0].disabled=rail.scrollLeft<3
  buttons[1].disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
  const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft
  rail.scrollBy({left:(i?1:-1)*step*Math.max(1,Math.floor((rail.clientWidth+20)/step)),behavior:reduced.matches?'instant':'smooth'})
 })
 rail.addEventListener('scroll',update,{passive:true})
 refresh.push(update)
}
const resize=()=>requestAnimationFrame(()=>refresh.forEach(fn=>fn()))
window.addEventListener('resize',resize)
document.fonts.ready.then(resize)
const seasonBox=q('#season8')
for(const a of each('[data-go]'))a.onclick=e=>{
 e.preventDefault()
 const n=Number(a.dataset.go)
 const rows=each('.shelf')
 for(const r of rows)r.hidden=Number(r.dataset.season)!==n
 for(const p of each('[data-intro]'))p.hidden=Number(p.dataset.intro)!==n
 q('#season8-t').textContent=q('.poster[data-go="'+n+'"] h3').textContent
 seasonBox.showModal()
 document.documentElement.classList.add('modal')
 for(const row of rows.filter(r=>!r.hidden))row.querySelector('.rail').scrollLeft=0
 seasonBox.scrollTop=0
 resize()
}
const sections=each('nav a').map(link=>[link,q(link.hash)])
const header=q('header')
let queued=false
function scrolled(){
 queued=false
 header.classList.toggle('solid',scrollY>24)
 let current=null
 for(const [link,section] of sections)if(!section.hidden&&section.getBoundingClientRect().top<=Math.max(125,innerHeight*.3))current=link
 for(const [link] of sections) if(link===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scrolled)}},{passive:true})
requestAnimationFrame(scrolled)

const heroCTA=q('.hero .primary')
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{q('header .short').hidden=e.isIntersecting},{rootMargin:'-55px 0px 0px 0px'}).observe(heroCTA)
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const records=each('.entry').map(a=>[a,normalize(a.textContent+' '+a.dataset.terms)])
function filter(){
 const words=normalize(search.value.replace(/\bai\b/gi,'ia')).split(' ').filter(w=>w&&!['a','i','da','di','su','la','il','le','cosa','per','col','in','un','una','con','e','come','fare','creare'].includes(w))
 let count=0
 for(const [el,data] of records){
  el.hidden=!words.every(w=>['ia','app'].includes(w)?data.split(' ').includes(w):data.includes(w))
  if(!el.hidden)count++
 }
 for(const row of each('.group'))row.hidden=!row.querySelector('.entry:not([hidden])')
 q('#seasonNav').hidden=!!words.length
 q('#matches').hidden=!words.length
 q('#matches').textContent=count?count+(count===1?' risultato':' risultati'):'Nessun risultato. Prova con “app”, “video” o “automazioni”.'
 dialog.scrollTop=0
}
if(typeof dialog.showModal==='function'){
 const open=q('[data-index]')
 open.hidden=false
 open.onclick=()=>{search.value='';filter();dialog.showModal();dialog.scrollTop=0;search.focus({preventScroll:true});document.documentElement.classList.add('modal')}
 q('#close').onclick=()=>dialog.close()
 dialog.onclose=()=>!q("dialog[open]")&&document.documentElement.classList.remove('modal')
 dialog.onclick=e=>{
  const b=dialog.getBoundingClientRect()
  if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close()
 }
 search.addEventListener('input',filter)
}
resize()
})()

;
'use strict'
;(()=>{
const html=document.documentElement, request=document.querySelector('#request8')
if(typeof request.showModal!=='function')return
const onOpen=box=>{box.showModal();box.scrollTop=0;html.classList.add('modal')}
for(const b of document.querySelectorAll('[data-panel]')){
 b.onclick=()=>onOpen(document.getElementById(b.dataset.panel))
}
for(const panel of document.querySelectorAll('.panel8')){
 panel.querySelector('[data-exit]').onclick=()=>panel.close()
 panel.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))html.classList.remove('modal')})
 if(panel!==request)panel.onclick=e=>{
  if(e.target!==panel)return
  const box=panel.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close()
 }
}
// Una serie alla volta nella stagione, con tutte le copertine sfogliabili.
for(const row of document.querySelectorAll('#catalog .shelf')){
 const bar=row.querySelector('.bar'),head=bar.firstElementChild
 const b=document.createElement('button')
 b.type='button';b.className='series8'
 b.innerHTML='<small>'+head.querySelector('small').textContent+' &nbsp; · &nbsp; '+row.querySelectorAll('.tile').length+' episodi</small><span>'+head.querySelector('h2').textContent+'</span>'
 const inner=document.createElement('div')
 inner.className='cards8';inner.id='cards-'+row.id
 b.setAttribute('aria-controls',inner.id)
 head.replaceWith(b)
 const arrows=row.querySelector('.arr')
 inner.append(row.querySelector('.rail'))
 if(row.querySelector('.labs'))inner.append(row.querySelector('.labs'))
 inner.append(arrows)
 row.append(inner)
 b.setAttribute('aria-expanded','true')
 b.onclick=()=>{
  const expand=inner.hidden
  inner.hidden=!expand
  b.setAttribute('aria-expanded',String(expand))
  if(expand){
   window.dispatchEvent(new Event('resize'))
   const root=document.getElementById('season8')
   root.scrollTop+=bar.getBoundingClientRect().top-root.querySelector('.head8').getBoundingClientRect().bottom-10
  }
 }
}
for(const b of document.querySelectorAll('[data-go]')){
 b.setAttribute('aria-haspopup','dialog')
 b.addEventListener('click',()=>{
  document.querySelectorAll('#catalog .shelf:not([hidden])').forEach((section,i)=>{
    section.querySelector('.series8').setAttribute('aria-expanded',String(i===0))
    section.querySelector('.cards8').hidden=i!==0
  })
  document.querySelector('#season8').scrollTop=0
  window.dispatchEvent(new Event('resize'))
 })
}
const origin='https://www.wairen.it', host=request.querySelector('#host8'), wait=request.querySelector('.wait8'), retry=request.querySelector('#retry8')
let frame, last, timeout
function stop(){
 clearTimeout(timeout)
 frame=null
 host.replaceChildren()
}
function start(){
 stop()
 wait.hidden=false
 wait.firstElementChild.textContent='Caricamento del modulo…'
 retry.hidden=true
 frame=document.createElement('iframe')
 frame.src=last
 frame.title='La tua richiesta di iscrizione a Wairen Lab'
 frame.referrerPolicy='no-referrer'
 frame.setAttribute('sandbox','allow-scripts allow-forms allow-same-origin')
 frame.hidden=true
 host.append(frame)
 timeout=setTimeout(()=>{
   wait.firstElementChild.textContent='Il modulo tarda ad aprirsi. Controlla la connessione e riprova.'
   retry.hidden=false
 },12000)
}
retry.onclick=start
window.addEventListener('message',ev=>{
 if(!request.open||ev.origin!==origin||!frame||ev.source!==frame.contentWindow)return
 if(ev.data?.type==='wairen-lab-ready'){
  clearTimeout(timeout)
  wait.hidden=true
  frame.hidden=false
 }else if(ev.data?.type==='wairen-lab-close')request.close()
})
request.addEventListener('close',()=>{if(!request.open)stop()})
function mark(a){a.setAttribute('aria-haspopup','dialog')}
document.querySelectorAll('a[href^="https://www.wairen.it/?utm_source=wairen_lab"]').forEach(mark)
for(const t of document.querySelectorAll('template'))t.content.querySelectorAll('a').forEach(mark)
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(!a||a.origin!==origin||a.pathname!=='/'||a.hash!=='#f')return
 const params=new URL(a.href).searchParams
 if(params.get('utm_source')!=='wairen_lab'||params.get('utm_campaign')!=='formazione_ia')return
 e.preventDefault()
 const topic=params.get('utm_content')
 last=origin+'/modulo-lab.html'+(topic?'#tema='+encodeURIComponent(topic):'')
 onOpen(request)
 start()
})
})()

;
'use strict'
;(()=>{
 const city=document.querySelector('#city14')
 const world=document.querySelector('#world14')
 const status=document.querySelector('#cityStatus')
 const full=city.querySelector('.solo14')
 const supports=typeof city.showModal==='function'
 let slow
 function enter(){
  if(!supports){ location.href=full.href;return }
  if(!city.open||world.childElementCount)return
  full.hidden=true
  status.hidden=false
  status.textContent='Caricamento della città…'
  const frame=document.createElement('iframe')
  frame.title='Wairen City · esplorazione libera e tour guidato'
  frame.allow='fullscreen'
  frame.referrerPolicy='no-referrer'
  frame.src=full.href
  frame.onload=()=>{
    if(!frame.isConnected)return
    try{
     const doc=frame.contentDocument
     if(!doc?.getElementById('tour'))throw Error('città')
     clearTimeout(slow)
     status.hidden=true
     doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!doc.fullscreenElement)city.close()})
    }catch{problem()}
  }
  function problem(){
    if(!frame.isConnected)return
    clearTimeout(slow)
    full.hidden=false
    status.textContent='La città tarda ad aprirsi.'
  }
  frame.onerror=problem
  slow=setTimeout(problem,15000)
  world.append(frame)
 }
 city.addEventListener('close',()=>{
  clearTimeout(slow)
  world.replaceChildren()
  full.hidden=true
  status.hidden=true
 })
 full.hidden=true
 for(const launch of document.querySelectorAll('[data-panel]')){
  const panel=document.getElementById(launch.dataset.panel)
  if(panel===city){ launch.addEventListener('click',enter);continue }
  const stage=panel?.querySelector('[data-film]')
  if(!stage||!supports)continue
  launch.addEventListener('click',()=>{
   if(!panel.open)return
   const clip=document.createElement('video')
   clip.setAttribute('aria-label',stage.dataset.caption)
   clip.playsInline=true
   clip.controls=true
   clip.muted=true
   clip.poster='media/'+stage.dataset.poster
   clip.src='media/'+stage.dataset.film+'.mp4'
   const error=document.createElement('p')
   error.hidden=true
   error.textContent='Il video non è disponibile. Chiudi e riapri per riprovare.'
   clip.onerror=()=>{if(clip.isConnected)error.hidden=false}
   stage.replaceChildren(clip,error)
   clip.play().catch(()=>{})
  })
  panel.addEventListener('close',()=>{
   const clip=stage.querySelector('video')
   stage.replaceChildren()
   if(clip){clip.onerror=null;clip.pause();clip.removeAttribute('src');clip.load()}
  })
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('a[href^="https://www.wairen.it/"]'))for(const v of document.querySelectorAll('video'))v.pause()
 })
})()
