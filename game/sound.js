let ctx
export function enable(){
  try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended') ctx.resume().catch(()=>{})
  }catch{}
}
export function sound(name,on){
  if(!on||!ctx||ctx.state!=='running') return
  const notes={charge:[196,392],focus:[740,988],chime:[523,659,784],comet:[330,494,659,988],tick:[165],buy:[523,784],start:[262,392],finish:[440,330,262],spark:[660,880,1320],compress:[262,330,392,523,659,784,1047]}[name]
  notes.forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),when=ctx.currentTime+i*.075
    o.type=['tick','charge','comet'].includes(name)?'triangle':'sine'
    o.frequency.setValueAtTime(f,when)
    if(name==='tick')o.frequency.exponentialRampToValueAtTime(60,when+.035)
    g.gain.setValueAtTime(name==='tick'?.025:.066,when)
    g.gain.exponentialRampToValueAtTime(.0001,when+(name==='tick'?.055:.28))
    o.connect(g);g.connect(ctx.destination)
    o.start(when);o.stop(when+.31)
  })
}

// One bar per four visible revolutions. A governor limits the tempo when the
// drive is fast. Layers enter as the mechanism grows, always on the same clock.
const melody=[0,2,4,7,9,12,14,16,19]
const motifs=[[0,2,3,4,3,2,1,2],[2,4,2,3,5,4,2,1],[4,0,3,5,2,6,4,3],
  [5,4,2,0,2,3,4,6],[3,1,2,4,6,4,3,1],[0,3,5,7,6,4,2,5]]
function pluck(hz,level,life,shape='sine',fall=1){
  const osc=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime
  osc.type=shape
  osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(hz*fall,t+life)
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(level,t+.005)
  amp.gain.exponentialRampToValueAtTime(.0001,t+life)
  osc.connect(amp);amp.connect(ctx.destination)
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
    if(n>=32&&k%4===3)pluck(note*2,.015,.26)
    if(n>=47&&k===0)pluck(root*1.25,.025,1.15)
    if(boost&&k%2===1)pluck(note*1.5,.016,.24)
  }
}
