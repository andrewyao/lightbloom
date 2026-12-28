import fs from 'node:fs'
import path from 'node:path'
import {parseAst} from 'vite'
import {locales} from '../src/i18n.js'
import {shelves} from '../src/shelves.js'
import {lead} from '../src/stories/leads.js'
import {storyGraph} from '../src/story.js'

const src=path.resolve(import.meta.dirname,'../src')
const {stories}=locales.en
const released=shelves.flat().sort((a,b)=>a-b)
if(released.some((i,n)=>i!==n))throw Error('Released stories must come first in the story files, because pictures are found by position')
const isReleased=i=>i<released.length
const draftIds=new Set(stories.map(story=>story[4]).filter((_,i)=>!isReleased(i)))

const artOf=(story,i)=>[`${i}.jpg`,`cover-${i}.jpg`,`intro-${Math.floor(i/2)}.jpg`,...[...storyGraph(story).nodes.values()].flatMap(({art})=>art??[])]
const releasedArt=new Set(stories.flatMap((story,i)=>isReleased(i)?artOf(story,i):[]))
stories.forEach((story,i)=>{
 const shared=isReleased(i)?null:artOf(story,i).find(file=>releasedArt.has(file))
 if(shared)throw Error(`${shared} has pictures for the draft ${story[4]} and a released story. Give the released story its own file.`)
})
const draftArt=fs.readdirSync(path.join(src,'pages')).filter(file=>!releasedArt.has(file))

const isDraft=el=>draftIds.has(el?.type==='ArrayExpression'?el.elements[4]?.value:el?.value)
function draftNodes(node){
 if(node.type==='VariableDeclarator'&&node.id.name==='draftShelves')return node.init.elements
 if(node.type==='Property'&&node.key.name==='shelves'&&node.value.type==='ArrayExpression')return node.value.elements.slice(shelves.length)
 if(node.type==='ArrayExpression')return node.elements.filter(isDraft)
 if(node.type==='ObjectExpression')return node.properties.filter(({key})=>key&&draftIds.has(key.name??key.value))
 return []
}
function withoutDrafts(code){
 const cuts=[]
 const visit=node=>{
   if(!node||typeof node!=='object')return
   if(node.type)for(const {start,end} of draftNodes(node))cuts.push([start,end])
   Object.values(node).forEach(visit)
 }
 visit(parseAst(code))
 // The comma after an entry goes with it. Entries inside one already cut are skipped.
 let out='',at=0
 for(const [start,end] of cuts.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){
   if(start<at)continue
   out+=code.slice(at,start)
   at=end+code.slice(end).match(/^\s*,?/)[0].length
 }
 return out+code.slice(at)
}

const releaseBuild=(_,{command,mode})=>command==='build'&&mode!=='draft'

// Edits files as they load, so source maps show the edited text too.
export const leaveOutDrafts=()=>({
 name:'leave-out-drafts',apply:releaseBuild,enforce:'pre',
 load(id){
   if(!id.startsWith(src+path.sep)||!id.endsWith('.js'))return
   const code=withoutDrafts(fs.readFileSync(id,'utf8'))
   if(path.basename(id)!=='art.js')return code
   const all="'./pages/*.jpg'"
   if(!code.includes(all))this.error('art.js no longer loads '+all)
   return code.replace(all,JSON.stringify([...releasedArt].map(file=>'./pages/'+file)))
 }
})

const strings=value=>typeof value==='string'?[value]:value&&typeof value==='object'?Object.values(value).flatMap(strings):[]
const pictures=draftArt.map(file=>({file,bytes:fs.readFileSync(path.join(src,'pages',file))}))
// Draft headings that released stories also use. Any other shared phrase fails the build, so add to this list only after checking where the phrase comes from.
const alsoReleased=new Set(['Don’t tell anyone','别告诉任何人','告诉大人','学校的心理老师','不要告訴任何人','告訴大人','學校的輔導老師'])
// Everything written for a draft, apart from its character's name and colour, which released stories share, and its id, which is matched more strictly below.
export const draftText=[...new Set(Object.entries(locales).flatMap(([lang,{stories,shelves:names}])=>[
 ...names.slice(shelves.length),
 ...stories.flatMap((story,i)=>{
   if(isReleased(i))return []
   const [title,topic,,,id,...script]=story
   return [title,topic,...strings(script),...[...storyGraph(story).nodes.values()].map(({index})=>lead(id,index,lang))]
 })
]))].filter(text=>!alsoReleased.has(text))
export const draftPictures=draftArt

// Lists every trace of an unreleased story in a built folder: words, ids, picture names and picture contents.
export function findDrafts(dir){
 const found=[]
 for(const entry of fs.readdirSync(dir,{recursive:true,withFileTypes:true})){
   if(!entry.isFile())continue
   const file=path.join(entry.parentPath,entry.name)
   const add=what=>found.push({file:path.relative(dir,file),what})
   const bytes=fs.readFileSync(file)
   const text=bytes.toString().replace(/\\u([\da-f]{4})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)))
   for(const words of draftText)if(text.includes(words))add(words)
   for(const id of draftIds)if(RegExp(`(["'\`])${id}\\1|[{,\\s]${id}:`).test(text))add(id)
   for(const {file:name,bytes:picture} of pictures){
     const stem=name.replace('.jpg','')
     const middle=Math.floor(picture.length/6)*3
     if(RegExp(`^${stem}[-.]`).test(entry.name)||text.includes('pages/'+name)||bytes.equals(picture)||text.includes(picture.subarray(middle,middle+90).toString('base64')))add(name)
   }
 }
 return found
}
export const refuseDrafts=()=>({
 name:'refuse-drafts',apply:releaseBuild,
 writeBundle({dir}){
   const found=findDrafts(dir)
   if(found.length)this.error(`This build includes ${found.length} traces of unreleased stories. The first are:\n`+found.slice(0,5).map(({file,what})=>`${file}: ${what.slice(0,60)}`).join('\n'))
 }
})
