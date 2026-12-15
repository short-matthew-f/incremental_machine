import { layoutOf, pixels, pitchX, pitchY, relocate, sockets } from './layout.js'
import { network,roles,tooling,inherited,model,patterns,discovered } from './drive.js'
import { fittings } from './catalog.js'
import { systems } from './systems.js'
import { chapter, count, plans, partName, partType, buy, price, fmt } from './engine.js'
import { dressed, device, icon, link, svg } from './art.js'
import { motion } from './scene.js'
import { enable, sound } from './sound.js'

const $=id=>document.getElementById(id)
const bench=$('bench'), draft=$('draft')
const basics=[['gear','Gear'],['belt','Belt'],['twin','Twins'],['press','Press'],['wheel','Wheel'],['pipe','Tank']]
const kits=[{title:'Basics',parts:basics}]
function addKits(name,list){
  const n=Math.ceil(list.length/6)
  for(let page=0;page<n;page++)kits.push({
    title:name+' · '+(page+1)+'/'+n,parts:list.slice(page*6,page*6+6)
  })
}
plans.forEach(([name,,...main],i)=>addKits(name,[
  ...main.map((label,k)=>['special'+k,label,i]),
  ...fittings[i].map(([label,type])=>[type,label,i])
]))
systems.forEach(sys=>addKits(sys.title,sys.parts.map(([label,,type])=>[type,label,0])))
addKits('Workshop',Object.values(tooling).map(([title,type])=>[type,title]))
inherited.forEach((list,i)=>addKits(['','Observatory tools','Clock tools'][i],list.map(([id,name])=>[model(id,i),name])))
const freeKey='perfect-machine.bench.1'
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y
const at=(x,y,markup,attrs='')=>'<g transform="translate('+x+' '+y+')" '+attrs+'>'+markup+'</g>'
const grid='<defs><pattern id="squares" width="187" height="186" patternUnits="userSpaceOnUse" x="-93.5" y="-93"><rect width="187" height="186" fill="none" stroke="#c3fff4" stroke-opacity=".15" stroke-width="3"/><path d="M9 0H0V9M178 0H187V9M0 177V186H9M178 186H187V177" fill="none" stroke="#cefaf6" stroke-opacity=".42" stroke-width="4"/></pattern></defs>'
const rim='<circle class="rim" r="91"/>'
const port='<circle class="rim" r="63"/><path class="plus" d="M-26 -6H-6V-26H6V-6H26V6H6V26H-6V6H-26Z"/>'
const hitbox='<rect x="-92" y="-92" width="184" height="184" fill="transparent"/>'

