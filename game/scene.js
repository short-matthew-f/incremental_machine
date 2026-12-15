import {layoutOf,pixels} from './layout.js'
import { chapter,partType,fmt } from './engine.js'
import {mapMachine} from './assembly.js'
import { instrument,pedestal,device,core,link,icon } from './art.js'
import {scenery} from './sky.js'
import {network} from './drive.js'
const $=id=>document.getElementById(id)
const board=$('assembly'), svg=$('machine')
let points, bounds, animate, marker, screen, theme
export function mechanism(layout,ch,installed,world=0){
  const type=p=>partType(p.id,ch,world)
  const net=network(layout,type,ch)
  const items=pixels(layout)
  let body=''
  for(const p of items.slice(1)){
    body+='<g data-ratio="'+net.nodes[p.id].ratio+'">'+link(p.x,p.y,p.parent.x,p.parent.y,type(p)==='belt')+'</g>'
  }
  for(const p of items.reverse()){
    body+='<g transform="translate('+p.x+' '+p.y+')" data-axle="'+p.id+'" data-ratio="'+net.nodes[p.id].ratio+'"><g class="'+(p.id===installed?'snap':'')+'">'+device(type(p),ch,p.id)+'</g></g>'
  }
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
  body+=mechanism(layoutOf(s),theme,installed,s.universe.length)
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
  const margin=w<500?54:78
  const scale=Math.min(w/(right-left+22), Math.max(h*.68,h-margin)/(bottom-top),2.35)
  const x=(right+left-w/scale)/2,y=(bottom+top-(h-margin*.52)/scale)/2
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
    if(theme===1||theme===4)glow.insertAdjacentHTML('beforeend','<i class="hand"></i>')
  }
}
export function motion(svg){
  const arm=svg.querySelector('[data-arm]'), knob=svg.querySelector('[data-knob]')
  const ratio=el=>Number(el.closest('[data-ratio]')?.dataset.ratio||1)
  const rocks=Array.from(svg.querySelectorAll('[data-rock]'),el=>[el,ratio(el)])
  const rotors=Array.from(svg.querySelectorAll('[data-spin]'),el=>[el,+el.dataset.spin*ratio(el)])
  const slides=Array.from(svg.querySelectorAll('[data-piston]'),el=>[el,+el.dataset.piston,ratio(el)])
  const belts=Array.from(svg.querySelectorAll('[data-belt]'),el=>[el,ratio(el)])
  const needles=Array.from(svg.querySelectorAll('.needle'))
  return (turns,speed)=>{
    const angle=51+turns*360
    arm?.setAttribute('transform','rotate('+angle+')')
    knob?.setAttribute('transform','translate(0 -94) rotate('+-angle+')')
    for(const el of needles)el.setAttribute('transform','rotate('+Math.min(100,-70+32*speed)+')')
    for(const [el,ratio] of rotors)el.setAttribute('transform','rotate('+(angle*ratio%360)+')')
    for(const [el,t] of rocks)el.setAttribute('transform','rotate('+Math.sin(turns*t*Math.PI*2)*18+')')
    for(const [el,k,t] of slides)el.setAttribute('transform','translate(0 '+(Math.sin(turns*t*Math.PI*2)*18*k)+')')
    for(const [el,t] of belts)el.setAttribute('stroke-dashoffset',-turns*t*352%16)
  }
}
export function frame(s) {
  if(!bounds){
    if(!s.reduced)animate(performance.now()*.00022,.65)
    return
  }
  animate(s.angle,s.run?.speed||0)
  const id=s.run?.spark??null
  if(id!==marker)mark(id)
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
