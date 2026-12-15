import {finishUniverse,restoreSystems,sparkFactor} from '../game/engine.js'
import {systems,emptySystem,cost,options,fitPart,startSystem,systemInput,systemStep,gap} from '../game/systems.js'
import {layoutOf, relocate, sockets} from '../game/layout.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,available,stats,price,step,hit,finish,start,buy,ascend,nextBuild,count,partName,partType,plans,greatNames } from '../game/engine.js'
import { simulate } from './sim.js'

test('steady first run can afford a gear, then a belt',()=>{
  const s=fresh()
  for(const id of [1,2]){
    s.phase="ready"
    const a=stats(s)
    start(s)
    while(s.run.left>0)step(s,a,1/60,1)
    assert(!buy(s,'part',id))
    finish(s)
    assert(buy(s,'part',id))
    assert(!buy(s,'part',id))
    assert(s.coins>=0)
  }
  assert.deepEqual(available(s),[3,4,5])
})
test('sparks are single-use and saves resume at the same turn',()=>{
  const s=fresh()
  s.parts.push(1,2)
  const a=stats(s)
  start(s)
  for(let n=0;n<180;n++)step(s,a,1/60,1,()=>.5)
  const copy=JSON.parse(JSON.stringify(s))
  assert(hit(s,a)>0)
  assert.equal(hit(s,a),0)
  hit(copy,a)
  step(s,a,.01,1);step(copy,a,.01,1)
  assert.deepEqual(s,copy)
})
test('every line can be built first, with a single crown at the end',()=>{
  for(const lane of [0,1,2]){
    const s=fresh()
    s.phase='shop'
    assert(!nextBuild(s,0))
    while(s.parts.length<count){
      const open=available(s)
      const id=open.find(i=>i%3===lane)??open[0]
      assert(partName(s,id)&&partType(id))
      s.coins=price(s,'part',id)
      assert(buy(s,'part',id))
    }
    assert.equal(s.parts.at(-1),count-1)
    assert.deepEqual(available(s),[])
  }
})
test('build all 18 machines, ascend three times and stop',()=>{
  const s=fresh()
  let seconds=0,largeRuns=0
  for(let big=0;big<greatNames.length;big++){
    for(let small=0;small<plans.length;small++){
      const sim=simulate(s.cores,1,true,s.universe,s.big,s.cosmos)
      assert.equal(sim.s.parts.length,count)
      assert(sim.dead<10)
      seconds+=sim.time
      Object.assign(s,sim.s)
      assert(nextBuild(s,small%3))
      assert.equal(s.cores.length,small+1)
      assert.equal(s.universe.length,big)
      if(small===5)assert(!ascend(s,big))
      largeRuns+=buildSystem(big,s.big,s.cores)
      assert.equal(s.big.built.length,3*(small+1))
      if(small<5){
        assert.equal(s.parts.length,1)
        assert.equal(s.coins,0)
        assert(stats(s).auto>0)
      }
    }
    assert.equal(s.phase,'ascend')
    assert(ascend(s,big))
    assert(!ascend(s,big))
    assert.equal(s.universe.length,big+1)
    if(big<2)assert.equal(s.cores.length,0)
    else assert.equal(s.phase,'universal')
    assert(!finishUniverse(s))
    largeRuns+=buildSystem(3,s.cosmos,s.universe.map(x=>x.power))
    assert.equal(s.cosmos.built.length,9*(big+1))
  }
  assert(finishUniverse(s))
  assert(!finishUniverse(s))
  console.log('Larger runs',largeRuns)
  console.log('Simulated active hours', (seconds/3600).toFixed(1))
  assert.equal(s.phase,'complete')
  start(s);assert.equal(s.run,null)
  assert(!nextBuild(s,0))
})


