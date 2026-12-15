// The order of each array is the order in which the three build lines branch.
// Costs are shared across the currently available choices.
export const systems=[
  {
    title:'The Dynamo', resource:'Watts', theme:'#51ead6',
    guide:'Slide across the rails to catch charged cells. Gold cells carry triple power.',
    trick:'Catch all three rails to electrify the next three cells for double power.',
    lines:['Alternator','Grid','Storage'],
    parts:[
      ['Copper windings','yield','coil'],['Sliding contact','reach','magnet'],['Lead cell','idle','cell'],
      ['Field magnet','gold','magnet'],['Rail extension','reach','bridge'],['Flywheel bank','time','wheel'],
      ['Step-up transformer','yield','coil'],['Arc splitter','echo','fork'],['Rectifier','idle','bridge'],
      ['Induction ring','combo','ring'],['Oil breaker','shield','valve'],['Grid battery','time','cell'],
      ['Polar rotor','rush','fan'],['Lightning rod','helper','fork'],['Load balancer','burst','scale'],
      ['Superconductor','double','coil'],['Magnetic crane','helper','magnet'],['Power vault','bank','vault']
    ]
  },
  {
    title:'The Observatory',resource:'Photons',theme:'#7be0ff',
    guide:'Sweep your lens over drifting stars before they fade. Gold stars are worth triple.',
    trick:'Every five stars draw a constellation. Wide constellations pay more.',
    lines:['Optics','Tracking','Research'],
    parts:[
      ['Finder scope','reach','scope'],['Equatorial mount','time','gyroscope'],['Photometer','yield','meter'],
      ['Crystal lens','gold','lens'],['Star tracker','helper','satellite'],['Film cassette','idle','drum'],
      ['Mirror array','echo','mirror'],['Azimuth rotor','rush','fan'],['Spectrum plate','combo','prism'],
      ['Wide aperture','reach','iris'],['Guide beacon','shield','beacon'],['Radio dish','idle','dish'],
      ['Interferometer','burst','dish'],['Sky camera','helper','lens'],['Nebula filter','yield','prism'],
      ['Deep field mirror','double','mirror'],['Polar axis','time','gyroscope'],['Stellar archive','bank','book']
    ]
  },
  {
    title:'The Cosmic Clock',resource:'Ticks',theme:'#ffbd74',
    guide:'Tap anywhere when the sweeping hand meets a lit jewel. Chain accurate taps for a bonus.',
    trick:'Hit the center of the green arc for a double chime.',
    lines:['Escapement','Balance','Chimes'],
    parts:[
      ['Pallet fork','reach','fork'],['Mainspring','time','spring'],['Copper bell','yield','bell'],
      ['Anchor wheel','combo','wheel'],['Balance staff','shield','scale'],['Echo hammer','echo','hammer'],
      ['Crown ratchet','yield','gear'],['Pendulum','reach','pendulum'],['Carillon','burst','pipes'],
      ['Jumping seconds','rush','dial'],['Hairspring','idle','spring'],['Hour bell','gold','bell'],
      ['Jeweled pivot','helper','prism'],['Moon phase dial','time','moon'],['Music cylinder','idle','drum'],
      ['Tourbillon','double','gyroscope'],['Perpetual calendar','bank','book'],['Grand strike','helper','hammer']
    ]
  },
  {
    title:'Universal machine',resource:'Stardust',theme:'#e0adff',
    guide:'Drag around the core to steer your collector. Intercept comets at the bright orbit. Gold comets count triple.',
    trick:'A second collector mirrors yours. Line up either end for a catch.',
    lines:['Gravity','Light','Spacetime'],
    parts:[
      ['Gravity well','reach','well'],['Solar sail','yield','sail'],['Time crystal','time','crystal'],
      ['Moon shepherd','helper','moon'],['Photon splitter','echo','prism'],['Wormhole','idle','portal'],
      ['Tidal lock','shield','gyroscope'],['Helios lens','gold','lens'],['Pulsar','burst','beacon'],
      ['Binary stars','combo','binary'],['Photon thruster','rush','jet'],['Chronosphere','time','dial'],
      ['Asteroid catcher','reach','satellite'],['Star nursery','idle','nebula'],['Quantum relay','echo','portal'],
      ['Dark matter halo','yield','ring'],['Solar flare','burst','sun'],['Causal anchor','shield','anchor'],
      ['Gravity sling','helper','well'],['Quasar','double','jet'],['Event horizon','bank','blackhole'],
      ['Galaxy cluster','gold','galaxy'],['Dyson swarm','idle','swarm'],['Space fold','reach','fold'],
      ['Great attractor','combo','blackhole'],['Cosmic dawn','yield','sun'],['Infinity gate','double','portal']
    ]
  }
]
export const perks={
  yield:'+30% catch value',reach:'Wider capture area',idle:'+1 passive unit / s',gold:'More golden targets',
  time:'+3 seconds',echo:'Repeat every fourth catch',combo:'+10% per streak step',
  shield:'Protect one missed target',rush:'20% more targets',helper:'Auto-catch every sixth target',
  burst:'Every fifth catch pays 4×',double:'Double catch value',bank:'+35% total payout'
}
export const emptySystem=()=>({built:[],bank:0,best:0,rounds:0,run:null})
export const limit=(kind,modules)=>Math.min(systems[kind].parts.length,modules*(kind===3?9:3))
export function options(kind,board,modules){
  const ids=[]
  for(let i=0;i<3;i++){
    let j=i
    while(board.built.includes(j))j+=3
    if(j<limit(kind,modules))ids.push(j)
  }
  return ids
}
export function cost(kind,board){
  const n=board.built.length
  return Math.round((kind===3?24:20)*(kind===3?1.205:1.245)**n)
}
export function fitPart(kind,board,modules,id){
  const price=cost(kind,board)
  if(board.run||board.bank<price||!options(kind,board,modules).includes(id))return false
  board.bank-=price
  board.built.push(id)
  return true
}
export function traits(kind,board,source){
  const levels={}
  for(const id of board.built){
    const effect=systems[kind].parts[id][1]
    levels[effect]=(levels[effect]||0)+1
  }
  const n=key=>levels[key]||0
  const modules=value=>source.filter(x=>x===value).length
  return {
    kind,advanced:board.built.length>=3,duration:18+n('time')*3+modules(2), reach:1+n('reach')*.28,
    value:(1+.3*n('yield')+.1*modules(1))*2**n('double'),
    passive:.5+n('idle')+.2*modules(0),gold:.16+n('gold')*.14,
    rate:1+.2*n('rush'),combo:.05+.1*n('combo'),shield:n('shield'),
    echo:n('echo'),helper:n('helper'),burst:n('burst'),bank:1+.35*n('bank')
  }
}
export const TAU=2*Math.PI
export const point=(a,r,x=180,y=212)=>({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r})
export const gap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))
export function startSystem(kind,board,source){
  if(board.run||!source.length)return
  const t=traits(kind,board,source)
  board.run={t,time:0,next:0,serial:0,score:0,hits:0,combo:0,best:0,guards:t.shield,
    x:180,y:255,angle:-Math.PI/2,targets:[],flashes:[]}
}
function spawn(kind,r,random){
  const id=++r.serial
  const target={id,age:0,gold:random()<r.t.gold}
  if(kind===0){
    target.x=74+106*Math.floor(random()*3)
    target.y=36;target.life=1.8
  }else if(kind===1){
    target.x=38+random()*284;target.y=42+random()*302
    target.life=2.6
    target.drift=random()*TAU
  }else if(kind===2){
    target.angle=(r.angle+.95+random()*1.55)%TAU
    target.life=3
    Object.assign(target,point(target.angle,126))
  }else{
    target.angle=random()*TAU
    target.life=2.05
    Object.assign(target,point(target.angle,188))
  }
  r.targets.push(target)
  r.next=[.78,.67,1,.72][kind]/r.t.rate
}
function miss(r){
  if(r.guards)r.guards--
  else r.combo=0
}
function collect(r,p){
  r.hits++;r.combo++;r.best=Math.max(r.combo,r.best)
  const t=r.t
  const base=(p.gold?3:1)*t.value*(1+Math.min(8,r.combo-1)*t.combo)
  let multiplier=1
  if(t.advanced){
    if(t.kind===0){
      if(r.live>0){multiplier=2;r.live--}
      else{
        r.rails=(r.rails||0)|(1<<Math.round((p.x-74)/106))
        if(r.rails===7){r.rails=0;r.live=3}
      }
    }
    if(t.kind===1){
      if(!r.stars||r.stars.length===5)r.stars=[]
      r.stars.push({x:p.x,y:p.y})
      if(r.stars.length===5){
        const length=r.stars.slice(1).reduce((sum,v,i)=>sum+Math.hypot(v.x-r.stars[i].x,v.y-r.stars[i].y),0)
        multiplier=2+Math.min(4,Math.floor(length/185))
      }
    }
    if(t.kind===2&&gap(p.angle,r.angle)<=.14)multiplier=2
  }
  const value=multiplier*base*(r.hits%4===0?1+t.echo:1)*(r.hits%5===0?1+3*t.burst:1)
  r.score+=value
  r.flashes.push({x:p.x,y:p.y,age:0,value,multiplier})
  p.done=true
}
export function systemInput(kind,r,x,y,tap){
  if(!r)return
  if(kind===0) r.x=x<127?74:x>233?286:180
  if(kind===1){ r.x=x;r.y=y }
  if(kind===3) r.angle=Math.atan2(y-212,x-180)
  if(kind===2&&tap){
    const p=r.targets[0]
    if(p&&!p.done&&gap(p.angle,r.angle)<.39*r.t.reach){
      collect(r,p);r.targets=[];r.next=.12
    }else if(p){
      miss(r)
      r.targets=[];r.next=.38
    }
  }
}
export function systemStep(kind,board,dt,random=Math.random){
  const r=board.run
  if(!r)return
  const t=r.t
  dt=Math.min(dt,t.duration-r.time)
  r.time+=dt
  r.score+=dt*t.passive
  r.next-=dt
  if(kind===2)r.angle=(r.angle+dt*1.82*t.rate)%TAU
  if(r.next<=0&&(kind!==2||!r.targets.length))spawn(kind,r,random)
  for(const p of r.targets){
    p.age+=dt
    let caught=false,expired=p.age>=p.life
    if(kind===0){
      p.y=36+315*p.age/p.life
      caught=r.x===p.x&&p.y>338-22*t.reach
    }else if(kind===1){
      p.x+=Math.cos(p.drift)*dt*11
      p.y+=Math.sin(p.drift)*dt*11
      caught=Math.hypot(r.x-p.x,r.y-p.y)<=30*t.reach
    }else if(kind===2){
      const behind=(r.angle-p.angle+TAU)%TAU
      expired=expired||(behind>.39*t.reach&&behind<Math.PI)
      if(expired)r.next=.15
    }else{
      const radius=188-p.age*58
      Object.assign(p,point(p.angle,radius))
      caught=Math.abs(radius-109)<15*t.reach&&(gap(p.angle,r.angle)<.27*t.reach||(t.advanced&&gap(p.angle,r.angle+Math.PI)<.27*t.reach))
    }
    if(caught||(expired&&t.helper&&p.id%6<t.helper))collect(r,p)
    else if(expired){miss(r);p.done=true}
  }
  r.targets=r.targets.filter(p=>!p.done)
  r.flashes=r.flashes.filter(p=>(p.age+=dt)<.55)
  if(r.time>=t.duration)finishSystem(board)
}
export function finishSystem(board){
  const r=board.run
  if(!r)return
  const amount=Math.floor(r.score*r.t.bank)
  board.bank+=amount
  board.best=Math.max(board.best,amount)
  board.last={amount,hits:r.hits,best:r.best}
  board.rounds++
  board.run=null
}
