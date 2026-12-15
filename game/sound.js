let ctx
export function enable(){
  try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended') ctx.resume().catch(()=>{})
  }catch{}
}
// Short filtered noise transients give each strike a contact surface. A
// low body resonance follows a few milliseconds after the high metal click.
let bus,noise
function output(){
  if(!bus){
    bus=ctx.createDynamicsCompressor()
    bus.threshold.value=-19
    bus.knee.value=8
    bus.ratio.value=5
    bus.attack.value=.003;bus.release.value=.14
    bus.connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  return bus
}
function friction(freq,vol,length,q=1,delay=0){
  const dest=output(),src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+delay
  src.buffer=noise
  filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(vol,t+.004)
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  src.connect(filter);filter.connect(g);g.connect(dest)
  src.start(t,Math.random()*.14);src.stop(t+length+.005)
}
function strike(weight=1){
  friction(1780,.16*weight,.055,2.8)
  pluck(178,.121*weight,.15,'triangle',.37,.006)
  pluck(476,.022*weight,.19,'sine',.97)
  friction(420,.14*weight,.12,1.2,.013)
}
export function machineBeat(){
  let prior=null,lastKnock=-1,lastTooth=-1,lastMotor=-1
  return (s,load,turns)=>{
    const before=prior;prior=turns
    if(!s.sound||!ctx||ctx.state!=='running'||before==null||before>turns||s.reduced&&before===turns)return
    const t=ctx.currentTime
    if(t-lastMotor>.18&&s.run?.speed>.14&&load>.03){
      lastMotor=t
      const speed=Math.min(s.run.speed,5)
      friction(240+speed*83,.055*load,.31,2)
      pluck(90+speed*14,.042*load,.32,'triangle',.96)
    }
    if(Math.floor(before*6)!==Math.floor(turns*6)&&t-lastTooth>.061){
      lastTooth=t
      friction(2700,.075,.033,2)
      pluck(620+(Math.floor(turns*6)%2)*137,.017,.05,'triangle',.48)
    }
    if(Math.floor(before+.5)!==Math.floor(turns+.5)&&t-lastKnock>.23){
      lastKnock=t
      strike(.4+load*1.5)
      if(s.parts.length>=5)friction(1880,.038,.2,.6,.052)
      if(s.parts.includes(20)){
        for(let i=0;i<3;i++)pluck(1190-i*80,.025/(i+1),.145,'sine',.97,.07+i*.04)
      }
      return true
    }
  }
}
export function sound(name,on){
  if(!on||!ctx||ctx.state!=='running') return
  if(name==='steam'){friction(1980,.19,.7,.62);strike(.6);return}
  if(name==='start'){strike(.7);friction(850,.08,.21)}
  if(name==='finish'){strike(.55);friction(1220,.08,.4);pluck(238,.066,.37,'triangle',.21);friction(620,.12,.086,1,.29)}
  if(name==='buy'){strike(1.25);friction(3310,.14,.09,2,.082)}
  if(name==='spark'||name==='charge'){
    friction(4220,.069,.21,.85)
    if(name==='charge'){
      pluck(154,.04,.14,'sawtooth',2.5)
      friction(3200,.085,.091,1.5,.058)
    }
  }
  if(name==='compress'||name==='miracle'){strike(1.6);friction(680,.17,.63,.85)}
  const notes={miracle:[330,440,660,880,990,1320],charge:[196,392],focus:[740,988],chime:[523,659,784],comet:[330,494,659,988],tick:[165],buy:[523,784],start:[262,392],finish:[440,330,262],spark:[660,880,1320],compress:[262,330,392,523,659,784,1047]}[name]
  notes?.forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),when=ctx.currentTime+i*.075
    o.type=['tick','charge','comet'].includes(name)?'triangle':'sine'
    o.frequency.setValueAtTime(f,when)
    if(name==='tick')o.frequency.exponentialRampToValueAtTime(60,when+.035)
    g.gain.setValueAtTime(name==='tick'?.025:.066,when)
    g.gain.exponentialRampToValueAtTime(.0001,when+(name==='tick'?.055:.28))
    o.connect(g);g.connect(output())
    o.start(when);o.stop(when+.31)
  })
}

// One bar per four visible revolutions. A governor limits the tempo when the
// drive is fast. Layers enter as the mechanism grows, always on the same clock.
const melody=[0,2,4,7,9,12,14,16,19]
const motifs=[[0,2,3,4,3,2,1,2],[2,4,2,3,5,4,2,1],[4,0,3,5,2,6,4,3],
  [5,4,2,0,2,3,4,6],[3,1,2,4,6,4,3,1],[0,3,5,7,6,4,2,5]]
function pluck(hz,level,life,shape='sine',fall=1,delay=0){
  const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+delay
  osc.type=shape
  osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(hz*fall,t+life)
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(level,t+.005)
  amp.gain.exponentialRampToValueAtTime(.0001,t+life)
  osc.connect(amp);amp.connect(output())
  osc.start(t);osc.stop(t+life+.02)
}
export function musicBox(){
  let clock=0,last=-1
  return (s,dt,speed,n,ch,boost)=>{
    if(!ctx||ctx.state!=='running'||!s.sound||!s.music||!speed)return
    clock+=dt*Math.min(5,speed*4)
    const beat=Math.floor(clock)
    if(last===beat)return
    last=beat
    const k=beat%16,root=196*2**(([0,2,5,7,4,9][ch]+[0,5,7,0][Math.floor(beat/16)%4])/12)
    if(!(k%4))pluck(129,.061,.16,'triangle',.34)
    if(n>=3&&k%2)pluck(2350,.012,.045,'triangle',.42)
    if(n>=6&&!(k%4))pluck(root/2,.047,.56,'triangle')
    const note=root*2**(melody[motifs[ch][Math.floor(k/2)]]/12)
    if(n>=10&&k%2===0)pluck(note,.036,.41)
    if(n>=18&&(k===6||k===14))pluck(root*1.5,.022,.52,'triangle')
    if(s.lab?.crew[0]&&k%4===2)friction(2050,.034,.18,.65)
    if(s.lab?.crew[2]&&k===12)pluck(root*3,.013,.32)
    if(n>=32&&k%4===3)pluck(note*2,.015,.26)
    if(n>=47&&k===0)pluck(root*1.25,.025,1.15)
    if(boost&&k%2===1)pluck(note*1.5,.016,.24)
  }
}

// Mechanical accents share the limiter with the crank. Each one plays
// once at the start of a trick, independent of the number of installed parts.
export function playTrick(art,on){
  if(!on||!ctx||ctx.state!=='running')return
  if(['steam','cyclone','ribbon'].includes(art))friction(1100,.1,.57,.8)
  if(art==='smash')strike(.82)
  const tones={
    music:[523,659,784,1047],zip:[246,988,494],rewind:[880,659,440],
    steam:[330,392],rain:[1175,880,988,784,659],twins:[440,660,440,660],
    bounce:[1047,784,523],orbit:[392,587,784],float:[440,554,659],
    ribbon:[392,784],cyclone:[293,587],spring:[220,330,440],
    magnet:[587,293],vortex:[659,494,330,165],prism:[587,739,880,1175],
    smash:[131,262],crown:[262,392,523,659,784,1047]
  }[art]
  const bend={spring:2.6,cyclone:1.9,zip:.32,rewind:.58,steam:1.22,magnet:.4,float:1.45}[art]||1
  tones.forEach((note,i)=>pluck(note,.039,.24,art==='zip'||art==='spring'?'triangle':'sine',bend,.07+i*(art==='bounce'?.136:.062)))
}
