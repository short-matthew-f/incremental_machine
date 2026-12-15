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
  let seconds=0
  for(let big=0;big<greatNames.length;big++){
    for(let small=0;small<plans.length;small++){
      const sim=simulate(s.cores,1,true,s.universe)
      assert.equal(sim.s.parts.length,count)
      assert(sim.dead<10)
      seconds+=sim.time
      Object.assign(s,sim.s)
      assert(nextBuild(s,small%3))
      assert.equal(s.cores.length,small+1)
      assert.equal(s.universe.length,big)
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
  }
  console.log('Simulated active hours', (seconds/3600).toFixed(1))
  assert.equal(s.phase,'complete')
  start(s);assert.equal(s.run,null)
  assert(!nextBuild(s,0))
})