test('legacy builds keep their positions with automatic and manual placement mixed',()=>{
  const s=fresh()
  delete s.layout
  s.phase='shop'
  s.coins=100000
  assert(buy(s,'part',1))
  assert(buy(s,'part',2))
  const old=layoutOf(s)
  assert.deepEqual(old.map(p=>[p.x,p.y]),[[0,0],[1,0],[1,-1]])
  const coins=s.coins
  for(const spot of [{x:1,y:0},{x:2,y:2},{x:0,y:.5},null]){
    assert(!buy(s,'part',3,spot))
    assert.equal(s.coins,coins)
    assert.deepEqual(layoutOf(s),old)
  }
  assert(buy(s,'part',3,{x:0,y:1}))
  const customized=JSON.parse(JSON.stringify(s))
  assert(buy(customized,'part',4))
  assert.deepEqual(layoutOf(customized).slice(0,4),layoutOf(s))
  assert.deepEqual(layoutOf(s).slice(0,3),old)
})
test('drive gear and belt follow the chosen direction and never leave disconnected parts',()=>{
  const s=fresh()
  s.phase='shop'
  s.coins=100000
  assert(buy(s,'part',1,{x:-1,y:0}))
  assert(!buy(s,'part',2,{x:1,y:0}))
  assert(buy(s,'part',2,{x:-2,y:0}))
  assert(!relocate(s.layout,1,{x:1,y:0}))
  assert(!relocate(s.layout,0,{x:0,y:-1}))
  assert(!relocate(s.layout,2,{x:0,y:0}))
  const swapped=relocate(s.layout,1,{x:-2,y:0})
  assert.equal(swapped[1].parent,2)
  assert.equal(swapped[2].parent,0)
  assert.equal(s.layout[1].x,-1)
  assert(relocate(s.layout,2,{x:-1,y:1}))
})
test('all hand-placed parts compress, with placement preference retained on the new crank',()=>{
  const s=fresh()
  s.phase='shop'
  s.manual=true
  while(s.parts.length<count){
    const id=available(s)[0]
    s.coins=price(s,'part',id)
    const open=sockets(layoutOf(s),id)
    assert(buy(s,'part',id,open.at(-1)))
  }
  assert.equal(s.layout.length,count)
  assert(nextBuild(s,2))
  assert.equal(s.manual,true)
  assert.deepEqual(layoutOf(s),[{id:0,x:0,y:0}])
})

function buildSystem(kind,board,source){
  let runs=0
  while(options(kind,board,source.length).length){
    if(board.bank>=cost(kind,board)){
      assert(fitPart(kind,board,source.length,options(kind,board,source.length)[0]))
      continue
    }
    assert(++runs<40)
    startSystem(kind,board,source)
    while(board.run){
      const r=board.run,p=r.targets[0]
      if(p&&(kind!==2||gap(p.angle,r.angle)<.12))systemInput(kind,r,p.x,p.y,true)
      systemStep(kind,board,.04,()=>.45)
    }
    assert(board.last.hits>0)
  }
  return runs
}
test('all large machine recipes are distinct and respect the socket limit',()=>{
  assert.equal(new Set(systems.flatMap(sys=>sys.parts.map(p=>p[0]))).size,81)
  for(let kind=0;kind<4;kind++){
    const board=emptySystem()
    assert(!fitPart(kind,board,1,0))
    board.bank=200
    assert(!fitPart(kind,board,0,0))
    assert(fitPart(kind,board,1,1))
    assert(!fitPart(kind,board,1,1))
    assert(!fitPart(kind,board,1,10))
    startSystem(kind,board,[2])
    assert(!fitPart(kind,board,1,0))
    systemStep(kind,board,.04)
    const copy=JSON.parse(JSON.stringify(board))
    systemStep(kind,copy,.04);systemStep(kind,board,.04)
    assert.deepEqual(copy,board)
  }
})
test('older saves gain empty systems without losing progress or an earned ending',()=>{
  for(const phase of ['ready','ascend','complete']){
    const s={phase,coins:1234,parts:[0,1,2]}
    restoreSystems(s)
    assert.equal(s.coins,1234)
    assert.equal(s.phase,phase)
    assert.deepEqual(s.big,emptySystem())
    assert.deepEqual(s.cosmos,emptySystem())
  }
})
test('steam rewards timing and an electrical relay chains three taps',()=>{
  const s=fresh([0])
  s.parts=[0,1,2];start(s)
  const a=stats(s)
  s.run.age=a.window*.6
  assert.equal(sparkFactor(s.run,a),3)
  s.cores.push(0)
  const electric=stats(s)
  s.run.spark=0
  for(let i=0;i<3;i++)assert(hit(s,electric)>0)
  assert.equal(s.run.spark,null)
})

import {discovered,cascade,network,patterns} from '../game/drive.js'
import {backup,restoreFile} from '../game/backup.js'
import {tunes,affordableRanks} from '../game/engine.js'

