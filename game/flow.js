import {record} from './invention.js'
import {cascade} from './drive.js'

export const resources=[
  ['Rotation','rotate','The crank drives connected shafts. Pinions multiply speed.'],
  ['Torque','gear','Slow shafts push harder. A heavy press recovers more heat.'],
  ['Heat','fire','Bearings and presses generate heat. Route it to a boiler.'],
  ['Steam','drop','Boilers feed turbines. Venting a leak sends a pressure pulse.'],
  ['Electricity','bolt','Generators convert rotation and steam into motor power.'],
  ['Magnetism','spark','Coils draw current to amplify neighboring tools.'],
  ['Light','star','Lamps convert flux into light for bonus turn income.'],
  ['Time','gauge','Timing wheels spend light on faster local cycles.']
]
export const events=[
  ['Spark','bolt','Tap to chain'],
  ['Golden gear','gear','Tap for a full chain!'],
  ['Steam leak','drop','Tap to vent steam!'],
  ['Resonance','resonance','Tap to sync shafts!'],
  ['Runaway','fast','Tap to race this branch!'],
  ['Miracle','star','Tap for a miracle!']
]
const sum=values=>values.reduce((a,b)=>a+b,0)
const cap=x=>Math.min(1,x)
export const boiler=n=>n.kind==='pipe'||n.kind==='bellows'||n.kind==='furnace'||n.kind==='water'||n.form===7||n.form===9||n.hot
// Precompute pipe runs once per layout. Each receiver draws from its nearest
// source through the actual shaft graph. Short runs retain more energy.
function connect(nodes,sources,sinks){
  const queue=sources.map(n=>({id:n.id,dist:0})),seen=new Set(sources.map(n=>n.id))
  const receivers=new Set(sinks.map(n=>n.id))
  let total=0
  for(const q of queue){
    const n=nodes[q.id]
    if(receivers.has(n.id)){
      total+=1/(1+.22*q.dist)
      n.feed=q.dist
    }
    for(const id of n.edges){
      if(seen.has(id))continue
      seen.add(id);queue.push({id,dist:q.dist+1})
    }
  }
  return total
}
export function plumbing(net,ch,ranks){
  const all=Object.values(net.nodes)
  for(const n of all)n.hot=ch===1&&n.kind==='special0'
  const bearings=all.filter(n=>n.group===3||n.group===2||n.kind==='gear')
  const boilers=all.filter(boiler)
  const generators=all.filter(n=>n.group===4||n.form>=4&&!(n.form%2)||n.form===9||n.stack)
  const coils=all.filter(n=>n.kind==='magnet'||n.kind==='coil'||n.form===6||n.form===8||n.group===5)
  const lights=all.filter(n=>n.group===6||ch===3&&n.kind==='special1')
  const clocks=all.filter(n=>n.id===22||n.kind==='dial'||n.form>=8||ch===4&&n.kind.startsWith('special'))
  const consumers=all.filter(n=>n.group===3||n.group===1)
  const joined=(a,b)=>connect(net.nodes,a,b)
  const synced=all.filter(n=>n.id&&n.edges.some(i=>i!==0&&Math.abs(net.nodes[i].ratio)===Math.abs(n.ratio)))
  const magnetic=new Set(coils.flatMap(n=>n.edges))
  const local=new Set(clocks.flatMap(n=>[n.id,...n.edges]))
  for(const id of local)net.nodes[id].local=true
  return {
    count:[all.length,consumers.length,bearings.length,boilers.length,generators.length,coils.length,lights.length,clocks.length],
    heat:sum(bearings.map(n=>n.torque))*(1+.04*ranks[8]),
    steam:joined(bearings,boilers)*(1+.03*ranks[6]),
    watts:joined(boilers,generators)*(1+.03*ranks[11]),
    flux:joined(generators,coils)*(1+.04*ranks[22]),
    light:joined(coils,lights)*(1+.04*ranks[14]),
    time:joined(lights,clocks)*(1+.04*ranks[17]),
    field:Math.min(1,magnetic.size/6),local:Math.min(1,local.size/5),
    synced:synced.map(n=>n.id),boilers:boilers.map(n=>n.id),
    load:Math.min(.32,(sum(all.map(n=>n.group===2?2:1))-1)*.011),
    torque:sum(all.map(n=>n.torque))/all.length
  }
}
export function emptyFlow(){
  return {meters:Array(8).fill(0),drive:0,multi:1,local:0}
}
// Normalized reservoirs fill under load, spill and lose pressure at rest.
// Motor feedback is bounded by the installed drive capacity.
export function pump(r,a,dt,rotation){
  const f=r.flow,m=f.meters,p=a.pipe
  const spin=rotation/dt||0,work=cap(spin/Math.max(1,a.manual))
  m[0]=spin*60;m[1]=p.torque*work
  m[2]=cap(Math.max(0,m[2]+dt*(work*Math.min(.7,p.heat*.05)-m[2]*(.092+.09*cap(p.steam)))))
  const steam=Math.min(1,p.steam)*m[2]
  m[3]=cap(Math.max(0,m[3]+dt*(steam*Math.min(1.2,.55*p.steam)-m[3]*(.12+.12*cap(p.watts)))))
  const current=cap(.034*a.charge*work+m[3]*Math.min(1,p.watts))
  m[4]=cap(Math.max(0,m[4]+dt*(current-.35*m[4])))
  m[5]=cap(Math.max(0,m[5]+dt*(m[4]*Math.min(1,p.flux)-.41*m[5])))
  m[6]=cap(Math.max(0,m[6]+dt*(m[5]*Math.min(1,p.light)-.37*m[6])))
  m[7]=cap(Math.max(0,m[7]+dt*(m[6]*Math.min(1,p.time)-.32*m[7])))
  f.drive=m[4]*(.09+.17*cap(p.watts))
  f.local=m[7]*p.local
  f.multi=1+.055*m[3]+.08*m[5]*p.field+.06*m[6]+.08*f.local
  if(a.masters[4]&&m[6]>=1)f.multi*=2
  if(p.count[3]&&p.count[4]&&m[3]>.2&&m[4]>.3)f.loop=true
}
export function chooseEvent(r,a,random){
  if(r.gold)return 1
  if(a.pipe.count[0]<5)return 0
  const roll=random(),synced=a.pipe.synced,steam=a.pipe.boilers
  if(roll<.035&&(a.masters[7]||r.flow?.loop&&r.combo>=1))return 5
  if(roll>.93){r.gold=true;return 1}
  if(roll<.23&&steam.length&&r.flow.meters[2]>.05){
    r.spark=steam[Math.floor(random()*steam.length)]
    return 2
  }
  if(roll<.38&&synced.length>=3){r.spark=synced[Math.floor(random()*synced.length)];return 3}
  if(roll<.54&&a.pipe.count[0]>=8){
    const forks=Object.values(a.net.nodes).filter(n=>n.id&&n.edges.some(i=>a.net.nodes[i].parent===n.id))
    if(forks.length){r.spark=forks[Math.floor(random()*forks.length)].id;return 4}
  }
  return 0
}
export function branch(net,id){
  const wave=[{id,depth:0}]
  for(const n of wave){
    for(const child of net.nodes[n.id].edges){
      if(net.nodes[child].parent===n.id)wave.push({id:child,depth:n.depth+1,from:n.id})
    }
  }
  return wave
}
export function circuit(a,id,event){
  if(event!==4)return cascade(a.net,id,[1,5].includes(event)?Infinity:a.links)
  const wave=branch(a.net,id),nodes=wave.map(p=>a.net.nodes[p.id])
  return {wave,presses:sum(nodes.filter(n=>n.group===3).map(n=>n.torque)),cells:nodes.filter(n=>n.group===5).length}
}
export function trigger(s,a,id,event){
  const r=s.run,flow=r.flow
  if(!event)return 1
  record(s,[0,2,7,8,9,11][event])
  let strength=1
  switch(event){
    case 1: strength=3;break
    case 2:
      flow.meters[3]=cap(flow.meters[3]+flow.meters[2]+.45)
      flow.meters[2]*=.45
      strength=1.5+a.pipe.count[1]*.07;break
    case 3: strength=1+a.pipe.synced.length*.045;break
    case 4: {
      const parts=branch(a.net,id)
      strength=1+parts.length*.15
      r.racing=parts.map(n=>n.id)
      break
    }
    case 5: strength=9;flow.meters.fill(1,2);break
  }
  r.surge={id,event,left:event===5?4:2.5,power:1+Math.min(2,(strength-1)*.24)}
  return strength*(1+.03*a.ranks[23])
}
