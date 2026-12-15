// Derive the shop and bench explanations from the same numbers that pay out.
import {stats,chapter,partName,partType,fitting,fmt,tunes} from './engine.js'
import {network,patterns,discovered} from './drive.js'
import {addPart,relocate,sockets} from './layout.js'
import {properties} from './catalog.js'

export const number=x=>x>=1000?fmt(x):String(+x.toFixed(2))
const sign=x=>(x>0?'+':'')+number(x)
export const percent=(before,after)=>sign((after/before-1)*100)+'%'
export function turnChange(before,after){
  const from=number(before.power),to=number(after.power)
  return (from===to?percent(before.power,after.power):from+' → '+to)+' coins/turn'
}
export function tuneChange(id,before,after){
  const change=(key,label,m=1,unit='')=>label+' '+number(before[key]*m)+unit+' → '+number(after[key]*m)+unit
  switch(id){
    case 0: return change('manual','Hand speed',60,' RPM')
    case 1: case 16:return change('duration','Stamina',1,'s')
    case 3:return change('coast','Coast after release',1,'s')
    case 4: case 17:return after.links>before.links?change('links','Parts per spark'):'All parts linked · helps as you grow'
    case 5: case 14:return after.auto>0?change('auto','Hands-free',60,' RPM'):'Needs an automatic drive'
    case 6: case 20:return change('spark','Spark payout',1,'×')
    case 8:return change('crit','Critical chance',100,'%')
    case 9:return change('interval','Spark wait',1,'s')
    case 10:return change('boost','Boost after a tap',1,'s')
    case 11: case 21:return change('manual','Hand speed',60,' RPM')+' · boosts motors too'
    case 12:return change('echo','Spark repeats',100,'%')
    case 18:return change('turbo','Boost speed',1,'×')
    case 19:return change('critValue','Critical payout',1,'×')
    default:return turnChange(before,after)
  }
}
export function tuned(s,ids){
  const levels=s.levels.slice()
  for(const i of ids)levels[i]++
  return stats({...s,levels})
}
export function bundleSummary(s,ids){
  const ranks=new Map()
  for(const i of ids)ranks.set(i,(ranks.get(i)||0)+1)
  return Array.from(ranks,([i,n])=>tunes[i][0]+(n===1?'':' ×'+n)).join(' · ')
}

const tips=[
  'Carries power to the next part',
  'Put beside a generator for faster bursts',
  'Put beside a press for more coins',
  'Pays more on a slow, strong shaft',
  'Fast shafts fill the boost meter sooner',
  'Beside a generator it charges bursts faster',
  'Extends sparks that pass through it'
]
export function purpose(n){
  if(n.kind==='pinion')return 'Doubles this branch’s speed. Feed a generator.'
  if(n.kind==='reducer')return 'Halves branch speed for double torque. Feed a press.'
  if(n.kind==='belt')return 'Passes on speed and keeps spin direction.'
  if(n.kind==='crank')return 'Drives every branch. Hold or turn it in circles.'
  return tips[n.group]+'.'
}
export function partOffer(s,id,before){
  const next={...s,parts:[...s.parts]}
  addPart(next,id)
  next.parts.push(id)
  const after=stats(next),n=after.net.nodes[id],index=fitting(id)
  const gain=percent(before.power,after.power)+' coins/turn'
  const name=partName(s,id)
  let copy
  if(id===1)copy='Earn more each turn. Next up, a belt.'
  else if(id===2)copy='Tap glowing parts for bonus coins.'
  else if(id===3)copy='2× branch speed. Boosts generators.'
  else if(id===5)copy='2× branch torque. Boosts presses.'
  else if(id===60)copy='Completes the machine for compression.'
  else if(index>=0){
    const main=[percent(before.manual,after.manual)+' crank speed','Coins on every turn',
      '+'+number(after.duration-before.duration)+'s per run','+1 spark link'][index%4]
    copy=index===0&&chapter(s)===0?'Whole machine spins '+number(100*(after.manual/before.manual-1))+'% faster.'
      :index===1&&chapter(s)===0?'Earn more beside a Flywheel or Torque wheel.'
      :index>=4?(index%4===1?'':main+' · ')+properties[index]:index===1?tips[n.group]:main
  }else copy=purpose(n)
  return {name,copy,gain:s.manual?(index%4===1?'Extra coins + placement bonus':'Base +24.5% coins/turn'):gain,after}
}

