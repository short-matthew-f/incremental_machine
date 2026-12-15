import {signature,styles} from './refit.js'
import {record as earn} from './invention.js'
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
export function openExplorer(state,save,initialScale=0){
  const box=$('explorer'),stage=$('cutaway')
  if(box.open)return
  const s=state
  const reduced=s.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches
  const completed=s.universe.length
  const current=completed<3&&s.cores.length<6
  let big=initialScale===2?null:Math.min(completed,2),small=current&&initialScale===0?chapter(s):null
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
    $('zoomOut').disabled=zoom<=1&&big===null
    $('zoomIn').disabled=zoom>=10
  }
  function fit(){x=center.x;y=center.y;zoom=1;camera()}
  const anchor=(i,n)=>point(i*TAU/n-Math.PI/2,93)
  let flight=0,grip=null,echo=false,reverse=1,hold=0
  const timers=[]
  function later(fn,ms){timers.push(setTimeout(()=>{if(box.open)fn()},ms))}
  // Translate the child frame into the socket in parent-space. Move both
  // frames through the same camera to preserve focus during the handoff.
  function travel(i,down){
    if(flight){cancelAnimationFrame(flight);flight=0;stage.querySelector('.prior')?.remove()}
    const socket=anchor(i,down?(big===null?3:6):(small===null?3:6))
    const old={x,y,scale},oldCenter=center,out=stage.querySelector('.layer')
    if(down){
      if(big===null)big=i
      else small=i
    }else if(small!==null)small=null
    else big=null
    render()
    if(reduced||!out)return
    out.setAttribute('class','prior')
    const layer=stage.querySelector('.layer'),parent=down?out:layer,child=down?layer:out
    const childBox=down?center:oldCenter
    const k=48/Math.max(childBox.w,childBox.h)
    const p=down?old:{x,y,scale},c=down?{x,y,scale}:old
    const dest={x:socket.x+(c.x-childBox.x)*k,y:socket.y+(c.y-childBox.y)*k,scale:c.scale/k}
    const begun=performance.now()
    stage.prepend(parent);stage.append(child)
    child.setAttribute('transform','translate('+socket.x+' '+socket.y+') scale('+k+') translate('+-childBox.x+' '+-childBox.y+')')
    const step=now=>{
      const t=Math.min(1,(now-begun)/610)
      const f=down?t*t*(3-2*t):1-t*t*(3-2*t)
      const z=p.scale*(dest.scale/p.scale)**f
      const mix=(a,b)=>a+(b-a)*(1-(1-f)*p.scale/z)
      const w=stage.clientWidth/z,h=stage.clientHeight/z
      stage.setAttribute('viewBox',[mix(p.x,dest.x)-w/2,mix(p.y,dest.y)-h/2,w,h].join(' '))
      parent.setAttribute('opacity',Math.max(0,1-1.45*f))
      child.setAttribute('opacity',Math.min(1,f*3.2))
      if(t<1){flight=requestAnimationFrame(step);return}
      out.remove();layer.removeAttribute('transform');layer.removeAttribute('opacity')
      flight=0;camera()
    }
    step(begun)
  }
  function go(i){
    if(echo||i<0||i>=choices.length)return
    enable();sound('buy',s.sound)
    travel(i,true)
  }
  function up(){
    if(big==null||echo)return
    travel(small??big,false)
  }
  function lightRing(){
    const layer=stage.querySelector('.layer')
    if(!reduced){
      for(const el of layer.querySelectorAll('[data-node],[data-open]')){
        const j=Number(el.dataset.node??el.dataset.open)
        el.animate([{opacity:1},{opacity:.28},{opacity:1}],{duration:450,delay:j*13})
      }
      const circle=document.createElementNS(stage.namespaceURI,'circle')
      for(const [k,v] of Object.entries({cx:180,cy:212,r:160,fill:'none',stroke:'#fff2a5','stroke-width':10}))circle.setAttribute(k,v)
      layer.append(circle)
      const a=circle.animate([{transform:'scale(.07)',opacity:1},{transform:'scale(1.2)',opacity:0}],{duration:850})
      circle.style.transformOrigin='180px 212px'
      a.onfinish=()=>circle.remove()
    }
    sound('compress',s.sound)
  }
  function transmit(){
    if(echo||!net)return
    sound('charge',s.sound)
    if(!reduced)pulse(stage,net,cascade(net,0,Infinity).wave)
    if(s.phase!=='complete'||big!==0||small!==0){
      $('exploreInfo').textContent='The crank sent power to '+Object.keys(net.nodes).length+' parts'
      return
    }
    echo=true;grip=null;earn(s,18);save()
    $('exploreInfo').textContent='Your very first crank wakes the universe…'
    later(()=>travel(0,false),1100)
    later(lightRing,1800)
    later(()=>travel(0,false),2690)
    later(()=>{
      lightRing()
      $('exploreInfo').textContent='18 machines. One crank. The universe is turning.'
      echo=false
    },3410)
  }
  function render(){
    net=null
    const unit=s.universe[big]??s
    const universe=big==null
    const title=small!=null?plans[small][0]:universe?'The Perfect Machine':greatNames[big]
    const caption='Your machines'+' · '+(small!=null?'Small':universe?'Universal':'Big')
    $('exploreSub').textContent=caption
    $('exploreTitle').textContent=title
    $('upLevel').hidden=universe
    $('upLevel').textContent='↑ '+(small==null?'Universe':greatNames[big])
    const info=$('exploreInfo')
    let body
    if(small!=null){
      const live=current&&big===completed&&small===chapter(s)
      const record=live?snapshot(s):(unit===s?s.big:unit.assembly)?.archive?.[small]
      if(big<completed&&!s.lab.book.includes(17)){earn(s,17);save()}
      const snap=record??reconstruction(small,big)
      const mode=signature(snap.kits)
      if(mode>=0)$('exploreTitle').textContent=styles[mode][0]
      angle=snap.angle
      const pts=snap.layout,xs=pts.map(p=>p.x*pitchX),ys=pts.map(p=>p.y*pitchY)
      const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys)
      center={x:(a+b)/2,y:(c+d)/2,w:b-a+290,h:d-c+290}
      body=mechanism(pts,small,null,big,snap).replace(/id="(arm|knob)"/g,'')
      net=network(pts,p=>partType(p.id,small,big),small,snap)
      const status=live?'In progress':record?relics[unit.cores[small]][0]:'Legacy reconstruction'
      info.textContent=status+(mode<0?'':' · '+styles[mode][2])+' · '+pts.length+' parts'+(record?' · '+record.levels.reduce((a,b)=>a+b,0)+' ranks · '+patterns[record.design][0]:'')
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
    $('exploreHint').textContent=net?'Hold or turn the red crank · Tap parts to trace power':'Zoom into a module or tap its number'
    stage.innerHTML='<g class="layer">'+body+'</g>'
    spin=motion(stage)
    spin(angle,.5);fit()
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
      const name=partName({cores:seq(small),universe:seq(big),kits:{[n.id]:n.kit}},n.id)
      $('exploreInfo').textContent=name+' · '+roles[n.group]+' · ×'+Math.abs(n.ratio)+' speed · ×'+n.torque+' torque'
      if(!state.reduced)pulse(stage,net,cascade(net,n.id,30).wave)
      enable();sound('spark',state.sound)
    }
  }
  function changeZoom(factor,px=0,py=0){
    if(flight||echo)return
    if(factor<1&&zoom<=1&&big!==null){
      reverse*=factor
      if(reverse<.79){reverse=1;up()}
      return
    }
    reverse=1
    const before=zoom
    zoom=Math.min(10,Math.max(1,zoom*factor))
    x+=px*(1-before/zoom)/scale;y+=py*(1-before/zoom)/scale
    if(zoom===1)fit()
    else camera()
    if(!net&&zoom>=2.1){
      const i=choices.findIndex((_,i)=>{
        const v=anchor(i,big==null?3:6)
        return Math.hypot(v.x-x-px/scale,v.y-y-py/scale)<45
      })
      if(i>=0){touches.clear();go(i)}
    }
  }
  const pos=e=>{
    const r=stage.getBoundingClientRect()
    return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2,startX:e.clientX,startY:e.clientY}
  }
  stage.onwheel=e=>{e.preventDefault();const p=pos(e);changeZoom(Math.exp(-e.deltaY*.002),p.x,p.y)}
  stage.onpointerdown=e=>{
    if(flight||echo)return
    enable()
    stage.setPointerCapture(e.pointerId)
    const p=pos(e)
    const cx=p.x+x*scale,cy=p.y+y*scale
    if(net&&!touches.size&&Math.hypot(cx,cy)<Math.max(20,115*scale)){
      grip={id:e.pointerId,arc:Math.atan2(cy,cx),turns:0}
      hold=performance.now()
    }else grip=null
    touches.set(e.pointerId,pos(e));moved=touches.size>1
  }
  stage.onpointermove=e=>{
    const down=touches.get(e.pointerId)
    if(!down)return
    if(Math.hypot(e.clientX-down.startX,e.clientY-down.startY)>6)moved=true
    if(grip?.id===e.pointerId){
      const p=pos(e),arc=Math.atan2(p.y+y*scale,p.x+x*scale)
      const delta=arc-grip.arc
      const turns=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))/TAU
      angle+=turns;grip.turns+=turns;grip.arc=arc
      spin(angle,1)
      if(grip.turns>=1){grip=null;moved=true;transmit()}
      return
    }
    const old=mid([...touches.values()])
    touches.set(e.pointerId,{...pos(e),startX:down.startX,startY:down.startY})
    const now=mid([...touches.values()])
    if(!moved)return
    x-=(now.x-old.x)/scale;y-=(now.y-old.y)/scale
    changeZoom(old.d?now.d/old.d:1,now.x,now.y)
  }
  stage.onpointerup=e=>{
    if(grip?.id===e.pointerId){
      // On a busy frame release can arrive before the hold animation ticks.
      grip=null
      if(performance.now()-hold>=980){moved=true;transmit()}
    }
    if(touches.delete(e.pointerId)&&!moved&&!echo)tap(e)
  }
  stage.onlostpointercapture=e=>{touches.delete(e.pointerId);if(grip?.id===e.pointerId)grip=null}
  $('exploreList').onclick=e=>{const btn=e.target.closest('[data-open]');if(btn)go(+btn.dataset.open)}
  $('upLevel').onclick=up
  $('zoomIn').onclick=()=>changeZoom(1.6)
  $('zoomOut').onclick=()=>changeZoom(1/1.6)
  $('recenter').onclick=fit
  function play(){ $('explorePlay').innerHTML=icon(playing?'pause':'play') }
  $('explorePlay').onclick=()=>{playing=!playing;enable();play()}
  $('leaveExplore').onclick=()=>box.close()
  const observer=new ResizeObserver(camera)
  function animate(now){
    if(grip&&now-hold>=980){grip=null;moved=true;transmit()}
    if((playing||grip)&&!document.hidden&&now-last>=32){
      const dt=Math.min(.08,(now-last)/1000)
      last=now;angle+=dt*(grip?1:.58)
      spin(angle,.58)
      score(state,dt,.58,55,small??5,false)
    }
    raf=requestAnimationFrame(animate)
  }
  box.onclose=()=>{
    cancelAnimationFrame(raf);observer.disconnect();stage.replaceChildren()
    cancelAnimationFrame(flight);timers.forEach(clearTimeout)
    if(new URLSearchParams(location.search).has('explore')){
      const url=new URL(location.href)
      url.searchParams.delete('explore')
      history.replaceState(null,'',url.href)
    }
  }
  box.showModal();play();render();observer.observe(stage)
  raf=requestAnimationFrame(animate)
}