test('ratios, flywheel coast, press torque and generator current follow real shafts',()=>{
  const layout=[0,1,2,3,4,5].map((id,x)=>({id,x,y:0,parent:x?x-1:undefined}))
  const net=type=>network(layout,p=>['crank','gear','belt',type,'press','generator'][p.id],0)
  const fast=net('pinion'),slow=net('reducer')
  assert.equal(fast.nodes[1].ratio,-1)
  assert.equal(fast.nodes[2].ratio,-1)
  assert.equal(fast.nodes[3].ratio,2)
  assert.equal(slow.nodes[3].torque,2)
  assert(slow.yieldBonus>fast.yieldBonus)
  assert(slow.charge<fast.charge)
  assert(slow.coast>fast.coast)
  assert.deepEqual(cascade(fast,5,4).wave.map(n=>n.id),[5,4,3,2])
  const s=fresh()
  s.parts=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,42]
  start(s)
  const a=stats(s)
  assert(a.charge>0)
  while(s.run.left)step(s,a,.05,1.85)
  assert(s.run.bursts>0)
})
test('all master designs require a matching theme and edge adjacency',()=>{
  for(let i=1;i<patterns.length;i++){
    const layout=patterns[i][2].map((id,j)=>({id,x:[0,1,0,-1][j],y:j===2?1:0}))
    const ch=Math.max(i-7,0)
    assert(discovered(layout,ch).includes(i))
    if(i>6)assert(!discovered(layout,(ch+1)%6).includes(i))
    layout[1].x=2
    assert(!discovered(layout,ch).includes(i))
  }
})
test('full compression archives layouts and upgrades through ascension, JSON and a device transfer',()=>{
  const s=fresh()
  for(let ch=0;ch<6;ch++){
    s.phase='shop';s.coins=1e42
    for(let i=1;i<count;i++)assert(buy(s,'part',i,i===1?{x:-1,y:0}:i===2?{x:-1,y:1}:i===3?{x:-1,y:2}:undefined))
    assert(s.patterns.includes(1))
    s.design=1
    const plan=affordableRanks(s)
    for(const id of plan.ids)assert(buy(s,'tune',id))
    assert.deepEqual(s.levels,tunes.map(t=>t[4]))
    const copy=JSON.parse(JSON.stringify(s))
    assert(nextBuild(s,ch%3))
    assert.equal(s.design,1)
    assert.deepEqual(s.big.archive[ch].layout,copy.layout)
  }
  s.big.built=Array.from({length:18},(_,i)=>i)
  assert(ascend(s,0))
  const restored=restoreFile(backup(s))
  assert.deepEqual(restored.universe[0].assembly.archive,s.universe[0].assembly.archive)
  assert.equal(restored.universe[0].assembly.archive[0].layout[1].x,-1)
  assert(restored.patterns.includes(1))
  assert.equal(restored.design,1)
  assert.equal(restored.parts.length,1)
})
test('transfer banks only the exported copy and rejects cyclic or invalid input',()=>{
  const s=fresh()
  s.phase='shop';s.coins=200
  buy(s,'part',1);buy(s,'part',2);s.phase='ready'
  start(s);step(s,stats(s),1,1)
  const saved=backup(s)
  assert.equal(s.phase,'running')
  assert.equal(restoreFile(saved).phase,'shop')
  const file=JSON.parse(saved)
  file.save.layout[1].parent=2
  assert.throws(()=>restoreFile(JSON.stringify(file)))
  file.save.layout=null
  file.save.coins='invalid'
  assert.throws(()=>restoreFile(JSON.stringify(file)))
})
test('fourth spark energizes the entire machine and satellites recover missed sparks',()=>{
  const s=fresh()
  s.parts=[0,1,2,3,4,5,6,7]
  s.universe=[{power:0}]
  start(s)
  const a=stats(s)
  s.run.hits=3
  s.run.next=.01
  step(s,a,.02,1)
  assert(s.run.gold)
  assert(hit(s,a)>=3*s.parts.length*a.power)
  s.run.next=.01
  step(s,a,.02,1)
  s.run.next=.01
  step(s,a,.02,1)
  assert.equal(s.run.rescues,1)
  assert.equal(s.run.hits,5)
})
test('advanced upper games award rail, constellation, chime and reflected catches',()=>{
  for(let kind=0;kind<4;kind++){
    const board=emptySystem()
    board.built=[0,1,2]
    startSystem(kind,board,[1])
    const r=board.run
    assert(r.t.advanced)
    const n=[4,5,1,1][kind]
    for(let i=0;i<n;i++){
      const p={id:i+1,x:[74,180,286][i%3],y:110,drift:0,angle:kind===3?Math.PI/2:r.angle,age:kind===3?1.35:1.7,life:kind===0?1.8:3}
      r.targets=[p];r.next=2
      if(kind!==3)systemInput(kind,r,p.x,p.y,true)
      systemStep(kind,board,.02)
    }
    assert.equal(r.hits,n)
    if(kind!==3)assert(r.flashes.at(-1).multiplier>=2)
  }
})

import {execFileSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
import {device} from '../game/art.js'
import {evolution} from '../game/drive.js'
test('every shipped module parses, including browser-only views',()=>{
  for(const file of readdirSync('game').filter(f=>f.endsWith('.js'))){
    execFileSync(process.execPath,['--check','game/'+file],{stdio:'inherit'})
  }
})
test('all 18 builds have valid SVG and the correct generation of workshop tools',()=>{
  const tools=new Set()
  for(let world=0;world<3;world++)for(let ch=0;ch<6;ch++){
    const s=fresh(Array(ch).fill(0))
    s.universe=Array(world).fill({power:0})
    for(let id=0;id<count;id++){
      const kind=partType(id,ch,world)
      assert.doesNotMatch(device(kind,ch,id),/undefined|NaN/)
      if(evolution(kind)){
        assert.equal(evolution(kind).name,partName(s,id))
        tools.add(kind)
      }
    }
  }
  assert.equal(tools.size,20)
})
