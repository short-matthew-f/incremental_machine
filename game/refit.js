// Positions, purchase gates and blueprint IDs belong to the chassis. A free
// replacement on top supplies the working shaft, automatic trick and drive.
export const styles=[
  ['Brass Cyclone','Hold 2s. Release for 3s of speed and double turn pay.','+4% hand and motor speed','Turbine runaway','Launch · 2.3× speed','Coast · +2s stamina'],
  ['Penny Volcano','Every eighth turn pays 5 extra turns.','+6% turn income','Press jam','Smash · 12 turns','Wait · next 4 turns pay triple'],
  ['Thunder Choir','Faster sparks. Every third hit chains all parts at 1.55×.','+9% spark pay','Arc storm','Ground · full chain','Wait · save a missed spark']
]
export const colors=['#55e6ce','#ffab48','#cca1ff']
// Name, shaft, family, trick and installation hint.
export const heads=[
  ['Flywheel','flywheel',0,['Freewheel','float','slow',40],'Stores momentum'],
  ['Spring','spring',0,['Snap back','spring','mirror',1],'Copies a turn'],
  ['Pinion','pinion',0,['Bolt tornado','cyclone','fork',30],'Double branch speed'],
  ['Turbine','gravity',0,['Gravity well','vortex','slow',75],'Slows the clock'],
  ['Timer','dial',0,['Borrowed time','rewind','rewind',.7],'Restores stamina'],
  ['Fan','fan',0,['Tailwind','cyclone','speed',60],'Speed burst'],
  ['Walker','walker',0,['Long stride','spring','train',.65],'Long shafts pay'],
  ['Torque wheel','reducer',1,['Gold crush','smash','torque',40],'Double branch torque'],
  ['Press','press',1,['Money rain','rain','cash',3],'Pays more at high torque'],
  ['Hammer','hammer',1,['Jackpot','smash','crit',3],'Critical turns'],
  ['Furnace','furnace',1,['Stoke','steam','steam',.8],'Makes steam from heat'],
  ['Conveyor','conveyor',1,['Pay train','ribbon','train',.6],'Long shafts pay'],
  ['Sorter','drum',1,['Carry the one','bounce','digits',1],'Rounds up coins'],
  ['Vault','vault',1,['Interest','orbit','sockets',.9],'More shafts pay'],
  ['Generator','generator',2,['Power surge','zip','charge',55],'Fast shafts fill charge'],
  ['Magnet','magnet',2,['Spark trap','magnet','catch',1],'Catches missed sparks'],
  ['Battery','battery',2,['Stored echo','zip','echo',65],'Boosts next spark'],
  ['Bell','bell',2,['Early call','music','skip',1],'Brings sparks closer'],
  ['Coil','coil',2,['Lightning rod','prism','charge',65],'Feeds the motor'],
  ['Loom','loom',2,['Woven light','ribbon','echo',80],'Extends chains']
]
export const drives=[
  ['Jet','+4% speed',6],['Gold','+6% turn pay',6],['Arc','+10% spark pay',6],
  ['Long','+0.6s stamina',11],['Lucky','+4% critical chance',16],['Relay','+1 spark link',21],
  ['Ghost','+5% spark repeat',26],['Solar','+4 auto RPM',31],['Ice','10% starting charge',36],['Wild','+0.12× overdrive',41]
]
export const orders=[
  ['Night shift','Turn 20 times in one run without touching the crank.'],
  ['Gold rush','Make 4 critical turns in one run.'],
  ['Lightning line','Reach 20 links across spark chains in one run.'],
  ['Free ride','Finish the railway to the summit.']
]
export function unlocked(s,i){
  return i<6?s.parts.length>=drives[i][2]:!!s.patents?.includes(i-6)
}
export const headOf=code=>Math.floor(code/10)
export const customName=code=>drives[code%10][0]+' '+heads[headOf(code)][0]
export const canFit=id=>id>=3&&id<60
export const plansByStyle=[[0,1,2],[7,8,8],[14,14,16]]
export const secrets=[
  [0,1,'Slingshot','Bank 35% of peak RPM for the next run, up to 2× hand speed.'],
  [7,8,'Midas touch','Every 8th turn mints a bonus worth 3 turns.'],
  [14,14,'Feedback loop','Each caught spark adds 25% burst charge.'],
  [3,4,'Clock reversal','Each burst restores 0.6s, up to 5 times.'],
  [8,8, 'Stampede','Three connected presses triple every critical payout.',8],
  [10,11,'Hot delivery','Steam doubles turn pay above half pressure.'],
  [15,16,'Sticky sparks','Automatically catch two missed sparks.'],
  [2,14,'Live wire','Start every run with a full burst.'],
  [9,17,'Bell ringer','Every spark guarantees two critical turns.'],
  [4,13,'Time deposit','Every 10th turn pays a bonus turn per second left, up to 15.'],
  [5,10,'Blast furnace','Start hot and with full steam.'],
  [18,19,'Chain mail','Each caught spark grows the next chain payout by 12%.']
]
// All side-by-side heads cooperate. Each unordered pairing counts once.
// Matching heads give a focused bonus, mixed families split the benefit.
export function signature(kits={}){
  const votes=[0,0,0]
  for(const code of Object.values(kits))votes[heads[headOf(code)][2]]++
  const max=Math.max(...votes)
  return max?votes.indexOf(max):-1
}
export function profile(s,net){
  const kits=s.kits||{},mode=signature(kits),links=[],combos=[],tally=drives.map(()=>0)
  const legacy=[0,0,0],points=[0,0,0],pairs=new Set()
  for(const board of [...(s.universe.length<3?[s.big]:[]),...s.universe.map(u=>u.assembly)]){
    for(const snap of Object.values(board?.archive||{})){
      const type=signature(snap.kits)
      if(type>=0)legacy[type]++
    }
  }
  const ids=Object.keys(kits).map(Number).filter(i=>net.nodes[i])
  const near=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1
  for(const id of ids){
    const h=headOf(kits[id])
    tally[kits[id]%10]++
    for(const j of ids){
      if(j<=id||!near(net.nodes[id],net.nodes[j]))continue
      const g=headOf(kits[j]),key=Math.min(h,g)*20+Math.max(h,g)
      const fresh=!pairs.has(key)
      links.push({id,j,fresh})
      if(fresh){
        points[heads[h][2]]++;points[heads[g][2]]++
        pairs.add(key)
      }
    }
  }
  secrets.forEach(([h,g,,,third],i)=>{
    const found=third==null?pairs.has(h*20+g):ids.some(id=>headOf(kits[id])===h&&
      ids.filter(j=>headOf(kits[j])===g&&near(net.nodes[id],net.nodes[j])).length>=2)
    if(found)combos.push(i)
  })
  // Limits prevent filling every socket with one drive from being optimal.
  const d=tally.map(n=>Math.min(n,4)),p=points.map(x=>Math.min(x,10))
  return {mode,legacy,links,combos,tally,points,unique:pairs.size,
    speed:1+.04*(legacy[0]+d[0])+.03*p[0],pay:1+.06*(legacy[1]+d[1])+.04*p[1],
    sparks:1+.09*legacy[2]+.10*d[2]+.06*p[2],time:.6*d[3],crit:.04*d[4],reach:d[5],
    echo:.05*d[6],motor:d[7]/15,charge:combos.includes(7)?1:.1*d[8],turbo:.12*d[9]}
}
// Use nearby shafts first even on a hand-built machine with scattered tools.
export function fitPlan(layout,mode){
  const points=layout.filter(p=>canFit(p.id))
  const kits={}
  const distance=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y)
  let best=-Infinity,choice
  for(const p of points){
    const rest=points.filter(q=>q!==p).sort((a,b)=>distance(a,p)-distance(b,p))
    const score=rest.slice(0,2).reduce((v,q)=>v+(distance(p,q)===1?10:0),0)-distance(p,{x:0,y:0})*.1
    if(score>best){best=score;choice=[p,rest[0],rest[1]]}
  }
  if(choice)choice.filter(Boolean).forEach((p,i)=>kits[p.id]=10*plansByStyle[mode][i]+mode)
  return kits
}