// A drive branch follows parents only. Nearby parts and wormholes can help
// with bonuses or pulses but do not transmit a change of gear ratio.
export function driven(net,id){
  const ids=new Set([id])
  for(const root of ids)for(const child of net.nodes[root].edges)
    if(net.nodes[child].parent===root)ids.add(child)
  ids.delete(id)
  return ids
}
export function neighbors(net,id){
  return net.joins.filter(pair=>pair.includes(id)).map(pair=>pair.find(i=>i!==id))
}
export function explain(net,id,label){
  const n=net.nodes[id],kids=driven(net,id),links=neighbors(net,id)
  const cause=()=>{
    if(n.kind==='pinion'||n.kind==='reducer'){
      const count=kids.size
      if(!count&&Math.abs(n.ratio)===1&&Math.abs(net.nodes[n.parent].ratio)!==1)return 'These gears cancel out. Try a different shaft to change the ratio.'
      if(!count)return 'No parts driven yet. '+purpose(n)
      const drivenTool=[...kids].map(i=>net.nodes[i]).find(k=>k.group===3||k.group===4)
      if(drivenTool)return label(drivenTool)+' gets '+(drivenTool.group===3?'×'+drivenTool.torque+' torque for coins.':'×'+Math.abs(drivenTool.ratio)+' speed for charge.')
      return 'Drives '+count+' more '+(count===1?'part. ':'parts. ')+purpose(n)
    }
    if(n.group===3)return '×'+n.torque+' torque earns +'+number(2*n.torque)+'% from this press.'
    if(n.group===4)return 'Adds '+number(Math.abs(n.ratio))+' charge/turn toward speed bursts.'
    if(n.group===2)return 'Keeps spinning after release. Adds '+number(.11*Math.abs(n.ratio))+'s of coast.'
    return purpose(n)
  }
  if(!links.length)return cause()
  const q=net.nodes[links[0]],pair=[q.group,n.group].sort().join('')
  const bonus=pair==='23'?'+6% coins':pair==='16'||pair==='56'?'+1 spark link':'+1.5 charge'
  return cause()+' '+bonus+' beside '+label(q)+'.'
}

export function layoutChange(before,after){
  const values=[['yieldBonus',100,'% coins'],['charge',1,' charge'],['pairs',1,' spark links'],['coast',1,'s coast']]
  const changes=values.filter(([key])=>Math.abs(before[key]-after[key])>1e-6)
  if(changes.length)return changes.map(([key,m,unit])=>sign((after[key]-before[key])*m)+unit).join(' · ')
  return ''
}
export function activeBonuses(net){
  return [net.yieldBonus&&'+'+number(net.yieldBonus*100)+'% coins',net.charge&&number(net.charge)+' charge/turn',
    net.pairs&&'+'+net.pairs+' links',net.coast&&'+'+number(net.coast)+'s coast'].filter(Boolean).join(' · ')
}
// Suggestions favor layout income, charge and links. Scores are only used
// for ranking options, and the player sees the actual tradeoffs before saving.
const value=net=>net.yieldBonus*100+net.charge*2+net.pairs+net.coast
export function suggestSpot(s,parts,id){
  const ch=chapter(s),type=p=>partType(p.id,ch,s.universe.length)
  let best=-Infinity,choice
  for(const spot of sockets(parts,id)){
    const layout=[...parts,spot],net=network(layout,type,ch,s)
    const unlock=discovered(layout,ch).some(i=>!s.patterns.includes(i))
    const score=value(net)+(unlock?3:0)-.0001*(spot.x**2+spot.y**2)
    if(score>best){choice=spot;best=score}
  }
  return choice
}
export function suggestSwap(s,layout,id){
  const ch=chapter(s),type=p=>partType(p.id,ch,s.universe.length)
  const base=network(layout,type,ch,s)
  let best=value(base)+.001,choice
  for(const q of layout.slice(1)){
    const next=relocate(layout,id,q)
    if(!next)continue
    const test=network(next,type,ch,s)
    if(value(test)>best){best=value(test);choice=q}
  }
  return choice
}

// Search nearby swaps and free sockets for a recipe with few moves.
// Keep the crank fixed and let relocate check each shaft path.
export function arrangeRecipe(layout,index){
  const [center,...ends]=patterns[index][2]
  const part=id=>layout.find(p=>p.id===id)
  if(!center||![center,...ends].every(part))return
  const near=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1
  let best
  for(const pivot of layout.slice(1)){
    let next=layout,moves=0
    function move(id,spot){
      if(!next)return
      next=relocate(next,id,spot);moves++
    }
    if(pivot.id!==center)move(center,pivot)
    if(!next)continue
    const occupied=next.filter(p=>near(p,pivot)&&p.id&&!ends.includes(p.id))
    const empty=sockets(next).filter(p=>near(p,pivot))
    for(const id of ends){
      if(!next||near(next.find(p=>p.id===id),pivot))continue
      const spot=occupied.shift()||empty.shift()
      if(!spot){next=null;break}
      move(id,spot)
    }
    if(next&&(!best||moves<best.moves))best={layout:next,moves}
  }
  return best?.layout
}
