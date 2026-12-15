import {chapter,count,greatNames,plans,partName,partType,snapshot,relics,ascensions} from './engine.js'
import {systems,point,TAU} from './systems.js'
import {assembly} from './assembly.js'
import {network,cascade,patterns,roles} from './drive.js'
import {layoutOf,pitchX,pitchY} from './layout.js'
import {icon,repeat} from './art.js'
import {mechanism,motion,pulse} from './scene.js'
import {enable,sound,musicBox} from './sound.js'

const $=id=>document.getElementById(id)
const seq=n=>Array.from({length:n},(_,i)=>i)
const example=()=>({
  cosmos:{built:seq(27)},
  universe:seq(3).map(power=>({power,assembly:{built:seq(18)},cores:seq(6).map(i=>(i+power)%3)}))
})
function reconstruction(ch,big){
  const parts=seq(count)
  const layout=layoutOf({parts,cores:seq(ch)})
  for(const p of layout){
    if(big===1)[p.x,p.y]=[-p.y,p.x]
    if(big===2)p.x*=-1
  }
  return {parts,layout,angle:0}
}
const mid=([p,q])=>q?{x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.hypot(p.x-q.x,p.y-q.y)}:p

// Resolve one level at a time. Even a full universe only needs one active SVG.
export function openExplorer(state,demo=false,initialScale=0){
  const box=$('explorer'),stage=$('cutaway')
  if(box.open)return
  const s=demo?example():state
  const completed=s.universe.length
  const current=completed<3&&s.cores.length<6
  let big=demo||initialScale===2?null:Math.min(completed,2),small=current&&initialScale===0?chapter(s):null
  let angle=0,playing=!state.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,raf,spin,net
  let center,x,y,zoom,scale,choices,moved=false
  const touches=new Map(),score=musicBox()
  function camera(){
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h)return
    scale=zoom*Math.min(w/center.w,h/center.h)
    const dx=Math.min(center.w*.5,(center.w-w/scale)/2+80/scale)
    const dy=Math.min(center.h*.5,(center.h-h/scale)/2+80/scale)
    x=center.x+Math.sign(x-center.x)*Math.min(Math.abs(x-center.x),Math.max(0,dx))
    y=center.y+Math.sign(y-center.y)*Math.min(Math.abs(y-center.y),Math.max(0,dy))
    stage.setAttribute('viewBox',[x-w/(2*scale),y-h/(2*scale),w/scale,h/scale].join(' '))
    $('zoomOut').disabled=zoom<=1
    $('zoomIn').disabled=zoom>=10
  }
  function fit(){x=center.x;y=center.y;zoom=1;camera()}
  function go(i){
    enable();sound('buy',state.sound)
    if(big==null)big=i
    else small=i
    render()
  }
  function render(){
    net=null
    const unit=s.universe[big]??s
    const universe=big==null
    const title=small!=null?plans[small][0]:universe?'The Perfect Machine':greatNames[big]
    const caption=(demo?'Exhibition':'Your machines')+' · '+(small!=null?'Small':universe?'Universal':'Big')
    $('exploreSub').textContent=caption
    $('exploreTitle').textContent=title
    $('upLevel').hidden=universe
    $('upLevel').textContent='↑ '+(small==null?'Universe':greatNames[big])
    const info=$('exploreInfo')
    let body
    if(small!=null){
      const live=current&&big===completed&&small===chapter(s)
      const record=live?snapshot(s):(unit.assembly??s.big)?.archive?.[small]
      const snap=record??reconstruction(small,big)
      angle=snap.angle
      const pts=snap.layout,xs=pts.map(p=>p.x*pitchX),ys=pts.map(p=>p.y*pitchY)
      const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys)
      center={x:(a+b)/2,y:(c+d)/2,w:b-a+290,h:d-c+290}
      body=mechanism(pts,small,null,big).replace(/id="(arm|knob)"/g,'')
      net=network(pts,p=>partType(p.id,small,big),small)
      const status=live?'In progress':demo?'Sample layout':record?relics[unit.cores[small]][0]:'Legacy reconstruction'
      info.textContent=status+' · '+pts.length+' parts'+(record?' · '+record.levels.reduce((a,b)=>a+b,0)+' ranks · '+patterns[record.design][0]:'')
      choices=[]
    }else{
      const kind=universe?3:big
      const board=universe?s.cosmos:unit.assembly??(unit===s?s.big:{built:[]})
      const source=universe?s.universe.map(u=>u.power):unit.cores
      const names=universe?greatNames:plans.map(p=>p[0])
      const partial=universe?completed<3:big===completed&&current
      choices=names.slice(0,source.length+Number(partial))
      center={x:180,y:212,w:397,h:397}
      body='<g transform="translate(180 212)"><g data-spin=".05">'+repeat(96,i=>'<path d="M0 -182V-'+(i%4?185:192)+'" stroke="'+(i%4?'#6295ae':'#ffce68')+'" stroke-width="2" transform="rotate('+i*3.75+')"/>')+'</g></g>'+assembly(kind,board,source)
      choices.forEach((name,i)=>{
        const {x,y}=point(i*TAU/names.length-Math.PI/2,93)
        const tint=source[i]==null?'#8cfdf5':'#ffdf76'
        body+='<g transform="translate('+x+' '+y+')" data-open="'+i+'" role="button" aria-label="Explore '+name+'"><circle r="29" fill="transparent" stroke="'+tint+'" stroke-dasharray="4 3" stroke-width="1.8"/><circle cx="19" cy="-19" r="10" fill="'+tint+'" stroke-width="2"/><text x="19" y="-15" text-anchor="middle" font-family="Lilita" font-size="13" stroke="none" fill="#172f3c">'+(i+1)+'</text></g>'
      })
      const active=universe?'':unit.power!=null?' · '+ascensions[unit.power][0]:''
      info.textContent=board.built.length+' / '+systems[kind].parts.length+' parts'+active+' · Select a numbered module'
    }
    $('exploreList').innerHTML=choices.map((title,i)=>'<button data-open="'+i+'"><span>'+(i+1)+'</span>'+title+'</button>').join('')
    $('exploreList').hidden=!choices.length
    $('exploreHint').textContent=net?'Tap a part to trace its drive · Pinch or scroll to zoom':'Pinch or scroll to zoom · Drag to pan'
    stage.innerHTML=body
    spin=motion(stage)
    spin(angle,.5);fit()
    if(!state.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches)stage.animate([{opacity:0,transform:'scale(.83)'},{opacity:1,transform:'scale(1)'}],{duration:330,easing:'ease-out'})
  }
  function tap(e){
    const t=stage.createSVGPoint()
    t.x=e.clientX;t.y=e.clientY
    const loc=t.matrixTransform(stage.getScreenCTM().inverse())
    if(!net){
      const i=choices.findIndex((_,i)=>{
        const v=point(i*TAU/(big==null?3:6)-Math.PI/2,93)
        return Math.hypot(loc.x-v.x,loc.y-v.y)<38
      })
      if(i!==-1)go(i)
    }else{
      const n=Object.values(net.nodes).find(p=>Math.abs(loc.x-p.x*pitchX)<94&&Math.abs(loc.y-p.y*pitchY)<94)
      if(!n)return
      const name=partName({cores:seq(small),universe:seq(big)},n.id)
      $('exploreInfo').textContent=name+' · '+roles[n.group]+' · ×'+Math.abs(n.ratio)+' speed · ×'+n.torque+' torque'
      if(!state.reduced)pulse(stage,net,cascade(net,n.id,30).wave)
      enable();sound('spark',state.sound)
    }
  }
  function changeZoom(factor,px=0,py=0){
    const before=zoom
    zoom=Math.min(10,Math.max(1,zoom*factor))
    x+=px*(1-before/zoom)/scale;y+=py*(1-before/zoom)/scale
    if(zoom===1)fit()
    else camera()
  }
  const pos=e=>{
    const r=stage.getBoundingClientRect()
    return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2,startX:e.clientX,startY:e.clientY}
  }
  stage.onwheel=e=>{e.preventDefault();const p=pos(e);changeZoom(Math.exp(-e.deltaY*.002),p.x,p.y)}
  stage.onpointerdown=e=>{
    stage.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,pos(e));moved=touches.size>1
  }
  stage.onpointermove=e=>{
    const down=touches.get(e.pointerId)
    if(!down)return
    if(Math.hypot(e.clientX-down.startX,e.clientY-down.startY)>6)moved=true
    const old=mid([...touches.values()])
    touches.set(e.pointerId,{...pos(e),startX:down.startX,startY:down.startY})
    const now=mid([...touches.values()])
    if(!moved)return
    x-=(now.x-old.x)/scale;y-=(now.y-old.y)/scale
    changeZoom(old.d?now.d/old.d:1,now.x,now.y)
  }
  stage.onpointerup=e=>{if(touches.delete(e.pointerId)&&!moved)tap(e)}
  stage.onlostpointercapture=e=>touches.delete(e.pointerId)
  $('exploreList').onclick=e=>{const btn=e.target.closest('[data-open]');if(btn)go(+btn.dataset.open)}
  $('upLevel').onclick=()=>{if(small!=null)small=null;else big=null;render()}
  $('zoomIn').onclick=()=>changeZoom(1.6)
  $('zoomOut').onclick=()=>changeZoom(1/1.6)
  $('recenter').onclick=fit
  function play(){ $('explorePlay').innerHTML=icon(playing?'pause':'play') }
  $('explorePlay').onclick=()=>{playing=!playing;enable();play()}
  $('leaveExplore').onclick=()=>box.close()
  const observer=new ResizeObserver(camera)
  function animate(now){
    if(playing&&!document.hidden&&now-last>=32){
      const dt=Math.min(.08,(now-last)/1000)
      last=now;angle+=dt*.58
      spin(angle,.58)
      score(state,dt,.58,55,small??5,false)
    }
    raf=requestAnimationFrame(animate)
  }
  box.onclose=()=>{
    cancelAnimationFrame(raf);observer.disconnect();stage.replaceChildren()
    if(demo){
      const url=new URL(location.href)
      url.searchParams.delete('explore')
      history.replaceState(null,'',url.href)
    }
  }
  box.showModal();play();render();observer.observe(stage)
  raf=requestAnimationFrame(animate)
}
