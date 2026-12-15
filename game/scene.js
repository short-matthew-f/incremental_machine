import {layoutOf,pixels} from './layout.js'
import { chapter,partType,fmt } from './engine.js'
import {mapMachine} from './assembly.js'
import { pedestal,device,core,link,icon } from './art.js'
const $=id=>document.getElementById(id)
const board=$('assembly'), svg=$('machine')
let points, bounds, animate, marker, screen, theme
export function draw(s,installed){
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
  const cores=s.cores.slice(-8)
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
  for(const pt of points.slice(1)) {
    body+=link(pt.x,pt.y,pt.parent.x,pt.parent.y,partType(pt.id,chapter(s))==='belt')
  }
  for(const pt of [...points].reverse()) {
    body+='<g transform="translate('+pt.x+' '+pt.y+')"><g class="'+(pt.id===installed?'snap':'')+'">'+device(partType(pt.id,chapter(s)),chapter(s),pt.id)+'</g></g>'
  }
  if(cores.length){
    body+='<path stroke-width="24" d="M0 '+(floor+17)+'V'+bottom+'M0 '+(floor+23)+'H'+standX+'"/>'
    cores.forEach((kind,i)=>{
      const x=(i%4-(Math.min(4,cores.length-4*Math.floor(i/4))-1)/2)*120
      const y=floor+75+Math.floor(i/4)*106
      body+='<path stroke-width="26" d="M0 '+y+'H'+x+'"/><g transform="translate('+x+' '+y+')">'+core(kind)+'</g>'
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
  const rotors=Array.from(svg.querySelectorAll('[data-spin]'),el=>[el,+el.dataset.spin])
  const slides=Array.from(svg.querySelectorAll('[data-piston]'),el=>[el,+el.dataset.piston])
  const belts=Array.from(svg.querySelectorAll('[data-belt]'))
  const needles=Array.from(svg.querySelectorAll('.needle'))
  return (turns,speed)=>{
    const angle=51+turns*360
    arm?.setAttribute('transform','rotate('+angle+')')
    knob?.setAttribute('transform','translate(0 -94) rotate('+-angle+')')
    for(const el of needles)el.setAttribute('transform','rotate('+Math.min(100,-70+32*speed)+')')
    for(const [el,ratio] of rotors)el.setAttribute('transform','rotate('+(angle*ratio%360)+')')
    for(const [el,k] of slides)el.setAttribute('transform','translate(0 '+(Math.sin(turns*Math.PI*2)*18*k)+')')
    for(const el of belts)el.setAttribute('stroke-dashoffset',turns*128%16)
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
  if(id!=null&&screen&&(theme===1||theme===4)){
    const r=s.run,age=r.age||0
    const fraction=theme===1?age/(age+r.next):age%1
    $('glow').lastElementChild.style.transform='rotate('+360*fraction+'deg)'
  }
}
function particle(id,text,cls='float'){
  const [x,y]=locationOf(id), el=document.createElement('span')
  el.className=cls
  el.style.left=Math.min(board.clientWidth-38,Math.max(38,x))+'px'
  el.style.top=(Math.max(85,y+board.offsetTop-12))+'px'
  el.textContent=text
  $('particles').append(el)
  setTimeout(()=>el.remove(),950)
}
export function payout(s,n){
  if(s.reduced)return
  particle(s.parts[Math.floor(Math.random()*s.parts.length)],'+'+fmt(n))
}
export function chain(s,id,amount,links){
  if(s.reduced)return
  particle(id,'+'+fmt(amount))
  let from=points.find(p=>p.id===id)
  const remaining=points.slice()
  for(let i=0;i<links;i++){
    const here=from.id
    setTimeout(()=>particle(here,'','flash'),i*48)
    remaining.splice(remaining.indexOf(from),1)
    const distance=p=>Math.hypot(p.x-from.x,p.y-from.y)
    from=remaining.sort((a,b)=>distance(a)-distance(b))[0]
  }
}