// All edits stay in a working copy until confirmed. Free build has its own storage.
export function openBench(s,mode,id,onDone,target=null){
  if(bench.open)return
  const free=mode==='free', install=mode==='install'
  const ch=free?0:chapter(s)
  const history=[]
  let kit=basics
  let parts=layoutOf(s),selected=null,choice=0,pending=null,open=[],pointer=null
  let running=!s.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  let turns=0,time=0,animation,raf,zoom=1,scale=1,panX=0,panY=0,focusX=0,focusY=0
  if(free){
    parts=[{id:0,x:0,y:0,type:'crank'}]
    try{
      const saved=JSON.parse(localStorage.getItem(freeKey))
      if(saved?.[0]?.type==='crank'&&saved.every(p=>p.type))parts=saved
    }catch{}
  }
  const type=p=>free?p.type:partType(p.id,ch,s.universe.length)
  const label=p=>free?kits[p.page||0]?.parts.find(([kind])=>kind===p.type)?.[1]:partName(s,p.id)
  const previous=network(parts,type,ch,free?{}:s)
  const chosen=()=>({type:kit[choice][0],chapter:kit[choice][2]||0,page:+$('kitPage').value})
  const occupied=spot=>parts.find(p=>same(p,spot))
  const tick=()=>{enable();sound('buy',s.sound)}
  const saveFree=()=>{
    if(!free)return
    try{localStorage.setItem(freeKey,JSON.stringify(parts))}catch{}
  }
  function fit(){
    if(!bench.open)return
    const w=draft.clientWidth,h=draft.clientHeight
    if(!w||!h)return
    const xs=parts.map(p=>p.x*pitchX), ys=parts.map(p=>p.y*pitchY)
    const x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys)
    scale=Math.min(w/(x2-x1+pitchX*3.15),(h-(free?98:54))/(y2-y1+pitchY*3.15),1.2)*zoom
    scale=Math.max(.008,scale)
    focusX=(x1+x2)/2+panX
    focusY=(y1+y2)/2+panY+(free?4:25)/scale
    const view=[focusX-w/scale/2,focusY-h/scale/2,w/scale,h/scale]
    draft.setAttribute('viewBox',view.join(' '))
    const background=draft.querySelector('#paper')
    for(const [i,key] of ['x','y','width','height'].entries())background.setAttribute(key,view[i])
    $('minus').disabled=zoom<=1
  }
  function recenter(){zoom=1;panX=0;panY=0;fit()}
  function prompt(){
    $('clearBench').hidden=!free||parts.length===1
    $('undo').disabled=history.length===0&&!pending
    $('benchSub').textContent=free?parts.length+' / '+count+' parts · Sandbox':install?'Choose a connection':parts.length+' installed · Free to move'
    $('spin').innerHTML=icon(running?'pause':'play')
    $('spin').setAttribute('aria-pressed',running)
    $('instruction').textContent=install?(pending?'Try another spot or confirm to install.':'Tap a + to preview the connection.')
      :selected?('Move '+label(selected)+' to a + or swap with another part.')
      :free?(parts.length>=count?'Bench full. Rearrange parts or undo a move.':'Choose a part, then tap +. Drag to rearrange.')
      :'Tap or drag a part to move it. The crank stays fixed.'
    $('confirm').disabled=install?!pending:!history.length
    for(const el of $('tray').children)el.setAttribute('aria-pressed',+el.dataset.kit===choice&&!selected)
  }
  function render(added){
    prompt()
    const nextId=free?100+parts.length:id
    open=sockets(parts,nextId)
    if(selected) open=open.filter(p=>relocate(parts,selected.id,p))
    else if(!install&&(!free||parts.length>=count))open=[]
    const layout=pending?[...parts,pending]:parts
    const net=network(layout,type,ch,free?{}:s)
    const items=pixels(layout)
    const delta=(val,n)=>val+(n===0?'':n>0?' ↑':' ↓')
    const forecast=[['yieldBonus','+'+Math.round(net.yieldBonus*100)+'% yield'],['charge',+net.charge.toFixed(2)+' charge'],['pairs','+'+net.pairs+' links'],['coast','+'+net.coast.toFixed(2)+'s coast']]
    $('forecast').textContent=forecast.map(([key,val])=>delta(val,net[key]-previous[key])).join(' · ')
    const focus=net.nodes[(selected??pending)?.id??added]
    if(focus)$('instruction').textContent=label(focus)+' · '+roles[focus.group]+' · ×'+Math.abs(focus.ratio)+' speed · ×'+focus.torque+' torque'
    const found=free?[]:discovered(layout,ch).filter(i=>!s.patterns.includes(i))
    if(found.length)$('instruction').textContent='Save to discover '+found.map(i=>patterns[i][0]).join(' + ')
    else if(!focus&&!free&&!install&&target){
      const [center,...ends]=patterns[target][2]
      $('instruction').textContent='Place '+ends.map(i=>partName(s,i)).join(' + ')+' beside '+partName(s,center)
    }
    let body=grid+'<rect id="paper" fill="url(#squares)"/>'
    for(const p of items.slice(1))body+='<g data-ratio="'+net.nodes[p.id].ratio+'">'+link(p.x,p.y,p.parent.x,p.parent.y,type(p)==='belt')+'</g>'
    for(const [a,b] of net.joins){
      const u=net.nodes[a],v=net.nodes[b]
      body+='<path stroke="#82ffd8" stroke-dasharray="10 6" stroke-width="14" d="M'+u.x*pitchX+' '+u.y*pitchY+'L'+v.x*pitchX+' '+v.y*pitchY+'"/>'
    }
    for(const p of [...items].reverse()){
      const cell=parts.find(item=>item.id===p.id)??pending
      const cls=cell===selected?'chosen':cell===pending?'pending':''
      let art=dressed(type(p),p.chapter??ch,free&&p.id?1:p.id,free?{}:s).replace(/id="(arm|knob)"/g,'')
      if(p.id===added)art='<g class="snap">'+art+'</g>'
      const name=p.id?label(cell):'Crank'
      const mark=!free&&patterns[target]?.[2].includes(p.id)
      if(mark)art='<circle r="88" stroke="#ffdf68" stroke-width="11" fill="#ffdf6833"/>'+art
      const attrs='data-ratio="'+net.nodes[p.id].ratio+'" data-cell="'+cell.x+','+cell.y+'" class="'+cls+'" aria-label="'+name+'"'+(p.id&&!install?' tabindex="0" role="button"':'')
      body+=at(p.x,p.y,(cls?rim:'')+art+hitbox,attrs)
    }
    for(const cell of open){
      if(same(cell,pending))continue
      const pos=cell.x+','+cell.y
      body+=at(cell.x*pitchX,cell.y*pitchY,port+hitbox,'data-cell="'+pos+'" class="port" tabindex="0" role="button" aria-label="Place at '+pos+'"')
    }
    draft.innerHTML=body
    animation=motion(draft)
    animation(turns,running ? .7 : 0)
    fit()
  }
  function update(next,changed){
    if(history.length>=100)history.shift()
    history.push(parts)
    parts=next
    selected=null
    tick();saveFree();render(changed)
  }
  function pick(spot){
    if(!spot)return
    const part=occupied(spot)
    if(install){
      const slot=open.find(p=>same(p,spot))
      if(slot){pending=slot;render(id)}
      return
    }
    if(selected){
      if(selected===part){selected=null;render();return}
      const next=relocate(parts,selected.id,spot)
      if(next)update(next,selected.id)
      else $('instruction').textContent='Keep every part connected. Try a + or swap two parts.'
    } else if(part?.id){
      selected=part
      render()
    } else if(free){
      const slot=open.find(p=>same(p,spot))
      if(slot)update([...parts,{...slot,...chosen()}],slot.id)
    }
  }
  // Use the same cell hit test for a finger, a mouse and drags from the parts tray.
  function position(e){
    const rect=draft.getBoundingClientRect()
    if(e.clientY<rect.top||e.clientY>rect.bottom||e.clientX<rect.left||e.clientX>rect.right)return null
    return {
      x:Math.round(((e.clientX-rect.left-rect.width/2)/scale+focusX)/pitchX),
      y:Math.round(((e.clientY-rect.top-rect.height/2)/scale+focusY)/pitchY)
    }
  }
  function tool(i){choice=i;selected=null;render()}
  bench.onpointerdown=e=>{
    const kitButton=e.target.closest('[data-kit]')
    if(e.button!==0||pointer||(!kitButton&&!draft.contains(e.target)))return
    if(kitButton)tool(+kitButton.dataset.kit)
    const start=position(e)
    pointer={id:e.pointerId,start,x:e.clientX,y:e.clientY,panX,panY,fromTray:!!kitButton}
    bench.setPointerCapture(e.pointerId)
  }
  bench.onpointermove=e=>{
    if(pointer?.id!==e.pointerId)return
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
    if(!pointer.drag&&Math.hypot(dx,dy)<6)return
    if(!pointer.drag){
      pointer.drag=true
      const source=occupied(pointer.start)
      if(source?.id&&!install){selected=source;render()}
      else if(!pointer.fromTray&&!open.some(p=>same(p,pointer.start))&&zoom>1)pointer.pan=true
      if(!pointer.pan&&(selected||pointer.fromTray||install)){
        const part=selected??(free?{id:1,...chosen()}:{id})
        const ghost=$('ghost')
        ghost.innerHTML=svg('-100 -100 200 200',device(type(part),part.chapter??ch,free?1:part.id))
        ghost.style.width=Math.max(50,Math.min(116,scale*pitchX))+'px'
        ghost.hidden=false
      }
    }
    if(pointer.pan){
      panX=pointer.panX-dx/scale;panY=pointer.panY-dy/scale;fit()
    }else{
      $('ghost').style.left=e.clientX+'px'
      $('ghost').style.top=e.clientY+'px'
      const pos=position(e)
      for(const el of draft.querySelectorAll('.port')){
        el.classList.toggle('chosen',!!pos&&el.dataset.cell===pos.x+','+pos.y)
      }
    }
  }
  bench.onpointerup=e=>{
    if(pointer?.id!==e.pointerId)return
    const active=pointer
    pointer=null
    $('ghost').hidden=true
    if(!active.pan&&(!active.fromTray||active.drag))pick(position(e))
    for(const el of draft.querySelectorAll('.port.chosen'))el.classList.remove('chosen')
  }
  bench.onlostpointercapture=e=>{
    if(pointer?.id===e.pointerId){pointer=null;$('ghost').hidden=true}
  }
  draft.onkeydown=e=>{
    if((e.key==='Enter'||e.key===' ')&&e.target.dataset.cell){
      e.preventDefault()
      const [x,y]=e.target.dataset.cell.split(',').map(Number)
      pick({x,y})
    }
  }
  $('tray').onclick=e=>{
    const el=e.target.closest('[data-kit]')
    if(el&&e.detail===0)tool(+el.dataset.kit)
  }
  $('benchTitle').textContent=free?'Free build':install?partName(s,id):'Rearrange'
  $('tray').hidden=!free
  $('actions').hidden=free
  $('kitPage').hidden=!free
  if(free){
    $('kitPage').innerHTML=kits.map((k,i)=>'<option value="'+i+'">'+k.title+'</option>').join('')
    const fillKit=()=>{
      kit=kits[+$('kitPage').value].parts
      $('tray').innerHTML=kit.map(([kind,name,theme],i)=>'<button data-kit="'+i+'">'+svg('-96 -96 192 192',device(kind,theme||0,1))+'<span>'+name+'</span></button>').join('')
    }
    $('kitPage').onchange=()=>{fillKit();tool(0)}
    fillKit()
  }
  $('confirm').innerHTML=install?'Install <span>'+icon('coin',21)+fmt(price(s,'part',id))+'</span>':icon('check')+'Save layout'
  $('back').onclick=$('cancel').onclick=()=>bench.close()
  $('confirm').onclick=()=>{
    if(install){
      if(!pending||!buy(s,'part',id,pending))return
    }else s.layout=parts
    bench.close('save')
  }
  $('spin').onclick=()=>{running=!running;prompt()}
  $('undo').onclick=()=>{
    if(install)pending=null
    else if(history.length)parts=history.pop()
    selected=null;saveFree();render()
  }
  $('clearBench').onclick=()=>{update([parts[0]]);recenter()}
  $('plus').onclick=()=>{zoom=Math.min(zoom*1.5,zoom*1.8/scale);fit()}
  $('minus').onclick=()=>{zoom=Math.max(1,zoom/1.5);if(zoom===1)recenter();else fit()}
  $('fit').onclick=recenter
  const observer=new ResizeObserver(fit)
  function loop(now){
    if(running&&now-time>=30){
      turns=(turns+Math.min(now-time,60)*.0007)%100
      animation(turns,.7)
      time=now
    }
    raf=requestAnimationFrame(loop)
  }
  bench.onclose=()=>{
    observer.disconnect();cancelAnimationFrame(raf)
    if(free||bench.returnValue==='save')onDone()
    $('ghost').hidden=true
    animation=null
    draft.replaceChildren()
  }
  bench.returnValue=''
  bench.showModal()
  render()
  observer.observe(draft)
  raf=requestAnimationFrame(loop)
}
