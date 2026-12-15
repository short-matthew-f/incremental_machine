import { chromium } from 'playwright'
import { crank,svg } from '../game/art.js'
const browser=await chromium.launch()
const page=await browser.newPage()
for (const [type,size] of [['icon',180],['icon',192],['icon',512],['mask',512]]){
  await page.setViewportSize({width:size,height:size})
  const r=type==='icon'?123:155
  await page.setContent('<body style="margin:0;background:#183142">'+svg([-r,-r,2*r,2*r].join(' '),crank())+'</body>')
  await page.screenshot({path:'game/'+type+'-'+size+'.png'})
}
await browser.close()
