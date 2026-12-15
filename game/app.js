import {openLab} from './lab.js'
import {events,circuit} from './flow.js'
import {entries} from './invention.js'
import {backup,restoreFile} from './backup.js'
import {openExplorer} from './explorer.js'
import {patterns,roles,role} from './drive.js'
import {discover,affordableRanks} from './engine.js'
import { openSystem } from './forge.js'
import { systems,limit } from './systems.js'
import { properties,prompts } from './catalog.js'
import { restoreSystems,bigReady,finishUniverse,fitting,sparkFactor } from './engine.js'
import { openBench } from './bench.js'
import {fresh,plans,stats,step,hit,finish,start,available,buy,price,tunes,partType,partName,fmt,count,chapter,cycle,effects,conditions,condition,relics,nextBuild,ascend,greatNames,ascensions} from './engine.js'
import {mapMachine} from './assembly.js'
import {icon,badge,svg,device,core} from './art.js'
import {draw,frame,pointer,payout,chain,discharge,shower,motion} from './scene.js'
import {landscape} from './sky.js'
import {enable,sound,musicBox,machineBeat} from './sound.js'
import {watchUpdates} from './update.js'

const $=id=>document.getElementById(id)
const key='perfect-machine.save.1'
let s=fresh(),saveWarning=false
try {
  const stored=JSON.parse(localStorage.getItem(key))
  if(stored?.parts && stored?.universe) s=stored
  else s.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
} catch {saveWarning=true}
restoreSystems(s)
let a=stats(s),held=null,drag=0,tab='part',previous=0,lastTick=0,saveTime=0,toastTimer,earned=0,compressing=false
let seenPatterns=s.patterns.length
const score=musicBox(),beat=machineBeat()
const modal=$('dialog')
const fx=name=>sound(name,s.sound)
const universalStage=()=>['universal','complete'].includes(s.phase)
const hasEnded=()=>s.phase==='ascend'||universalStage()
const defaultScale=()=>universalStage()?2:s.phase==='ascend'?1:0
function save(){
  try { localStorage.setItem(key,JSON.stringify(s)) }
  catch {saveWarning=true}
}
function notice(msg){
  clearTimeout(toastTimer)
  $('notice').textContent=msg
  $('notice').hidden=false
  toastTimer=setTimeout(()=>$('notice').hidden=true,msg.length>50?4800:2300)
}
function init(){
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon,el.dataset.size))
  $('sky').innerHTML=landscape()
  $('logo').innerHTML=svg('0 0 48 48',badge())
  draw(s)
  refresh()
  if(s.phase==='shop') workshop()
  if(s.phase==='running') settings()
  if(hasEnded()) journey(defaultScale())
  if(saveWarning)notice('Device storage unavailable. Progress may be lost.')
  const query=new URLSearchParams(location.search)
  if(query.has('explore'))openExplorer(s,save,defaultScale())
  else if(query.has('workbench'))freeBuild()
  watchUpdates(save)
  requestAnimationFrame(loop)
}
// Each machine exposes one useful timing cue beside its charge meter.
function dial(r){
  const el=$('dial')
  el.hidden=!r||s.parts.length<4
  if(el.hidden)return
  let fill,label
  switch(a.ch){
    case 0: fill=r.turns%8/8;label='Stamp '+(Math.floor(r.turns)%8)+'/8';break
    case 1: fill=Math.min(1,r.turns/32);label='Boil '+Math.floor(fill*100)+'%';break
    case 2: fill=r.hits?((r.hits-1)%3+1)/3:0;label='Grid ×'+(1+r.hits*.25);break
    case 3: fill=r.time%8/8;label=fill>=.75?'Flare ×3':'Sun '+Math.ceil(6-r.time%8)+'s';break
    case 4: fill=Math.min(1,r.hits/6);label='Time +'+Math.min(6,r.hits)+'s';break
    case 5: fill=r.turns%5/5;label='Echo '+Math.floor(r.turns)%5+'/5';break
  }
  if(r.flow.loop&&Math.floor(r.time/3)%2){
    label='Loop +'+Math.round((r.flow.multi-1)*100)+'%'
    fill=r.flow.meters[4]
  }
  el.firstElementChild.style.transform='scaleX('+fill+')'
  el.lastElementChild.textContent=label
}
function hud(){
  const r=s.run
  dial(r)
  $('battery').hidden=!r||(!a.charge&&!r.burst&&a.design!==6)
  if(r&&!$('battery').hidden){
    const burst=r.burst>0
    $('battery').classList.toggle('full',burst)
    $('battery').firstElementChild.style.transform='scaleX('+(burst?r.burst/a.burstTime:r.charge||0)+')'
    $('battery').lastElementChild.textContent=burst?'Burst! +55%':'⚡ '+Math.floor((r.charge||0)*100)+'%'
  }
  const remaining=r?.left??a.duration
  $('remaining').textContent=(r?remaining.toFixed(1):+remaining.toFixed(1))+'s'
  $('fill').style.transform='scaleX('+remaining/a.duration+')'
  $('fill').classList.toggle('low',remaining/a.duration<.25)
  $('rpm').textContent=fmt((r?.speed||0)*60+.5)
  $('rate').textContent=r?fmt(r.speed*a.power*r.flow.multi*(r.surge?.power||1)):'0'
  $('balance').textContent=fmt(s.coins)
  $('balance').classList.toggle('large',fmt(s.coins).length>5)
}
function refresh(){
  a=stats(s)
  const shopping=s.phase==='shop'
  $('sound').innerHTML=icon(s.sound?'sound':'mute')
  $('sound').ariaPressed=s.sound
  $('settings').innerHTML=icon(s.run?'pause':'gear')
  $('settings').ariaLabel=s.run?'Pause':'Settings'
  $('chapter').textContent='Machine '+String(chapter(s)+1).padStart(2,'0')
  $('plan').textContent=plans[chapter(s)][0]
  $('progress').innerHTML=icon('gear',16)+s.parts.length+' / '+count+' parts '+icon('play',11)
  $('workshop').hidden=!shopping
  document.body.classList.toggle('shopping',shopping)
  document.body.classList.toggle('reduced',s.reduced)
  document.body.classList.toggle('dense',s.parts.length>=18)
  document.body.dataset.world=cycle(s)
  document.body.dataset.build=hasEnded()?5:chapter(s)
  if(hasEnded()){
    $('chapter').textContent=universalStage()?'Universal machine':'Big machine'
    $('plan').textContent=universalStage()?'The Perfect Machine':greatNames[cycle(s)]
    $('progress').innerHTML=icon('star',16)+(s.phase==='complete'?'18 machines in sync':s.phase==='universal'?s.cosmos.built.length+' / 27 parts':'6 modules installed')
  }
  $('drive').disabled=shopping
  $('drive').querySelector('span').textContent=hasEnded()?'View machine':'Hold to crank'
  $('shop').innerHTML=s.run?icon('pause',24)+'Pause':icon('wrench',26)+'Upgrades<b id="dot" hidden>!</b>'
  if(!s.run)$('dot').hidden=!(available(s).some(i=>price(s,'part',i)<=s.coins)||tunes.some((t,i)=>s.levels[i]<t[4]&&s.parts.length>=t[3]&&price(s,'tune',i)<=s.coins)||s.parts.length===count)
  if(hasEnded())$('shop').innerHTML=icon('star')+(s.phase==='complete'?'Results':s.phase==='universal'?'Universe':bigReady(s)?'Ascend':'Big run')
  hints()
  hud()
}
function hints(){
  const hint=$('hint'),r=s.run
  hint.hidden=false
  if(hasEnded())hint.hidden=true
  else if(r?.spark!=null){
    const hot=sparkFactor(r,a)>1
    const next=r.event>1&&!hot?events[r.event][2]:(r.gold?'★ ':'')+(hot?['','Vent now! ×3','','Solar flare! ×3','On beat! ×2','Echo! ×2'][a.ch]:r.gold?'Tap for a full chain!':prompts[a.ch])
    if(hint.textContent!==next)hint.innerHTML=icon(events[r.event||0][1])+next
    $('glow').classList.toggle('hot',hot)
  }
  else if(r?.surge)hint.innerHTML=icon(events[r.surge.event][1])+events[r.surge.event][0]+' ×'+(+r.surge.power.toFixed(2))
  else if(r?.boost>0)hint.innerHTML=icon('fast')+'Overdrive · '+r.combo+' streak'
  else if(!r)hint.innerHTML=icon('rotate')+(a.auto?'Turn or tap to start':'Drag in circles to crank')
  else if(held==null&&!a.auto)hint.textContent='Keep turning!'
  else hint.hidden=true
}
function release(){
  held=null
  $('drive').classList.remove('active')
  hints()
}
function run(){
  start(s)
  fx('start')
  refresh()
  save()
}
function strike(){
  const target=s.run.spark,event=s.run.event||Number(!!s.run.gold),gold=event===1||event===5
  const amount=hit(s,a)
  chain(s,target,amount,a,circuit(a,target,event).wave,gold)
  if(!s.reduced)$('balance').animate([{transform:'scale(1)'},{transform:'scale(1.17) rotate(-4deg)',color:'#fff'},{transform:'scale(.96)'},{transform:'none'}],{duration:390})
  fx(['spark','comet','steam','chime','charge','miracle'][event])
  frame(s);hints()
}
function down(e){
  if(modal.open||s.phase==='shop'||compressing)return
  if(hasEnded())return journey(defaultScale())
  if(e.button!==0)return
  e.preventDefault()
  enable()
  const pt=pointer(e)
  if(e.currentTarget===$('assembly')&&s.run?.spark!=null&&pt.spark){
    strike()
    return
  }
  if(held)return
  $('notice').hidden=true
  if(!s.run)run()
  held={id:e.pointerId, angle:pt.angle, time:e.timeStamp, board:e.currentTarget===$('assembly')}
  e.currentTarget.setPointerCapture(e.pointerId)
  $('drive').classList.add('active')
  hints()
}
for(const el of [$('assembly'),$('drive')]){
  el.onpointerdown=down
  el.onlostpointercapture=e=>{if(held?.id===e.pointerId)release()}
  el.onpointermove=e=>{
    if(held?.id!==e.pointerId||!held.board)return
    const pt=pointer(e), delta=pt.angle-held.angle
    const arc=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))
    const speed=arc*1000/Math.max(e.timeStamp-held.time,8)
    if(pt.radius>16 && arc<1) drag=Math.min(.85,.6*drag+.4*speed/8)
    held.angle=pt.angle;held.time=e.timeStamp
  }
  el.oncontextmenu=e=>e.preventDefault()
}
window.addEventListener('keydown',e=>{
  if($('lab').open||modal.open||$('explorer').open||$('forge').open||$('bench').open||s.phase==='shop'||e.repeat)return
  if(e.key==='Escape')return settings()
  if(e.key.toLowerCase()==='f'&&s.run?.spark!=null){e.preventDefault();return strike()}
  if(e.code!=='Space'||held||hasEnded()||e.target.matches('button:not(#drive)'))return
  e.preventDefault();enable()
  if(!s.run)run()
  held={id:'space'}
  $('drive').classList.add('active')
  hints()
})
window.addEventListener('keyup',e=>{if(e.code==='Space'&&held?.id==='space')release()})
function loop(time){
  const dt=Math.max(0,Math.min((time-previous)/1000,.5))
  previous=time
  if(hasEnded()&&!$('explorer').open&&!modal.open&&!$('forge').open&&!document.hidden)frame(s)
  if(!$('lab').open&&!modal.open&&!$('explorer').open&&s.run&&!document.hidden){
    const r=s.run,was=r.spark,boost=r.boost,bursts=r.bursts||0,rescues=r.rescues||0,surge=r.surge
    // A slow frame should not lengthen a run. Integrate in short steps so
    // the crank still accelerates smoothly when the browser skips frames.
    const steps=Math.max(1,Math.ceil(dt/.05))
    for(let i=0;i<steps;i++){
      drag*=Math.exp(-dt/steps*4)
      earned+=step(s,a,dt/steps,held?1+drag:0)
    }
    score(s,dt,Math.min(a.displaySpeed,r.speed),s.parts.length,a.ch,r.boost||r.burst)
    beat(s,a.pipe.load,s.angle)
    if(r.rescues>rescues&&was!=null){
      discharge(s,a);fx('spark')
      notice(a.design===9?'Ball lightning!':r.rescues>cycle(s)?'Electrician saved a spark!':'Satellite saved a spark!')
    }
    if(r.bursts>bursts){discharge(s,a);fx('charge')}
    if(was==null&&r.spark!=null)$('notice').hidden=true
    if(surge!==r.surge||was!==r.spark||r.spark!=null||(boost>0&&!r.boost))hints()
    if(earned&&time-lastTick>(s.parts.length>=18?340:195)){
      payout(s,earned);lastTick=time;earned=0
    }
    frame(s);hud()
    if(!r.left)endRun()
    if(time-saveTime>1000){save();saveTime=time}
  }
  requestAnimationFrame(loop)
}
function endRun(){
  $('particles').replaceChildren()
  const book=s.run.bookAtStart??s.lab.book.length
  finish(s)
  if(s.patterns.length>seenPatterns){s.newDesign=true;seenPatterns=s.patterns.length}
  if(s.last.built||s.lab.crew[1])draw(s,s.last.built?s.parts.at(-1):null)
  if(s.lab.book.length>book)notice('Discovery · '+entries[s.lab.book.at(-1)][0])
  release();drag=0;earned=0;tab='part'
  fx('finish');workshop()
}
function workshop(){
  if(compressing)return
  if(hasEnded()){
    if(s.phase==='complete')return journey(2)
    if(s.phase==='ascend'&&bigReady(s))return compress()
    return launch(cycle(s))
  }
  if(s.run)return settings()
  s.phase='shop'
  $('rows').scrollTop=0
  refresh();frame(s);list();save()
}
function list(){
  $('purse').innerHTML=icon('coin',25)+fmt(s.coins)
  $('result').innerHTML=s.last?'Last run '+icon('coin',19)+'+'+fmt(s.last.earned)+' · '+s.last.turns+' turns · '+s.last.hits+' sparks':'Earn coins by turning the crank.'
  $('labButton').classList.toggle('new',s.lab.seen<s.lab.book.length)
  $('labButton').textContent=s.lab.seen<s.lab.book.length?'Lab ★':'Lab'
  if(s.last?.built)$('result').textContent='Builder fitted '+s.last.built+' parts · +'+fmt(s.last.earned)+' coins'
  $('designs').classList.toggle('new',!!s.newDesign)
  $('designs').textContent=s.newDesign?'Designs ★':'Designs'
  $('tuneTab').classList.toggle('ready',tab!=='tune'&&tunes.some((t,i)=>s.parts.length>=t[3]&&s.levels[i]<t[4]&&s.coins>=price(s,'tune',i)))
  $('partsTab').classList.toggle('ready',tab!=='part'&&available(s).some(i=>price(s,'part',i)<=s.coins))
  $('partsTab').classList.toggle('selected',tab==='part')
  $('tuneTab').classList.toggle('selected',tab==='tune')
  $('partsTab').textContent='Parts '+s.parts.length+'/'+count
  $('placement').hidden=tab!=='part'
  $('mode').setAttribute('aria-pressed',!!s.manual)
  $('mode').hidden=s.parts.length===count
  $('arrange').hidden=s.parts.length<2
  const option=(id,pic,title,text)=>{
    const cost=price(s,tab,id)
    return '<button class="option" data-buy="'+id+'" '+(cost>s.coins?'disabled':'')+'>'+pic+'<span class="info"><strong>'+title+'</strong>'+text+'</span><span class="cost">'+icon('coin',20)+fmt(cost)+'</span></button>'
  }
  let body=''
  if(tab==='part'){
    if(s.parts.length>=3&&!available(s).some(id=>s.coins>=price(s,'part',id))&&$('tuneTab').classList.contains('ready'))
      body+='<button id="toTunes">'+icon('wrench',17)+' Affordable upgrades '+icon('play',12)+'</button>'
    for(const id of available(s)) {
      const type=partType(id,chapter(s),cycle(s)),n=fitting(id)
      const info=id===2?' · Unlock sparks':id===3?' · ×2 shaft speed':id===5?' · ×2 torque':n<0?'':' · '+properties[n%4]+(n>=4?' · '+properties[n]:'')
      const view=svg('-105 -105 210 210',device(type,chapter(s),id)).replace('<svg ','<svg width="46" height="46" ')
      const lane=id>=3&&id<count-1?'<small> / Line '+('ABC'[id%3])+' · '+roles[role(type,chapter(s))]+'</small>':''
      body+=option(id,view,partName(s,id)+lane,'+24.5% coins per turn'+info)
    }
    if(s.parts.length===count)body='<h3>All parts installed!</h3><p class="tip">Compress this build into a permanent module for '+greatNames[cycle(s)]+'.</p>'
    else body+='<p class="tip">'+(s.parts.length<3?'Build a drive gear and belt pulley to unlock three upgrade lines.':'Finish all three lines to fit the crown. Open Designs to discover new combinations.')+'</p>'
  } else {
    const open=tunes.map((_,i)=>i).filter(i=>s.parts.length>=tunes[i][3]&&s.levels[i]<tunes[i][4])
    open.sort((i,j)=>price(s,tab,i)-price(s,tab,j))
    const bundle=affordableRanks(s)
    if(bundle.ids.length>=3)body+='<button id="bundle" class="option">'+icon('fast',27)+'<span class="info"><strong>Buy '+bundle.ids.length+' upgrades</strong>Cheapest first · '+bundle.ids.slice(0,2).map(i=>tunes[i][0]).join(', ')+'…</span><span class="cost">'+icon('coin',20)+fmt(bundle.cost)+'</span></button>'
    for(const i of open){
      const [name,info,pic,,limit]=tunes[i]
      body+=option(i,icon(pic,27),name+' <small>'+s.levels[i]+'/'+limit+'</small>',info)
    }
    const next=tunes.find(t=>s.parts.length<t[3])
    body+='<p class="tip">'+(next?'Unlock '+next[0]+' at '+next[3]+' parts.':'All upgrade types unlocked.')+'</p>'
  }
  $('rows').innerHTML=body
  $('next').innerHTML=s.parts.length===count?icon('star')+'Compress machine':icon('play')+(s.rounds?'Next run':'Back to crank')
}
$('rows').onclick=e=>{
  if(e.target.closest('#toTunes')){$('tuneTab').click();return}
  if(e.target.closest('#bundle')){
    for(const id of affordableRanks(s).ids)buy(s,'tune',id)
    installed(null);return
  }
  const button=e.target.closest('[data-buy]')
  if(!button)return
  const id=+button.dataset.buy
  if(tab==='part'&&s.manual){
    openBench(s,'install',id,()=>installed(id))
  } else if(buy(s,tab,id)) installed(tab==='part'?id:null)
}
function installed(id){
  discover(s)
  if(s.patterns.length>seenPatterns){
    s.newDesign=true;seenPatterns=s.patterns.length
    notice('Blueprint found · '+patterns[s.patterns.at(-1)][0])
  }
  enable();fx('buy')
  if(id!==null){
    draw(s,id)
    const unlock={4:'Evolve a part',7:'Research unlocked',12:'Hire an Oiler',16:'Engineer available',20:'Collector available',24:'Electrician available',28:'Inspector available',32:'Builder available',34:'Final evolutions unlocked'}
    if(unlock[s.parts.length]&&s.lab.peak===s.parts.length&&!s.cores.length&&!cycle(s))notice('Lab · '+unlock[s.parts.length])
  }
  refresh();list();save()
}
$('mode').onclick=()=>{
  s.manual=!s.manual
  list();save()
}
$('arrange').onclick=()=>openBench(s,'arrange',null,()=>installed())
$('sandbox').onclick=freeBuild
function freeBuild(){
  openBench(s,'free',null,()=>{
    if(new URLSearchParams(location.search).has('workbench')){
      const url=new URL(location.href)
      url.searchParams.delete('workbench')
      history.replaceState(null,'',url.href)
    }
  })
}
for(const t of ['part','tune']) $(t==='part'?'partsTab':'tuneTab').onclick=()=>{
  tab=t;$('rows').scrollTop=0;list()
}
$('expand').onclick=()=>{
  const expanded=$('workshop').classList.toggle('expanded')
  $('expand').setAttribute('aria-expanded',expanded)
}
function leaveShop(){s.phase='ready';refresh();save()}
$('exit').onclick=leaveShop
$('next').onclick=()=>{
  if(s.parts.length===count)return compress()
  leaveShop()
  if(a.auto){enable();run()}
}
$('runsTab').onclick=()=>journey(s.cores.length?1:cycle(s)?2:0)
$('shop').onclick=workshop
$('blueprint').onclick=()=>journey(defaultScale())
$('settings').onclick=settings
function toggleSound(){
  s.sound=!s.sound;enable();fx('buy');refresh();save()
}
$('sound').onclick=toggleSound
$('close').onclick=()=>modal.close()
function show(body){
  release()
  $('content').classList.remove('victory')
  $('content').innerHTML=body
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function designs(){
  s.newDesign=false
  list();save()
  const ch=chapter(s)
  const owned=i=>s.patterns.includes(i)
  const ready=i=>patterns[i][2].every(id=>s.parts.includes(id))
  const cards=patterns.map((_,i)=>i).sort((i,j)=>Number(owned(j))-Number(owned(i))||Number(ready(j))-Number(ready(i)))
  const details='<details><summary>How to tune a layout</summary><p>A speed pinion doubles downstream speed. A torque wheel halves it and doubles torque. Belts preserve spin direction. Tap a part in Rearrange to inspect it.</p>'+
    '<p>Presses pay more on high torque. Generators charge faster on fast shafts. Weights coast longer at speed.</p>'+
    '<p>Mint green links mark neighbor bonuses. Pair Weight with Press for +6% yield. Put Speed or Storage beside a Generator for +1.5 charge, or beside Signal for +1 chain link. Storage in a chain charges your next burst.</p>'+
    '<p>Full charge triggers a burst of +55% speed. Blueprints stay unlocked even after moving parts or ascending.</p></details>'
  show('<h2>Blueprints · '+(s.patterns.length-1)+'/12</h2><p>Fit one design for free. Discover more by placing the listed parts side by side, sharing an edge.</p>'+
    '<p class="summary">Your layout adds '+Math.round(a.net.yieldBonus*100)+'% yield, '+a.net.pairs+' links and '+a.charge+' charge per turn.</p>'+details+
    cards.map(i=>{
      const [name,text,ids,art]=patterns[i]
      const unlocked=owned(i),active=i===a.design
      const foreign=i>6&&i!==ch+7
      const recipe=foreign?'Hidden in '+plans[i-7][0]:partName(s,ids[0]??0)+' beside '+ids.slice(1).map(id=>partName(s,id)).join(' + ')
      const status=active?'Equipped':unlocked?'Tap to equip':foreign?'Master blueprint':ready(i)?'Tap to arrange':'Find the parts first'
      return '<button class="option design '+(active?'on':unlocked?'':'locked')+'" data-design="'+i+'" '+(!unlocked&&(foreign||!ready(i))?'disabled':'')+'>'+
        svg('-95 -95 190 190',device(art,ch,1))+'<span class="info"><strong>'+(!unlocked&&i>6?'???':name)+'</strong>'+(unlocked?text:recipe)+'<em>'+status+'</em></span></button>'
    }).join(''))
  document.querySelectorAll('[data-design]').forEach(el=>el.onclick=()=>{
    const i=+el.dataset.design
    modal.close()
    if(owned(i)){s.design=i;installed(null);notice(patterns[i][0]+' equipped')}
    else{
      openBench(s,'arrange',null,()=>installed(),i)
    }
  })
}
$('designs').onclick=designs
function lab(page){
  openLab(s,close=>{
    if(close){draw(s);refresh();if(s.phase==='shop')list()}
    save()
  },page)
}
$('labButton').onclick=()=>lab(s.lab.peak<7?1:0)
function transfer(){
  show('<h2>Save file</h2><p>Save a copy to Files, then load it from another browser or the installed app. Your current run is banked in the copy. Free build stays on this device.</p>'+
    '<button id="download" class="big yellow">Save a copy</button><button class="row" id="loadFile">Load from Files</button>'+
    '<input type="file" id="file" accept=".json,application/json" hidden><p id="fileInfo" role="status"></p>'+
    '<button class="big red" id="replace" hidden>Replace local save</button><button class="row" id="cancelLoad">Back</button>')
  $('cancelLoad').onclick=settings
  $('download').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([backup(s)],{type:'application/json'}))
    link.download='perfect-machine-'+s.rounds+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }
  $('loadFile').onclick=()=>$('file').click()
  $('file').onchange=async e=>{
    const file=e.target.files[0],info=$('fileInfo'),replace=$('replace')
    replace.hidden=true
    if(!file)return
    try{
      if(file.size>500000)throw Error()
      const copy=restoreFile(await file.text())
      info.textContent='File contains '+copy.rounds+' runs, '+copy.universe.length+' ascensions and '+copy.parts.length+' installed parts. Replacing your local save erases the current campaign.'
      replace.hidden=false
      replace.onclick=()=>{
        try{localStorage.setItem(key,JSON.stringify(copy))}
        catch{info.textContent='Could not save to this device. Your current game is unchanged.';return}
        s=copy
        location.reload()
      }
    }catch{info.textContent='This file could not be read. Your current game is unchanged.'}
  }
}
function settings(){
  show('<h2>'+(s.run?'Paused':'Settings')+'</h2>'+
    (s.run?'<button class="big red" id="resume">Resume</button>':'')+
    '<button id="map" class="row">'+icon('gear')+'<span>Machine map</span>'+icon('play',16)+'</button>'+
    '<button id="journal" class="row">'+icon('star')+'<span>Field journal</span>'+s.lab.book.length+'/'+entries.length+'</button>'+
    '<button id="exhibit" class="row">'+icon('star')+'<span>Explore your machines</span>'+icon('play',16)+'</button>'+
    '<button id="transfer" class="row">'+icon('menu')+'<span>Save file</span>'+icon('play',16)+'</button>'+
    '<button id="audio" class="row">'+icon(s.sound?'sound':'mute')+'<span>Sound</span>'+(s.sound?'On':'Off')+'</button>'+
    '<button id="music" class="row">'+icon('gauge')+'<span>Mechanical music</span>'+(s.music?'On':'Off')+'</button>'+
    '<button id="motion" class="row">'+icon('spark')+'<span>Reduced effects</span>'+(s.reduced?'On':'Off')+'</button>'+
    '<p>Hold the crank for steady turns or drag in circles for more power. Tap glowing bolts to start a chain reaction.</p>'+
    '<p>Spend coins between runs. Fit all '+count+' parts to compress a machine. Run each big machine to fit 18 parts across six modules. Ascend three times and fit all 27 universal parts.</p>'+
    '<p class="summary">'+s.rounds+' runs · '+fmt(s.turns)+' turns · '+fmt(s.total)+' coins<br>'+(saveWarning?'Saving unavailable':'Saved on this device')+'</p>'+
    (s.run?'<button class="row" id="stop">End run &amp; bank coins</button>':'')+
    (s.run?'':'<button class="big red" id="resume">Back</button>'))
  $('map').onclick=()=>journey(0)
  $('exhibit').onclick=()=>{enable();openExplorer(s,save,defaultScale())}
  $('journal').onclick=()=>lab(4)
  $('transfer').onclick=transfer
  $('audio').onclick=()=>{toggleSound();settings()}
  $('music').onclick=()=>{s.music=!s.music;enable();settings();save()}
  $('motion').onclick=()=>{s.reduced=!s.reduced;refresh();settings();save()}
  $('resume').onclick=()=>modal.close()
  if(s.run)$('stop').onclick=()=>{modal.close();endRun()}
}
function journey(scale){
  const done=s.phase==='complete', big=Math.min(cycle(s),2)
  let body='<h2>'+(done?'The Perfect Machine':'Machine map')+'</h2><div class="scale">'+['Small','Big','Universal'].map((name,i)=>'<button data-scale="'+i+'" class="'+(i===scale?'selected':'')+'">'+name+'</button>').join('')+'</div>'
  if(scale===0){
    body+='<h3>'+plans[chapter(s)][0]+' · '+patterns[a.design][0]+'</h3><p>'+effects[chapter(s)]+'</p>'
    if(condition(s)>=0)body+='<p class="summary">'+conditions[condition(s)]+'</p>'
    body+='<p>'+s.parts.length+' / '+count+' parts · '+a.duration.toFixed(1)+'s stamina<br>'+(a.power<1000?Number(a.power.toFixed(2)):fmt(a.power))+' coins / turn · '+Math.round(a.auto*60)+' auto RPM</p><p>Sparks start with '+a.links+' links. Signals extend the chain. Golden gears strike all parts for triple value. Every fourth catch is guaranteed gold.'+(cycle(s)?' Your satellites catch '+cycle(s)+' missed sparks per run.':'')+'</p>'
  } else {
    const universal=scale===2
    body+='<h3>'+(universal?(done?'The universe is turning!':'Universal machine'):greatNames[big])+'</h3><div id="diagram">'+mapMachine(s,universal)+'</div>'
    const collection=universal?s.universe:s.cores
    body+='<div class="track-list">'+(universal?greatNames:plans.map(p=>p[0])).map((name,i)=>{
      const filled=i<collection.length
      return '<div class="'+(i===collection.length?'now':'')+'">'+icon(filled?'check':'gear',17)+name+'<span>'+(filled?(universal?ascensions[collection[i].power][0]:relics[collection[i]][0]):i===collection.length?'Building':'Locked')+'</span></div>'
    }).join('')+'</div>'
    const bonuses=[...new Set(collection.map(item=>universal?item.power:item))]
    body+=bonuses.map(id=>'<p class="caption">'+(universal?ascensions:relics)[id][1]+'</p>').join('')
    if(!collection.length)body+='<p class="caption">'+(universal?'Ascend three big machines to finish.':'Compress six small machines to ascend.')+'</p>'
  }
  if(s.phase==='ascend'&&bigReady(s)&&scale===1)body+='<button id="ascend" class="big red">Ascend '+greatNames[big]+'</button>'
  else if(done)body+='<p class="summary">All 18 machines are in sync. You turned a single crank into a universe.<br>'+s.rounds+' runs · '+fmt(s.turns)+' turns · '+fmt(s.total)+' coins</p>'
  if(!done&&scale>0){
    const kind=scale===2?3:cycle(s)
    const board=scale===2?s.cosmos:s.big
    const modules=scale===2?s.universe.length:s.cores.length
    const canPlay=modules>0&&!(s.phase==='universal'&&scale===1)
    if(canPlay&&!(scale===1&&s.phase==='ascend'&&bigReady(s))){
      body+='<p class="summary">'+board.built.length+' of '+limit(kind,modules)+' sockets filled · '+fmt(board.bank)+' '+systems[kind].resource+'</p>'
      if(s.run)body+='<p class="caption">Finish the small run to start this machine.</p>'
      else body+='<button id="upperRun" class="big red">'+icon('play')+(board.run?'Resume':scale===2?'Universal run':'Big run')+'</button>'
    }
  }
  body+='<button class="row" id="explore">'+icon('focus')+'<span>Explore inside</span>'+icon('play',16)+'</button>'
  show(body)
  if($('diagram')){
    $('diagram').onclick=()=>$('explore').click()
  }
  if(done&&scale===2){
    if(!s.lab.book.includes(18))$('explore').querySelector('span').textContent='Find your first crank'
    $('content').classList.add('victory')
    const diagram=$('diagram'),spin=motion(diagram)
    diagram.after($('explore'))
    const animate=now=>{
      if(!diagram.isConnected||!modal.open||s.reduced)return
      spin(now*.00026,1)
      requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }
  $('explore').onclick=()=>{enable();openExplorer(s,save,scale)}
  if($('upperRun'))$('upperRun').onclick=()=>launch(scale===2?3:cycle(s))
  document.querySelectorAll('[data-scale]').forEach(el=>el.onclick=()=>journey(+el.dataset.scale))
  if($('ascend'))$('ascend').onclick=compress
}
function launch(kind){
  if(s.run){
    notice('Finish this small run first.')
    return
  }
  openSystem(s,kind,{save,exit:progress=>{
    if(progress&&kind===3&&finishUniverse(s)){
      fx('compress');draw(s);refresh();save();journey(2)
      if(!s.reduced)shower(modal,48)
      return
    }
    if(hasEnded())draw(s)
    refresh()
    if(progress&&s.phase==='ascend'&&bigReady(s)&&kind!==3)return compress()
    if(progress&&!hasEnded()){
      modal.close()
      if(s.parts.length===1)notice(effects[chapter(s)])
      return
    }
    journey(kind===3?2:1)
  }})
}
function compress(){
  const big=s.phase==='ascend'
  const choices=big?ascensions:relics
  const final=big&&cycle(s)===2
  if(big&&!bigReady(s))return launch(cycle(s))
  show('<h2>'+(big?'Ascend':'Compress')+'</h2><h3>'+(big?greatNames[cycle(s)]:plans[chapter(s)][0])+' complete!</h3><p>'+
    (final?'Choose the last power for the final nine universal parts.':big?'The six modules form a universal part. A satellite catches an extra missed spark each run. Choose a permanent power.':'Choose a module for '+greatNames[cycle(s)]+'. It powers each new small machine until you ascend. Coins, rivets and part upgrades reset. Your crew, research, designs and journal stay.')+'</p>'+
    choices.map(([name,detail],i)=>'<button class="option" data-choice="'+i+'">'+svg('-63 -63 126 126',core(i)).replace('<svg ','<svg width="53" height="53" ')+'<span class="info"><strong>'+name+'</strong>'+detail+'</span></button>').join(''))
  document.querySelectorAll('[data-choice]').forEach(el=>el.onclick=async()=>{
    if(compressing)return
    compressing=true
    const choice=+el.dataset.choice
    if(big)ascend(s,choice);else nextBuild(s,choice)
    save();enable();fx('compress');modal.close()
    $('workshop').hidden=true
    document.body.classList.remove('shopping')
    if(!s.reduced)await $('machine').animate([{transform:'scale(1)'},{transform:'scale(1.05,.86) translateY(4%)',offset:.28},{transform:'scale(.94,1.07)',offset:.47},{transform:'scale(.12) rotate(360deg)',offset:.88},{transform:'scale(.18) rotate(360deg)',opacity:.1}],{duration:950,easing:'ease-in-out'}).finished
    compressing=false;draw(s);refresh()
    launch(big?3:cycle(s))
  })
}
window.addEventListener('pagehide',save)
window.addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(s.run&&!modal.open)settings();save()}
})
init()
