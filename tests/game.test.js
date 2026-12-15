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
