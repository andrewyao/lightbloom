import {storyGraph} from './story.js'
import {stories} from './stories/en.js'

export const PANEL_POINTS=10
export const FINISH_POINTS=30
// These stories deal with abuse, cruelty or self-harm and say the reader can leave at any point, so nothing in them is rewarded or recorded per panel.
const unscored=new Set(['shield','promise','swing'])

const foundKey='lightbloom.found'
const ids=stories.map(story=>story[4])
const donePrefix='lightbloom.completed.'
const doneKey=i=>donePrefix+ids[i]
const panelId=(i,n,j)=>[ids[i],n,j].join('.')
const panels=stories.map((story,i)=>[...storyGraph(story).nodes.keys()].flatMap(n=>[0,1].map(j=>panelId(i,n,j))))

export const isScored=i=>!unscored.has(ids[i])
const allPanels=new Set(ids.flatMap((_,i)=>isScored(i)?panels[i]:[]))
const available=list=>list.filter(isScored).reduce((sum,i)=>sum+panels[i].length*PANEL_POINTS+FINISH_POINTS,0)
const topScore=available(ids.map((_,i)=>i))
// One floor per name in locales[code].ranks, with the top score last. A reader with fewer stories gets lower floors.
const rankFloors=list=>[...[0,60,200,800].map(floor=>Math.round(floor*available(list)/topScore/10)*10),available(list)]

const done=new Set()
const found=new Set()
try{ids.forEach((_,i)=>{if(localStorage.getItem(doneKey(i)))done.add(i)})}catch{}
try{for(const id of JSON.parse(localStorage.getItem(foundKey)))if(allPanels.has(id))found.add(id)}catch{}

export const isDone=i=>done.has(i)
export const hasPanel=(i,n,j)=>found.has(panelId(i,n,j))
export const foundIn=i=>panels[i].filter(id=>found.has(id)).length

// The score is always derived from what was found, so replaying a scene cannot add points twice.
// list holds the positions of the stories this reader can open.
export const points=list=>list.filter(isScored).reduce((sum,i)=>sum+foundIn(i)*PANEL_POINTS+isDone(i)*FINISH_POINTS,0)

export function rank(list){
 const score=points(list)
 const floors=rankFloors(list)
 const level=floors.findLastIndex(floor=>score>=floor)
 return {level,floor:floors[level],next:floors[level+1]}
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
   // By prefix, so marks for stories missing from this build go too.
   Object.keys(localStorage).filter(key=>key.startsWith(donePrefix)).forEach(key=>localStorage.removeItem(key))
 }catch{}
}
