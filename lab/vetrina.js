'use strict'
;(()=>{
const q=s=>document.querySelector(s),each=s=>Array.from(document.querySelectorAll(s))
const dialog=q('#contents'), search=q('#query'), tracks=q('.tracks')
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
function select(n){
 for(const r of each('.shelf'))r.hidden=!!n&&Number(r.dataset.season)!==n
 for(const p of each('[data-intro]'))p.hidden=Number(p.dataset.intro)!==n
 for(const b of each('[data-path]'))b.setAttribute('aria-pressed',String(Number(b.dataset.path)===n))
 for(const a of each('.poster')){if(Number(a.dataset.go)===n)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}
 resize()
}
tracks.hidden=false
for(const b of each('[data-path]'))b.onclick=()=>select(Number(b.dataset.path))
for(const a of each('[data-go]'))a.onclick=e=>{
 e.preventDefault()
 if(dialog.open)dialog.close()
 select(Number(a.dataset.go))
 q('#programma').scrollIntoView({block:'start'})
 q('[data-path="'+a.dataset.go+'"]').focus({preventScroll:true})
}
q('nav a[href="#programma"]').onclick=()=>select(0)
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

q('.brand').onclick=()=>select(0)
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
 dialog.onclose=()=>document.documentElement.classList.remove('modal')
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
   const n=list('input:not(:checked)').reduce((a,b)=>a+Number(b.value),0)
   say(q('[data-state]').textContent=n?n+' secondi da girare':'Tutte le scene sono pronte.')
  }
 }else if(id==='team'){
  const tone=n=>{
   list('[data-tone]').forEach((e,i)=>e.setAttribute('aria-pressed',String(n===i)))
   const title=n?'Oltre la baia':'L’ultima luce'
   q('[data-title]').textContent=title
   q('[data-story]').textContent=n?'Una barca, tre amici e una città ancora da scoprire.':'Da vent’anni il faro è spento. Stanotte ha mandato un segnale.'
   q('[data-page]').textContent=title+'  /  '+(n?'Inizia il viaggio →':'Scopri il segnale →')
   say(n?'Avventura':'Mistero')
  }
  for(const el of list('[data-tone]'))el.onclick=()=>tone(Number(el.dataset.tone))
  tone(0)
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
  load({})
  section.hidden = false
})()
