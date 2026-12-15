import {heads,headOf,colors} from './refit.js'
import {layoutOf,pixels} from './layout.js'
import { chapter,partType,fmt } from './engine.js'
import {mapMachine} from './assembly.js'
import { instrument,pedestal,dressed,helper,fuelLine,core,link,icon } from './art.js'
import {scenery} from './sky.js'
import {events,plumbing} from './flow.js'
import {network} from './drive.js'
const $=id=>document.getElementById(id)
const board=$('assembly'), svg=$('machine')
let points, bounds, animate, marker, screen, theme
export function mechanism(layout,ch,installed,world=0,build={}){
  const type=p=>partType(p.id,ch,world)
  const net=network(layout,type,ch,build)
  plumbing(net,ch,Array(24).fill(0))
  const items=pixels(layout)
  let body=''
  if(items.length>9){
    // Parallel copper return lines run behind the gearboxes.
    for(const p of items.slice(1)){
      const {x,y,parent:q}=p
      const dx=q.y===y?0:41,dy=dx?0:41
      const d='M'+x+' '+y+'l'+dx+' '+dy+'L'+(q.x+dx)+' '+(q.y+dy)+'L'+q.x+' '+q.y
      body+='<path d="'+d+'" fill="none" stroke-width="23"/><path d="'+d+'" fill="none" stroke="#e28e50" stroke-width="14"/><path d="'+d+'" fill="none" stroke="#ffd686" stroke-width="4" transform="translate(-3 -3)"/>'
    }
  }
  for(const p of items.slice(1)){
    body+='<g data-ratio="'+net.nodes[p.id].ratio+'">'+link(p.x,p.y,p.parent.x,p.parent.y,net.nodes[p.id].kind==='belt')+'</g>'
  }
  for(const p of items.slice(1)){
    const n=net.nodes[p.id],idx=n.hot?3:n.local?7:[1,0,2,2,4,5,6][n.group]
    if(items.length>3)body+=fuelLine(p.parent.x,p.parent.y,p.x,p.y,idx)
  }
  if(build.portal?.length){
    const [p,q]=build.portal.map(i=>items.find(n=>n.id===i))
    body+='<path d="M'+p.x+' '+p.y+'Q'+q.x+' '+p.y+' '+q.x+' '+q.y+'" stroke="#c989ff" stroke-width="15" fill="none" stroke-dasharray="10 6" data-belt=""/>'
  }
  const fitted=items.filter(p=>net.nodes[p.id].kit!=null)
  for(const p of fitted){
    const color=colors[heads[headOf(net.nodes[p.id].kit)][2]]
    body+='<circle cx="'+p.x+'" cy="'+p.y+'" r="95" class="socketHalo" fill="none" stroke="'+color+'" stroke-width="7"/>'
    for(const q of fitted){
      if(p.id>=q.id||Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>187)continue
      const d='M'+p.x+' '+p.y+'L'+q.x+' '+q.y
      body+='<path d="'+d+'" stroke="#172e42" stroke-width="36"/><path d="'+d+'" stroke="'+color+'" stroke-width="23"/><path d="'+d+'" stroke="#fff5b4" stroke-width="9" stroke-dasharray="8 8" data-belt=""/>'
    }
  }
  for(const p of [...items].reverse()){
    body+='<g transform="translate('+p.x+' '+p.y+')" data-axle="'+p.id+'" data-local="'+!!net.nodes[p.id].local+'" data-ratio="'+net.nodes[p.id].ratio+'"><g class="'+(p.id===installed?'snap':'')+'">'+'<g data-tool="">'+dressed(type(p),ch,p.id,build)+'</g>'+'</g></g>'
  }
  if(items.length<12||ch===1){
    for(let i=0;i<3;i++)body+='<path data-puff="'+i+'" opacity="0" d="M-9 4a8 8 0 1 1 2-12a9 9 0 1 1 16 2a7 7 0 1 1 -3 12Z" stroke="#fff" stroke-width="1" fill="#fff6d5"/>'
  }
  build.lab?.crew.forEach((level,i)=>{
    if(!level||items.length<2)return
    const p=items[1+Math.floor((items.length-1)*(i+.5)/6)]
    body+='<g transform="translate('+p.x+' '+(p.y-70)+')"><g data-bot="'+i+'" data-dx="'+(p.parent.x-p.x)+'" data-dy="'+(p.parent.y-p.y)+'">'+helper(i,level)+'</g></g>'
  })
  return body
}
export function draw(s,installed){
  $('sky').querySelector('.scenery')?.remove()
  $('sky').insertAdjacentHTML('beforeend',scenery(s.cores.length===6?5:chapter(s)))
  if(['complete','ascend','universal'].includes(s.phase)){
    bounds=null
    svg.setAttribute('viewBox','-235 -240 470 470')
    svg.innerHTML=mapMachine(s,s.phase!=='ascend').replace('<svg ','<svg x="-215" y="-205" width="430" height="405" ')
    animate=motion(svg)
    return
  }
  theme=chapter(s)
  points=pixels(layoutOf(s))
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y)
  const cores=[...s.universe.map((_,i)=>i+3),...s.cores]
  const coreWidth=cores.length?Math.min(cores.length,4)*120:0
  const top=Math.min(...ys)-115
  const floor=Math.max(...ys)+113
  const left=Math.min(Math.min(...xs)-131,-coreWidth/2)
  const right=Math.max(Math.max(...xs)+131,coreWidth/2)
  const bottom=floor+(cores.length?18+Math.ceil(cores.length/4)*106:0)
  bounds={left,right,bottom,top}
  const feet=points.filter(pt=>pt.y===floor-113).map(pt=>pt.x)
  const standX=feet.reduce((a,b)=>Math.abs(a)<Math.abs(b)?a:b)
  let body='<g transform="translate('+standX+' 0)">'+pedestal(floor)+'</g>'
  const axle='M'+standX+' '+(floor-113)+'V'+floor
  body+='<path stroke-width="34" d="'+axle+'"/><path stroke="#738f9e" stroke-width="23" d="'+axle+'"/>'
  body+='<g data-bed="">'+mechanism(layoutOf(s),theme,installed,s.universe.length,s)+'</g>'
  if(cores.length){
    body+='<path stroke-width="24" d="M0 '+(floor+17)+'V'+bottom+'M0 '+(floor+23)+'H'+standX+'"/>'
    cores.forEach((kind,i)=>{
      const x=(i%4-(Math.min(4,cores.length-4*Math.floor(i/4))-1)/2)*120
      const y=floor+75+Math.floor(i/4)*106
      body+='<path stroke-width="26" d="M0 '+y+'H'+x+'"/><g transform="translate('+x+' '+y+')">'+(kind<3?core(kind):'<g transform="scale(.74)">'+instrument(['satellite','gyroscope'][kind-3],'#94eeff',.25)+'</g>')+'</g>'
    })
  }
  svg.innerHTML=body
  animate=motion(svg)
  marker=null
  $('glow').hidden=true
  resize()
  frame(s)
}
function resize(){
  if(!bounds)return
  const w=board.clientWidth,h=board.clientHeight
  if(!w||!h)return
  const {left,right,bottom,top}=bounds
  const margin=w<500?67:78
  const space=Math.max(h*.68,h-margin)
  const scale=Math.min(w/(right-left+22), space/(bottom-top),2.35)
  const x=(right+left-w/scale)/2,y=(bottom+top-(h-(points.length>=12?.86:.52)*Math.min(margin,h*.32))/scale)/2
  svg.setAttribute('viewBox',[x,y,w/scale,h/scale].join(' '))
  screen={x:-x*scale,y:-y*scale,scale}
  if(marker!=null) mark(marker)
}
new ResizeObserver(resize).observe(board)
function locationOf(id){
  const p=points.find(p=>p.id===id) || points[0]
  return [screen.x+p.x*screen.scale,screen.y+p.y*screen.scale]
}
export function pointer(e){
  const rect=board.getBoundingClientRect()
  const dx=e.clientX-rect.left,dy=e.clientY-rect.top
  let spark=false
  if(marker!=null){
    const [x,y]=locationOf(marker)
    spark=Math.hypot(dx-x,dy-y)<Math.max(43,92*screen.scale)
  }
  return {spark,angle:Math.atan2(dy-screen.y,dx-screen.x),radius:Math.hypot(dy-screen.y,dx-screen.x)}
}
function mark(id) {
  marker=id
  const glow=$('glow')
  glow.hidden=id==null
  if(id!=null&&screen){
    const [x,y]=locationOf(id)
    glow.style.left=x+'px'
    glow.style.top=y+'px'
    glow.innerHTML=icon(['bolt','drop','bolt','star','gauge','spark'][theme],34)
    if(+glow.dataset.event)glow.firstElementChild.outerHTML=icon(events[+glow.dataset.event][1],34)
    if(theme===1||theme===4)glow.insertAdjacentHTML('beforeend','<i class="hand"></i>')
  }
}
// Cam contact has three stages. The spring lifts slowly, the tool falls
// under load, then takes a short bounce off the anvil.
export function cam(cycle){
  const f=cycle-Math.floor(cycle)
  if(f<.08)return 1-.18*Math.sin(Math.PI*f/.08)
  if(f<.70)return Math.cos(Math.PI*(f-.08)/.62)
  return -1+2*((f-.70)/.30)**2
}
export function motion(svg){
  const arm=svg.querySelector('[data-arm]'),knob=svg.querySelector('[data-knob]')
  const ratio=el=>Number(el.closest('[data-ratio]')?.dataset.ratio||1)
  const local=el=>el.closest('[data-local="true"]')?1:0
  const axle=el=>el.closest('[data-axle]')?.dataset.axle
  const collect=(sel,fn)=>Array.from(svg.querySelectorAll(sel),fn)
  const hammers=collect('[data-hammer]',el=>[el,ratio(el)])
  const rocks=collect('[data-rock]',el=>[el,ratio(el)])
  const rotors=collect('[data-spin]',el=>[el,+el.dataset.spin*ratio(el),local(el),axle(el)])
  const slides=collect('[data-piston]',el=>[el,+el.dataset.piston,ratio(el),local(el),axle(el)])
  const impacts=collect('[data-impact]',el=>[el,ratio(el),local(el),axle(el)])
  const belts=collect('[data-belt]',el=>[el,ratio(el)])
  const flows=collect('[data-fluid]',el=>[el,+el.dataset.fluid])
  const coins=collect('[data-roll]',el=>[el,+el.dataset.roll])
  const needles=collect('.needle',el=>el)
  const bots=collect('[data-bot]',el=>[el,+el.dataset.bot])
  const feet=collect('[data-boot]',el=>[el,+el.dataset.boot])
  const heads=collect('[data-bob]',el=>el)
  const bed=svg.querySelector('[data-bed]')
  const plumes=collect('[data-puff]',el=>[el,+el.dataset.puff])
  const shaft=svg.querySelector('[data-fly]')
  return (turns,speed,r=null)=>{
    const reduced=document.body.classList.contains('reduced')
    const warp=r?.warp||0
    const force=Math.min(1,speed*.72)
    const tick=turns+force*(.013*Math.sin(turns*2*Math.PI)-.006*Math.sin(turns*4*Math.PI))
    const angle=51+tick*360
    arm?.setAttribute('transform','rotate('+angle+')')
    knob?.setAttribute('transform','translate(0 -94) rotate('+-angle+')')
    const contact=(turns+.5)%1
    const jolt=force*Math.exp(-contact*18)*Math.sin(28*contact)
    if(bed)bed.setAttribute('transform','translate(0 '+(reduced?0:jolt*4.8)+')')
    for(const el of needles)el.setAttribute('transform','rotate('+Math.min(100,-70+43*Math.sqrt(speed)+jolt*18)+')')
    for(const [el,k,isLocal,id] of rotors)el.setAttribute('transform','rotate('+((angle+360*(warp*isLocal+(r?.lead?.[id]||0)))*k%360)+')')
    for(const [el,t] of hammers)el.setAttribute('transform','rotate('+(-6+21*cam(tick*t+.5))+')')
    for(const [el,t] of rocks)el.setAttribute('transform','rotate('+Math.sin(turns*t*Math.PI*2)*18+')')
    for(const [el,k,t,isLocal,id] of slides)el.setAttribute('transform','translate(0 '+(cam((tick+warp*isLocal+(r?.lead?.[id]||0))*t+.5)*18*k)+')')
    for(const [el,t,isLocal,id] of impacts){
      const phase=(tick+warp*isLocal+(r?.lead?.[id]||0))*t+.5
      const intensity=force*Math.max(0,1-(phase-Math.floor(phase))*7)
      el.setAttribute('opacity',reduced?0:intensity)
    }
    for(const [el,t] of belts)el.setAttribute('stroke-dashoffset',-turns*t*352%16)
    for(const [el,k] of flows){
      const power=r?.flow?Math.min(1,r.flow.meters[k]):0
      el.setAttribute('stroke-dashoffset',-turns*75%25)
      el.setAttribute('opacity',.2+.8*power)
    }
    for(const [el,i] of coins){
      const f=(turns+i/3)%1
      el.setAttribute('transform','translate('+(f*144-72)+' '+(-33-5*Math.sin(Math.PI*f))+') rotate('+(360*f)+')')
    }
    for(const [el,i] of plumes){
      const f=(turns*.5+i/3)%1
      el.setAttribute('opacity',reduced?0:force*(1-f)*.83)
      el.setAttribute('transform','translate('+(86+f*33)+' '+(-80-f*f*108)+') scale('+(.35+1.5*f)+')')
    }
    if(shaft)shaft.setAttribute('transform','translate(0 '+(10*cam(tick+.5))+')')
    for(const [el,i] of bots){
      const f=(1-Math.cos((turns*.34+i*1.4)*Math.PI))*.5
      const dx=+el.dataset.dx,dy=+el.dataset.dy
      el.setAttribute('transform','translate('+(dx*f)+' '+(dy*f)+') scale(.91)')
    }
    for(const [el,d] of feet)el.setAttribute('transform','translate('+(d*13)+' '+(19+5*d*Math.sin(turns*16*Math.PI))+')')
    for(const el of heads)el.setAttribute('transform','translate(0 '+(2*Math.cos(turns*32*Math.PI))+')')
  }
}
// Brief unloaded motion while fitting a part. The workshop never advances
// the production clock or awards turns during this visual preview.
let previewFrame
export function testSpin(s){
  cancelAnimationFrame(previewFrame)
  const move=animate,then=performance.now()
  function tick(now){
    if(s.phase!=='shop'||move!==animate||!bounds)return
    const t=Math.min(1,(now-then)/680)
    const travel=.28*Math.sin(Math.PI*t)*Math.exp(-1.7*t)
    move(s.angle+travel,Math.max(0,1-t)*1.4)
    if(t<1)previewFrame=requestAnimationFrame(tick)
  }
  previewFrame=requestAnimationFrame(tick)
}
export function frame(s) {
  if(!bounds){
    if(!s.reduced)animate(performance.now()*.00022,.65)
    return
  }
  animate(s.angle,s.run?.speed||0,s.run)
  const id=s.run?.spark??null
  const glow=$('glow'),event=s.run?.event||0
  if(id!==marker||Number(glow.dataset.event)!==event){
    glow.dataset.event=event
    mark(id)
  }
  $('glow').classList.toggle('golden',!!s.run?.gold)
  if(id!=null&&screen&&(theme===1||theme===4)){
    const r=s.run,age=r.age||0
    const fraction=theme===1?age/(age+r.next):age%1
    $('glow').lastElementChild.style.transform='rotate('+360*fraction+'deg)'
  }
}
function particle(id,text,cls='float'){
  const [x,y]=locationOf(id), el=document.createElement('span')
  el.className=cls
  el.style.left=Math.min(board.clientWidth-66,Math.max(66,x))+'px'
  el.style.top=(Math.max(85,y+board.offsetTop-12))+'px'
  el.textContent=text
  $('particles').append(el)
  setTimeout(()=>el.remove(),950)
}
export function payout(s,n){
  if(s.reduced)return
  const candidates=marker==null?s.parts:s.parts.filter(id=>{
    const [u,v]=locationOf(id),[x,y]=locationOf(marker)
    return Math.abs(x-u)>90||Math.abs(y-v)>115
  })
  if(candidates.length)particle(candidates[Math.floor(Math.random()*candidates.length)],'+'+fmt(n))
}
export function pulse(surface,net,wave){
  let paths=''
  for(const {id,from,depth} of wave){
    const n=net.nodes[id],start=net.nodes[from]
    const x=n.x*187,y=n.y*186
    const delay=Math.min(600,depth*75)
    const color=['#ffe665','#94fff1','#ffce71','#ffd452','#68fcff','#b7f977','#ff9cff'][n.group]
    if(start){
      const u=start.x*187,v=start.y*186,dx=(x-u)/5,dy=(y-v)/5
      const d='M'+u+' '+v+'l'+(dx+dy*.38)+' '+(dy+dx*.38)+'l'+(dx-dy*.75)+' '+(dy-dx*.75)+'L'+(x-dx)+' '+(y-dy)+'L'+x+' '+y
      paths+='<path class="current" style="animation-delay:'+Math.max(delay-75,0)+'ms" d="'+d+'" pathLength="1" stroke="'+color+'"/>'
    }
    paths+='<g transform="translate('+x+' '+y+')" style="color:'+color+';--wait:'+delay+'ms"><circle class="pulseRing" r="75"/>'
    if(n.group===3||n.group===2){
      paths+='<g class="spray">'+(n.group===3?'<circle r="27" fill="#ffba2a" stroke-width="5"/><path d="M0 -14V14" stroke-width="9"/>':'<path fill="#fffeea" stroke-width="3" d="M-23 8a17 17 0 1 1 3 -31a26 26 0 1 1 49 0a18 18 0 1 1 -4 32Z"/>')+'</g>'
    }
    paths+='</g>'
  }
  const el=document.createElementNS(svg.namespaceURI,'g')
  el.setAttribute('pointer-events','none')
  el.innerHTML=paths
  surface.append(el)
  setTimeout(()=>el.remove(),1450)
}
export function chain(s,id,amount,a,wave,gold){
  if(s.reduced)return
  particle(id,'+'+fmt(amount),'float major')
  pulse(svg,a.net,wave)
  const target=svg.querySelector('[data-axle="'+id+'"] [data-tool]')
  target?.animate([{transform:'translateY(0px)'},{transform:'translateY(5px)'},{transform:'translateY(-6px)'},{transform:'translateY(1px)'},{transform:'none'}],{duration:380})
  if(gold)shower(board,18)
}
export function discharge(s,a){
  if(!s.reduced)pulse(svg,a.net,Object.values(a.net.nodes).map(n=>({id:n.id,from:n.parent,depth:Math.abs(n.x)+Math.abs(n.y)})))
}

export function shower(host,count){
  const tray=document.createElement('div')
  tray.className='shower'
  for(let i=0;i<count;i++){
    const coin=document.createElement('i')
    coin.innerHTML=icon(i%4?'coin':'star',i%4?26:22)
    coin.style.cssText='left:'+Math.random()*98+'%;animation-delay:'+Math.random()*.42+'s'
    tray.append(coin)
  }
  host.append(tray)
  setTimeout(()=>tray.remove(),1750)
}
