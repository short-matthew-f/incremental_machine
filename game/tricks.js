import {heads,headOf,drives} from './refit.js'
import {specials as slots} from './catalog.js'
import {evolution} from './drive.js'
// Each slot is a physical part, even when the player builds out of order.
// Its trick has a name, a visual motif, a mechanical effect and a strength.
const common={
  1:['Penny ricochet','bounce','cash',1],
  2:['Belt rocket','ribbon','speed',32],
  3:['Bolt tornado','cyclone','fork',25],
  5:['Gold crush','smash','torque',35],
  7:['Seeing double','twins','mirror',1],
  9:['Rewind','rewind','rewind',.45],
  10:['Moon money','orbit','sockets',.5],
  12:['Jackpot hammer','smash','crit',2],
  14:['High tide','rain','steam',.45],
  15:['Express delivery','ribbon','train',.35],
  17:['Zero gravity','float','slow',50],
  19:['Double take','twins','echo',35],
  20:['Penny parade','bounce','cash',3],
  22:['Skipped beat','rewind','skip',1],
  24:['Pressure wave','steam','torque',55],
  26:['Gear jump','zip','fork',38],
  28:['Sproing!','spring','speed',65],
  30:['Orbital toll','orbit','sockets',.8],
  35:['All aboard','ribbon','train',.65],
  36:['Carry the one','twins','digits',1],
  38:['Coin chomp','smash','crit',3],
  40:['Slingshot','spring','speed',75],
  42:['Static storm','zip','charge',60],
  44:['Bottled lightning','zip','catch',1],
  46:['Split decision','twins','mirror',2],
  49:['Stilt walk','spring','rewind',.75],
  50:['Flash flood','rain','steam',1],
  53:['Rainbow weave','prism','echo',60],
  56:['Black tide','vortex','slow',80],
  60:['Royal flush','crown','royal',1]
}
// Each column follows the chapter's catalogue from its first four signature
// parts through its eight specialist tools. Later editions amplify the trick.
const specials=[
  [
    ['Freewheel','float','slow',40],['Money rain','rain','cash',2],
    ['Tick thief','rewind','rewind',.4],['Heads twice','bounce','crit',2],
    ['Gale force','cyclone','speed',40],['Finders keepers','bounce','digits',1],
    ['Spark magnet','magnet','catch',1],['Dinner gong','music','echo',40],
    ['High wire','float','sockets',.6],['Lucky punch','smash','torque',50],
    ['Snap back','spring','mirror',1],['Tuning trouble','music','train',.45]
  ],[
    ['Kettle choir','steam','steam',.7],['Hot money','smash','torque',45],
    ['Cloud bank','rain','rewind',.5],['Tailwind','cyclone','fork',35],
    ['Backdraft','cyclone','speed',47],['White heat','steam','crit',2],
    ['Blowoff','steam','echo',30],['Last call','music','catch',1],
    ['Pressure vault','float','slow',50],['Hot spring','spring','steam',1],
    ['Bubble bath','rain','sockets',.6],['Red line','zip','speed',60]
  ],[
    ['Thunderclap','zip','charge',40],['Arc welder','magnet','echo',35],
    ['Pocket storm','zip','catch',1],['Chain letter','ribbon','train',.5],
    ['Induction loop','orbit','charge',50],['Short circuit','zip','crit',2],
    ['Brownout','vortex','slow',60],['Wild arc','zip','fork',45],
    ['Iron filings','magnet','sockets',.7],['Phase shift','twins','mirror',1],
    ['Afterimage','prism','skip',1],['Flux flood','magnet','speed',54]
  ],[
    ['Planet parade','orbit','sockets',.7],['Solar flare','prism','crit',2],
    ['Blue moon','orbit','skip',1],['Stardust','rain','cash',3],
    ['Light speed','ribbon','speed',50],['Double star','twins','echo',40],
    ['Comet catcher','magnet','catch',1],['Sun dog','prism','mirror',1],
    ['Star trail','ribbon','train',.6],['Blink','vortex','slow',60],
    ['Polar drift','float','rewind',.7],['Conjunction','orbit','fork',44]
  ],[
    ['Time swing','rewind','slow',45],['Second hand','twins','mirror',1],
    ['Leap second','spring','rewind',1],['Echo chamber','music','echo',45],
    ['Great escape','zip','skip',1],['Midnight toll','music','digits',1],
    ['Wind up','spring','fork',40],['Pipe dreams','steam','catch',1],
    ['Payday','bounce','cash',4],['Bells on','music','crit',3],
    ['Neap tide','orbit','sockets',.7],['Running sand','rain','speed',60]
  ],[
    ['Seven colors','prism','fork',42],['Phase change','vortex','torque',50],
    ['Möbius spin','twins','mirror',1],['Event horizon','vortex','slow',70],
    ['Beam split','prism','echo',50],['Red giant','ribbon','speed',60],
    ['Photon trap','magnet','catch',1],['Liftoff','steam','charge',60],
    ['Space fold','rewind','skip',1],['Through glass','twins','crit',3],
    ['Deep pockets','float','digits',1],['Big bang','orbit','train',.7]
  ]
]
// The ten tools rebuilt after each ascension get new behavior, too.
const rebuilt={
  1:{
    14:['Moon pull','orbit','slow',55],20:['Meteor shower','rain','digits',1],
    24:['Long exposure','prism','echo',40],28:['Orbital fling','orbit','fork',45],
    36:['Star census','orbit','sockets',1],42:['Northern lights','prism','charge',70],
    44:['Daybreak','bounce','cash',4],49:['Comet tail','ribbon','speed',65],
    53:['Spectral twin','twins','mirror',2],56:['Total eclipse','vortex','crit',4]
  },
  2:{
    14:['Second wind','rewind','rewind',.8],20:['Change ringing','music','echo',45],
    24:['Hammer time','smash','slow',65],28:['Sandstorm','cyclone','train',.7],
    36:['Leap year','spring','skip',1],42:['Time dilation','rewind','slow',80],
    44:['Déjà vu','twins','mirror',2],49:['Metronome','music','catch',1],
    53:['Infinite stitch','ribbon','sockets',1],56:['Endless second','float','slow',100]
  }
}
const round=x=>Math.round(100*x)/100
const ranks=['','Double ','Triple ']
export function trick(id,ch,net){
  const slot=slots.indexOf(id),rank=slot<0?0:Math.floor(slot/12)
  const n=net.nodes[id]
  const world=evolution(n.kind)?.world
  const custom=n.kit!=null
  const [title,art,key,base]=custom?heads[headOf(n.kit)][3]:rebuilt[world]?.[id]??common[id]??specials[ch][slot%12]
  let v=custom?base:base*(rank+1)
  let label,detail
  const money=()=>{v=round(v);label='+'+v+' turn'+(v===1?'':'s')+' of coins'}
  switch(key){
    case 'train':{
      let length=1
      for(let p=n;p.parent;p=net.nodes[p.parent])length++
      v*=Math.min(length,8)
      detail='Pays per shaft back to the crank, up to eight.'
      money();break
    }
    case 'sockets':
      v*=1+n.edges.length;detail='One share for the part and one per connected shaft.';money();break
    case 'cash':money();break
    case 'digits':label='Next round number';detail='Rounds your coin balance up to the next multiple of '+(v*5)+' turns.';break
    case 'fork':{
      const children=[n]
      for(const p of children)for(const i of p.edges)if(net.nodes[i].parent===p.id)children.push(net.nodes[i])
      v+=Math.min(5,children.length-1)*5
      detail='Each part it drives adds 5% speed, up to five.'
      label='+'+v+'% speed for 2s';break
    }
    case 'speed':label='+'+v+'% speed for 2s';break
    case 'torque':
      v=round(v*n.torque);label='+'+v+'% turn pay for 2s';detail='Scales with this shaft’s torque.';break
    case 'slow':v=Math.min(100,v);label=v===100?'Free spin for 2s':v+'% less drain for 2s';break
    case 'rewind':v=round(v);label='+'+v+'s stamina';break
    case 'crit':label='Next '+v+' turns always crit';break
    case 'echo':label='Next spark +'+v+'%';break
    case 'catch':label='Save '+v+' missed spark'+(v===1?'':'s');break
    case 'steam':v=Math.min(1,v);label='+'+round(100*v)+'% steam';detail='Feeds the pressure gauge and increases turn pay.';break
    case 'charge':label='+'+v+'% burst charge';break
    case 'skip':label='Bring a spark closer';detail='A waiting spark arrives within half a second. A lit spark gets two extra seconds.';break
    case 'mirror':label=v===1?'Double next turn':(v+1)+'× next turn pay';detail='Copies the full payout, including critical hits.';break
    case 'royal':label='Double pay for 2s';detail='Also calls a golden gear.';break
  }
  return {id,title:(custom?drives[n.kit%10][0]+' ':ranks[rank])+title,art,key,v,label,detail,parent:n.parent}
}

