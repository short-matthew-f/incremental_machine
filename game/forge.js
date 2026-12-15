import {assembly} from './assembly.js'
import { systems,options,cost,perks,fitPart,limit,startSystem,finishSystem,systemStep,systemInput,TAU,point } from './systems.js'
import { icon,svg,instrument,repeat,ink } from './art.js'
import { enable,sound,musicBox } from './sound.js'
import { motion } from './scene.js'
import { fmt } from './engine.js'

const $=id=>document.getElementById(id)
const put=(x,y,scale,body)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>'
const path=(d,color,w,extra='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" '+extra+'/>'
const circle=(x,y,r,f,b=ink,w=2,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+b+'" stroke-width="'+w+'" '+extra+'/>'
const word=(x,y,t,color='#fff5cc',size=15)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+color+'" stroke="#172f3c" stroke-width="3" paint-order="stroke" font-size="'+size+'">'+t+'</text>'
const colors=['#ffcb44','#59dacb','#f79193']
const gold='#ffcd4c'
function star(x,y,size,fill){
  return put(x,y,size/21,'<path d="M0 -22L6 -6L20 0L6 6L0 22L-6 6L-20 0L-6 -6Z" fill="'+fill+'" stroke="#1a2442" stroke-width="2"/>')
}
function background(kind){
  let sky=repeat(69,i=>circle((i*131)%349+5,(i*i*3+19*i)%405,1+(i%3)*.35,i%4===0?'#ffe1ac':'#8baad6','none',0))
  if(kind===0){
    sky=repeat(3,i=>{
      const x=74+106*i
      return path('M'+x+' 32V357',ink,64)+path('M'+x+' 32V357','#2b586c',57)+
        path('M'+x+' 32V357','#509194',3,'stroke-dasharray="9 11"')+
        put(x,28,.38,instrument('coil',colors[i]))+circle(x,345,23,'#132736','#649baf',4)
    })
  }
  if(kind===1)sky+=repeat(4,i=>circle(180,212,50+i*43,'none','#6081ac',1,'opacity=".35" stroke-dasharray="3 6"'))
  if(kind===2)sky+=circle(180,212,147,'#191e34','#f7b358',6)+circle(180,212,125,'none','#52455a',25)+
    repeat(60,i=>{
      const a=point(i*TAU/60,138),b=point(i*TAU/60,i%5?132:123)
      return path('M'+a.x+' '+a.y+'L'+b.x+' '+b.y,i%5?'#917977':'#f8e1ac',i%5?2:5)
    })
  if(kind===3)sky+=circle(180,212,109,'none','#c0a0ff',2)+circle(180,212,98,'none','#9276d1',1,'stroke-dasharray="5 8"')
  return sky
}
function paint(kind,r,reduced){
  let art=''
  const theme=systems[kind].theme
  const recoil=reduced?0:r.flashes.reduce((v,f)=>Math.max(v,Math.sin(f.age*30)*Math.exp(-f.age*13)),0)
  switch(kind){
    case 0:
      if(r.t.advanced){
        for(let i=0;i<3;i++){
          const x=74+i*106,on=r.live>0||(r.rails&(1<<i))
          art+=circle(x,28,28,'none',on?gold:'#3a7784',4)
          if(r.live)art+=path('M'+x+' 55l-11 48 21 41 -16 50 9 46 -12 35 9 43',gold,5,'opacity=".52"')
        }
      }
      art+=path('M32 358H328',ink,19)+path('M32 354H328','#62859b',7)+
        put(r.x,345+recoil*16,.53,instrument('magnet',gold))+
        path('M'+(r.x-32)+' '+(338-22*r.t.reach)+'h64','#72ffde',6)
      break
    case 1:
      if(r.stars?.length){
        const line=r.stars.map(p=>p.x+' '+p.y).join('L')
        art+=path('M'+line+(r.stars.length===5?'Z':'L'+r.x+' '+r.y),gold,2,'stroke-dasharray="4 4"')
        art+=r.stars.map(p=>star(p.x,p.y,7,gold)).join('')
      }
      art+=circle(r.x,r.y,35*r.t.reach+recoil*6,'none',gold,3)+circle(r.x,r.y,30*r.t.reach,'#62dbff33','#98f6fd',3)+path('M'+r.x+' '+(r.y-13)+'v26m-13 -13h26','#cefaff',2)
      break
    case 2:{
      const p=point(r.angle,127-8*recoil)
      art+=path('M180 212L'+p.x+' '+p.y,ink,10)+path('M180 212L'+p.x+' '+p.y,gold,5)+circle(180,212,10,gold)
      break
    }
    case 3:{
      const a=point(r.angle-.27*r.t.reach,109),b=point(r.angle+.27*r.t.reach,109)
      art+=path('M'+a.x+' '+a.y+'A109 109 0 0 1 '+b.x+' '+b.y,'#ffbafd',16)
      const q=point(r.angle,109)
      art+=put(q.x,q.y,.28,instrument('satellite',theme))
      if(r.t.advanced)art+=path('M'+(360-a.x)+' '+(424-a.y)+'A109 109 0 0 1 '+(360-b.x)+' '+(424-b.y),gold,12)+put(360-q.x,424-q.y,.27,instrument('satellite',gold))
    }
  }
  for(const p of r.targets){
    const color=p.gold?gold:theme
    if(kind===2){
      const a=point(p.angle-.39*r.t.reach,126),b=point(p.angle+.39*r.t.reach,126)
      art+=path('M'+a.x+' '+a.y+'A126 126 0 0 1 '+b.x+' '+b.y,'#4bf8c05c',29)
      if(r.t.advanced){
        const a=point(p.angle-.14,126),b=point(p.angle+.14,126)
        art+=path('M'+a.x+' '+a.y+'A126 126 0 0 1 '+b.x+' '+b.y,'#5dfca6',34)
      }
    }
    if(kind===3){
      const end=point(p.angle,188-p.age*58+26)
      art+=path('M'+p.x+' '+p.y+'L'+end.x+' '+end.y,color,5,'opacity=".55"')
    }
    art+=circle(p.x,p.y,19,color,'#ffeece',1,'opacity=".2"')
    if(kind===0) art+=put(p.x,p.y,.28,instrument('cell',color))
    else art+=star(p.x,p.y,kind===1?19-8*p.age/p.life:16,color)
    if(p.gold)art+=word(p.x,p.y-18,'×3',gold)
  }
  for(const f of r.flashes){
    const t=Math.min(1,f.age/.55)
    if(!reduced&&t<.8){
      const ring=12+30*(1-(1-t)**3)
      art+='<g opacity="'+(1-t*1.25)+'">'+circle(f.x,f.y,ring,'none',theme,3)
      art+=repeat(6,i=>{
        const a=point(i*TAU/6,ring+4,f.x,f.y),b=point(i*TAU/6,ring+11,f.x,f.y)
        return path('M'+a.x+' '+a.y+'L'+b.x+' '+b.y,gold,3)
      })+'</g>'
    }
    art+=word(f.x,Math.max(18,f.y-(reduced?0:30*(2*t-t*t))),(f.multiplier>1?'×'+f.multiplier+'  ':'')+'+'+Math.round(f.value),gold,20)
  }
  return art
}
export function openSystem(s,kind,{save,exit}){
  const box=$('forge')
  if(box.open)return
  let board,source,info,paused=false,last=0,raf,spin,turns=0,hits=0,lastSave=0,activePointer=null
  const score=musicBox()
  const fx=name=>sound(name,s.sound)
  function load(){
    info=systems[kind]
    board=kind===3?s.cosmos:s.big
    source=kind===3?s.universe.map(u=>u.power):s.cores
    paused=!!board.run
    box.style.setProperty('--glow',info.theme)
    box.dataset.kind=kind
    $('forgeTitle').textContent=info.title
    $('forgeScale').textContent=kind===3?'Universal run':'Big run'
    render()
  }
  function hud(){
    const r=board.run
    $('forgeBalance').textContent=fmt(board.bank+(r?Math.floor(r.score*r.t.bank):0))
    $('forgeUnit').textContent=info.resource
    $('runClock').textContent=r?(r.t.duration-r.time).toFixed(1)+'s':board.built.length+' / '+info.parts.length+' parts'
    $('runChain').textContent=r?'Chain ×'+r.combo:'Best '+fmt(board.best)
    $('runFill').style.transform='scaleX('+(r?1-r.time/r.t.duration:board.built.length/info.parts.length)+')'
  }
  function render(){
    const r=board.run
    box.classList.toggle('playing',!!r)
    $('forgeShop').hidden=!!r
    $('exitForge').ariaLabel=r?'Pause and leave':'Close'
    $('runHelp').textContent=board.built.length>=3?(r?info.trick:info.guide+' '+info.trick):info.guide
    if(!r&&board.built.length===limit(kind,source.length)){
      $('runHelp').textContent=board.built.length===info.parts.length?
        (kind===3?'The three great machines are in sync. Bring the universe to life.':'All six compressed machines are ready for ascension.'):
        'All available parts are installed. Your bonuses are active.'
    }
    $('runButton').innerHTML=icon(r&&!paused?'pause':'play')+(r?(paused?'Resume':'Pause'):'Start run')
    $('bankRun').hidden=!r||!paused
    const stage=$('forgeStage')
    stage.innerHTML=(r?background(kind):'')+'<g id="built">'+assembly(kind,board,source)+'</g><g id="stream"></g>'
    spin=motion($('built'))
    if(r){
      $('stream').innerHTML=paint(kind,r,s.reduced)
      hits=r.hits
    }else{
      const ids=options(kind,board,source.length)
      const bonus=kind===3?4:2.5
      $('forgeInfo').textContent=(board.last?'+'+fmt(board.last.amount)+' '+info.resource.toLowerCase()+' · '+board.last.hits+' hits · ':'')+
        (s.phase==='universal'?'Final assembly':'+'+bonus*board.built.length+'% small output')
      $('forgeParts').innerHTML=ids.map(id=>{
        const [name,trait,art]=info.parts[id]
        const price=cost(kind,board)
        return '<button data-fit="'+id+'" '+(board.bank<price?'disabled':'')+'>'+
          svg('-86 -86 172 172',instrument(art,colors[id%3]))+'<span><small>'+info.lines[id%3]+'</small><strong>'+name+'</strong>'+perks[trait]+'</span><b>'+fmt(price)+'</b></button>'
      }).join('')
      const complete=board.built.length===info.parts.length
      const capped=board.built.length===limit(kind,source.length)
      $('forgeMessage').hidden=!capped
      $('forgeMessage').textContent=complete?'All parts installed!':kind===3?'Ascend again to open nine more sockets.':'Compress another small machine to open three more sockets.'
      if(capped)$('runButton').innerHTML=icon('check')+(complete?(kind===3?'Finish machine':'Ascend'):'Return to build')
    }
    hud()
  }
  function start(){
    if(!board.run&&board.built.length===limit(kind,source.length)){
      box.close('progress')
      return
    }
    enable()
    if(board.run)paused=!paused
    else{startSystem(kind,board,source);paused=false;fx('start')}
    last=performance.now()
    render();save()
  }
  function stop(){
    finishSystem(board);paused=false;fx('finish');save();render()
  }
  function loop(now){
    const dt=Math.max(0,Math.min(.5,(now-last)/1000))
    last=now
    const r=board.run
    if(!document.hidden&&r&&!paused){
      score(s,dt,.88,8+board.built.length*2,kind+2,r.combo>=6)
      const n=Math.ceil(dt/.04)
      for(let i=0;i<n;i++)systemStep(kind,board,dt/n)
      if(board.run){
        if(r.hits!==hits){fx(['charge','focus','chime','comet'][kind]);hits=r.hits}
        $('stream').innerHTML=paint(kind,r,s.reduced)
        hud()
        if(now-lastSave>1000){save();lastSave=now}
      }else stop()
    }
    if(!paused&&!s.reduced&&!document.hidden){
      turns+=dt*.29
      spin(turns,.8)
    }
    raf=requestAnimationFrame(loop)
  }
  const surface=$('forgeStage')
  function control(e,tap){
    if(!board.run||paused)return
    const pt=surface.createSVGPoint()
    pt.x=e.clientX;pt.y=e.clientY
    const pos=pt.matrixTransform(surface.getScreenCTM().inverse())
    systemInput(kind,board.run,pos.x,pos.y,tap)
  }
  surface.onpointerdown=e=>{
    if(!board.run||paused)return
    e.preventDefault()
    activePointer=e.pointerId
    surface.setPointerCapture(e.pointerId)
    control(e,true)
  }
  surface.onpointermove=e=>{if(e.pointerId===activePointer||e.pointerType==='mouse')control(e,false)}
  surface.onlostpointercapture=()=>{activePointer=null}
  box.onkeydown=e=>{
    if(board.run&&!paused&&!e.repeat&&e.key===' '){
      e.preventDefault();systemInput(kind,board.run,180,212,true)
    }
  }
  $('forgeParts').onclick=e=>{
    const item=e.target.closest('[data-fit]')
    if(!item||!fitPart(kind,board,source.length,+item.dataset.fit))return
    fx('buy');render();save()
    const node=$('built').querySelector('[data-node="'+item.dataset.fit+'"]')
    if(node&&!s.reduced)node.animate([{opacity:.35},{opacity:1}],{duration:380})
  }
  $('exitForge').onclick=()=>box.close()
  $('runButton').onclick=start
  $('bankRun').onclick=stop
  const suspend=()=>{if(document.hidden&&board.run){paused=true;save();render()}}
  document.addEventListener('visibilitychange',suspend)
  box.onclose=()=>{
    document.removeEventListener('visibilitychange',suspend)
    cancelAnimationFrame(raf)
    surface.replaceChildren()
    save()
    exit(box.returnValue==='progress')
  }
  box.returnValue=''
  box.showModal()
  load()
  last=performance.now()
  raf=requestAnimationFrame(loop)
}