export function powerOn(s,r,a){
  const {mode,combos,charge}=a.rig
  if(s.parts.length<6)return
  r.rig={wind:0,rush:0,launches:0,bank:combos.includes(0)?Math.min(s.momentum||0,2*a.manual):0,mode,peak:0,crits:0,extra:0,stamps:0,
    saves:combos.includes(6)?2:0,forced:0,held:false,work:0}
  r.speed=r.rig.bank
  r.charge=Math.max(r.charge,charge)
  if(combos.includes(10))r.flow.meters[2]=r.flow.meters[3]=1
}
export function driveStep(s,r,a,dt,input){
  const q=r.rig
  if(!q)return 1
  q.peak=Math.max(q.peak,r.speed)
  q.held||=!!input
  q.rush=Math.max(0,q.rush-dt)
  if(q.mode===0&&!q.rush){
    if(input)q.wind=Math.min(2,q.wind+dt)
    else if(q.wind>=2){q.rush=3;q.wind=0;q.launches++}
    else q.wind=Math.max(0,q.wind-dt)
  }
  if(q.mode>=0&&q.fault==null&&r.time>=7.05&&r.left>3)q.fault=3
  if(q.fault>0){
    if(q.fault<=dt)resolveFault(s,a,false)
    else q.fault-=dt
  }
  return q.rush>0?2.3:1
}
export function resolveFault(s,a,tap){
  const r=s.run,q=r?.rig
  if(!q?.fault)return 0
  q.fault=0;q.choice=tap?1:2
  let turns=0
  if(q.mode===0){
    if(tap){q.rush=3;q.wind=0;q.launches++}
    else r.left=Math.min(a.duration,r.left+2)
  }else if(q.mode===1){
    if(tap)turns=12
    else q.triple=4
  }else if(tap){
    turns=s.parts.length*a.spark
    r.links+=s.parts.length
  }else q.saves++
  const gain=turns*a.power
  q.extra+=gain;r.earned+=gain;s.coins+=gain;s.total+=gain
  return gain
}
export function onTurn(r,a,i,crit,value){
  const q=r.rig
  if(!q)return value
  const has=i=>a.rig.combos.includes(i)
  const original=value
  if(crit){
    q.crits++
    if(has(4))value*=3
  }
  if(q.rush)value*=2
  if(q.triple){value*=3;q.triple--}
  if(has(5)&&r.flow.meters[3]>.5)value*=2
  if(!(i%8)){
    if(q.mode===1){value+=a.power*5;q.stamps++}
    if(has(1))value+=a.power*3
  }
  if(!(i%10)&&has(9))value+=a.power*Math.min(15,Math.floor(r.left))
  q.extra+=value-original
  return value
}
export function onCatch(r,a){
  const q=r.rig
  if(!q)return 1
  if(a.rig.combos.includes(2))r.charge=Math.min(1,r.charge+.25)
  if(a.rig.combos.includes(8))q.forced=2
  return a.rig.combos.includes(11)?1+.12*(r.hits-1):1
}
export function completeOrders(s,r){
  const q=r.rig
  if(!q)return
  const was=s.route||0
  s.route=Math.min(100,was+q.work)
  s.momentum=Math.min(1e6,q.peak*.35)
  const goals=[!q.held&&r.turns>=20,q.crits>=4,r.links>=20,s.route>=100]
  const unlocked=[]
  goals.forEach((met,i)=>{
    if(met&&!s.patents.includes(i)){s.patents.push(i);unlocked.push(i)}
  })
  const count=[q.launches,q.stamps,Math.floor(r.hits/3)+Number(q.choice===1)][q.mode]
  s.report={mode:q.mode,count,peak:q.peak,earned:r.earned,extra:q.extra,choice:q.choice||0,crits:q.crits,
    turns:Math.floor(r.turns),links:r.links,held:q.held,built:s.route-was,unlocked}
}

// Lay a recipe into the nearest free edge. Never move the actual layout.
export function fitCombo(layout,kits,index){
  const [a,b,,,c]=secrets[index],ids=[a,b]
  if(c!=null)ids.push(c)
  const points=layout.filter(p=>canFit(p.id))
  let best=Infinity,proposal
  for(const p of points){
    const sides=points.filter(v=>Math.abs(v.x-p.x)+Math.abs(v.y-p.y)===1)
    for(const q of sides)for(const r of c==null?[null]:sides.filter(v=>v!==q)){
      const sockets=[p,q,r].filter(Boolean)
      const cost=sockets.reduce((v,t,i)=>v+(kits[t.id]==null?1:headOf(kits[t.id])===ids[i]?0:5),0)
      if(cost>=best)continue
      const next={...kits}
      sockets.forEach((t,i)=>{next[t.id]=ids[i]*10+(kits[t.id]==null?heads[ids[i]][2]:kits[t.id]%10)})
      proposal=next;best=cost
    }
  }
  return proposal
}