// Use powered seconds, not frame counts. New parts get the opening solo.
// Rotate the other slots between runs so a long machine gets heard in full.
export function advanceTricks(s,a,dt,rotation){
  const r=s.run,count=s.parts.length-1
  if(!count)return 0
  const t=r.tricks??={clock:0,serial:0,left:0}
  t.left=Math.max(0,t.left-dt)
  t.clock+=Math.min(dt,rotation*3)
  if(t.clock<(t.serial?4:1))return 0
  t.clock-=t.serial?4:1
  const i=!t.serial||count===1?count:1+(s.rounds+t.serial-1)%(count-1)
  const effect=trick(s.parts[i],a.ch,a.net)
  const {key,v}=effect
  t.serial++;t.id=effect.id;t.left=2
  t.speed=t.pay=t.slow=0
  switch(key){
    case 'train':case 'sockets':case 'cash':return v*a.power
    case 'digits':return v*5*a.power-s.coins%(v*5*a.power)
    case 'fork':case 'speed':t.speed=v/100;break
    case 'torque':t.pay=v/100;break
    case 'slow':t.slow=v/100;break
    case 'rewind':r.left=Math.min(a.duration,r.left+v);break
    case 'crit':t.crit=v;break
    case 'echo':t.echo=v/100;break
    case 'mirror':t.mirror=v;break
    case 'catch':t.saves=(t.saves||0)+v;break
    case 'charge':r.charge=Math.min(1,(r.charge||0)+v/100);break
    case 'steam':r.flow.meters[3]=Math.min(1,r.flow.meters[3]+v);break
    case 'skip':r.next=r.spark==null?Math.min(.5,r.next):r.next+2;break
    case 'royal':t.pay=1;if(r.spark==null){t.gold=true;r.next=Math.min(.5,r.next)}else{r.gold=true;r.event=1}break
  }
  return 0
}
