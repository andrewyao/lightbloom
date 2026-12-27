import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {build} from 'vite'
import {draftPictures,draftText,findDrafts,leaveOutDrafts,refuseDrafts} from '../scripts/released.js'

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'released-'))
const make=(name,plugins,options)=>build({configFile:false,base:'./',logLevel:'silent',plugins,build:{outDir:path.join(tmp,name),emptyOutDir:true,...options}})
try{
 assert.deepEqual(findDrafts('dist'),[],'the build includes only released stories')
 const seen=new Set(findDrafts('dist-draft').map(({what})=>what))
 assert.deepEqual([...draftText,...draftPictures,'promise','swing'].filter(what=>!seen.has(what)),[],'the search finds every draft phrase and picture in a draft build')

 await Promise.all([
   make('maps',[leaveOutDrafts(),refuseDrafts()],{sourcemap:true}).then(()=>{
     const map=fs.readdirSync(path.join(tmp,'maps/assets')).find(file=>file.endsWith('.map'))
     assert.match(fs.readFileSync(path.join(tmp,'maps/assets',map),'utf8'),/Leo’s first radio show/,'the source map holds the story files')
   }),
   assert.rejects(make('all',[refuseDrafts()]),/traces of unreleased stories/,'a build with the drafts fails'),
   assert.rejects(make('title',[{name:'leak',enforce:'post',transform:(code,id)=>id.endsWith('i18n.js')?code.replace('Leave whenever you like','The Quiet Swing'):null},leaveOutDrafts(),refuseDrafts()]),/The Quiet Swing/,'a draft title in the interface text fails the build')
 ])

 const leak=(file,content,what)=>{
   const dir=fs.mkdtempSync(path.join(tmp,'leak-'))
   fs.writeFileSync(path.join(dir,file),content)
   assert.ok(findDrafts(dir).some(found=>found.what===what),`${what} is found in ${file}`)
 }
 const picture=fs.readFileSync('src/pages/22.jpg')
 leak('stories.json','["The Promise"]','The Promise')
 leak('app.js.map',JSON.stringify({sourcesContent:['安靜的鞦韆']}).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt().toString(16).padStart(4,'0')),'安靜的鞦韆')
 leak('sw.js','cache(["src/pages/cover-23.jpg"])','cover-23.jpg')
 leak('23-abc.jpg','','23.jpg')
 leak('renamed.bin',picture,'22.jpg')
 leak('app.css',`a{background:url(data:image/jpeg;base64,${picture.toString('base64')})}`,'22.jpg')
 console.log(`Only released stories are built. ${draftText.length} draft phrases and ${draftPictures.length} pictures are refused`)
}finally{
 fs.rmSync(tmp,{recursive:true})
}
