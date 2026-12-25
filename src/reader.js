// The ages each story is written for. gender limits a story to that reader; without one, everyone gets it.
// Keep the table here, not in the story files, so it cannot differ between languages.
const bands={
 music:{min:9,max:12,gender:'boy'},
 bag:{min:9,max:12,gender:'girl'},
 star:{min:9,max:12},
 heart:{min:10,max:13},
 hand:{min:7,max:10},
 chat:{min:10,max:13},
 cell:{min:9,max:12},
 shield:{min:7,max:12},
 vape:{min:10,max:13},
 gummies:{min:10,max:13},
 pills:{min:11,max:14},
 volcano:{min:8,max:11},
 test:{min:10,max:13},
 library:{min:9,max:12},
 team:{min:8,max:12},
 umbrella:{min:7,max:10},
 chair:{min:7,max:10},
 wallet:{min:7,max:10},
 coins:{min:8,max:11},
 page:{min:7,max:10},
 dare:{min:9,max:12},
 brave:{min:11,max:14},
 promise:{min:10,max:13},
 swing:{min:11,max:14}
}
// The age bands a reader can pick. They open stories written for readers starting at opensTo or younger.
// Stories that end before from count as outgrown. 6–10 stops at 8, so it leaves out puberty, dares and drugs.
export const readerBands=[
 {id:'6-10',from:6,opensTo:8},
 {id:'10-12',from:10,opensTo:12},
 {id:'12+',from:12,opensTo:Infinity}
]
export const genders=['girl','boy','skip']
export const readerKey='lightbloom.reader'
export function bandOf(id){
 if(!Object.hasOwn(bands,id))throw Error('No age band for '+id)
 return bands[id]
}
export function placeFor(id,reader){
 const {min,max,gender}=bandOf(id)
 const {from,opensTo}=readerBands.find(b=>b.id===reader.band)
 if(gender&&reader.gender!=='skip'&&reader.gender!==gender)return 'hidden'
 if(min>opensTo)return 'hidden'
 return max<from?'younger':'current'
}

// Answers saved when the game asked for a birthday have no band, so those readers are asked again.
export function parseReader(text){
 try{
   const {band,gender}=JSON.parse(text)
   if(readerBands.some(b=>b.id===band)&&genders.includes(gender))return {band,gender}
 }catch{}
 return null
}
export function loadReader(){
 try{return parseReader(localStorage.getItem(readerKey))}catch{return null}
}
export function saveReader(reader){
 try{localStorage.setItem(readerKey,JSON.stringify(reader))}catch{}
}
export function clearReader(){
 try{localStorage.removeItem(readerKey)}catch{}
}
