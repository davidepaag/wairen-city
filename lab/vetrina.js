'use strict'
;(()=>{
const q=s=>document.querySelector(s),each=s=>Array.from(document.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const refresh=[]
for(const shelf of each('.works14')){
 const rail=shelf.querySelector('.rail'),arrows=shelf.querySelector('.arr'),buttons=arrows.querySelectorAll('button')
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
resize()
const choices = each('[data-sample]')
for(const btn of choices)btn.addEventListener('click',()=>{
 for(const b of choices){
   const selected=b===btn
   b.setAttribute('aria-pressed',String(selected))
   document.getElementById(b.dataset.sample).hidden=!selected
 }
})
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
const idx=document.getElementById('indice15')
for(const jump of idx.querySelectorAll('a[href^="#"]'))jump.addEventListener('click',e=>{
 e.preventDefault()
 const dest=document.getElementById(jump.hash.slice(1))
 idx.close()
 dest.setAttribute('tabindex','-1')
 dest.focus({preventScroll:true})
 dest.scrollIntoView({block:'start'})
})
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
 const supports=typeof document.querySelector('#request8').showModal==='function'
 for(const launch of document.querySelectorAll('[data-panel]')){
  const panel=document.getElementById(launch.dataset.panel)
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

;
'use strict'
;(()=>{
 const labels=["Se puoi immaginarlo, puoi farlo.","Se puoi immaginarlo, puoi farlo. Ti basta capire la logica e sapere come collegare gli strumenti.","Se puoi immaginarlo, puoi farlo. Ti basta capire la logica e sapere come collegare gli strumenti. Immagina il tuo video. Cosa vuoi che faccia chi lo guarda?","Parti dal risultato. Vuoi farti conoscere? Da una sola idea ricavi un Reel, un carosello e tre Storie.","Domanda per te. Dopo il Reel, dove porti chi ti guarda?","Domanda per te. Dopo il Reel, dove porti chi ti guarda? Sul tuo sito. Lì scopre cosa offri e ti scrive.","Domanda per te. Dopo il Reel, dove porti chi ti guarda? Sul tuo sito. Lì scopre cosa offri e ti scrive. Colleghi il modulo all’app. I contatti si salvano in automatico.","Una skill è il tuo metodo scritto per l’IA. Lo modifichi e lo riusi quando vuoi.","I tuoi assistenti IA seguono le tue regole. Uno scrive nel tuo stile, l’altro monta il video.","I tuoi assistenti IA seguono le tue regole. Uno scrive nel tuo stile, l’altro monta il video. E tu, cosa vorresti costruire per primo?"]
 const by=id=>document.getElementById(id), player=by('stories17'), scene=by('scene17'), next=by('next17'), prev=by('back17')
 const pause=by('pause17'), number=by('count17'), ticks=player.querySelector('.ticks17'), end=player.querySelector('.sEnd17')
 const start=document.querySelector('[data-panel="stories17"]'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const src=i=>'storie/'+String(i+1).padStart(2,'0')+'.jpg'
 if(typeof player.showModal!=='function'){start.hidden=true;return}
 const bars=labels.map(()=>ticks.appendChild(document.createElement('span')).appendChild(document.createElement('i')))
 const last=labels.length-1
 let index=0, elapsed=0, timer=0, paused=false, ready=false, began=0, x=null, y=0, dragged=false, preload=null
 const duration=()=>Math.max(5500,labels[index].split(/\s+/).length*365+1000)
 function setBar(){bars[index].style.transform='scaleX('+Math.min(1,elapsed/duration())+')'}
 function halt(){
  if(timer){elapsed+=performance.now()-began;clearTimeout(timer);timer=0}
  bars[index].style.transition='none';setBar()
 }
 function animate(){
   if(paused||!ready||!player.open||document.hidden||index===last||timer)return
   const ms=Math.max(50,duration()-elapsed), fill=bars[index]
   fill.getBoundingClientRect()
   fill.style.transition='transform '+ms+'ms linear';fill.style.transform='scaleX(1)'
   began=performance.now()
   timer=setTimeout(()=>{timer=0;if(player.open)go(index+1)},ms)
 }
 function controls(){
   pause.hidden=index===last
   pause.setAttribute('aria-label',paused?'Riprendi':'Pausa')
   pause.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+(paused?'<path d="M7 4 20 12 7 20Z" fill="currentColor"/>':'<path d="M8 5v14M16 5v14" stroke-width="4"/>')+'</svg>'
 }
 function go(i){
   if(i<0||i>last)return
   halt()
   index=i;elapsed=0;ready=false
   bars.forEach((b,k)=>{b.style.transition='none';b.style.transform='scaleX('+(k<i||i===last?1:0)+')'})
   number.textContent=(i+1)+' / '+labels.length
   prev.disabled=i===0;next.disabled=i===last;end.hidden=i!==last
   controls()
   by('sError17').hidden=true
   scene.style.visibility='hidden'
   scene.alt=labels[i]
   scene.onload=()=>{
     if(i!==index||!player.open)return
     ready=true;scene.style.visibility='visible'
     if(i<last){preload=new Image();preload.src=src(i+1)}
     animate()
   }
   scene.onerror=()=>{by('sError17').hidden=false}
   scene.src=src(i)
 }
 start.addEventListener('click',()=>{if(!player.open)return;paused=reduced.matches;dragged=false;go(0)})
 pause.onclick=()=>{paused=!paused;controls();if(paused)halt();else animate()}
 prev.onclick=e=>{if(!dragged||e.detail===0)go(index-1)}
 next.onclick=e=>{if(!dragged||e.detail===0)go(index+1)}
 player.addEventListener('pointerdown',e=>{
   dragged=false
   if(e.target.closest('.sBar17,.sEnd17'))return
   x=e.clientX;y=e.clientY
 })
 player.addEventListener('pointerup',e=>{
   if(x===null)return
   const dx=e.clientX-x,dy=e.clientY-y
   x=null
   if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)){
     dragged=true;go(index+(dx<0?1:-1))
   }
 })
 player.addEventListener('pointercancel',()=>{x=null})
 player.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'){e.preventDefault();go(index-1)}
  if(e.key==='ArrowRight'){e.preventDefault();go(index+1)}
 })
 document.addEventListener('visibilitychange',()=>{if(player.open)document.hidden?halt():animate()})
 player.addEventListener('close',()=>{halt();ready=false;x=null;scene.onload=null;scene.onerror=null;scene.removeAttribute('src');preload=null})
 if(location.hash==='#storie')start.click()
})()
