import { chromium,webkit } from 'playwright'
import { serve } from '../scripts/server.js'
import { once } from 'node:events'
import { fresh, count, available } from '../game/engine.js'
import { cp, mkdtemp, appendFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'

const tmp=await mkdtemp(tmpdir()+'/machine-')
await cp('dist',tmp+'/game',{recursive:true})
const server=serve(0,tmp)
await once(server,'listening')
const url=process.env.URL||'http://127.0.0.1:'+server.address().port+'/game/'
const key='perfect-machine.save.1'
async function check(engine){
  const b=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_BIN}:{})
  try{
    const errors=[]
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
    p.setDefaultTimeout(10000)
    p.on('pageerror',e=>errors.push(String(e)))
    await p.goto(url)
    await p.waitForSelector('#arm')
    await p.waitForFunction(()=>navigator.serviceWorker!==undefined)
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
    const get=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
    await p.tap('#shop')
    await p.tap('#sandbox')
    const slot=(x,y)=>'[data-cell="'+x+','+y+'"]'
    await p.tap(slot(1,0))
    await p.tap('[data-kit="1"]')
    await p.tap(slot(1,-1))
    assert.equal(await p.locator('#draft [data-belt]').count(),1)
    await p.tap('#clearBench')
    assert.equal(await p.locator('#draft [data-belt]').count(),0)
    await p.tap('#undo')
    assert.equal(await p.locator('#draft [data-belt]').count(),1)
    await p.locator(slot(1,-1)).dragTo(p.locator(slot(0,-1)))
    assert.equal(await p.locator(slot(0,-1)).getAttribute('aria-label'),'Belt')
    await p.tap('#back')
    assert.equal((await get()).coins,0)
    assert.deepEqual((await get()).parts,[0])
    await p.tap('#mode')
    await p.tap('#exit')
    await p.locator('#drive').hover()
    await p.mouse.down()
    await p.waitForSelector('#workshop:not([hidden])',{timeout:22000})
    await p.mouse.up()
    const before=await get()
    await p.tap('[data-buy="1"]')
    await p.tap(slot(-1,0))
    await p.tap('#cancel')
    assert.deepEqual(await get(),before)
    await p.tap('[data-buy="1"]')
    await p.tap(slot(-1,0))
    await p.tap('#confirm')
    await p.waitForSelector('#arrange')
    assert.equal((await get()).layout[1].x,-1)
    await p.tap('#arrange')
    await p.tap(slot(-1,0))
    await p.tap(slot(0,-1))
    await p.tap('#confirm')
    await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).layout[1].y===-1,key)
    assert.equal((await get()).coins,before.coins-9)
    assert.deepEqual((await get()).parts,[0,1])
    console.log(engine.name(),'gear purchased')
    if(engine===chromium&&!process.env.URL){
      await appendFile(tmp+'/game/index.html','<!-- update test -->')
      await appendFile(tmp+'/game/sw.js','\n// test build\n')
      const countNavigation=()=>p.evaluate(()=>document.documentElement.nextSibling?.textContent?.trim())
      await p.reload()
      await p.waitForFunction(()=>document.documentElement.nextSibling?.textContent?.trim()==='update test',null,{timeout:16000})
      assert.equal(await countNavigation(),'update test')
      assert.deepEqual((await get()).parts,[0,1])
      console.log('Updated via automatic reload, save intact')
    }
    if (engine===webkit && !process.env.URL){
      server.close()
      server.closeAllConnections()
    } else if(engine===chromium) await p.context().setOffline(true)
    await p.reload()
    await p.waitForSelector('#arm')
    assert.deepEqual((await get()).parts,[0,1])
    if (engine===webkit && !process.env.URL) {
      server.listen(+new URL(url).port,'127.0.0.1')
      await once(server,'listening')
    } else if(engine===chromium) await p.context().setOffline(false)
    assert.equal((await get()).layout[1].y,-1)
    console.log(engine.name(),engine===webkit && process.env.URL?'reload OK':'offline launch OK')
    await p.tap('#exit')
    await p.tap('#settings')
    await p.tap('#map')
    await p.tap('[data-scale="2"]')
    await p.tap('#close')
    assert.deepEqual(errors,[])
    if(process.env.URL)return
    const saved=fresh([0,1,2,0,1])
    saved.reduced=true
    saved.universe=[{cores:[0,0,1,1,2,2],power:0},{cores:[0,0,1,1,2,2],power:1}]
    saved.phase='shop'
    while(saved.parts.length<count)saved.parts.push(available(saved)[0])
    const page=await b.newPage({viewport:{width:375,height:667},serviceWorkers:'block'})
    page.on('pageerror',e=>errors.push(String(e)))
    await page.addInitScript(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,saved])
    await page.goto(url)
    await page.click('#next')
    await page.click('[data-choice="0"]')
    await page.click('#ascend')
    await page.click('[data-choice="2"]')
    await page.waitForSelector('#diagram')
    assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).phase,key),'complete')
    assert.deepEqual(errors,[])
    console.log(engine.name(),'universal finale OK')
  } finally {await b.close()}
}
try{for(const engine of (process.env.ENGINE==='chromium'?[chromium]:process.env.ENGINE==='webkit'?[webkit]:[chromium,webkit]))await check(engine)}
finally{server.close();await rm(tmp,{recursive:true,force:true})}
