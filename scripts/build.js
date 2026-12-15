import { mkdir, copyFile, readFile, writeFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const output = 'dist/'
await mkdir(output,{recursive:true})
const files = (await readdir('game')).sort()
for (const file of files) await copyFile('game/'+file,output+file)
for (const [dir,name] of [['@fontsource/lilita-one','lilita-one-latin-400-normal'],['@fontsource-variable/nunito','nunito-latin-wght-normal']]) {
  const font = name+'.woff2', license = name+'-LICENSE.txt'
  await copyFile('node_modules/'+dir+'/files/'+font,output+font)
  await copyFile('node_modules/'+dir+'/LICENSE',output+license)
  files.push(font,license)
}
const template = await readFile('scripts/worker.js','utf8')
const hash = createHash('sha256').update(template)
for (const file of files) hash.update(file).update(await readFile(output+file))
const id = hash.digest('hex').slice(0,12)
await writeFile(output+'sw.js',template.replace('__BUILD__',id).replace('__FILES__',JSON.stringify(files)))
await writeFile(output+'.nojekyll','')
console.log('Built',id)
