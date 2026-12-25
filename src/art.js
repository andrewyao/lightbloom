const sheets=import.meta.glob('./pages/*.jpg',{eager:true,query:'?url',import:'default'})
export function flower(size=34,color='#f47c54'){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="-22 -22 44 44">${Array.from({length:6},(_,i)=>`<ellipse ry="11" rx="7" cy="-10" transform="rotate(${60*i})" fill="${color}"/>`).join('')}<circle r="7" fill="#ffe290"/></svg>`
}
// Each row contains the opening illustration followed by the two possible outcomes.
export function picture(i,row,col=0,cover=false){
 return `<span class="frame" aria-hidden="true"><span class="ink" style="background-image:url(${sheets[`./pages/${cover?'cover-':''}${i}.jpg`]});background-position:${col*50}% ${row*50}%"></span><span class="magic">✦</span><span class="magic">✧</span></span>`
}

// Paired stories share a 4 × 3 sheet. Extra scenes can supply their own
// five filenames in reading order (setup × 3, then outcomes A and B).
export function scenePicture(i,{index,art},slot){
 if(!art&&slot>=2)return picture(i,index,slot-2)
 const file=art?art[slot]:'intro-'+Math.floor(i/2)+'.jpg'
 const url=sheets['./pages/'+file]
 if(!url)throw Error('Missing manga art '+file)
 const crop=art?'background-size:cover':`background-size:400% 300%;background-position:${(i%2*2+slot)*100/3}% ${index*50}%`
 return `<span class="frame" aria-hidden="true"><span class="ink" style="background-image:url(${url});${crop}"></span></span>`
}
