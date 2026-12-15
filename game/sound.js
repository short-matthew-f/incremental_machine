let ctx
export function enable(){
  try{
    ctx??=new AudioContext()
    if(ctx.state==='suspended') ctx.resume().catch(()=>{})
  }catch{}
}
export function sound(name,on){
  if(!on||!ctx||ctx.state!=='running') return
  const notes={tick:[165],buy:[523,784],start:[262,392],finish:[440,330,262],spark:[660,880,1320],compress:[262,330,392,523,659,784,1047]}[name]
  notes.forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),when=ctx.currentTime+i*.075
    o.type=name==='tick'?'triangle':'sine'
    o.frequency.setValueAtTime(f,when)
    if(name==='tick')o.frequency.exponentialRampToValueAtTime(60,when+.035)
    g.gain.setValueAtTime(.08,when)
    g.gain.exponentialRampToValueAtTime(.0001,when+(name==='tick'?.055:.28))
    o.connect(g);g.connect(ctx.destination)
    o.start(when);o.stop(when+.31)
  })
}
