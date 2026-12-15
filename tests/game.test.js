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

import {study,studies,knowledge,hire,configure,strip,evolve,entries} from '../game/invention.js'
import {circuit,chooseEvent,branch} from '../game/flow.js'

function workshop(n){
  const s=fresh()
  s.phase='shop';s.coins=1e35
  for(let i=1;i<n;i++)assert(buy(s,'part',i))
  return s
}
test('all eight research trees have gated forks, ascension tiers and a working final principle',()=>{
  const s=workshop(6)
  s.lab.insight=999
  assert(!study(s,0))
  assert(buy(s,'part',6))
  assert(!study(s,1))
  assert(study(s,0))
  assert(!study(s,0))
  for(let i=7;i<count;i++)assert(buy(s,'part',i))
  assert(!study(s,3))
  assert(study(s,2))
  assert(study(s,3))
  for(const world of [0,1,2]){
    if(world)s.universe.push({power:2,cores:[0,1,2,0,1,2]})
    for(const node of studies){
      if(!s.lab.known.includes(node.id))assert.equal(study(s,node.id),node.world===world)
    }
    assert.equal(s.lab.known.length,[120,168,216][world])
  }
  assert.deepEqual(knowledge(s),Array(24).fill(9))
  assert(s.lab.book.includes(16))
  const a=stats(s)
  assert(a.masters.every(Boolean))
  s.phase='ready';start(s)
  assert.equal(s.run.flow.meters[3],1)
  assert.equal(s.run.charge,1)
  assert(!study(s,0))
})
test('evolution changes downstream shafts, refunds, and archives a frozen build',()=>{
  const s=workshop(count),before=s.rivets
  assert(!evolve(s,1,3))
  for(const id of [1,2,4,6,8])assert(evolve(s,1,id))
  assert(!evolve(s,1,9))
  assert.equal(stats(s).net.nodes[2].ratio,-2)
  assert(strip(s,1))
  assert(!strip(s,1))
  assert.equal(s.rivets,before)
  for(const id of [1,3,5,7,9])assert(evolve(s,1,id))
  assert.equal(stats(s).net.nodes[2].torque,2)
  assert(study(s,0))
  assert(hire(s,0))
  assert(nextBuild(s,1))
  assert.equal(s.rivets,0)
  assert.deepEqual(s.mods,{})
  assert.equal(s.big.archive[0].mods[1],9)
  const restored=restoreFile(backup(s))
  assert.deepEqual(restored.lab,s.lab)
  assert.deepEqual(restored.big.archive[0],s.big.archive[0])
  assert.equal(restored.lab.crew[0],1)
  assert.equal(restored.lab.known[0],0)
})
test('helper ranks persist, Builder spends only when opted in and pauses for hand placement',()=>{
  const s=workshop(32)
  s.lab.insight=200
  for(let i=0;i<6;i++){
    for(let j=1;j<=3;j++)assert(hire(s,i))
    assert(!hire(s,i))
  }
  assert(s.lab.book.includes(19))
  for(const [opt,manual,n] of [[false,false,32],[true,true,32],[true,false,35]]){
    s.manual=manual;s.lab.autoBuild=opt
    s.phase='ready';start(s)
    const a=stats(s)
    for(let i=0;i<141;i++)step(s,a,.05,1)
    finish(s)
    assert.equal(s.parts.length,n)
    assert.equal(s.mods[0],1)
  }
  assert.equal(s.last.built,3)
})
test('upper tools affect real charge and pulse routes and travel in checkpoints',()=>{
  const s=workshop(9)
  assert(!configure(s,'stack',[3]))
  s.universe.push({cores:[0,1,2,0,1,2],power:0})
  const a=stats(s)
  assert(configure(s,'stack',[3]))
  assert(stats(s).charge>a.charge)
  assert(!configure(s,'portal',[0,2]))
  s.universe.push({cores:[0,1,2,0,1,2],power:1})
  assert(!configure(s,'portal',[0,0]))
  assert(configure(s,'portal',[0,2]))
  const b=stats(s)
  assert.equal(b.links,a.links+2)
  assert.equal(cascade(b.net,0,9).wave.find(n=>n.id===2).depth,1)
  assert.equal(branch(b.net,0).length,9)
  const copy=restoreFile(backup(s))
  assert.equal(copy.stack,3)
  assert.deepEqual(copy.portal,[0,2])
})
test('steam feedback powers idle turns and all six events pay along their displayed paths',()=>{
  const s=workshop(count)
  for(const i of [1,2,3,4,5])s.mods[i]=9
  const a=stats(s)
  s.phase='ready';start(s)
  for(let i=0;i<120;i++)step(s,a,.05,1)
  const r=s.run
  assert(r.flow.meters.every(n=>n>0))
  assert(r.flow.loop)
  step(s,a,.05,0)
  assert(s.lab.book.includes(6))
  assert(s.lab.book.includes(20))
  for(const [event,roll] of [[0,.6],[1,.96],[2,.14],[3,.3],[4,.45],[5,.01]]){
    r.spark=1;r.gold=false
    r.event=chooseEvent(r,a,()=>roll)
    assert.equal(r.event,event)
    const wave=circuit(a,r.spark,event).wave
    if([1,5].includes(event))assert.equal(wave.length,count)
    if(event===4)assert(wave.length>=2)
    const links=r.links
    assert(hit(s,a)>0)
    assert.equal(r.links-links,wave.length)
  }
  finish(s)
  assert(s.lab.book.includes(14))
  assert.equal(entries.length,24)
  assert.deepEqual(restoreFile(backup(s)).lab.book,s.lab.book)
})
test('legacy data receives one-time research credit and paused runs have working reservoirs',()=>{
  const s=workshop(10)
  s.rounds=42;s.cores=[1]
  delete s.lab;delete s.mods;delete s.rivets
  const copy=restoreFile(backup(s))
  assert.equal(copy.lab.peak,count)
  const amount=copy.lab.insight
  assert(amount>20)
  restoreSystems(copy)
  assert.equal(copy.lab.insight,amount)
  copy.phase='ready';start(copy);delete copy.run.flow
  restoreSystems(copy)
  step(copy,stats(copy),.05,1)
  assert(copy.run.flow.meters[0]>0)
})

