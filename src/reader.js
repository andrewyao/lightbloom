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
// Readers meet a topic this many years before its band starts.
const EARLY=1
export const genders=['girl','boy','skip']
export const readerKey='lightbloom.reader'
export const firstAge=Math.min(...Object.values(bands).map(({min})=>min))-EARLY
export function bandOf(id){
 if(!Object.hasOwn(bands,id))throw Error('No age band for '+id)
 return bands[id]
}
// The birth day is unknown, so a reader turns a year older on the 1st of the birth month.
export const ageOf=({year,month},now)=>now.getFullYear()-year-(now.getMonth()+1<month)

export function placeFor(id,reader,now){
 const {min,max,gender}=bandOf(id)
 const age=ageOf(reader,now)
 if(gender&&reader.gender!=='skip'&&reader.gender!==gender)return 'hidden'
 if(age<min-EARLY)return 'hidden'
 return age>max?'younger':'current'
}
export const birthYears=now=>Array.from({length:101},(_,i)=>now.getFullYear()-i)

export function parseReader(text,now){
 try{
   const {year,month,gender}=JSON.parse(text)
   if(birthYears(now).includes(year)&&Number.isInteger(month)&&month>=1&&month<=12&&genders.includes(gender))return {year,month,gender}
 }catch{}
 return null
}
export function loadReader(){
 try{return parseReader(localStorage.getItem(readerKey),new Date())}catch{return null}
}
export function saveReader(reader){
 try{localStorage.setItem(readerKey,JSON.stringify(reader))}catch{}
}
export function clearReader(){
 try{localStorage.removeItem(readerKey)}catch{}
}
