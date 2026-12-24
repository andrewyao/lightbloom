import {flower,picture} from './art.js'
import {locales,languageKey,preferredLanguage} from './i18n.js'
import * as progress from './progress.js'

const main=document.querySelector('main')
const home=document.querySelector('#home')
const points=document.querySelector('#points')
const guide=document.querySelector('#guide')
const language=document.querySelector('#language')
const toast=document.querySelector('#toast')
// Story positions on each shelf, in the order of locales[code].shelves.
const shelves=[[0,1,2,3,4,5,6,7],[8,9,10],[11,12,13],[14,15,16],[17,18,19],[20,21]]
// Drafts awaiting expert review. Only the dev server and `vite build --mode draft` show them.
if(import.meta.env.MODE!=='production')shelves.push([22,23])
const listed=shelves.flat()
let toastTimer
let t
let redraw=shelf
home.innerHTML=flower(40)
home.onclick=shelf
guide.onclick=fieldGuide
function setLanguage(code){
 t=locales[code]
 document.documentElement.lang=code
 document.title=`${t.title} · ${t.tagline}`
 home.setAttribute('aria-label',t.title)
 guide.textContent=t.guide
 language.value=code
 language.setAttribute('aria-label',t.language)
}
language.innerHTML=Object.entries(locales).map(([code,{name}])=>`<option value="${code}" lang="${code}">${name}</option>`).join('')
language.onchange=()=>{
 setLanguage(language.value)
 try{localStorage.setItem(languageKey,language.value)}catch{}
 const y=scrollY
 redraw()
 main.querySelectorAll('.drawn').forEach(panel=>panel.classList.add('still'))
 language.focus({preventScroll:true})
 window.scrollTo(0,y)
}
function show(html){
 clearToast()
 main.innerHTML=html
 points.hidden=false
 points.textContent='★ '+progress.points()
 points.setAttribute('aria-label',t.points(progress.points()))
 main.focus({preventScroll:true})
 window.scrollTo(0,0)
}
// Runs an action that may earn points, then celebrates only what is new.
function earn(action,panel){
 const before=progress.points()
 const {level}=progress.rank()
 action()
 const gained=progress.points()-before
 if(!gained)return
 panel.classList.add('fresh')
 panel.insertAdjacentHTML('beforeend',`<span class="burst" aria-hidden="true">+${gained}</span>`)
 const now=progress.rank().level
 const rankUp=now>level
 toast.className=rankUp?'rankUp':''
 toast.innerHTML=rankUp?`<b>${t.rankUp}</b> ${t.ranks[now]}`:'+'+t.points(gained)
 clearTimeout(toastTimer)
 toastTimer=setTimeout(clearToast,3000)
}
function clearToast(){
 clearTimeout(toastTimer)
 toast.className=''
 toast.textContent=''
}
function scoreboard(){
 const score=progress.points()
 const {level,floor,next}=progress.rank()
 const share=next?(score-floor)/(next-floor)*100:100
 return `<aside class="score"><strong>${t.ranks[level]}</strong>
 <span class="meter" aria-hidden="true"><i style="width:${share}%"></i></span>
 <span>${next?t.toNext(next-score):t.topRank}</span><span>${t.finished(listed.filter(progress.isDone).length,listed.length)}</span></aside>`
}
function pips(i,all){
 if(!progress.isScored(i))return `<span class="pips">${t.unscored}</span>`
 const n=progress.foundIn(i)
 return `<span class="pips" role="img" aria-label="${t.found(n,all)}">${'★'.repeat(n)}${'☆'.repeat(all-n)}</span>`
}
function card([title,topic,,,,,...steps],i){
 return `<button class="card" data-id="${i}"><span class="num">${progress.isDone(i)?'✓ '+t.done:String(i+1).padStart(2,'0')}</span>${picture(i,0,0,true)}<span class="label"><small>${topic}</small><strong>${title}</strong>${pips(i,steps.length*2)}</span></button>`
}
function shelf(){
 redraw=shelf
 const cards=t.stories.map(card)
 show(`<section class="intro"><small>${t.tagline}</small><h1>${t.title}</h1><p>${t.intro}</p>
 ${scoreboard()}</section>
 ${shelves.map((ids,s)=>`<section class="shelf"><h2>${t.shelves[s]}</h2><div class="grid">${ids.map(i=>cards[i]).join('')}</div></section>`).join('')}
 <footer>${t.footer}</footer>`)
 main.querySelectorAll('.card').forEach(b=>b.onclick=()=>readBook(+b.dataset.id))
}
function fieldGuide(){
 redraw=fieldGuide
 show(`<article><button class="back">← ${t.allStories}</button><h1>${t.guide}</h1>
 <p>${t.safety}</p>
 ${listed.map(i=>t.stories[i]).map(([title,topic,,,,summary])=>`<details><summary>${topic}</summary><p>${summary}</p></details>`).join('')}
 <p>${t.privacy}</p>
 <button class="reset">${t.clear}</button></article>`)
 main.querySelector('.back').onclick=shelf
 main.querySelector('.reset').onclick=()=>{
   if(!confirm(t.confirmClear))return
   progress.clearProgress()
   shelf()
 }
}
// place records how far the reader got, so a language switch can rebuild the same page.
function readBook(i,place={picks:[],scenes:1,ended:false}){
 redraw=()=>readBook(i,place)
 let rebuilding=true
 const [title,topic,,,,summary,...steps]=t.stories[i]
 show(`<div class="reader"><div class="bar"><button class="back">← ${t.back}</button><small>${topic}</small><b class="count"></b>${progress.isScored(i)?'<b class="tally"></b>':''}</div>
 <h1>${title}</h1><div class="pages"></div><div class="actions"></div></div>`)
 // The story's own bar shows points, and unscored stories show none.
 points.hidden=true
 const book=main.querySelector('.reader')
 const pages=book.querySelector('.pages')
 const controls=book.querySelector('.actions')
 const count=book.querySelector('.count')
 const tally=book.querySelector('.tally')
 book.querySelector('.back').onclick=shelf

 function reveal(html,focus){
   if(tally)tally.textContent='★ '+progress.points()
   count.textContent=pages.querySelectorAll('.drawn').length+' / '+steps.length*2
   controls.innerHTML=html
   if(!focus||rebuilding)return
   focus.tabIndex=-1
   focus.focus({preventScroll:true})
   const target=focus.closest('.spread') && matchMedia('(min-width:721px)').matches?focus.closest('.spread'):focus
   target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 function worth(n,j){
   if(!progress.isScored(i))return ''
   return progress.hasPanel(i,n,j)?`<i class="worth seen" role="img" aria-label="${t.seen}">✓</i>`:`<i class="worth">+${progress.PANEL_POINTS}</i>`
 }
 function gallery(){
   if(!progress.isScored(i))return ''
   const cells=steps.flatMap((_,n)=>[0,1].map(j=>progress.hasPanel(i,n,j)?picture(i,n,j+1):'<span class="frame missing" aria-hidden="true">?</span>'))
   return `<h3>${t.found(progress.foundIn(i),cells.length)}</h3><div class="gallery">${cells.join('')}</div>`
 }
 function ask(n){
   place.scenes=n+1
   const [heading,prompt,a,,b]=steps[n]
   const row=document.createElement('section')
   row.className='spread'
   row.innerHTML=`<section class="drawn"><h2>${heading}</h2>${picture(i,n)}<p>${prompt}</p></section><section class="hiddenPanel" aria-hidden="true"><span>✧</span> ${t.hidden}</section>`
   pages.append(row)
   reveal(`<small>${t.next}</small><div class="options">${[a,b].map((word,j)=>`<button class="choice"><b>${j?'B':'A'}</b>${word}${worth(n,j)}</button>`).join('')}</div>`,n?row.firstElementChild:null)
   controls.querySelectorAll('.choice').forEach((btn,j)=>btn.onclick=()=>choose(n,j))
 }
 function choose(n,j){
   place.picks[n]=j
   const row=pages.lastElementChild
   const result=row.lastElementChild
   result.removeAttribute('aria-hidden')
   result.className='drawn result'
   result.innerHTML=`<h2>${steps[n][2+2*j]}</h2>${picture(i,n,j+1)}<p>${steps[n][3+2*j]}</p>`
   earn(()=>progress.findPanel(i,n,j),result)
   reveal(`<button class="primary">${n===steps.length-1?t.finish:t.nextScene} →</button><button class="other">${t.other}</button>`,result)
   controls.querySelector('.other').onclick=()=>{place.picks.length=n;row.remove();ask(n);if(!n)book.scrollIntoView()}
   controls.querySelector('.primary').onclick=()=>n+1<steps.length?ask(n+1):finish()
 }
 function finish(){
   place.ended=true
   pages.insertAdjacentHTML('beforeend',`<section class="ending">${flower(45)}<small>${t.complete}</small><h2>${t.remember}</h2><p>${summary}</p>${gallery()}</section>`)
   earn(()=>progress.finishStory(i),pages.lastElementChild)
   reveal(`<button class="primary">${t.allStories}</button><button class="other">${t.again}</button>`,pages.lastElementChild)
   controls.querySelector('.primary').onclick=shelf
   controls.querySelector('.other').onclick=()=>readBook(i)
 }
 const {picks,scenes,ended}=place
 for(let n=0;n<scenes;n++){
   ask(n)
   if(n in picks)choose(n,picks[n])
 }
 if(ended)finish()
 rebuilding=false
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target!==language)shelf()})
setLanguage(preferredLanguage())
shelf()