import {partOffer,tuned,tuneChange,driven,layoutChange,neighbors,suggestSpot,arrangeRecipe,explain} from '../game/guide.js'

test('wheel cards distinguish local ratios from whole-machine speed and match purchases',()=>{
  const s=workshop(3),a=stats(s),copy=structuredClone(s)
  const offers=[3,4,5].map(i=>partOffer(s,i,a))
  assert.match(offers[0].copy,/branch speed/)
  assert.match(offers[1].copy,/Whole machine/)
  assert.match(offers[2].copy,/torque/)
  assert.equal(offers[0].after.manual,a.manual)
  assert(offers[1].after.manual>a.manual)
  assert.equal(offers[2].after.manual,a.manual)
  assert.deepEqual(s,copy)
  for(const [i,offer] of offers.entries()){
    const b=structuredClone(s)
    assert(buy(b,'part',i+3))
    assert.deepEqual(stats(b),offer.after)
  }
})
test('a press earns more on a torque wheel, and the preview traces the real drive and side bonus',()=>{
  const s=workshop(6)
  const best=suggestSpot(s,s.layout,6)
  assert.equal(best.parent,5)
  const slow=structuredClone(s),fast=structuredClone(s)
  buy(slow,'part',6,best)
  buy(fast,'part',6,sockets(s.layout,6).find(q=>q.parent===3&&q.x===-2))
  const a=stats(slow).net,b=stats(fast).net
  assert.equal(a.yieldBonus,.1)
  assert.equal(b.yieldBonus,.01)
  assert.deepEqual(neighbors(a,6),[5])
  assert.deepEqual([...driven(a,5)],[6])
  assert(!driven(a,3).has(6))
  assert.match(explain(a,6,n=>partName(slow,n.id)),/6% coins beside Torque wheel/)
  assert.match(layoutChange(b,a),/\+9% coins/)
  assert(slow.patterns.includes(2))
})
test('every blueprint can be previewed on a full auto build without altering the original',()=>{
  for(let ch=0;ch<6;ch++){
    const s=workshop(count)
    const initial=structuredClone(s.layout)
    for(const index of [1,2,3,4,5,6,7+ch]){
      const plan=arrangeRecipe(s.layout,index)
      assert(discovered(plan,ch).includes(index))
      assert.deepEqual(s.layout,initial)
      assert.deepEqual(restoreFile(backup({...s,layout:plan})).layout,plan)
    }
  }
})
test('upgrade previews reflect real ranks without spending money',()=>{
  const s=workshop(count),a=stats(s),copy=structuredClone(s)
  for(let i=0;i<tunes.length;i++){
    const b=structuredClone(s)
    const preview=tuned(s,[i])
    assert(buy(b,'tune',i))
    assert.deepEqual(stats(b),preview)
    assert.doesNotMatch(tuneChange(i,a,preview),/undefined|NaN|Infinity/)
  }
  assert.deepEqual(s,copy)
})

