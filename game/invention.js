// Research, helpers and journal entries survive both kinds of prestige.
// Rivets, component modifications and the two upper-world tools belong to one build.
export const notebook=()=>({insight:0,known:[],crew:[0,0,0,0,0,0],book:[],peak:1,seen:0,autoBuild:false})
export const fittingsState=()=>({rivets:0,mods:{},stack:null,portal:[]})
export const generation=s=>Math.min(2,s.universe.length)
export const school=[
  ['Motion','gear','#ffbf49','Bearings|Long handles|Low friction|Crank webs|Roller chains|Impulse wheels|Orbital drives|Negative friction|Perpetual motion'],
  ['Metalwork','wrench','#fa856a','Polished dies|Counterweights|Casting sand|Iron foundry|Alloy rollers|Platinum dies|Neutron forge|Artificial gravity|Stellar mint'],
  ['Pressure','drop','#5ce1d3','Lubrication|Dry seals|Condensation|Heat recovery|Copper flues|Turbopumps|Solar boiler|Vacuum steam|Cold fusion'],
  ['Current','bolt','#bba3ff','Copper wire|Starter coils|Insulation|Arc lamps|Load balancing|Lightning rods|Superconductors|Plasma drive|Vacuum energy'],
  ['Optics','spark','#8eddfc','Lamp glass|Reflectors|Beam splitters|Sun tracking|Fresnel lenses|Spectrum shift|Photon sails|Binary suns|Captured light'],
  ['Time','gauge','#ff9dbb','Spring steel|Stopwatches|Bell timers|Compensation|Master clocks|Tidal lock|Local dilation|Stolen seconds|Timelessness'],
  ['Logic','hand','#b5e674','Punched cards|Ratchet logic|Counting drum|Auto loom|Mechanical memory|Thinking engines|Machine intelligence|Recursive machinery|Synthetic life'],
  ['Space','star','#f1c48b','Brass compass|Magnetic fields|Parity|Polar axes|Star charts|Mass lenses|Space folding|Mirror matter|New dimensions']
]
const studyEffects=[
  ['+1% drive speed','+2% hand speed','+0.08s coast'],
  ['+1.5% output','+1% critical chance','+4% press torque'],
  ['+3% steam conversion','+0.15s burst','+4% waste heat'],
  ['+3% charge','+2 automatic RPM','+3% current'],
  ['+5% spark value','+0.10s spark window','+4% light'],
  ['+0.3s stamina','+0.08s overdrive','+4% local time'],
  ['+1% repeat chance','+2% helper collection','+2% faster sparks'],
  ['+1 link','+4% magnetic flux','+3% event payouts']
]
// Learning the final principle in a school also changes a rule of the drive.
const breakthroughs=[
  'Adds a 60 RPM motor',
  'Critical turns pay an extra turn',
  'Starts with a full head of steam',
  'Starts fully charged',
  'Double turn income at full light',
  'First three sparks restore 1s each',
  'Helpers rescue two more sparks',
  'Miracles can appear on the first spark'
]
const tierParts=[7,10,15,20,28,36,42,50,58]
export const studies=school.flatMap(([name,icon,color,subjects],branch)=>subjects.split('|').flatMap((title,tier)=>
  ['',' · Form',' · Function'].map((suffix,lane)=>{
    const id=branch*27+tier*3+lane
    return {id,branch,tier,lane,title:title+suffix,icon,color,effect:studyEffects[branch][lane]+(tier===8&&!lane?' · '+breakthroughs[branch]:''),
      cost:1+Math.floor(tier/3)+(lane===0?0:1),parts:tierParts[tier],world:tier<5?0:tier<7?1:2,
      requires:lane?[id-lane]:tier?[id-3]:[],fork:tier&&!lane?[id-2,id-1]:[]}
  })
))
export function studyLock(s,i){
  const node=studies[i],lab=s.lab
  if(lab.known.includes(i))return 'Researched'
  if(node.world>generation(s))return 'Ascend '+node.world+'×'
  if(node.parts>lab.peak)return 'Build '+node.parts+' parts'
  if(node.requires.some(id=>!lab.known.includes(id)))return 'Requires '+studies[node.requires[0]].title
  if(node.fork.length&&!node.fork.some(id=>lab.known.includes(id)))return 'Pick Form or Function above'
  return ''
}
export function study(s,i){
  if(s.phase!=='shop'||!studies[i]||studyLock(s,i)||s.lab.insight<studies[i].cost)return false
  s.lab.insight-=studies[i].cost
  s.lab.known.push(i)
  if(s.lab.known.length===1)record(s,4)
  if(s.lab.known.length>=50)record(s,15)
  if(i===24)record(s,16)
  return true
}
export const workers=[
  ['Oiler','drop',12,'+0.25s coast and 2% speed per rank'],
  ['Engineer','wrench',16,'Reinforces one part free per run per rank'],
  ['Collector','coin',20,'Scoops up 4% extra turn income per rank'],
  ['Electrician','bolt',24,'Rescues one missed spark per rank'],
  ['Inspector','focus',28,'Suggests productive swaps and adds 2% output per rank'],
  ['Builder','gear',32,'Fits one affordable part per rank after a run when enabled']
]
export function hire(s,i){
  const n=s.lab.crew[i]
  if(s.phase!=='shop'||!workers[i]||n>=3||s.lab.peak<workers[i][2]||s.lab.insight<3+n*3)return false
  s.lab.insight-=3+n*3
  s.lab.crew[i]++
  record(s,5)
  if(s.lab.crew.every(Boolean))record(s,19)
  return true
}
// The two routes share a reinforced housing. Speed and torque specialize
// the shaft itself, so gears downstream inherit the new transmission ratio.
export const forms=[
  ['Stock',''],
  ['Reinforced','+1% output'],
  ['Speed','×2 shaft speed'],
  ['Torque','×2 shaft torque'],
  ['Planetary','Speed path · adds a generator'],
  ['Heavy flywheel','Torque path · +0.25s coast'],
  ['Magnetic','Speed path · amplifies nearby devices'],
  ['Gravity','Torque path · recovers waste heat'],
  ['Quantum','Speed path · bends local time'],
  ['Singularity','Torque path · converts steam into current']
]
export const depth=i=>i===0?0:Math.floor(i/2)+1
export const nextForms=i=>!i?[1]:i===1?[2,3]:i<8?[i+2]:[]
export const formGate=i=>[1,4,6,12,22,34][depth(i)]
export function evolve(s,id,form){
  const prev=s.mods[id]||0
  if(s.phase!=='shop'||!s.parts.includes(id)||!nextForms(prev).includes(form)||s.rivets<depth(form)||s.parts.length<formGate(form))return false
  s.rivets-=depth(form)
  s.mods[id]=form
  record(s,3)
  if(form>=8)record(s,10)
  return true
}
export function strip(s,id){
  const d=depth(s.mods[id]||0)
  if(!d||s.phase!=='shop')return false
  delete s.mods[id]
  s.rivets+=d*(d+1)/2
  return true
}
export const entries=[
  ['First principles','Turn the crank once','gear'],
  ['Chain of command','Fire your first spark','bolt'],
  ['A little luck','Catch a golden gear','coin'],
  ['A better mousetrap','Evolve a component','wrench'],
  ['Applied science','Research a node','gauge'],
  ['Extra hands','Hire a clockwork helper','hand'],
  ['Accidental engineer','Keep a feedback loop spinning hands-free','rotate'],
  ['Pressure cooker','Redirect a steam leak','drop'],
  ['In harmony','Synchronize adjacent shafts','sound'],
  ['Runaway train','Accelerate an entire branch','fast'],
  ['Quantum leap','Complete a five-stage evolution','spark'],
  ['Mechanical miracle','Fire a miracle while energy is circulating','star'],
  ['Pocket universe','Compress a machine','gear'],
  ['Higher plane','Ascend a big machine','star'],
  ['Controlled chaos','Chain 100 links in one run','bolt'],
  ['Patent office','Research 50 nodes','wrench'],
  ['Against nature','Research perpetual motion','rotate'],
  ['Inception','Visit a small machine inside an ascended machine','focus'],
  ['The first crank','Turn your original crank inside the finished universe','hand'],
  ['Night shift','Assemble all six helpers','gauge'],
  ['Highly questionable','Connect five boilers to the same network','fire'],
  ['Mind the gap','Join two shafts with a wormhole','spark'],
  ['Double decker','Fit an auxiliary drive above a part','gear'],
  ['The perfect machine','Complete the universe','star']
]
export function record(s,i){
  if(!s.lab||s.lab.book.includes(i))return
  s.lab.book.push(i)
  s.lab.insight+=1
}
export function installedPart(s){
  const n=s.parts.length
  s.lab.peak=Math.max(n,s.lab.peak)
  s.rivets+=2
  if(n%4===0||n===7)s.lab.insight++
}
export function rewards(s){
  const r=s.run
  if(r.turns<1)return
  record(s,0)
  if(r.links>=100)record(s,14)
  if(r.time<6)return
  s.rivets++
  if(s.rounds%2===0)s.lab.insight++
  let count=s.lab.crew[1]
  for(const id of s.parts){
    if(!count)break
    if(!s.mods[id]){s.mods[id]=1;count--;record(s,3)}
  }
}
export function configure(s,key,ids){
  if(s.phase!=='shop'||!['stack','portal'].includes(key)||ids.some(i=>!s.parts.includes(i)))return false
  if(key==='stack'&&generation(s)>=1&&ids.length<=1){
    s.stack=ids[0]??null
    if(ids.length)record(s,22)
  }else if(key==='portal'&&generation(s)>=2&&(!ids.length||(ids.length===2&&ids[0]!==ids[1]))){
    s.portal=[...ids]
    if(ids.length)record(s,21)
  }else return false
  return true
}
export function knowledge(s){
  const ranks=Array(24).fill(0)
  for(const id of s.lab.known){
    const {branch,lane}=studies[id]
    ranks[branch*3+lane]++
  }
  return ranks
}
