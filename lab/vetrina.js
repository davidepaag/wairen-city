'use strict'
;(()=>{
const q=s=>document.querySelector(s),each=s=>Array.from(document.querySelectorAll(s))
const dialog=q('#contents'), search=q('#query')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const refresh=[]
for(const shelf of each('.shelf,.feature,.projects,#dotazione')){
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
const box=document.querySelector('#showcase'),slot=box.querySelector('#demo7')
if(!box.showModal)return
const root=document.documentElement
function clear(){
 const v=slot.querySelector('video')
 if(v){v.pause();v.removeAttribute('src');v.load()}
 slot.replaceChildren()
}
box.querySelector('.close7').onclick=()=>box.close()
box.addEventListener('click',e=>{
 if(e.target!==box)return
 const {left,right,top,bottom}=box.getBoundingClientRect()
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)box.close()
})
box.onclose=()=>{if(!box.open){clear();if(!document.querySelector('dialog[open]'))root.classList.remove('modal')}}
function show(id){
 clear()
 slot.append(document.querySelector('#demo-'+id).content.cloneNode(true))
 const q=s=>slot.querySelector(s),list=s=>[...slot.querySelectorAll(s)],note=q('.feedback7')
 const say=msg=>{note.textContent=msg}
 if(id==='crm'){
  for(const b of list('[data-done]'))b.onclick=()=>{
   const yes=b.getAttribute('aria-pressed')!=='true'
   b.setAttribute('aria-pressed',String(yes))
   b.textContent=yes?'Fatto ✓':'Richiamato?'
   const left=list('[data-done][aria-pressed=false]').length
   say(q('[data-state]').textContent=left?left+' da richiamare':'Tutte le richieste sono state gestite.')
  }
 }else if(id==='auto'){
  let n=0
  q('[data-repeat]').onclick=e=>{
   q('[data-sent]').textContent=String(++n)
   q('[data-unique]').textContent=q('[data-reminder]').textContent='1'
   e.currentTarget.textContent='Invia la stessa richiesta'
   say(n===1?'Promemoria creato. Prova a inviare di nuovo.':'Richiesta già presente. Nessun doppione.')
  }
 }else if(id==='software'){
  for(const c of list('input'))c.onchange=()=>{
   const n=list('input:checked').reduce((a,b)=>a+Number(b.value),0)
   say(q('[data-state]').textContent='Totale '+n+' €')
  }
 }else if(id==='sito'){
  let chosen=0
  const services=['Foto del menu','Video del locale']
  const choose=i=>{
   chosen=i
   list('[data-service]').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
  }
  list('[data-service]').forEach((b,i)=>b.onclick=()=>choose(i))
  q('[data-inquire]').onclick=()=>{
   q('[data-landing]').hidden=true
   q('[data-reply]').hidden=false
   q('[data-service-name]').textContent=services[chosen]
   q('[data-task]').textContent='Domani, ore 10 · Richiama il ristorante'
   q('[data-draft]').textContent=chosen?'«Buongiorno, per il video preferite mostrare la cucina o la sala? Vi chiamo domani alle 10.»':'«Buongiorno, quanti piatti volete fotografare per il menu? Vi chiamo domani alle 10.»'
   q('[data-approve]').hidden=false
   say('Scheda creata. Controlla la risposta prima di approvarla.')
   q('[data-approve]').focus({preventScroll:true})
  }
  q('[data-approve]').onclick=()=>{
   q('[data-approve]').hidden=true
   say('Bozza approvata. Il promemoria resta attivo. Nessun messaggio inviato.')
   q('[data-again]').focus({preventScroll:true})
  }
  q('[data-again]').onclick=()=>{
   q('[data-landing]').hidden=false
   q('[data-reply]').hidden=true
   say('')
   list('[data-service]')[chosen].focus({preventScroll:true})
  }
 }else if(id==='team'){
  const tone=n=>{
   list('[data-tone]').forEach((e,i)=>e.setAttribute('aria-pressed',String(n===i)))
   q('[data-story]').textContent=n?'Studio A · 160 € + 50 € per la Storia. Studio B · 180 € con Storia inclusa.':'Studio A · 160 €. Studio B · 180 €. Entrambi consegnano la locandina pronta per la stampa.'
   q('[data-title]').textContent=n?'Con la Storia conviene B. Spendi 180 € invece di 210 €.':'Per la sola locandina conviene A. Risparmi 20 €.'
   q('[data-page]').textContent=n?'La versione verticale comprende una correzione?':'Entro quale data ricevo il file per la stampa?'
   say(n?'Locandina e Storia':'Solo locandina')
  }
  for(const el of list('[data-tone]'))el.onclick=()=>tone(Number(el.dataset.tone))
  tone(0)
 }else if(id==='social'){
  const variants=[
   ['Reel · apertura','«Il piatto più richiesto sta per sparire dal menu.»','Apri sul piatto finito. Mostra l’ultimo servizio e svela il piatto che lo sostituirà.'],
   ['10 Storie · sondaggio','«Quale dei due terresti in carta?»','Mostra i due piatti in tre Storie ciascuno. Dedicane due al voto e due al risultato.'],
   ['Carosello · 9 pagine','«Cosa cambia nel menu di primavera?»','Una copertina, tre coppie di foto prima e dopo, una pagina con la data e una per prenotare.']
  ]
  const format=n=>{
   list('[data-format]').forEach((e,i)=>e.setAttribute('aria-pressed',String(n===i)))
   const [name,title,idea]=variants[n]
   q('[data-format-name]').textContent=name
   q('[data-idea]').textContent=title
   q('[data-recipe]').textContent=idea
   say(name)
  }
  list('[data-format]').forEach((el,i)=>el.onclick=()=>format(i))
  format(0)
 }
 box.showModal()
 box.scrollTop=0
 root.classList.add('modal')
 const v=q('video')
 if(v){v.muted=id!=='trailer';v.play().catch(()=>{})}
}
for(const el of document.querySelectorAll('[data-demo]')){
 el.hidden=false
 el.onclick=()=>show(el.dataset.demo)
}
document.querySelector('#progetti').hidden=false
window.dispatchEvent(new Event('resize'))
})()

