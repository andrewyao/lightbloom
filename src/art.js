const sheets=import.meta.glob('./pages/*.jpg',{eager:true,query:'?url',import:'default'})
export function flower(size=34,color='#f47c54'){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="-22 -22 44 44">${Array.from({length:6},(_,i)=>`<ellipse ry="11" rx="7" cy="-10" transform="rotate(${60*i})" fill="${color}"/>`).join('')}<circle r="7" fill="#ffe290"/></svg>`
}
// Each row contains the opening illustration followed by the two possible outcomes.
export function picture(i,row,col=0,cover=false){
 return `<span class="frame" aria-hidden="true"><span class="ink" style="background-image:url(${sheets[`./pages/${cover?'cover-':''}${i}.jpg`]});background-position:${col*50}% ${row*50}%"></span><span class="magic">✦</span><span class="magic">✧</span></span>`
}
