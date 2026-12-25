// Each row is [stable id, destination A, destination B]. Null ends the path.
// Unmapped stories follow the original script in order, retaining saved ids.
const routes={
 page:[[0,1,2],[1,2,2],[2,null,null]]
}
export function storyGraph([,,,,key,summary,...steps],route=routes[key]){
 const rows=route??steps.map((_,i)=>{
   const next=i+1<steps.length?i+1:null
   return [i,next,next]
 })
 const nodes=new Map()
 if(!steps.length||rows.length!==steps.length)throw Error('Missing scenes in '+key)
 rows.forEach(([id,a,b,art],index)=>{
   const [heading,prompt,...answers]=steps[index]
   const {setting,question,warning,endings}=answers[4]??{}
   const choices=[a,b].map((next,j)=>({
     label:answers[j*2],text:answers[j*2+1],next,ending:endings?.[j]
   }))
   nodes.set(id,{id,index,heading,prompt,choices,art,setting,question,warning})
 })
 const start=rows[0][0]
 const seen=new Set(),active=new Set()
 function visit(id){
   if(id===null||seen.has(id))return
   if(active.has(id)||!nodes.has(id))throw Error('Invalid path in '+key)
   active.add(id)
   nodes.get(id).choices.forEach(c=>visit(c.next))
   active.delete(id)
   seen.add(id)
 }
 visit(start)
 if(seen.size!==steps.length)throw Error('Unreachable or duplicate scene in '+key)
 return {start,nodes,key,summary}
}