;
;(() => {
  'use strict'
  const section = document.getElementById('risparmio')
  if (!section) return
  const el = name => section.querySelector('#rsp-' + name)
  const choices = [
    ['web','Siti web','Modifica sul PC il codice esportato da Lovable.'],
    ['crm','CRM','Crea una rubrica con lo storico delle richieste.'],
    ['auto','Automazioni','Collega il modulo ai promemoria di richiamata.'],
    ['social','Contenuti social','Prepara Storie e caroselli con un modello riutilizzabile.']
  ]
  // Gli importi dell’esempio sono arbitrari e non rappresentano listini.
  const sample = {crm:'35',auto:'15',keep:'18',once:'90'}
  const formatter = new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'})
  const euros = value => formatter.format(value / 100)
  function cents(raw) {
    let value = raw.trim().replace(/^€\s*|\s*€$/g,'')
    if (!raw.trim()) return 0
    if (/^\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:,\d{1,2})?$/.test(value)) value = value.replace(/\s/g,'')
    if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(value)) value = value.replace(/\./g,'')
    if (!/^(?:\d+|\d*[.,]\d{1,2})$/.test(value)) return null
    const [whole,fraction=''] = value.split(/[.,]/)
    const n = Number(whole)*100 + Number(fraction.padEnd(2,'0'))
    return n <= 99999999 ? n : null
  }
  for (const [name,title,desc] of choices) {
    const row = document.createElement('div')
    row.className = 'rsp-row'
    row.innerHTML = '<label><input type="checkbox" id="rsp-use-'+name+'" autocomplete="off" aria-controls="rsp-'+name+'"><span>'+title+'<span>'+desc+'</span></span></label>'+
      '<span class="rsp-field"><input id="rsp-'+name+'" inputmode="decimal" autocomplete="off" aria-label="'+title+', euro al mese" aria-describedby="rsp-error" placeholder="0,00"><span aria-hidden="true">€</span></span>'
    el('items').append(row)
    const cost = el(name), check = el('use-'+name)
    cost.addEventListener('input',()=>{check.checked = !!cost.value.trim()})
    check.addEventListener('change',()=>{
      if (check.checked && !cost.value.trim()) cost.focus({preventScroll:true})
    })
  }
  let example = false, edited = false
  function calculate() {
    let invalid = false, incomplete = false, current = 0, touched = false, active = false
    const amount = (id,use=true) => {
      const field = el(id)
      const n = use ? cents(field.value) : 0
      field.setAttribute('aria-invalid',String(n === null))
      if (field.value.trim()) touched = true
      if (n === null) invalid = true
      return n || 0
    }
    for (const [name] of choices) {
      const checked = el('use-'+name).checked
      active = active || checked
      if (checked && !el(name).value.trim()) incomplete = true
      current += amount(name,checked)
    }
    const keep = amount('keep'), once = amount('once')
    const before = current*12, after = keep*12+once, difference = before-after
    const ready = active && !invalid && !incomplete
    el('example').hidden = active || touched
    el('reset').hidden = !el('example').hidden
    el('error').hidden = !invalid
    el('error').textContent = invalid ? 'Inserisci importi da 0 a 999.999,99 € con al massimo due decimali.' : ''
    el('mode').textContent = example ? (edited ? 'Esempio modificato · importi ipotetici' : 'Esempio · importi ipotetici') : 'La tua simulazione'
    el('label').textContent = !ready || difference > 0 ? 'Risparmio nel primo anno' : difference < 0 ? 'Spesa in più nel primo anno' : 'Stessa spesa nel primo anno'
    el('year').textContent = ready ? euros(Math.abs(difference)) : '—'
    el('month').textContent = !ready ? (invalid ? 'Controlla gli importi evidenziati.' : incomplete ? 'Indica la spesa di ogni voce selezionata.' : 'Seleziona una voce o prova l’esempio.') :
      (difference ? euros(Math.abs(difference)/12)+(difference>0 ? ' in meno' : ' in più')+' al mese in media, avvio incluso.' : 'I due costi si equivalgono su 12 mesi.')
    const delta=current-keep
    const months=delta>0?Math.ceil(once/delta):0
    el('payback').textContent=!ready||!once?'':delta<=0?'Con questi costi non recuperi la spesa iniziale.':months===1?'Recuperi la spesa iniziale entro un mese.':'Recuperi la spesa iniziale in '+months+' mesi, a costi costanti.'
    el('before').textContent = ready ? euros(before) : '—'
    el('after').textContent = ready ? euros(after) : '—'
    const max = Math.max(1,before,after)
    section.querySelectorAll('.rsp-compare i').forEach((bar,i)=>{
      bar.style.width = (ready ? 100*[before,after][i]/max : 0)+'%'
    })
  }
  function load(values) {
    example = values === sample
    edited = false
    for (const [name] of choices) el('use-'+name).checked = name in values
    for (const field of section.querySelectorAll('input[inputmode]')) field.value = values[field.id.slice(4)] || ''
    calculate()
  }
  el('example').addEventListener('click',()=>{load(sample); el('reset').focus({preventScroll:true})})
  el('reset').addEventListener('click',()=>{load({}); el('example').focus({preventScroll:true})})
  section.addEventListener('input',()=>{edited=true; calculate()})
  el('review').addEventListener('click',()=>{
    const invalid=section.querySelector('input[aria-invalid=true]')
    const dest=invalid || section.querySelector('.rsp-result')
    dest.focus({preventScroll:true})
    dest.scrollIntoView({block:invalid?'center':'start',behavior:'instant'})
  })
  load(sample)
  section.hidden = false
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
 const v=document.querySelector('#showcase video')
 if(v)v.pause()
 const topic=params.get('utm_content')
 last=origin+'/modulo-lab.html'+(topic?'#tema='+encodeURIComponent(topic):'')
 onOpen(request)
 start()
})
})()