import {trick,advanceTricks} from '../game/tricks.js'
test('every build has 60 distinct trick names, distinct models, and a working opening effect per part',()=>{
  const names=new Set()
  for(let world=0;world<3;world++)for(let ch=0;ch<6;ch++){
    const s=fresh(Array(ch).fill(0))
    s.universe=Array(world).fill({power:0})
    const parts=Array.from({length:61},(_,i)=>i)
    s.parts=parts
    s.layout=layoutOf(s)
    const a=stats(s),models=new Set(),titles=new Set()
    for(const id of parts.slice(1)){
      s.parts=parts.filter(i=>i!==id).concat(id)
      const effect=trick(id,ch,a.net)
      assert(effect.v>0&&effect.label)
      titles.add(effect.title);names.add(effect.title)
      models.add(device(partType(id,ch,world),ch,id))
      s.phase='ready';start(s)
      const extra=advanceTricks(s,a,1,1)
      assert(Number.isFinite(extra)&&extra>=0)
      assert.equal(s.run.tricks.id,id)
      assert.equal(s.run.tricks.serial,1)
      assert.equal(s.run.tricks.left,2)
      step(s,a,.05,1)
      assert(Number.isFinite(s.run.speed+s.run.left+s.run.earned))
    }
    assert.equal(titles.size,60)
    assert.equal(models.size,60,'duplicate artwork in '+ch+' / '+world)
  }
  assert.equal(names.size,230)
})
test('the first trick is powered, pays once and stays in sync after a saved run resumes',()=>{
  const s=fresh()
  s.parts.push(1)
  restoreSystems(s)
  const a=stats(s)
  start(s)
  for(let i=0;i<40;i++)step(s,a,.05,0)
  assert.equal(s.run.tricks.serial,0)
  for(let i=0;i<24;i++)step(s,a,.05,1)
  assert.equal(s.run.tricks.id,1)
  assert.equal(s.run.earned,a.power*(Math.floor(s.run.turns)+1))
  const copy=JSON.parse(JSON.stringify(s))
  restoreSystems(copy)
  for(let i=0;i<100;i++){
    step(s,a,.05,1);step(copy,a,.05,1)
  }
  assert.equal(s.run.tricks.serial,2)
  assert.deepEqual(copy,s)
})
test('shaft layout scales the pinion and torque tricks, mirrored turns only pay twice once',()=>{
  const s=workshop(8)
  const a=stats(s)
  const forward=network(s.parts.map((id,i)=>({id,x:i,y:0,parent:i?i-1:undefined})),n=>partType(n.id),0)
  assert.equal(trick(3,0,forward).v,45)
  assert.equal(trick(5,0,forward).v,35)
  s.phase='ready';start(s)
  advanceTricks(s,a,1,1)
  assert.equal(s.run.tricks.mirror,1)
  for(let i=0;i<48;i++)step(s,a,.05,1,()=>.99)
  assert.equal(s.run.tricks.mirror,0)
  assert(s.run.turns>=2)
  assert(Math.abs(s.run.earned-a.power*(Math.floor(s.run.turns)+1))<1e-8)
})
test('a slowed or frozen last fraction of stamina always expires and ends payment',()=>{
  for(const slow of [.4,.8,1]){
    const s=fresh()
    s.parts.push(1,2,4)
    const a=stats(s)
    start(s)
    advanceTricks(s,a,1,1)
    assert.equal(s.run.tricks.slow,.4)
    s.run.tricks.slow=slow
    s.run.left=.018
    for(let n=0;n<45;n++)step(s,a,.05,1)
    assert.equal(s.run.left,0)
    const before=structuredClone(s)
    assert.equal(step(s,a,.05,1),0)
    assert.deepEqual(before,s)
  }
})

