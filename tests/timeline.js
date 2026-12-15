// Replay the shipped economy and all four upper-scale games with seeded inputs.
import {fresh,plans,available,price,buy,tunes,stats,start,step,hit,finish,nextBuild,count,ascend,finishUniverse} from '../game/engine.js'
import {options,cost,fitPart,startSystem,systemStep,systemInput,gap} from '../game/systems.js'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

const profiles={
  relaxed:{speed:1,sparks:.33,delay:1.1,accuracy:.53,read:6,shop:3,auto:true,modules:[0,0,1,2,1,0]},
  steady:{speed:1,sparks:.75,delay:.65,accuracy:.75,read:4,shop:2,modules:[0,1,2,0,1,2]},
  active:{speed:1.55,sparks:.96,delay:.35,accuracy:.93,read:2,shop:1.5,modules:[1,1,0,1,1,2]}
}
const minutes=seconds=>+(seconds/60).toFixed(1)
export function timeline(mode='steady',seed=7543){
  const cfg=profiles[mode],s=fresh()
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  let seconds=0,large=0,streak=0,worst=0,small=0,upper=0,soon=[],events=[],misses=0
  function forge(kind,board,source){
    let misses=0,rounds=0
    while(options(kind,board,source.length).length){
      if(board.bank>=cost(kind,board)){
        assert(fitPart(kind,board,source.length,options(kind,board,source.length)[0]))
        seconds+=cfg.shop
        misses=0
        continue
      }
      assert(++rounds<300,'upper machine stalled')
      startSystem(kind,board,source)
      upper++
      seconds+=cfg.read
      const attempts=new Map()
      while(board.run){
        const r=board.run
        for(const p of r.targets)if(!attempts.has(p))attempts.set(p,random()<cfg.accuracy)
        const p=r.targets.find(p=>attempts.get(p))
        if(p&&(kind===2?gap(p.angle,r.angle)<.2:p.age>cfg.delay*.65))systemInput(kind,r,p.x,p.y,true)
        const dt=Math.min(.05,r.t.duration-r.time)
        systemStep(kind,board,dt,random)
        seconds+=dt;large+=dt
      }
      if(board.bank<cost(kind,board))worst=Math.max(worst,++misses)
    }
  }
  for(let big=0;big<3;big++){
    for(let n=0;n<6;n++){
      const since=seconds,round=s.rounds
      let dead=0
      while(s.parts.length<count){
        assert(s.rounds-round<1500,'small machine stalled')
        s.phase='ready'
        const a=stats(s)
        start(s)
        let target=null,delay=0
        while(s.run.left>0){
          const input=cfg.auto&&a.auto>=.7?0:cfg.speed
          step(s,a,.05,input,random)
          const r=s.run
          if(r.spark!==target){
            target=r.spark
            if(target!=null)delay=random()<cfg.sparks?cfg.delay*(.7+.6*random()):Infinity
          }
          if(r.spark!=null&&(r.age||0)>=delay)hit(s,a,random)
        }
        seconds+=s.run.time+cfg.read
        small+=s.run.time
        finish(s)
        let purchases=0
        while(s.parts.length<count){
          const first=available(s).sort((a,b)=>a-b)[0]
          const ids=tunes.map((t,i)=>i).filter(i=>s.parts.length>=tunes[i][3]&&s.levels[i]<tunes[i][4])
          const tune=ids.sort((a,b)=>price(s,'tune',a)-price(s,'tune',b))[0]
          const useTune=tune!=null&&s.parts.length>=3&&price(s,'tune',tune)<price(s,'part',first)
          if(!buy(s,useTune?'tune':'part',useTune?tune:first))break
          purchases++
          seconds+=cfg.shop
        }
        if(!s.design&&s.patterns.length>1)s.design=s.patterns[1]
        if(s.patterns.includes(2))s.design=2
        if(s.patterns.includes(3)&&cfg.auto)s.design=3
        if(!purchases)misses++
        streak=purchases?0:streak+1
        dead=Math.max(dead,streak)
        if(n===0&&big===0)soon.push([minutes(seconds),s.parts.length,s.levels.reduce((a,b)=>a+b),s.rounds])
      }
      assert(nextBuild(s,cfg.modules[n]))
      const pre=seconds
      forge(big,s.big,s.cores)
      events.push({world:big+1,build:plans[n][0],runs:s.rounds-round,minutes:minutes(pre-since),dry:dead,elapsed:minutes(seconds)})
    }
    assert(ascend(s,big))
    forge(3,s.cosmos,s.universe.map(x=>x.power))
  }
  assert(finishUniverse(s))
  return {mode,events,soon,summary:{mode,runs:s.rounds,misses,upper,smallMin:minutes(small),upperMin:minutes(large),totalMin:minutes(seconds),longestDry:Math.max(...events.map(e=>e.dry)),upperDry:worst,saveKB:Math.ceil(JSON.stringify(s).length/1024)}}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const results=Object.keys(profiles).map(mode=>timeline(mode))
  console.table(results.map(r=>r.summary))
  for(const r of results){
    const times=[2,3,5,7,10,15,20,30,45,61].map(n=>r.soon.find(p=>p[1]>=n))
    console.log(r.mode,'minutes / parts / upgrade ranks / runs',times)
    console.table(r.events)
  }
}
