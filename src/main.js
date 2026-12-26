import {storyGraph} from './story.js'
import {lead} from './stories/leads.js'
import {flower,picture,scenePicture} from './art.js'
import {locales,languageKey,preferredLanguage} from './i18n.js'
import * as progress from './progress.js'
import {bandOf,clearReader,genders,loadReader,placeFor,readerBands,saveReader} from './reader.js'

const main=document.querySelector('main')
const home=document.querySelector('#home')
const points=document.querySelector('#points')
const guide=document.querySelector('#guide')
const language=document.querySelector('#language')
const toast=document.querySelector('#toast')
const homeScreenNames=document.querySelectorAll('meta[name=application-name],meta[name=apple-mobile-web-app-title]')
// Story positions on each shelf, in the order of locales[code].shelves.
const shelves=[[0,1,2,3,4,5,6,7],[8,9,10],[11,12,13],[14,15,16],[17,18,19],[20,21]]
// Drafts awaiting expert review. Only the dev server and `vite build --mode draft` show them.
if(import.meta.env.MODE!=='production')shelves.push([22,23])
let reader=loadReader()
// Kept in memory only, so the review note returns on every visit and nothing more is saved.
let noteRead=false
let toastTimer
let t
let redraw=shelf
home.innerHTML=flower(40)
home.onclick=()=>enter(shelf)
guide.onclick=()=>enter(fieldGuide)
// Nothing opens until the reader has answered the first screen and seen the review note.
function enter(view){
 if(!reader){
   if(!main.querySelector('.welcome'))welcome()
 }else if(!noteRead)reviewNote()
 else view()
}
// The shelves this reader sees, without the empty ones. Outgrown stories share the last shelf.
function library(){
 if(!reader)return []
 const pick=(ids,place)=>ids.filter(i=>placeFor(t.stories[i][4],reader)===place)
 return [...shelves.map((ids,s)=>({name:t.shelves[s],ids:pick(ids,'current')})),{name:t.younger,ids:pick(shelves.flat(),'younger')}].filter(({ids})=>ids.length)
}
const visible=()=>library().flatMap(({ids})=>ids)
function setLanguage(code){
 t=locales[code]
 document.documentElement.lang=code
 document.title=`${t.title} · ${t.tagline}`
 home.setAttribute('aria-label',t.title)
 homeScreenNames.forEach(meta=>meta.content=t.title)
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
 points.hidden=guide.hidden=!(reader&&noteRead)
 const score=progress.points(visible())
 points.textContent='★ '+score
 points.setAttribute('aria-label',t.points(score))
 main.focus({preventScroll:true})
 window.scrollTo(0,0)
}
// Runs an action that may earn points, then celebrates only what is new.
function earn(action,panel){
 const list=visible()
 const before=progress.points(list)
 const {level}=progress.rank(list)
 action()
 const gained=progress.points(list)-before
 if(!gained)return
 panel.classList.add('fresh')
 panel.insertAdjacentHTML('beforeend',`<span class="burst" aria-hidden="true">+${gained}</span>`)
 const now=progress.rank(list).level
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
function scoreboard(list){
 const score=progress.points(list)
 const {level,floor,next}=progress.rank(list)
 const share=next?(score-floor)/(next-floor)*100:100
 return `<aside class="score"><strong>${t.ranks[level]}</strong>
 <span class="meter" aria-hidden="true"><i style="width:${share}%"></i></span>
 <span>${next?t.toNext(next-score):t.topRank}</span><span>${t.finished(list.filter(progress.isDone).length,list.length)}</span></aside>`
}
function pips(i,all){
 if(!progress.isScored(i))return `<span class="pips">${t.unscored}</span>`
 const n=progress.foundIn(i)
 return `<span class="pips" role="img" aria-label="${t.found(n,all)}">${'★'.repeat(n)}${'☆'.repeat(all-n)}</span>`
}
function card(i,position){
 const [title,topic,,,id,,...steps]=t.stories[i]
 const {min,max}=bandOf(id)
 return `<button class="card" data-id="${i}"><span class="num">${progress.isDone(i)?'✓ '+t.done:String(position+1).padStart(2,'0')}</span>${picture(i,0,0,true)}<span class="label"><small>${topic}</small><strong>${title}</strong><span class="ages">${t.ages(min,max)}</span>${pips(i,steps.length*2)}</span></button>`
}
function shelf(){
 redraw=shelf
 const list=visible()
 show(`<section class="intro"><small>${t.tagline}</small><h1>${t.title}</h1><p>${t.intro}</p>
 ${scoreboard(list)}</section>
 ${library().map(({name,ids})=>`<section class="shelf"><h2>${name}</h2><div class="grid">${ids.map(i=>card(i,list.indexOf(i))).join('')}</div></section>`).join('')}
 <footer>${t.footer}</footer>`)
 main.querySelectorAll('.card').forEach(b=>b.onclick=()=>readBook(+b.dataset.id))
}
// draft keeps unsaved answers through a language switch.
function welcome(draft={...reader}){
 redraw=()=>welcome(draft)
 const choices=(name,legend,values,labels)=>`<fieldset><legend>${legend}</legend><div class="picks">${values.map((v,n)=>`<label><input type="radio" name="${name}" value="${v}"${v===draft[name]?' checked':''}><span>${labels[n]}</span></label>`).join('')}</div></fieldset>`
 show(`<form class="welcome">${reader?`<button type="button" class="back">← ${t.allStories}</button>`:''}
 <h1>${t.aboutYou}</h1><p>${t.whyAsk}</p>
 ${choices('band',t.band,readerBands.map(({id})=>id),t.bands)}
 ${choices('gender',t.gender,genders,t.genders)}
 <button class="primary">${reader?t.save:t.start}</button></form>`)
 const form=main.querySelector('form')
 const submit=form.querySelector('.primary')
 const check=()=>submit.disabled=!(draft.band&&draft.gender)
 check()
 form.onchange=({target:{name,value}})=>{
   draft[name]=value
   check()
 }
 form.onsubmit=e=>{
   e.preventDefault()
   reader=draft
   saveReader(reader)
   enter(shelf)
 }
 form.querySelector('.back')?.addEventListener('click',shelf)
}
function reviewNote(){
 redraw=reviewNote
 show(`<section class="review" aria-labelledby="noteTitle"><h1 id="noteTitle">${t.noteTitle}</h1><p class="notice">${t.note}</p><button class="primary">${t.noteDone}</button></section>`)
 main.querySelector('.primary').onclick=()=>{
   noteRead=true
   shelf()
 }
}
function fieldGuide(){
 redraw=fieldGuide
 show(`<article><button class="back">← ${t.allStories}</button><h1>${t.guide}</h1>
 <section class="notice" aria-labelledby="noteTitle"><h2 id="noteTitle">${t.noteTitle}</h2><p>${t.note}</p></section>
 <p>${t.safety}</p>
 ${visible().map(i=>t.stories[i]).map(([title,topic,,,,summary])=>`<details><summary>${topic}</summary><p>${summary}</p></details>`).join('')}
 <p>${t.privacy}</p>
 <div class="settings"><button class="change">${t.change}</button><button class="reset">${t.clear}</button></div></article>`)
 main.querySelector('.change').onclick=()=>welcome()
 main.querySelector('.back').onclick=shelf
 main.querySelector('.reset').onclick=()=>{
   if(!confirm(t.confirmClear))return
   progress.clearProgress()
   clearReader()
   reader=null
   noteRead=false
   welcome()
 }
}
// Only the current path lives here. Saved discoveries never reveal a panel.
function readBook(i,place){
 const graph=storyGraph(t.stories[i])
 place??={path:[{id:graph.start}],ended:false}
 redraw=()=>readBook(i,place)
 const [title,topic]=t.stories[i]
 const scored=progress.isScored(i)
 show(`<div class="reader"><div class="bar"><button class="back">← ${t.back}</button><small>${topic}</small><b class="count"></b>${scored?'<b class="tally"></b>':''}</div>
 <h1>${title}</h1><div class="pages"></div><div class="actions"></div></div>`)
 points.hidden=true
 const book=main.querySelector('.reader')
 const pages=book.querySelector('.pages')
 const controls=book.querySelector('.actions')
 book.querySelector('.back').onclick=shelf
 const {path}=place
 function focus(el){
   el.tabIndex=-1
   el.focus({preventScroll:true})
   el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 function button(label,action,cls='primary'){
   const btn=document.createElement('button')
   btn.className=cls
   btn.textContent=label
   btn.onclick=action
   controls.append(btn)
 }
 function update(){
   book.querySelector('.count').textContent=t.decision+' '+path.length
   if(scored)book.querySelector('.tally').textContent='★ '+progress.points(visible())
   controls.replaceChildren()
   if(place.ended){
     button(t.allStories,shelf)
     button(t.again,()=>readBook(i),'other')
     return
   }
   const entry=path.at(-1)
   if(!entry.open){
     button(t.more+' →',()=>{
       entry.open=true
       const question=ask(pages.lastElementChild,entry)
       update()
       focus(question)
     })
   }else if(entry.pick!=null){
     const {next}=graph.nodes.get(entry.id).choices[entry.pick]
     if(next===null)button(t.finish+' →',()=>finish(true))
     else button(t.nextScene+' →',()=>{
       const following={id:next}
       path.push(following)
       focus(scene(following))
       update()
     })
   }
 }
 function scene(entry){
   const node=graph.nodes.get(entry.id)
   const section=document.createElement('section')
   section.className='scene'
   const {warning}=node
   const caption=lead(graph.key,node.index,document.documentElement.lang)
   section.innerHTML=`${warning?'<p class="notice">'+warning+'</p>':''}
    <small class="setting">${node.setting}</small>
    <h2>${node.heading}</h2>
    <div class="setup">
     <div class="drawn">${scenePicture(i,node,0)}</div>
     <div class="drawn">${scenePicture(i,node,1)}</div>
     <p class="caption">${caption}</p>
     <div class="drawn wide">${scenePicture(i,node,2)}<p>${node.prompt}</p></div>
    </div>`
   pages.append(section)
   if(entry.open)ask(section,entry)
   return section
 }
 function ask(section,entry){
   const node=graph.nodes.get(entry.id)
   const question=document.createElement('div')
   question.className='question'
   question.innerHTML=`<h3>${node.question||t.next}</h3><div class="options"></div>`
   section.append(question)
   const options=question.lastElementChild
   function renderChoices(){
     options.replaceChildren()
     node.choices.forEach(({label,text},j)=>{
       if(entry.pick===j){
         options.insertAdjacentHTML('beforeend',`<section class="drawn result"><h2>${label}</h2>${scenePicture(i,node,3+j)}<p>${text}</p></section>`)
         return
       }
       const btn=document.createElement('button')
       btn.className='choice'
       const reward=progress.hasPanel(i,node.id,j)?`<i class="worth seen" aria-label="${t.seen}">✓</i>`:`<i class="worth">+${progress.PANEL_POINTS}</i>`
       btn.innerHTML=`<b>${j?'B':'A'}</b><span>${label}</span>${scored?reward:''}`
       btn.onclick=()=>{
         clearToast()
         path.length=path.indexOf(entry)+1
         place.ended=false
         while(section.nextElementSibling)section.nextElementSibling.remove()
         entry.pick=j
         renderChoices()
         const result=options.children[j]
         earn(()=>progress.findPanel(i,node.id,j),result)
         update()
         focus(result)
       }
       options.append(btn)
     })
   }
   renderChoices()
   return question
 }
 function finish(award){
   place.ended=true
   const {id,pick}=path.at(-1)
   const {ending}=graph.nodes.get(id).choices[pick]
   pages.insertAdjacentHTML('beforeend',`<section class="ending">${flower(45)}<small>${t.complete}</small>
    ${ending?'<p>'+ending+'</p>':''}<h2>${t.remember}</h2><p>${graph.summary}</p>
    ${scored?'<h3>'+t.found(progress.foundIn(i),graph.nodes.size*2)+'</h3>':''}</section>`)
   if(award){
     earn(()=>progress.finishStory(i),pages.lastElementChild)
     focus(pages.lastElementChild)
   }
   update()
 }
 path.forEach(scene)
 if(place.ended)finish(false)
 else update()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.tagName!=='SELECT')enter(shelf)})
setLanguage(preferredLanguage())
enter(shelf)