import {fitPlan,fitCombo,styles,signature,resolveFault,secrets,heads,drives,unlocked} from '../game/refit.js'
import {fitted} from '../game/art.js'

test('a 43-part old build can try each plan without spending or losing a single chassis',()=>{
  const s=workshop(43)
  for(const field of ['kits','spare','patents','route','momentum','report'])delete s[field]
  const old=stats(restoreSystems(s))
  const stock=structuredClone(s)
  for(let i=0;i<styles.length;i++){
    s.kits=fitPlan(s.layout,i)
    const a=stats(s)
    assert.equal(a.rig.mode,i)
    assert(a.rig.combos.includes(i))
    assert.equal(Object.keys(s.kits).length,3)
    assert.equal(s.coins,stock.coins)
    assert.deepEqual(s.layout,stock.layout)
    assert.deepEqual(s.levels,stock.levels)
    assert.deepEqual(s.parts,stock.parts)
    assert.deepEqual(s.patterns,stock.patterns)
  }
  s.kits={}
  assert.deepEqual(stats(s),old)
})

test('all 200 combinations change the head and drive while keeping the selected shaft',()=>{
  const s=workshop(43),models=new Set()
  for(let i=0;i<heads.length*drives.length;i++){
    s.kits={4:i}
    const a=stats(s)
    assert.equal(a.net.nodes[4].kind,heads[Math.floor(i/10)][1])
    assert.equal(a.net.nodes[4].parent,s.layout[4].parent)
    assert.equal(a.rig.tally[i%10],1)
    assert.match(partName(s,4),new RegExp(drives[i%10][0]))
    assert(trick(4,0,a.net).label)
    const svg=fitted(i)
    assert.doesNotMatch(svg,/NaN|undefined/)
    models.add(svg)
  }
  assert.equal(models.size,200)
})
test('recipe previews apply all 12 interactions and disconnected tools lose the bonus',()=>{
  const s=workshop(43)
  for(let i=0;i<secrets.length;i++){
    s.kits=fitCombo(s.layout,{},i)
    const rig=stats(s).rig
    assert(rig.combos.includes(i))
    assert(rig.links.length>=1)
    assert.deepEqual(fitCombo(s.layout,s.kits,i),s.kits)
  }
  const a=s.layout[3]
  const far=s.layout.find(p=>p.id>3&&Math.abs(a.x-p.x)+Math.abs(a.y-p.y)>1)
  s.kits={[a.id]:0,[far.id]:10}
  assert.equal(stats(s).rig.unique,0)
})
function refitted(mode){
  const s=workshop(43)
  s.coins=0
  s.kits=fitPlan(s.layout,mode)
  s.phase='ready'
  start(s)
  return [s,stats(s)]
}
test('let go to sprint, mint on eighth turns or conduct a full third chain',()=>{
  const [s,a]=refitted(0)
  for(let i=0;i<44;i++)step(s,a,.05,1)
  assert.equal(s.run.rig.wind,2)
  const rpm=s.run.speed
  for(let i=0;i<20;i++)step(s,a,.05,0)
  assert(s.run.rig.rush>0&&s.run.speed>rpm*1.5)
  finish(s)
  assert.equal(s.report.count,1)
  const peak=s.report.peak
  s.phase='ready';start(s)
  assert.equal(s.run.speed,Math.min(.35*peak,2*a.manual))
  const [m,b]=refitted(1)
  for(let i=0;i<200&&!m.run.rig.stamps;i++)step(m,b,.05,1,()=>.99)
  assert.equal(m.run.rig.stamps,1)
  assert(m.run.rig.extra>=7.99*b.power)
  const [n,c]=refitted(2)
  for(let i=1;i<=3;i++){
    const links=n.run.links
    n.run.spark=1
    hit(n,c,()=>.5)
    assert.equal(n.run.rig.full,i===3)
    if(i===3)assert.equal(n.run.links-links,43)
  }
  assert(n.run.charge>=.75)
  finish(m);finish(n)
  assert.equal(m.report.count,1)
  assert.equal(n.report.count,1)
})
test('malfunctions allow exactly one decision, including across a mid-run reload',()=>{
  for(let mode=0;mode<3;mode++){
    const [s,a]=refitted(mode)
    for(let i=0;i<148;i++)step(s,a,.05,1)
    assert(s.run.rig.fault>0)
    const copy=restoreSystems(JSON.parse(JSON.stringify(s)))
    const before=copy.coins
    const amount=resolveFault(copy,stats(copy),true)
    assert.equal(copy.coins,before+amount)
    assert.equal(copy.run.rig.choice,1)
    assert.equal(resolveFault(copy,a,true),0)
    assert.equal(copy.coins,before+amount)
    for(let i=0;i<60;i++)step(s,a,.05,1)
    assert.equal(s.run.rig.choice,2)
    assert.equal(resolveFault(s,a,true),0)
  }
})
test('a hands-free railway completes, unlocks drives and survives transfer with refits',()=>{
  const [s]=refitted(1)
  s.levels[5]=6;s.levels[8]=6
  s.spare=fitPlan(s.layout,2)
  const a=stats(s)
  for(let i=0;i<24&&s.route<100;i++){
    if(i){s.phase='ready';start(s)}
    while(s.run.left){
      step(s,a,.05,0,()=>.1)
      if(s.run.spark!=null)hit(s,a,()=>.5)
    }
    finish(s)
  }
  assert.equal(s.route,100)
  for(let i=0;i<10;i++)assert(unlocked(s,i))
  const restored=restoreFile(backup(s))
  for(const field of ['kits','patents','route','momentum','spare'])assert.deepEqual(restored[field],s[field])
  const bad=JSON.parse(backup(s))
  bad.save.kits[3]=200
  assert.throws(()=>restoreFile(JSON.stringify(bad)))
})
test('compressed styles are archived independently and still power later worlds',()=>{
  const s=fresh()
  s.patents=[0,2]
  for(let chapter=0;chapter<6;chapter++){
    s.phase='shop';s.coins=1e42
    for(let i=1;i<61;i++)assert(buy(s,'part',i))
    s.kits=fitPlan(s.layout,chapter%3)
    assert(nextBuild(s,chapter%3))
    assert.equal(signature(s.big.archive[chapter].kits),chapter%3)
    if(!chapter)assert.deepEqual(stats(s).rig.legacy,[1,0,0])
  }
  s.big.built=Array.from({length:18},(_,i)=>i)
  assert(ascend(s,0))
  const copy=restoreFile(backup(s))
  assert.deepEqual(copy.kits,{})
  assert.deepEqual(copy.patents,[0,2])
  const a=stats(copy)
  assert.deepEqual(a.rig.legacy,[2,2,2])
  assert(a.rig.speed>1&&a.rig.sparks>1&&a.rig.pay>1)
})
