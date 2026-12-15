import {heads,headOf} from './refit.js'
// Each gearbox has a 16-tooth output shaft. Its input cog sets the ratio.
// Slip clutches keep long trains within a playable range. Belts preserve direction.
export const tooling={
  3:['Speed pinion','pinion'],5:['Torque wheel','reducer'],14:['Water wheel','water'],
  20:['Coin conveyor','conveyor'],24:['Hydraulic ram','hydraulic'],28:['Winding spring','winder'],
  36:['Difference engine','computer'],42:['Vacuum dynamo','generator'],44:['Glass battery','battery'],
  49:['Walking beam','walker'],53:['Pulse loom','loom'],56:['Gravity turbine','gravity']
}
export const roles=['Shaft','Speed','Weight','Press','Generator','Storage','Signal']
const groups=[
  ['crank','gear','belt','wheel','crown','bridge','valve','scope','glass','sail'],
  ['pinion','twin','fan','jet','magnet','gyroscope','iris','walker','special0'],
  ['flywheel','reducer','winder','spring','water','gravity','anchor','scale','moon','pendulum','well'],
  ['press','hammer','conveyor','hydraulic','drum','furnace','special1'],
  ['generator','coil','bellows','binary','beacon','galaxy','portal'],
  ['battery','cell','pipe','vault','lens','mirror','book','special2'],
  ['computer','loom','fork','bell','pipes','meter','dish','dial','fold','special3']
]
export function role(type,ch){
  type=evolution(type)?.base??type
  if(type==='special0')return [2,4,4,1,2,4][ch]
  return Math.max(0,groups.findIndex(list=>list.includes(type)))
}
// Discoveries are permanent. Only the equipped design affects the current build.
export const patterns=[
  ['Straight drive','Standard gearing',[],'gear'],
  ['Slipstream','+35% hand speed and 1s coast',[2,3],'pinion'],
  ['Coin foundry','+25% turn value, +6% critical chance',[5,6],'conveyor'],
  ['Autopilot','+36 automatic RPM before speed bonuses',[4,7,8],'computer'],
  ['Thunderhead','Double spark value and +3 links',[9,11,12],'generator'],
  ['Perpetual spring','Bursts fill twice as fast and last 1s longer',[14,28,17],'winder'],
  ['Storm vault','Start charged and gain 8s stamina',[42,44,53],'battery'],
  ['Golden goose','Every fourth turn pays twice',[20,36,11,49],'walker'],
  ['Geyser','Triple coin output during bursts',[24,4,13,14],'hydraulic'],
  ['Ball lightning','Automatically catch missed sparks',[42,44,4,8],'gravity'],
  ['Twin suns','Each spark adds two seconds of boost',[4,6,13,14],'water'],
  ['Time loom','First five sparks each add 2s stamina',[53,28,36,4],'loom'],
  ['White hole','Each burst pays 80 turns up front',[56,53,4,11],'generator']
]
export function discovered(points,ch){
  const byId=new Map(points.map(p=>[p.id,p]))
  return patterns.flatMap(([, ,ids],i)=>{
    if(!i||i>6&&i!==7+ch)return []
    const [center,...ends]=ids.map(id=>byId.get(id))
    return center&&ends.every(p=>p&&Math.abs(p.x-center.x)+Math.abs(p.y-center.y)===1)?[i]:[]
  })
}
export function network(points,type,ch,build={}){
  const nodes={},grid=new Map()
  for(const p of points){
    const kit=build.kits?.[p.id]
    const kind=kit==null?type(p):heads[headOf(kit)][1],group=role(kind,p.chapter??ch)
    const form=build.mods?.[p.id]||0,stack=build.stack===p.id
    const teeth=(kind==='pinion'?8:kind==='reducer'?32:16)*(form<2?1:form%2?2:.5)
    nodes[p.id]={...p,kind,kit,group,form,stack,edges:[],teeth}
    grid.set(p.x+','+p.y,p.id)
  }
  let yieldBonus=0,charge=0,coast=0,pairs=0
  const joins=[]
  function solve(n){
    if(n.ratio)return n.ratio
    const belt=n.kind==='belt'
    const input=n.id===0?1:solve(nodes[n.parent])
    const speed=Math.abs(input)*16/n.teeth
    n.ratio=Math.sign(input)*(belt||!n.id?1:-1)*Math.max(.25,Math.min(4,speed))
    n.torque=1/Math.abs(n.ratio)
    return n.ratio
  }
  for(const {id} of points){
    const n=nodes[id]
    const speed=Math.abs(solve(n))
    if(id){
      n.edges.push(n.parent)
      nodes[n.parent].edges.push(id)
    }
    if(n.group===3)yieldBonus+=.02*n.torque
    if(n.group===4)charge+=speed
    if(n.group===2)coast+=.11*speed
    // Adjacent devices exchange energy even on separate branches.
    for(const neighbor of [grid.get((n.x+1)+','+n.y),grid.get(n.x+','+(n.y+1))]){
      if(neighbor==null)continue
      const other=nodes[neighbor],pair=[n.group,other.group].sort().join('')
      if(pair==='23')yieldBonus+=.06
      else if(pair==='14'||pair==='45')charge+=1.5
      else if(pair==='16'||pair==='56')pairs++
      else continue
      joins.push([id,neighbor])
    }
  }
  const [a,b]=build.portal||[]
  if(nodes[a]&&nodes[b]&&!nodes[a].edges.includes(b)){
    nodes[a].edges.push(b);nodes[b].edges.push(a)
    pairs+=2
  }
  for(const n of Object.values(nodes)){
    if(n.form>=4&&!(n.form%2))charge+=Math.abs(n.ratio)
    if(n.form>=5&&n.form%2)coast+=.25
    if(n.form===9)charge+=1
    if(n.stack)charge+=2*Math.abs(n.ratio)
    if(n.form>=6&&!(n.form%2))yieldBonus+=.013*n.edges.length
  }
  return {nodes,joins,coast:Math.min(coast,2),yieldBonus:Math.min(yieldBonus,.8),charge:Math.min(charge,18),pairs}
}
// Send the pulse through actual shafts. Each relay can wake an extra neighbor.
export function cascade(net,id,limit){
  const queue=[{id,depth:0}],seen=new Set([id])
  let relay=0,presses=0,cells=0
  for(let i=0;i<queue.length&&i<limit+relay;i++){
    const {id,depth}=queue[i],n=net.nodes[id]
    if(n.group===6)relay++
    if(n.group===3)presses+=n.torque
    if(n.group===5)cells++
    for(const next of n.edges)if(!seen.has(next)){
      seen.add(next);queue.push({id:next,from:id,depth:depth+1})
    }
  }
  return {wave:queue.slice(0,limit+relay),presses,cells}
}

