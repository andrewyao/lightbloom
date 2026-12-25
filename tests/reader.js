import assert from 'node:assert/strict'
import {bandOf,parseReader,placeFor} from '../src/reader.js'
import {stories} from '../src/stories/en.js'

const places=(id,gender='skip')=>['6-10','10-12','12+'].map(band=>placeFor(id,{band,gender}))

for(const story of stories){
 const {min,max}=bandOf(story[4])
 assert.ok(min<=max)
}
assert.throws(()=>bandOf('toString'))
assert.deepEqual(places('hand'),['current','current','younger'])
assert.deepEqual(places('volcano'),['current','current','younger'])
assert.deepEqual(places('team'),['current','current','current'])
for(const id of ['music','bag','dare','vape','gummies','pills','swing'])assert.deepEqual(places(id),['hidden','current','current'],id)

assert.deepEqual(places('bag','girl'),['hidden','current','current'])
assert.deepEqual(places('bag','boy'),['hidden','hidden','hidden'])
assert.deepEqual(places('music','boy'),['hidden','current','current'])
assert.deepEqual(places('music','girl'),['hidden','hidden','hidden'])

const good={band:'10-12',gender:'girl'}
assert.deepEqual(parseReader(JSON.stringify({...good,extra:1})),good)
assert.equal(parseReader('{"year":2016,"month":6,"gender":"girl"}'),null,'a saved birthday is asked again')
for(const bad of [null,'','{broken','null','[]','7',...[{band:'7-9'},{band:10},{band:undefined},{gender:'x'},{gender:undefined}].map(change=>JSON.stringify({...good,...change}))])assert.equal(parseReader(bad),null,String(bad))
console.log('Age bands, gender and saved readers passed')
