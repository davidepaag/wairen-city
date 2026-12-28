'use strict'
;(()=>{
const q=s=>document.querySelector(s),each=s=>Array.from(document.querySelectorAll(s))
const dialog=q('#contents'), search=q('#query'), tracks=q('.tracks')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const refresh=[]
for(const shelf of each('.shelf,.feature')){
 const rail=shelf.querySelector('.rail,.posters'),arrows=shelf.querySelector('.arr'),buttons=arrows.querySelectorAll('button')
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
q('.secondary').onclick=()=>select(0)
const sections=each('nav a').map(link=>[link,q(link.hash)])
const header=q('header')
let queued=false
function scrolled(){
 queued=false
 header.classList.toggle('solid',scrollY>24)
 let current=sections[0][0]
 for(const [link,section] of sections)if(section.getBoundingClientRect().top<=Math.max(125,innerHeight*.3))current=link
 for(const [link] of sections) if(link===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scrolled)}},{passive:true})
scrolled()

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
