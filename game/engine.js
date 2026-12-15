import {customName,profile,powerOn,driveStep,onTurn,onCatch,completeOrders} from './refit.js'
import {advanceTricks} from './tricks.js'
import {plumbing,emptyFlow,pump,chooseEvent,trigger,circuit} from './flow.js'
import {notebook,fittingsState,knowledge,installedPart,record,rewards,depth} from './invention.js'
import {emptySystem,systems} from './systems.js'
import {fittings,hints,devices,specials} from './catalog.js'
import {network,patterns,model,evolution,tooling,discovered} from './drive.js'
import {addPart,layoutOf} from './layout.js'
// A turn is the common clock for production, animation and every attached device.
export const plans = [
  ['Crankworks','Clockwork','Flywheel','Stamp press','Governor','Coin mint'],
  ['Steamworks','Steam','Boiler','Steam piston','Condenser','Turbine'],
  ['Volt Factory','Electric','Dynamo','Tesla coil','Capacitor','Arc relay'],
  ['Star Foundry','Orbital','Orrery','Sun lens','Moon dial','Star forge'],
  ['Time Engine','Temporal','Pendulum','Chronograph','Time spring','Echo clock'],
  ['Infinity Engine','Infinite','Prism','Flux chamber','Infinity ring','Singularity']
]
export const relics = [
  ['Motor','Keeps the whole machine turning hands-free. Each motor adds 42 RPM.','gear'],
  ['Treasury','Multiplies all coin output by 1.5. Stacks with other treasuries.','coin'],
  ['Reactor','Adds 5 seconds of stamina and two links to every chain.','bolt']
]
export const tunes = [
  ['Grip','+22% manual speed per rank','hand',1,5],
  ['Endurance','+2 seconds per run','bolt',2,6],
  ['Brass teeth','+35% coins per turn','gear',3,6],
  ['Oil bath','+0.45 seconds of coast after release','drop',4,3],
  ['Chain drive','+1 link on each spark','spark',5,6],
  ['Starter','+15 automatic RPM · builds speed hands-free','play',7,6],
  ['Hot streak','+40% spark payouts','fire',8,6],
  ['Polish','×1.18 coins per turn','coin',10,6],
  ['Ratchet','+12% chance of double coins per turn','rotate',12,6],
  ['Ignition','Sparks appear 9% faster','bolt',15,5],
  ['Overdrive','+0.6 seconds of boost after a spark','fast',18,5],
  ['Compound gears','×1.2 to all speeds','gear',22,5],
  ['Aftershock','+25% chance to repeat a spark','spark',26,4],
  ['Limit break','+50% to all production per rank','star',30,4],
  ['Belt tension','+20% to automatic speed','gear',34,6],
  ['Diamond dies','×1.35 coins per turn','coin',36,6],
  ['Reserve tank','+1.5 seconds per run','drop',38,5],
  ['Chain gang','+2 links per spark','spark',40,5],
  ['Booster','+10% speed while boosted','fast',42,4],
  ['Jackpot','Add an extra payout to critical turns','star',45,4],
  ['Doubles','×1.5 spark value','bolt',48,4],
  ['Turbodrive','×1.3 speed','rotate',51,4],
  ['Gold plating','×2 to all production','coin',54,3]
]
const baseParts = [
  'Hand crank','Drive gear','Belt pulley','Idler gear','s0','Pawl wheel','s1','Twin gears','s2',
  'Return belt','Ring gear','s3','Trip hammer','s0','Exhaust','Gear train','s1','Balance wheel',
  's2','Double pulley','Press bank','s3','Timing wheel','s0','Piston bank','s1','Transmission',
  's2','Camshaft','s3','Satellite gears','s0','s1','s2','s3','Master drive',
  'Crank bank','s1','Jaw press','s2','V-belt','s3','Tachometer','s0','Ratchet','s2','Differential','s1','s3','Power takeoff','Pump','s2','s1','Split shaft','s0','s3','Counterweight','s1','s0','s3','Crown wheel'
]
export const count = baseParts.length
export const chapter = s => Math.min(s.cores.length,plans.length-1)
export const cycle = s => s.universe.length
export const greatNames=['The Dynamo','The Observatory','The Cosmic Clock']
export const ascensions=[
  ['Solar drive','Adds 60 automatic RPM to every small machine.','gear'],
  ['Lunar mint','Doubles the value of every turn and spark.','coin'],
  ['Star battery','Adds 8 seconds of stamina and doubles spark payouts.','bolt']
]
export const conditions = [
  'Gravity lowers hand speed by 35%. Motors keep full speed.',
  'Fast leaks shorten each run by 20%. Fit reserve tanks.',
  'Brief sparks reward quick reactions.',
  'Cold starts delay automatic drives by 3 seconds.',
  'Friction halves the time the crank can coast.',
  'Short circuits cut boosts in half.'
]
export const condition = s => cycle(s) ? (chapter(s)+cycle(s)-1)%conditions.length : -1
export const fitting=id=>specials.indexOf(id)%12
export const partType = (id,ch=0,world=0) => model(id,world)??tooling[id]?.[1] ?? (fitting(id)>=4 ? fittings[ch][fitting(id)-4][1] : fitting(id)>=0?'special'+fitting(id):devices[id])
export function partName(s,id){
  if(s.kits?.[id]!=null)return customName(s.kits[id])
  const n=fitting(id), ch=chapter(s)
  if(n<0)return evolution(model(id,Math.min(2,s.universe?.length??0)))?.name??tooling[id]?.[0]??baseParts[id]
  const name=n<4?plans[ch][n+2]:fittings[ch][n-4][0]
  return name+['',' II',' III'][Math.floor(specials.indexOf(id)/12)]
}
export function restoreSystems(s){
  s.kits??={};s.patents??=[];s.route??=0;s.momentum??=0
  s.big??=emptySystem()
  s.cosmos??=emptySystem()
  s.patterns??=[0]
  s.design??=0
  s.music??=true
  if(!s.lab){
    s.lab=notebook()
    const ascents=s.universe?.length||0,modules=ascents*6+(ascents===3?0:s.cores?.length||0)
    // Credit milestones earned before the Lab existed, once on migration.
    if(modules){s.lab.peak=count;record(s,12)}
    if(ascents)record(s,13)
    if(s.turns>=1)record(s,0)
    if(s.phase==='complete')record(s,23)
    s.lab.insight+=modules*20+ascents*10+Math.floor(s.parts.length/4)+Math.floor((s.rounds||0)/2)
  }
  s.lab.peak=Math.max(s.lab.peak,s.parts.length)
  s.mods??={};s.portal??=[];s.stack??=null
  s.rivets??=2*(s.parts.length-1)
  if(s.run)s.run.flow??=emptyFlow()
  if(s.parts.length&&s.cores)discover(s)
  return s
}
export const bigReady=s=>s.big.built.length===systems[cycle(s)].parts.length
export function finishUniverse(s){
  if(s.phase!=='universal'||s.cosmos.built.length!==systems[3].parts.length||s.cosmos.run)return false
  record(s,23)
  s.phase='complete'
  return true
}
export function fresh(cores=[]) {
  return {kits:{},spare:null,patents:[],route:0,momentum:0,report:null,cores,lab:notebook(),...fittingsState(),music:true, patterns:[0],design:0, big:emptySystem(), cosmos:emptySystem(), layout:null, manual:false, universe:[], parts:[0], levels:tunes.map(()=>0), coins:0, total:0, rounds:0, turns:0, phase:'ready', angle:0, run:null, sound:true, reduced:false}
}
function resetSmall(s,cores){
  const {lab,sound,music,patterns,design,reduced,rounds,total,turns,universe,manual,big,cosmos}=s
  Object.assign(s,fresh(cores),{patents:s.patents,lab,sound,music,patterns,design,reduced,rounds,total,turns,universe,manual,big,cosmos,last:null})
}
export function discover(s){
  const found=discovered(layoutOf(s),chapter(s)).filter(i=>!s.patterns.includes(i))
  s.patterns.push(...found)
  return found
}
export function snapshot(s){
  return {kits:{...s.kits},route:s.route||0,mods:{...s.mods},stack:s.stack,portal:[...s.portal],parts:[...s.parts],layout:layoutOf(s).map(p=>({...p})),levels:[...s.levels],design:s.design,angle:s.angle}
}
export function nextBuild(s, choice) {
  if (s.phase!=='shop' || s.parts.length !== count || !relics[choice]) return false
  record(s,12);s.lab.insight+=4
  s.big.archive??={}
  s.big.archive[chapter(s)]=snapshot(s)
  const cores=[...s.cores,choice]
  if(cores.length===plans.length) {
    s.cores=cores
    s.phase='ascend'
  } else resetSmall(s,cores)
  return true
}
export function ascend(s,choice) {
  if(s.phase!=='ascend'||!bigReady(s)||s.big.run||!ascensions[choice]||s.universe.length>=greatNames.length)return false
  record(s,13);s.lab.insight+=10
  s.universe.push({cores:s.cores,power:choice,assembly:s.big})
  if(s.universe.length===greatNames.length) s.phase='universal'
  else { s.big=emptySystem();resetSmall(s,[]) }
  return true
}
export function available(s) {
  const n=s.parts.length
  if (n<3) return [n]
  // The three drive lines share their first axle, then advance independently.
  return [0,1,2].map(lane => {
    let i=3+lane
    while(s.parts.includes(i)) i+=3
    return i
  }).filter(i=>i<count && (i!==count-1 || n===count-1))
}
const base = s => 10 ** (chapter(s)+cycle(s)*2)
const escalation = n => 1.245 ** (n-1)
function difficulty(s) {
  // A new large machine starts with empty slots and permanent ascension powers.
  const k=cycle(s)
  return (1+chapter(s)*.5+(chapter(s)===5?2:0))*(1+k*.62)
}
function late(n) {
  // Ease early purchases into the main curve. Keep the first gear and belt fixed.
  const opening=.47+.53*Math.min(1,Math.max(0,(n-9)/25))
  const complexity=1+Math.min(.92,Math.max(0,(n-10)/27))
  return opening*complexity*1.163**Math.max(0,Math.min(n,61)-32)
}
export function price(s,kind,id) {
  const n=s.parts.length
  if (kind==='part') {
    const effort = n<3 ? [0,9,12][n] : (10+4*n+.24*n*n+.00052*n**4.8)* difficulty(s)*late(n)
    return Math.ceil(base(s)*escalation(n)*effort)
  }
  const tier=tunes[id][3]+s.levels[id]*5
  return Math.ceil(base(s)*escalation(tier)*(9+3*tier+.14*tier*tier+.00027*tier**4.8)*difficulty(s)*(tier<3?1:late(tier)))
}
export function affordableRanks(s){
  const plan={...s,levels:s.levels.slice()}
  const ids=[]
  let cost=0
  while(true){
    let cheapest=Infinity,rank
    for(const [i,t] of tunes.entries()){
      if(plan.parts.length<t[3]||plan.levels[i]>=t[4])continue
      const value=price(plan,'tune',i)
      if(value<cheapest){cheapest=value;rank=i}
    }
    if(cost+cheapest>s.coins||rank===undefined)break
    cost+=cheapest;plan.levels[rank]++;ids.push(rank)
  }
  return {ids,cost}
}
export function buy(s,kind,id,spot) {
  if(s.phase!=='shop') return false
  if(kind==='part' ? !available(s).includes(id) : !tunes[id] || s.parts.length<tunes[id][3] || s.levels[id]>=tunes[id][4]) return false
  const cost=price(s,kind,id)
  if(cost>s.coins) return false
  if(kind==='part'&&!addPart(s,id,spot))return false
  s.coins-=cost
  if(kind==='part'){s.parts.push(id);installedPart(s);discover(s)}
  else s.levels[id]++
  return true
}
export function stats(s) {
  const t=s.levels, n=s.parts.length, ch=chapter(s), rule=condition(s)
  const cores=i=>s.cores.reduce((sum,c)=>sum+(c===i?1:0),0)
  const powers=i=>s.universe.filter(u=>u.power===i).length
  const units=i=>s.parts.filter(id=>fitting(id)%4===i).length
  const extra=i=>s.parts.filter(id=>fitting(id)===i).length
  const multi=(1+(s.big?.built.length||0)*.025)*(1+(s.cosmos?.built.length||0)*.04)
  const net=network(layoutOf(s),p=>partType(p.id,ch,Math.min(2,cycle(s))),ch,s)
  const rig=profile(s,net)
  const design=s.patterns?.includes(s.design)&&patterns[s.design]?s.design:0
  const ranks=knowledge(s),crew=s.lab.crew
  const masters=Array.from({length:8},(_,i)=>s.lab.known.includes(i*27+24))
  const pipe=plumbing(net,ch,ranks)
  const work=Object.values(s.mods).reduce((v,i)=>v+depth(i),0)
  const strength=(1+.01*work)*(1+.015*ranks[3]+.02*crew[4]+.04*crew[2]+.02*ranks[19]*Number(crew[2]>0))
  const speed=rig.speed*(1+.01*ranks[0]+.02*crew[0])*(1.3**t[21])*(1.2**t[11])*(1+units(0)*.08)
  return {
    displaySpeed:Math.min(s.reduced?1:2.5,4/Math.max(...Object.values(net.nodes).map(n=>Math.abs(n.ratio)))),
    rig,pipe,ranks,net,design,masters,assist:rig.motor||masters[0]||ranks[10]||t[5]||cores(0)||powers(0)||design===3,
    rescues:cycle(s)+crew[3]+(masters[6]?2:0),charge:net.charge*(1+.03*ranks[9])*(design===5?2:1),burstTime:2+.15*ranks[7]+(design===5?1:0),
    duration:(12+rig.time+.3*ranks[15]+(design===6?8:0) + 2*t[1]+5*cores(2)+8*powers(2)+units(2)+1.5*t[16])*(rule===1 ? .8 : 1),
    power:rig.pay*strength*multi*(1+net.yieldBonus*(1+.04*ranks[5]))*(design===2?1.25:1)*base(s)*escalation(n)*(1+.35*t[2])*(1.18**t[7])*(1+.5*t[13])*(1+.15*units(1))*1.5**cores(1)*2**powers(1)*1.35**t[15]*2**t[22],
    manual:(1+.02*ranks[1])*(design===1?1.35:1)*(1+.22*t[0]+.05*extra(4))*speed*(rule===0 ? .65 : 1), auto:(rig.motor+Number(masters[0])+ranks[10]/30+(design===3?.6:0)+.05*extra(6)+.25*t[5]+.7*cores(0)+powers(0))*speed*(1+.2*t[14]),
    coast:(.25*crew[0]+.08*ranks[2]+net.coast+(design===1?1:0)+.25+.45*t[3]+.3*extra(11))*(rule===4 ? .5 : 1), links:Math.min(n,2+rig.reach+ranks[21]+net.pairs+(design===4?3:0)+t[4]+2*cores(2)+units(3)+2*t[17]),
    window:.1*ranks[13]+(rule===2?1.65:3.2)+.35*extra(8), spark:rig.sparks*(1+.05*ranks[12])*(design===4?2:1)*(1+.4*t[6]+.12*extra(7))*1.5**t[20]*2**powers(2), critValue:2+t[19]+Number(masters[1]), crit:rig.crit+.01*ranks[4]+(design===2?.06:0)+.12*t[8]+.04*extra(5), interval:(rig.mode===2?4:5)*.98**ranks[20]*.91**t[9], boost:(1+.08*ranks[16]+.6*t[10]+.25*extra(9))*(rule===5 ? .5 : 1), turbo:1.65+rig.turbo+.1*t[18],rule, echo:rig.echo+.01*ranks[18]+.25*t[12]+.05*extra(10), ch
  }
}
export function start(s) {
  if(s.phase!=='ready') return
  const a=stats(s)
  const bookAtStart=s.lab.book.length
  if(a.pipe.boilers.length>=5)record(s,20)
  s.run={bookAtStart,flow:emptyFlow(),links:0,event:0,assisted:0,rescues:0,charge:a.design===6||a.masters[3]?1:0,burst:0,bursts:0,left:a.duration,earned:0, turns:0, speed:0, boost:0, spark:null, next:2.5, hits:0, best:0, combo:0, time:0}
  if(a.masters[2])s.run.flow.meters[3]=1
  powerOn(s,s.run,a)
  s.phase='running'
}
function pay(s,amount) {
  s.run.earned+=amount
  s.coins+=amount
  s.total+=amount
}
export const effects=hints
export function sparkFactor(r,a){
  const age=r.age||0
  if(a.ch===1&&age>=a.window*.52)return 3
  if(a.ch===3&&r.time%8>=6)return 3
  if(a.ch===4&&Math.abs(age%1-.5)<.2)return 2
  if(a.ch===5&&r.volley===1)return 2
  return 1
}
function light(s,a,random,previous=null){
  const r=s.run, candidates=s.parts.filter(id=>id!==previous)
  r.spark=candidates[Math.floor(random()*candidates.length)]
  r.gold=(r.hits+1)%4===0||!!r.tricks?.gold
  if(r.tricks)r.tricks.gold=false
  r.event=chooseEvent(r,a,random)
  r.age=0
  r.next=r.volley?Math.min(a.window,1.6):a.window
}
export function hit(s,a,random=Math.random) {
  const r=s.run
  if (!r || r.spark===null) return 0
  r.hits++
  r.combo++
  r.best=Math.max(r.best,r.combo)
  r.boost=a.boost+(a.design===10?2:0)
  const previous=r.spark,event=r.event||Number(!!r.gold)
  record(s,1)
  const factor=sparkFactor(r,a)*trigger(s,a,previous,event)
  r.event=0
  const repeats=a.ch===2?2:a.ch===5?1:0
  if((r.volley||0)<repeats){
    r.volley=(r.volley||0)+1
    light(s,a,random,previous)
  }else{
    r.spark=null;r.gold=false;r.volley=0;r.next=a.interval
  }
  if(a.masters[5]&&r.hits<=3)r.left=Math.min(a.duration,r.left+1)
  if(a.ch===4 && r.hits<=6) r.left=Math.min(a.duration,r.left+1)
  if(a.design===11&&r.hits<=5)r.left=Math.min(a.duration,r.left+2)
  const full=r.rig?.mode===2&&r.hits%3===0
  const chain=circuit(a,previous,full?1:event)
  if(r.rig)r.rig.full=full
  r.links=(r.links||0)+chain.wave.length
  if(a.charge)r.charge=Math.min(1,(r.charge||0)+.055*chain.cells)
  const amount=onCatch(r,a)*(full?1.55:1)*factor/a.rig.pay*(1+(r.tricks?.echo||0))*a.power*(chain.wave.length+.25*chain.presses)*a.spark*(1+Math.floor(a.echo)+(random()<a.echo%1?1:0))*(1+.2*(r.combo-1))
  if(r.tricks)r.tricks.echo=0
  pay(s,amount)
  return amount
}
export function step(s,a,dt,input,random=Math.random) {
  const r=s.run
  if(!r) return
  if(!r.left)return 0
  const trick=r.tricks?.left>0?r.tricks:null
  const drain=1-(trick?.slow||0)
  if(drain)dt=Math.min(dt,r.left/drain)
  // An idle starter gradually engages a governor. Holding is always stronger.
  r.assisted=input||!a.assist?0:Math.min(.6,(r.assisted||0)+dt*.2)
  if(!dt)return 0
  if(r.surge&&(r.surge.left-=dt)<=0)r.surge=null
  const racing=r.surge?.event===4
  const sprint=driveStep(s,r,a,dt,input)
  const target=sprint*(1+(trick?.speed||0))*((a.rule===3 && r.time<3?0:a.auto+a.manual*(r.assisted+r.flow.drive)) + a.manual*(sprint>1?Math.max(1,input):input))*(r.boost>0?a.turbo:1)*(r.burst>0?1.55:1)*(racing?1.25:1)
  r.speed+=(target-r.speed)*(1-Math.exp(-dt/(target>r.speed ? .18+a.pipe.load : a.coast+a.pipe.load)))
  r.time+=dt
  r.boost=Math.max(0,r.boost-dt)
  const rotation=r.speed*dt
  pump(r,a,dt,rotation)
  if(r.flow.loop&&!input&&r.speed>.05)record(s,6)
  // Limit the fastest visible axle without changing production or relative gear speed.
  const visible=Math.min(rotation,dt*a.displaySpeed)
  s.angle=(s.angle+visible)%100
  r.warp=(r.warp||0)+visible*r.flow.local*.5
  if(racing&&r.racing){
    r.lead??={}
    for(const id of r.racing)r.lead[id]=(r.lead[id]||0)+visible*.6
  }
  s.turns+=rotation
  const old=Math.floor(r.turns)
  r.turns+=rotation
  let gain=advanceTricks(s,a,dt,rotation)
  const t=r.tricks
  r.burst=Math.max(0,(r.burst||0)-dt)
  if(!r.burst){
    // Limit the charging current at high speeds. Bursts stay distinct at high RPM.
    r.charge=Math.min(1,(r.charge||0)+Math.min(dt/4,rotation*a.charge/40))
    if(r.charge>=1){
      r.charge=0;r.burst=a.burstTime;r.bursts=(r.bursts||0)+1
      if(a.design===12)gain+=a.power*80
      if(r.rig&&r.bursts<=5&&a.rig.combos.includes(3))r.left=Math.min(a.duration,r.left+.6)
    }
  }
  for(let i=old+1;i<=Math.floor(r.turns);i++){
    const critical=random()<a.crit||t?.crit>0||r.rig?.forced>0
    let value=a.power*(critical?a.critValue:1)
    if(r.rig?.forced>0)r.rig.forced--
    if(t?.crit>0)t.crit--
    switch(a.ch){
      case 0: if(i%8===0) value*=2; break
      case 1: value*=1+Math.min(1,i/32); break
      case 2: value*=1+r.hits*.25; break
      case 3: if(r.time%8>=6) value*=3; break
      case 5: if(i%5===0) value+=a.power*a.links*a.spark; break
    }
    if(a.design===7&&i%4===0)value*=2
    if(a.design===8&&r.burst)value*=3
    value=onTurn(r,a,i,critical,value)
    if(t?.mirror){value*=1+t.mirror;t.mirror=0}
    if(t?.left>0)value*=1+t.pay
    gain+=value*r.flow.multi*(r.surge?.power||1)
  }
  pay(s,gain)
  if(s.parts.length>=3){
    if(r.spark!==null){
      const old=r.age||0
      r.age=old+dt
      if(a.ch===3&&(!r.event||r.gold)&&Math.floor(old)!==Math.floor(r.age)){
        r.spark=s.parts[(s.parts.indexOf(r.spark)+1)%s.parts.length]
      }
    }
    r.next-=dt
    if(r.next<=0){
      if(r.spark===null) {
        light(s,a,random)
      } else {
        if(a.design===9||(r.rescues||0)<a.rescues||t?.saves>0||r.rig?.saves>0){
          if(t?.saves>0&&r.rescues>=a.rescues&&a.design!==9){t.saves--;t.caught=(t.caught||0)+1}
          else if(r.rig?.saves>0&&r.rescues>=a.rescues&&a.design!==9){r.rig.saves--;r.rig.saved=true}
          r.rescues=(r.rescues||0)+1
          gain+=hit(s,a,random)
        }
        else {r.spark=null; r.gold=false; r.event=0; r.combo=0; r.volley=0; r.next=a.interval*.5}
      }
    }
  }
  if(r.rig){
    r.rig.peak=Math.max(r.rig.peak,r.speed)
    r.rig.work=Math.min(25,(r.turns+5*r.hits+r.rig.extra/a.power*.2)*.16)
  }
  r.left=r.left-dt*drain<1e-9?0:r.left-dt*drain
  return gain
}
export function finish(s) {
  if(!s.run) return
  rewards(s)
  completeOrders(s,s.run)
  s.last={meters:[...s.run.flow.meters],links:s.run.links||0,earned:s.run.earned,turns:Math.floor(s.run.turns),hits:s.run.hits}
  s.rounds++
  s.run=null
  s.phase='shop'
  if(s.lab.autoBuild&&!s.manual){
    for(let i=0;i<s.lab.crew[5];i++){
      const [id]=available(s).sort((a,b)=>a-b)
      if(id==null||!buy(s,'part',id))break
      s.last.built=(s.last.built||0)+1
    }
  }
}
export function fmt(x) {
  if(x>=1e21) return x.toExponential(2).replace('e+','e')
  if(x<1000) return String(Math.floor(x))
  const i=Math.min(6,Math.floor(Math.log10(x)/3))
  return +(x/1000**i).toFixed(2)+['','K','M','B','T','Qa','Qi'][i]
}
