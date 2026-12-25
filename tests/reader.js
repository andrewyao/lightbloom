import assert from 'node:assert/strict'
import {ageOf,bandOf,parseReader,placeFor} from '../src/reader.js'
import {stories} from '../src/stories/en.js'

const now=new Date(2026,11,24)
const aged=(age,gender='skip')=>({year:2026-age,month:1,gender})
const places=(id,ages,gender)=>ages.map(age=>placeFor(id,aged(age,gender),now))

for(const story of stories){
 const {min,max}=bandOf(story[4])
 assert.ok(min<=max)
}
assert.throws(()=>bandOf('toString'))
// Shown from a year before the band starts to the end of its last year.
assert.deepEqual(places('volcano',[6,7,8,11,12]),['hidden','current','current','current','younger'])
assert.deepEqual(places('pills',[9,10,14,15]),['hidden','current','current','younger'])

const born={year:2016,month:6,gender:'skip'}
assert.equal(ageOf(born,new Date(2026,4,31)),9)
assert.equal(ageOf(born,new Date(2026,5,1)),10)
assert.equal(placeFor('pills',born,new Date(2026,4,31)),'hidden')
assert.equal(placeFor('pills',born,new Date(2026,5,1)),'current')

assert.deepEqual(['girl','boy','skip'].map(g=>placeFor('bag',aged(10,g),now)),['current','hidden','current'])
assert.deepEqual(['girl','boy','skip'].map(g=>placeFor('music',aged(10,g),now)),['hidden','current','current'])
assert.equal(placeFor('bag',aged(15,'boy'),now),'hidden','an outgrown story still respects gender')

const good={year:2016,month:6,gender:'girl'}
assert.deepEqual(parseReader(JSON.stringify({...good,extra:1}),now),good)
for(const bad of [null,'','{broken','null','[]','7',...[{year:2027},{year:1800},{year:'2016'},{month:0},{month:13},{month:1.5},{gender:'x'},{gender:undefined}].map(change=>JSON.stringify({...good,...change}))])assert.equal(parseReader(bad,now),null,String(bad))
console.log('Age bands, birthdays, gender and saved readers passed')
