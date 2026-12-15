// Compare the same budget across four play styles. The table shows income
// in multiples of the next part price, averaged over 25 runs per cell.
import {fresh,stats,start,step,hit,finish,buy,price} from '../game/engine.js'
import {fitPlan,styles,resolveFault} from '../game/refit.js'
import assert from 'node:assert/strict'
for(const size of [12,43,58]){
  const stock=fresh()
  stock.phase='shop';stock.coins=1e40
  while(stock.parts.length<size)assert(buy(stock,'part',stock.parts.length))
  const cost=price(stock,'part',size)
  for(let i=0;i<stock.levels.length;i++){
    while(price(stock,'tune',i)<cost*.5&&buy(stock,'tune',i)){}
  }
  const rows=[]
  for(const style of [-1,0,1,2]){
    const row={plan:styles[style]?.[0]||'Original'}
    for(const play of ['motor','hold','catch','sprint']){
      const s=structuredClone(stock)
      s.coins=0
      if(style>=0)s.kits=fitPlan(s.layout,style)
      const a=stats(s)
      let seed=234
      const random=()=>((seed=seed*16807%2147483647)/2147483647)
      for(let iter=0;iter<25;iter++){
        s.phase='ready';start(s)
        const r=s.run
        while(r.left){
          assert(r.time<120)
          const release=play==='sprint'&&(r.rig.rush||r.rig.wind>=2)
          step(s,a,.05,play==='motor'||release?0:1,random)
          if(r.rig.fault&&play==='sprint')resolveFault(s,a,true)
          if(['catch','sprint'].includes(play)&&r.spark!=null&&r.age>.55)hit(s,a,random)
        }
        finish(s)
      }
      row[play]=+(s.coins/25/cost).toFixed(2)
    }
    rows.push(row)
  }
  console.log(size+' parts')
  console.table(rows)
}