// Each ascension rebuilds the ten workshop tools around a new instrument.
// A module retains its original shaft role, so an old layout still works.
export const inherited=[
  [],
  [
    [14,'Tidal rotor','moon'],[20,'Meteor sorter','prism'],[24,'Telescope jack','scope'],
    [28,'Orbit spring','gyroscope'],[36,'Star calculator','book'],[42,'Aurora coil','nebula'],
    [44,'Sun reservoir','sun'],[49,'Comet tracker','dish'],[53,'Spectrum loom','iris'],[56,'Eclipse engine','blackhole']
  ],
  [
    [14,'Second wheel','dial'],[20,'Chime belt','bell'],[24,'Escapement ram','fork'],
    [28,'Hour spring','glass'],[36,'Leap counter','drum'],[42,'Chrono alternator','pendulum'],
    [44,'Memory bank','crystal'],[49,'Tick regulator','scale'],[53,'Recursion loom','fold'],[56,'Eternity wheel','swarm']
  ]
]
const versions=new Map(inherited.flatMap((list,world)=>list.map(([id,name,instrument])=>[
  'inherited'+world+'-'+id,{name,world,instrument,base:tooling[id][1]}
])))
export const evolution=type=>versions.get(type)
export const model=(id,world)=>versions.has('inherited'+world+'-'+id)?'inherited'+world+'-'+id:null
