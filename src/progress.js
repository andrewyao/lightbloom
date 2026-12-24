import {stories} from './stories/en.js'

export const PANEL_POINTS=10
export const FINISH_POINTS=30
// These stories deal with abuse, cruelty or self-harm and say the reader can leave at any point, so nothing in them is rewarded or recorded per panel.
const unscored=new Set(['shield','promise','swing'])

const foundKey='lightbloom.found'
const ids=stories.map(story=>story[4])
const doneKey=i=>'lightbloom.completed.'+ids[i]
const panelId=(i,n,j)=>[ids[i],n,j].join('.')
const panelsOf=i=>stories[i].slice(6).flatMap((_,n)=>[0,1].map(j=>panelId(i,n,j)))

export const isScored=i=>!unscored.has(ids[i])
const allPanels=new Set(ids.flatMap((_,i)=>isScored(i)?panelsOf(i):[]))
const topScore=allPanels.size*PANEL_POINTS+ids.filter((_,i)=>isScored(i)).length*FINISH_POINTS
// One floor per name in locales[code].ranks.
const rankFloors=[0,60,200,800,topScore]

const done=new Set()
const found=new Set()
try{ids.forEach((_,i)=>{if(localStorage.getItem(doneKey(i)))done.add(i)})}catch{}
try{for(const id of JSON.parse(localStorage.getItem(foundKey)))if(allPanels.has(id))found.add(id)}catch{}

export const isDone=i=>done.has(i)
export const hasPanel=(i,n,j)=>found.has(panelId(i,n,j))
export const foundIn=i=>panelsOf(i).filter(id=>found.has(id)).length

// The score is always derived from what was found, so replaying a scene cannot add points twice.
export const points=()=>found.size*PANEL_POINTS+[...done].filter(isScored).length*FINISH_POINTS

export function rank(){
 const score=points()
 const level=rankFloors.findLastIndex(floor=>score>=floor)
 return {level,floor:rankFloors[level],next:rankFloors[level+1]}
}
export function findPanel(i,n,j){
 if(!isScored(i))return
 found.add(panelId(i,n,j))
 try{localStorage.setItem(foundKey,JSON.stringify([...found]))}catch{}
}
export function finishStory(i){
 done.add(i)
 try{localStorage.setItem(doneKey(i),'yes')}catch{}
}
export function clearProgress(){
 done.clear()
 found.clear()
 try{
   localStorage.removeItem(foundKey)
   ids.forEach((_,i)=>localStorage.removeItem(doneKey(i)))
 }catch{}
}
