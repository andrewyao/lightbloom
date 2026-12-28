import {storyGraph} from '../src/story.js'
import {lead} from '../src/stories/leads.js'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {locales} from '../src/i18n.js'
import {shelves} from '../src/shelves.js'

const total=locales.en.stories.length
const released=shelves.flat()
const unscored=['shield','promise','swing'].map(id=>locales.en.stories.findIndex(story=>story[4]===id))
// A 10–12 reader who skips gender sees every story in its usual place.
const answers=(band='10-12',gender='skip')=>({band,gender})
const serve=outDir=>preview({build:{outDir},preview:{port:0,host:'127.0.0.1'}})
const server=await serve('dist-draft')
const publicServer=await serve('dist')
const url=server.resolvedUrls.local[0]
let browser
try{
browser=await chromium.launch({channel:'chrome',headless:true})
 const errors=[]
 const dismissNote=page=>page.click('.review .primary')
 const reload=async page=>{
   await page.reload()
   await dismissNote(page)
 }
 const open=async(locale='en-US',address=url,reader=answers(),dismiss=!!reader)=>{
   const localStorage=reader?[{name:'lightbloom.reader',value:JSON.stringify(reader)}]:[]
   const page=await browser.newPage({locale,reducedMotion:'reduce',storageState:{cookies:[],origins:[{origin:new URL(address).origin,localStorage}]}})
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url())})
   page.setDefaultTimeout(10000)
   await page.goto(address)
   if(dismiss)await dismissNote(page)
   return page
 }
 const introduce=async(page,{band,gender})=>{
   await page.locator(`[value="${band}"]`).check()
   await page.locator(`[value=${gender}]`).check()
   await page.click('.primary')
 }
 const translated=async page=>{
   if(await page.locator('html').getAttribute('lang')==='en')return
   assert.doesNotMatch(await page.locator('main').innerText(),/[a-z]{3}/i)
 }

 const checkContent=async()=>{
 const page=await open()
 assert.equal(await page.locator('html').getAttribute('lang'),'en')
 for(const [lang,{stories}] of Object.entries(locales))for(const story of stories){
   const {nodes,key}=storyGraph(story)
   for(const node of nodes.values())assert.ok(lead(key,node.index,lang)?.trim())
 }
 const sample=locales.en.stories[0]
 assert.equal(storyGraph(sample.slice(0,7)).nodes.size,1)
 assert.equal(storyGraph([...sample,sample[6]]).nodes.size,4)
 assert.throws(()=>storyGraph(sample,[[0,1,0],[1,2,null],[2,null,null]]))
 assert.throws(()=>storyGraph(sample,[[0,1,3],[1,2,null],[2,null,null]]))
 const shapes=Object.values(locales).map(({stories,...ui})=>({
   ui:Object.entries(ui).map(([k,v])=>[k,typeof v,!!v,Array.isArray(v)&&v.length]),
   stories:stories.map(([title,topic,name,color,id,summary,...steps])=>[color,id,...[title,topic,name,summary].map(s=>!!s.trim()),...steps.map(step=>[...step.slice(0,6).map(s=>!!s.trim()),Object.keys(step[6]??{})])])
 }))
 assert.equal(shapes.length,3)
 for(const {stories} of shapes){
   assert.equal(stories.length,total)
   for(const [,,...rest] of stories){
     assert.deepEqual(rest.slice(0,4),Array(4).fill(true))
     for(const step of rest.slice(4))assert.deepEqual(step.slice(0,6),Array(6).fill(true))
   }
 }
 assert.deepEqual(shapes[1],shapes[0])
 assert.deepEqual(shapes[2],shapes[0])
 const decodeInk=()=>page.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('.ink'),el=>{
   const img=new Image()
   img.src=el.style.backgroundImage.slice(5,-2)
   return img.decode().then(()=>img.src)
 })))
 assert.equal(new Set(await decodeInk()).size,total,'every story has its own cover')
 assert.deepEqual(await page.locator('.shelf').evaluateAll(els=>els.map(el=>el.querySelectorAll('.card').length)),[8,3,3,3,3,2,2])
 assert.equal(await page.locator('.num').last().innerText(),'24')
 for(let i=0;i<total;i++){
   await page.locator('.card').nth(i).click()
   assert.equal((await decodeInk()).length,3)
   await page.click('.back')
 }
 }

 const checkStories=async(lang,width,height,j)=>{
 const page=await open()
 const marks=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('lightbloom.completed.')).length)
 await page.setViewportSize({width,height})
 await page.selectOption('#language',lang)
 assert.equal(await page.locator('html').getAttribute('lang'),lang)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 await translated(page)
 assert.equal(await page.locator('h1').innerText(),locales[lang].title)
 assert.equal(await page.locator('#home').getAttribute('aria-label'),locales[lang].title)
 assert.equal(await page.locator('.intro small').textContent(),locales[lang].tagline)
 assert.equal(await page.title(),`${locales[lang].title} · ${locales[lang].tagline}`)
 for(const name of ['application-name','apple-mobile-web-app-title'])assert.equal(await page.locator(`meta[name=${name}]`).getAttribute('content'),locales[lang].title)
 assert.ok((await page.locator('#guide').boundingBox()).height<50,'guide button stays on one line')
 await page.click('.card')
 await page.click('.primary')
 await page.click('.choice')
 await page.click('.choice')
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('.card').count(),total)
 for(let i=0;i<total;i++){
 await page.locator('.card').nth(i).click()
 const {start,nodes}=storyGraph(locales[lang].stories[i])
 let id=start,n=0
 while(id!==null){
   const node=nodes.get(id)
   const scene=page.locator('.scene').last()
   assert.ok(node.setting?.trim())
   assert.equal(await scene.locator('.setting').textContent(),node.setting)
   assert.equal(await scene.locator('.drawn').count(),3)
   assert.equal(await scene.locator('.question,.choice').count(),0)
   assert.equal(await page.locator('.notice').count(),+unscored.includes(i))
   await page.click('.primary')
   assert.equal(await scene.locator('.choice').count(),2)
   assert.equal(await scene.locator('.result').count(),0)
   await scene.locator('.choice').nth(j).click()
   assert.equal(await scene.locator('.choice').count(),1)
   assert.equal(await page.locator('.drawn').count(),4*(++n))
   assert.equal(await scene.locator('.result p').innerText(),node.choices[j].text)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   await translated(page)
   await page.locator('.primary').click()
   id=node.choices[j].next
 }
 assert.equal(await page.locator('.ending').count(),1)
 await translated(page)
 await page.locator('.primary').click()
 }
 await reload(page)
 assert.match(await page.locator('aside').innerText(),lang==='en'?/24 of 24/:/24 \/ 24/)
 assert.equal(await page.locator('html').getAttribute('lang'),lang)
 assert.equal(await marks(),total)
 await page.click('#guide')
 await translated(page)
 page.once('dialog',d=>d.accept())
 await page.click('.reset')
 assert.equal(await marks(),0)
 assert.equal(await page.locator('.welcome').count(),1)
 assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),['lightbloom.language'],'clearing removes the age band too')
 }

 const checkSwitching=async()=>{
 const page=await open()
 const panels=()=>page.locator('.ink').evaluateAll(els=>els.map(el=>el.style.backgroundPosition))
 const switchKeepsPlace=async()=>{
   const before=await panels()
   const buttons=await page.locator('.actions button').count()
   for(const lang of ['zh-Hans','zh-Hant','en']){
     await page.selectOption('#language',lang)
     assert.deepEqual(await panels(),before)
     const visible=await page.locator('.setting').allTextContents()
     assert.deepEqual(visible,locales[lang].stories[0].slice(6,6+visible.length).map(step=>step[6].setting))
     assert.equal(await page.locator('.actions button').count(),buttons)
     await translated(page)
   }
 }
 await page.selectOption('#language','en')
 await page.locator('.card').first().click()
 await switchKeepsPlace()
 for(const j of [1,0,1]){
   await page.click('.primary')
   await switchKeepsPlace()
   await page.locator('.scene').last().locator('.choice').nth(j).click()
   await switchKeepsPlace()
   await page.click('.primary')
   await switchKeepsPlace()
 }
 assert.equal(await page.locator('.ending').count(),1)
 await page.locator('.scene').nth(1).locator('.choice').click()
 await switchKeepsPlace()
 assert.equal(await page.locator('.ending').count(),0)
 assert.equal(await page.locator('.scene').count(),2)
 assert.equal(await page.locator('.result p').last().innerText(),locales.en.stories[0][7][5])
 await page.locator('.choice').first().click()
 assert.equal(await page.locator('.scene').count(),1)
 await page.click('.primary')
 assert.equal(await page.locator('.question').count(),1)
 await page.click('.back')
 await page.locator('[data-id="19"]').click()
 await page.click('.primary')
 await page.locator('.choice').first().click()
 await page.click('.primary')
 assert.equal(await page.locator('.scene>h2').last().innerText(),'By the fountain')
 await page.click('.choice')
 await page.click('.primary')
 assert.equal(await page.locator('.scene>h2').last().innerText(),'Your turn')
 await page.click('.primary')
 await page.locator('.choice').last().click()
 await page.click('.primary')
 assert.match(await page.locator('.ending').innerText(),/saved you a seat/)
 await page.locator('.choice').last().click()
 assert.equal(await page.locator('.ending').count(),0)
 await page.click('.primary')
 assert.match(await page.locator('.ending').innerText(),/speaking up/)
 await page.click('.other')
 assert.equal(await page.locator('.drawn').count(),3)
 }

 const checkScore=async()=>{
 const page=await open()
 const score=async()=>Number((await page.locator('#points').innerText()).match(/\d+/)[0])
 const tally=async()=>Number((await page.locator('.tally').innerText()).match(/\d+/)[0])
 const play=async(i,j)=>{
   await page.locator('.card').nth(i).click()
   const {start,nodes}=storyGraph(locales.en.stories[i])
   let id=start
   while(id!==null){
     await page.click('.primary')
     const pick=Array.isArray(j)?j.shift():j
     await page.locator('.scene').last().locator('.choice').nth(pick).click()
     await page.click('.primary')
     id=nodes.get(id).choices[pick].next
   }
 }
 assert.equal(await score(),0)
 await page.locator('.card').first().click()
 await page.click('.primary')
 await page.locator('.choice').first().click()
 assert.equal(await tally(),10)
 assert.equal(await page.locator('.burst').innerText(),'+10')
 await page.selectOption('#language','zh-Hant')
 assert.equal(await tally(),10,'a language switch earns nothing')
 assert.equal(await page.locator('.burst').count(),0)
 await page.click('.choice')
 assert.equal(await tally(),20,'the other choice earns points')
 await page.click('.choice')
 assert.equal(await tally(),20,'repeating a choice earns nothing')
 await page.selectOption('#language','en')
 await page.click('.back')
 await play(0,0)
 assert.equal(await tally(),70)
 assert.match(await page.locator('#toast').innerText(),/Page Turner/)
 assert.equal(await page.locator('.result').count(),3)
 await page.locator('.actions .primary').click()
 await play(0,0)
 assert.equal(await tally(),70,'a replay earns nothing')
 await page.locator('.actions .primary').click()
 await reload(page)
 assert.equal(await score(),70,'points survive a reload')
 for(const i of unscored){
   await play(i,0)
   assert.equal(await page.locator('.tally,.burst,.worth,.gallery').count(),0,'sensitive stories show no points')
   assert.equal(await page.locator('#points').isVisible(),false,'sensitive stories hide the header points')
   assert.doesNotMatch(await page.evaluate(()=>localStorage.getItem('lightbloom.found')),/shield|promise|swing/)
   await page.locator('.actions .primary').click()
 }
 assert.equal(await score(),70)
 for(let i=0;i<total;i++)if(!unscored.includes(i))for(const j of [0,1]){
   await play(i,j)
   await page.locator('.actions .primary').click()
 }
 await play(19,[0,1,0])
 await page.click('.primary')
 assert.equal(await score(),1890)
 assert.match(await page.locator('.score').innerText(),/Manga Master[^]*Every panel found!/)
 await page.click('#guide')
 page.once('dialog',d=>d.accept())
 await page.click('.reset')
 await introduce(page,answers())
 await dismissNote(page)
 assert.equal(await score(),0)
 await reload(page)
 assert.equal(await score(),0)
 await page.evaluate(()=>localStorage.setItem('lightbloom.found','["music.0.0","music.9.9","shield.0.0",7]'))
 await reload(page)
 assert.equal(await score(),10,'unknown stored panels are ignored')
 await page.evaluate(()=>localStorage.setItem('lightbloom.found','{broken'))
 await reload(page)
 assert.equal(await score(),0)
 }

 const checkDrafts=async()=>{
 const page=await open('en-US',publicServer.resolvedUrls.local[0])
 assert.equal(await page.locator('.card').count(),22)
 assert.match(await page.locator('aside').innerText(),/0 of 22/)
 const hidden=/Sensitive|The Promise|The Quiet Swing|A friend in crisis/
 assert.doesNotMatch(await page.locator('main').innerText(),hidden)
 await page.click('#guide')
 assert.equal(await page.locator('details').count(),22)
 assert.doesNotMatch(await page.locator('main').textContent(),hidden)
 }

 const checkWelcome=async()=>{
 const page=await open('en-US',url,null)
 const blocked=async()=>{
   assert.equal(await page.locator('.welcome').count(),1)
   assert.equal(await page.locator('.card').count(),0)
   assert.equal(await page.locator('#guide').isVisible(),false)
   assert.equal(await page.locator('#points').isVisible(),false)
 }
 await blocked()
 await page.click('#home')
 await blocked()
 await page.locator('main').press('Escape')
 await blocked()
 const start=page.locator('.primary')
 await page.locator('[value=girl]').check()
 assert.equal(await start.isDisabled(),true)
 await page.click('#home')
 await page.locator('main').press('Escape')
 assert.equal(await page.locator('[value=girl]').isChecked(),true,'half-filled answers are kept')
 await page.locator('[value="10-12"]').check()
 assert.equal(await start.isDisabled(),false)
 await page.setViewportSize({width:360,height:740})
 for(const lang of ['zh-Hans','zh-Hant','en']){
   await page.selectOption('#language',lang)
   await translated(page)
   assert.equal(await page.locator('[value="10-12"]').isChecked(),true)
   assert.equal(await page.locator('[value=girl]').isChecked(),true)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 }
 await start.click()
 await dismissNote(page)
 assert.equal(await page.locator('.card').count(),total-1)
 await reload(page)
 assert.equal(await page.locator('.welcome').count(),0,'the answers survive a reload')
 await page.click('#guide')
 await page.click('.change')
 assert.equal(await page.locator('[value=girl]').isChecked(),true)
 await page.locator('[value=boy]').check()
 await page.click('.back')
 assert.equal(await page.locator('[data-id="1"]').count(),1,'leaving without saving changes nothing')
 await page.click('#guide')
 await page.click('.change')
 await introduce(page,answers('10-12','boy'))
 assert.equal(await page.locator('[data-id="1"]').count(),0)
 assert.equal(await page.locator('[data-id="0"]').count(),1)
 }

 const checkNote=async()=>{
 const english='These stories have not yet been reviewed by a child health professional or a safeguarding educator. Please read them together with a parent or another adult you trust. They are not medical advice. If you feel unsafe, tell a trusted adult or call your local emergency number.'
 const address=publicServer.resolvedUrls.local[0]
 const page=await open('en-US',address,null)
 await page.setViewportSize({width:390,height:844})
 await introduce(page,answers())
 const shown=async()=>{
   assert.equal(await page.locator('.review').count(),1)
   assert.equal(await page.locator('.card').count(),0)
   assert.equal(await page.locator('#guide').isVisible(),false)
 }
 await shown()
 await page.reload()
 await shown()
 await page.click('#home')
 await shown()
 await page.locator('main').press('Escape')
 await shown()
 for(const lang of ['zh-Hans','zh-Hant','en']){
   await page.selectOption('#language',lang)
   const {note,noteTitle,noteDone}=locales[lang]
   const text=lang==='en'?english:note
   assert.equal(await page.locator('.review p').innerText(),text)
   await page.getByRole('region',{name:noteTitle,exact:true}).waitFor()
   await translated(page)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   const box=await page.getByRole('button',{name:noteDone,exact:true}).boundingBox()
   assert.ok(box.y+box.height<=844,'the whole note fits on a phone')
   await page.locator('main').focus()
   await page.keyboard.press('Tab')
   await page.keyboard.press('Enter')
   assert.equal(await page.locator('.card').count(),22)
   await page.locator('#guide').focus()
   await page.keyboard.press('Enter')
   assert.equal(await page.getByRole('region',{name:noteTitle,exact:true}).locator('p').innerText(),text)
   await translated(page)
   await page.click('.back')
   await page.locator('.card').first().click()
   assert.equal(await page.locator('.scene').count(),1)
   await page.reload()
 }
 await dismissNote(page)
 await page.click('#guide')
 page.once('dialog',d=>d.accept())
 await page.click('.reset')
 await introduce(page,answers())
 await shown()
 }

 const checkLibrary=async(reader,ids,younger=[])=>{
 const page=await open('en-US',url,reader)
 assert.deepEqual(await page.locator('.card').evaluateAll(els=>els.map(el=>+el.dataset.id)),[...ids,...younger])
 assert.equal(await page.locator('.shelf').filter({hasText:'For younger readers'}).locator('.card').count(),younger.length)
 if(younger.length)assert.equal(await page.locator('.shelf h2').last().innerText(),'For younger readers')
 const count=ids.length+younger.length
 assert.ok((await page.locator('aside').innerText()).includes(`0 of ${count} finished`))
 assert.equal(await page.locator('.num').last().innerText(),String(count).padStart(2,'0'))
 await page.click('#guide')
 assert.deepEqual(await page.locator('summary').allTextContents(),[...ids,...younger].map(i=>locales.en.stories[i][1]))
 }

 // Periods is hidden from a boy, so the top rank must not depend on it.
 const checkTopRank=async()=>{
 const page=await open('en-US',url,answers('10-12','boy'))
 await page.evaluate(found=>{
   localStorage.setItem('lightbloom.found',JSON.stringify(found.panels))
   for(const id of found.ids)localStorage.setItem('lightbloom.completed.'+id,'yes')
 },(()=>{
   const graphs=locales.en.stories.filter(story=>story[4]!=='bag').map(story=>storyGraph(story))
   return {ids:graphs.map(({key})=>key),panels:graphs.flatMap(({key,nodes})=>[...nodes.keys()].flatMap(n=>[0,1].map(j=>[key,n,j].join('.'))))}
 })())
 await reload(page)
 assert.match(await page.locator('.score').innerText(),/Manga Master[^]*Every panel found!/)
 }

 // Plays both paths of every released story in the published build and loads each picture on the way.
 const checkReleased=async lang=>{
 const page=await open('en-US',publicServer.resolvedUrls.local[0])
 await page.setViewportSize({width:390,height:844})
 await page.selectOption('#language',lang)
 const drawn=()=>page.evaluate(()=>Promise.all(Array.from(document.querySelectorAll('.ink'),async el=>{
   const img=new Image()
   img.src=el.style.backgroundImage.slice(5,-2)
   await img.decode()
   return img.naturalWidth>0
 })))
 const covers=await drawn()
 assert.equal(covers.length,released.length)
 assert.ok(covers.every(Boolean))
 for(const i of released)for(const j of [0,1]){
   const story=locales[lang].stories[i]
   await page.locator(`[data-id="${i}"]`).click()
   assert.equal(await page.locator('.reader h1').innerText(),story[0])
   const {start,nodes}=storyGraph(story)
   for(let id=start;id!==null;id=nodes.get(id).choices[j].next){
     await page.click('.primary')
     const scene=page.locator('.scene').last()
     await scene.locator('.choice').nth(j).click()
     assert.equal(await scene.locator('.result p').innerText(),nodes.get(id).choices[j].text)
     await page.click('.primary')
   }
   assert.equal(await page.locator('.ending').count(),1)
   const pictures=await drawn()
   assert.equal(pictures.length,await page.locator('.scene').count()*4)
   assert.ok(pictures.every(Boolean))
   await page.click('.actions .primary')
 }
 assert.match(await page.locator('aside').innerText(),lang==='en'?/22 of 22/:/22 \/ 22/)
 await page.close()
 }

 // Written out in full, as published builds saved it, so a renamed key fails here.
 const checkOldLinks=async()=>{
 const address=publicServer.resolvedUrls.local[0]
 for(const old of ['','index.html','?utm_source=share','#volcano','?story=volcano&lang=en#scene-2','?story=promise','#swing','#/stories/the-quiet-swing']){
   const page=await open('en-US',address,null)
   await page.evaluate(()=>{
     localStorage.setItem('lightbloom.reader','{"band":"10-12","gender":"skip"}')
     localStorage.setItem('lightbloom.language','zh-Hant')
     localStorage.setItem('lightbloom.found','["volcano.0.0","volcano.0.1","volcano.1.0","volcano.2.0"]')
     localStorage.setItem('lightbloom.completed.volcano','yes')
     localStorage.setItem('lightbloom.completed.promise','yes')
   })
   await page.goto('about:blank')
   await page.goto(address+old)
   await dismissNote(page)
   assert.equal(await page.locator('html').getAttribute('lang'),'zh-Hant')
   assert.equal(await page.locator('h1').innerText(),'照亮我的路')
   assert.match(await page.locator('#points').innerText(),/ 70$/)
   assert.match(await page.locator('aside').innerText(),/1 \/ 22/)
   assert.equal(await page.locator('[data-id="11"] .num').innerText(),'✓ 已完成')
   assert.equal(await page.locator('.card').count(),released.length)
   await page.click('#guide')
   page.once('dialog',d=>d.accept())
   await page.click('.reset')
   assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),['lightbloom.language'],'clearing removes marks for stories this build does not have')
   await page.close()
 }
 }

 const checkDetection=async(locale,lang)=>{
   const visitor=await open(locale)
   assert.equal(await visitor.locator('html').getAttribute('lang'),lang,locale)
   await visitor.close()
 }

 const detections=[['zh-CN','zh-Hans'],['zh-SG','zh-Hans'],['zh-TW','zh-Hant'],['zh-HK','zh-Hant'],['zh-Hant-TW','zh-Hant'],['fr-FR','en']]
 await Promise.all([
   checkContent(),
   checkSwitching(),
   checkScore(),
   checkDrafts(),
   checkWelcome(),
   checkNote(),
   checkTopRank(),
   checkOldLinks(),
   ...Object.keys(locales).map(checkReleased),
   checkLibrary(answers('6-10'),[4,7,11,14,15,16,17,18,19]),
   checkLibrary(answers('12+','girl'),[1,2,3,5,6,7,8,9,10,12,13,14,20,21,22,23],[4,11,15,16,17,18,19]),
   ...['en','zh-Hans','zh-Hant'].flatMap(lang=>[[1280,920,0],[360,740,1]].map(view=>checkStories(lang,...view))),
   ...detections.map(([locale,lang])=>checkDetection(locale,lang))
 ])
 assert.deepEqual(errors,[])
 console.log('144 choices in 3 languages, every released story and picture in the published build, hidden drafts, age bands, first screen, review note, scoring, old links and saved progress, switching, detection, storage, reset and layout passed')
}finally{
 await browser?.close()
 await server.close()
 await publicServer.close()
}
