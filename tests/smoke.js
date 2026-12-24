import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {locales} from '../src/i18n.js'

const total=locales.en.stories.length
const unscored=['shield','promise','swing'].map(id=>locales.en.stories.findIndex(story=>story[4]===id))
const serve=outDir=>preview({build:{outDir},preview:{port:0,host:'127.0.0.1'}})
const server=await serve('dist-draft')
const publicServer=await serve('dist')
const url=server.resolvedUrls.local[0]
let browser
try{
browser=await chromium.launch({channel:'chrome',headless:true})
 const errors=[]
 const open=async(locale='en-US',address=url)=>{
   const page=await browser.newPage({locale,reducedMotion:'reduce'})
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url())})
   page.setDefaultTimeout(10000)
   await page.goto(address)
   return page
 }
 const translated=async page=>{
   if(await page.locator('html').getAttribute('lang')==='en')return
   assert.doesNotMatch(await page.locator('main').innerText(),/[a-z]{3}/i)
 }

 const checkContent=async()=>{
 const page=await open()
 assert.equal(await page.locator('html').getAttribute('lang'),'en')
 const shapes=Object.values(locales).map(({stories,...ui})=>({
   ui:Object.entries(ui).map(([k,v])=>[k,typeof v,!!v,Array.isArray(v)&&v.length]),
   stories:stories.map(([title,topic,name,color,id,summary,...steps])=>[color,id,...[title,topic,name,summary].map(s=>!!s.trim()),...steps.map(step=>step.map(s=>!!s.trim()))])
 }))
 assert.equal(shapes.length,3)
 for(const {stories} of shapes){
   assert.equal(stories.length,total)
   for(const [,,...rest] of stories)assert.deepEqual(rest,[true,true,true,true,...Array(3).fill(Array(6).fill(true))])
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
   await decodeInk()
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
 assert.ok((await page.title()).startsWith(locales[lang].title))
 assert.ok((await page.locator('#guide').boundingBox()).height<50,'guide button stays on one line')
 await page.click('.card')
 await page.click('.choice')
 await page.click('.other')
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('.card').count(),total)
 for(let i=0;i<total;i++){
 await page.locator('.card').nth(i).click()
 for(let n=0;n<3;n++){
 assert.equal(await page.locator('.drawn').count(),2*n+1)
 assert.equal(await page.locator('.hiddenPanel').count(),1)
 await page.locator('.choice').nth(j).click()
 assert.equal(await page.locator('.drawn').count(),2*n+2)
 assert.equal(await page.locator('.hiddenPanel').count(),0)
 assert.equal(await page.locator('.result .ink').last().evaluate(el=>el.style.backgroundPosition),[(j+1)*50+'%',n*50+'%'].join(' '))
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 await translated(page)
 await page.locator('.primary').click()
 }
 await translated(page)
 await page.locator('.primary').click()
 }
 await page.reload()
 assert.match(await page.locator('aside').innerText(),lang==='en'?/24 of 24/:/24 \/ 24/)
 assert.equal(await page.locator('html').getAttribute('lang'),lang)
 assert.equal(await marks(),total)
 await page.click('#guide')
 await translated(page)
 page.once('dialog',d=>d.accept())
 await page.click('.reset')
 assert.equal(await marks(),0)
 }

 const checkSwitching=async()=>{
 const page=await open()
 const panels=()=>page.locator('.ink').evaluateAll(els=>els.map(el=>el.style.backgroundPosition))
 const switchKeepsPlace=async()=>{
   const before=await panels()
   const buttons=await page.locator('.actions button').count()
   for(const lang of ['zh-Hans','en']){
     await page.selectOption('#language',lang)
     assert.deepEqual(await panels(),before)
     assert.equal(await page.locator('.actions button').count(),buttons)
     await translated(page)
   }
 }
 await page.selectOption('#language','en')
 await page.locator('.card').first().click()
 await switchKeepsPlace()
 for(const j of [1,0,1]){
   await page.locator('.choice').nth(j).click()
   await switchKeepsPlace()
   await page.locator('.other').click()
   await switchKeepsPlace()
   await page.locator('.choice').nth(j).click()
   await page.locator('.primary').click()
   await switchKeepsPlace()
 }
 assert.equal(await page.locator('.ending').count(),1)
 await page.locator('.other').click()
 assert.equal(await page.locator('.drawn').count(),1)
 }

 const checkScore=async()=>{
 const page=await open()
 const score=async()=>Number((await page.locator('#points').innerText()).match(/\d+/)[0])
 const tally=async()=>Number((await page.locator('.tally').innerText()).match(/\d+/)[0])
 const play=async(i,j)=>{
   await page.locator('.card').nth(i).click()
   for(let n=0;n<3;n++){
     await page.locator('.choice').nth(j).click()
     await page.locator('.actions .primary').click()
   }
 }
 assert.equal(await score(),0)
 await page.locator('.card').first().click()
 await page.locator('.choice').first().click()
 assert.equal(await tally(),10)
 assert.equal(await page.locator('.burst').innerText(),'+10')
 await page.selectOption('#language','zh-Hant')
 assert.equal(await tally(),10,'a language switch earns nothing')
 assert.equal(await page.locator('.burst').count(),0)
 await page.locator('.other').click()
 await page.locator('.choice').first().click()
 assert.equal(await tally(),10,'repeating a choice earns nothing')
 await page.locator('.other').click()
 await page.locator('.choice').nth(1).click()
 assert.equal(await tally(),20,'the other choice earns points')
 await page.selectOption('#language','en')
 await page.click('.back')
 await play(0,0)
 assert.equal(await tally(),70)
 assert.match(await page.locator('#toast').innerText(),/Page Turner/)
 assert.equal(await page.locator('.gallery .missing').count(),2)
 await page.locator('.actions .primary').click()
 await play(0,0)
 assert.equal(await tally(),70,'a replay earns nothing')
 await page.locator('.actions .primary').click()
 await page.reload()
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
 assert.equal(await score(),1890)
 assert.match(await page.locator('.score').innerText(),/Manga Master[^]*Every panel found!/)
 await page.click('#guide')
 page.once('dialog',d=>d.accept())
 await page.click('.reset')
 assert.equal(await score(),0)
 await page.reload()
 assert.equal(await score(),0)
 await page.evaluate(()=>localStorage.setItem('lightbloom.found','["music.0.0","music.9.9","shield.0.0",7]'))
 await page.reload()
 assert.equal(await score(),10,'unknown stored panels are ignored')
 await page.evaluate(()=>localStorage.setItem('lightbloom.found','{broken'))
 await page.reload()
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
   ...['en','zh-Hans','zh-Hant'].flatMap(lang=>[[1280,920,0],[360,740,1]].map(view=>checkStories(lang,...view))),
   ...detections.map(([locale,lang])=>checkDetection(locale,lang))
 ])
 assert.deepEqual(errors,[])
 console.log('144 choices in 3 languages, hidden drafts, scoring, switching, detection, storage, reset and layout passed')
}finally{
 await browser?.close()
 await server.close()
 await publicServer.close()
}
