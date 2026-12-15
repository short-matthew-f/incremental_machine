import { openBench } from './bench.js'
import {fresh,plans,stats,step,hit,finish,start,available,buy,price,tunes,partType,partName,fmt,count,chapter,cycle,effects,conditions,condition,relics,nextBuild,ascend,greatNames,ascensions} from './engine.js'
import {icon,badge,svg,device,core,overview} from './art.js'
import {draw,frame,pointer,payout,chain} from './scene.js'
import {landscape} from './sky.js'
import {enable,sound} from './sound.js'
import {watchUpdates} from './update.js'

const $=id=>document.getElementById(id)
const key='perfect-machine.save.1'
let s=fresh(),saveWarning=false
try {
  const stored=JSON.parse(localStorage.getItem(key))
  if(stored?.parts && stored?.universe) s=stored
} catch {saveWarning=true}
let a=stats(s),held=null,drag=0,tab='part',previous=0,lastTick=0,saveTime=0,toastTimer,earned=0,compressing=false
const modal=$('dialog')
const fx=name=>sound(name,s.sound)
const hasEnded=()=>['ascend','complete'].includes(s.phase)
function save(){
  try { localStorage.setItem(key,JSON.stringify(s)) }
  catch {saveWarning=true}
}
function notice(msg){
  clearTimeout(toastTimer)
  $('notice').textContent=msg
  $('notice').hidden=false
  toastTimer=setTimeout(()=>$('notice').hidden=true,2300)
}
function init(){
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon,el.dataset.size))
  $('sky').innerHTML=landscape()
  $('logo').innerHTML=svg('0 0 48 48',badge())
  draw(s)
  refresh()
  if(s.phase==='shop') workshop()
  if(s.phase==='running') settings()
  if(hasEnded()) journey(s.phase==='complete'?2:1)
  if(saveWarning)notice('Device storage unavailable. Progress may be lost.')
  if(new URLSearchParams(location.search).has('workbench'))freeBuild()
  watchUpdates(save)
  requestAnimationFrame(loop)
}
function hud(){
  const r=s.run
  const remaining=r?.left??a.duration
  $('remaining').textContent=(r?remaining.toFixed(1):remaining)+'s'
  $('fill').style.transform='scaleX('+remaining/a.duration+')'
  $('fill').classList.toggle('low',remaining/a.duration<.25)
  $('rpm').textContent=fmt((r?.speed||0)*60+.5)
  $('rate').textContent=r?fmt(r.speed*a.power):'0'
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
  document.body.dataset.world=cycle(s)
  if(hasEnded()){
    $('chapter').textContent=s.phase==='complete'?'Universal machine':'Big machine'
    $('plan').textContent=s.phase==='complete'?'The Perfect Machine':greatNames[cycle(s)]
    $('progress').innerHTML=icon('star',16)+(s.phase==='complete'?'18 machines in sync':'6 modules installed')
  }
  $('drive').disabled=shopping
  $('drive').querySelector('span').textContent=hasEnded()?'View machine':'Hold to crank'
  $('shop').innerHTML=s.run?icon('pause',24)+'Pause':icon('wrench',26)+'Upgrades<b id="dot" hidden>!</b>'
  if(!s.run)$('dot').hidden=!(available(s).some(i=>price(s,'part',i)<=s.coins)||tunes.some((t,i)=>s.levels[i]<t[4]&&s.parts.length>=t[3]&&price(s,'tune',i)<=s.coins)||s.parts.length===count)
  if(hasEnded())$('shop').innerHTML=icon('star')+(s.phase==='ascend'?'Ascend':'Results')
  hints()
  hud()
}
function hints(){
  const hint=$('hint'),r=s.run
  hint.hidden=false
  if(hasEnded())hint.hidden=true
  else if(r?.spark!=null)hint.innerHTML=icon('bolt')+'Tap the spark!'
  else if(r?.boost>0)hint.innerHTML=icon('fast')+'Overdrive ×'+r.combo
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
function down(e){
  if(modal.open||s.phase==='shop'||compressing)return
  if(hasEnded())return journey(s.phase==='complete'?2:1)
  if(e.button!==0)return
  e.preventDefault()
  enable()
  const pt=pointer(e)
  if(e.currentTarget===$('assembly')&&s.run?.spark!=null&&pt.spark){
    const target=s.run.spark
    const amount=hit(s,a)
    chain(s,target,amount,a.links)
    fx('spark')
    frame(s);hints()
    return
  }
  if(held)return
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
  if(modal.open||$('bench').open||s.phase==='shop'||e.repeat)return
  if(e.key==='Escape')return settings()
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
  if(!modal.open&&s.run&&!document.hidden){
    const r=s.run,was=r.spark,boost=r.boost
    // A slow frame should not lengthen a run. Integrate in short steps so
    // the crank still accelerates smoothly when the browser skips frames.
    const steps=Math.max(1,Math.ceil(dt/.05))
    for(let i=0;i<steps;i++){
      drag*=Math.exp(-dt/steps*4)
      earned+=step(s,a,dt/steps,held?1+drag:0)
    }
    if(was!==r.spark||(boost>0&&!r.boost))hints()
    if(earned&&time-lastTick>150){
      payout(s,earned);fx('tick');lastTick=time;earned=0
    }
    frame(s);hud()
    if(!r.left)endRun()
    if(time-saveTime>1000){save();saveTime=time}
  }
  requestAnimationFrame(loop)
}
function endRun(){
  finish(s);release();drag=0;earned=0;tab='part'
  fx('finish');workshop()
}
function workshop(){
  if(compressing)return
  if(hasEnded())return s.phase==='complete'?journey(2):compress()
  if(s.run)return settings()
  s.phase='shop'
  $('rows').scrollTop=0
  refresh();frame(s);list();save()
}
function list(){
  $('purse').innerHTML=icon('coin',25)+fmt(s.coins)
  $('result').innerHTML=s.last?'Last run '+icon('coin',19)+'+'+fmt(s.last.earned)+' · '+s.last.turns+' turns · '+s.last.hits+' sparks':'Earn coins by turning the crank.'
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
    for(const id of available(s)) {
      const type=partType(id)
      const extra={special0:' · +8% drive speed',special1:' · +15% yield',special2:' · +1s stamina',special3:' · +1 chain link'}
      const info=id===2?' · Unlock sparks':(extra[type]||'')
      const view=svg('-105 -105 210 210',device(type,chapter(s),id)).replace('<svg ','<svg width="46" height="46" ')
      const lane=id>=3&&id<count-1?'<small> / Line '+('ABC'[id%3])+'</small>':''
      body+=option(id,view,partName(s,id)+lane,'+24.5% coins per turn'+info)
    }
    if(s.parts.length===count)body='<h3>All parts installed!</h3><p class="tip">Compress this build into a permanent module for '+greatNames[cycle(s)]+'.</p>'
    else body+='<p class="tip">'+(s.parts.length<3?'Build a drive gear and belt pulley to unlock three upgrade lines.':'Each line opens its next part. Complete all three to fit the crown wheel.')+'</p>'
  } else {
    const open=tunes.map((_,i)=>i).filter(i=>s.parts.length>=tunes[i][3]&&s.levels[i]<tunes[i][4])
    open.sort((i,j)=>price(s,tab,i)-price(s,tab,j))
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
  const button=e.target.closest('[data-buy]')
  if(!button)return
  const id=+button.dataset.buy
  if(tab==='part'&&s.manual){
    openBench(s,'install',id,()=>installed(id))
  } else if(buy(s,tab,id)) installed(tab==='part'?id:null)
}
function installed(id){
  enable();fx('buy')
  if(id!==null)draw(s,id)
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
function leaveShop(){s.phase='ready';refresh();save()}
$('exit').onclick=leaveShop
$('next').onclick=()=>{
  if(s.parts.length===count)return compress()
  leaveShop()
  if(a.auto)run()
}
$('shop').onclick=workshop
$('blueprint').onclick=()=>journey(s.phase==='complete'?2:hasEnded()?1:0)
$('settings').onclick=settings
function toggleSound(){
  s.sound=!s.sound;enable();fx('buy');refresh();save()
}
$('sound').onclick=toggleSound
$('close').onclick=()=>modal.close()
function show(body){
  release()
  $('content').innerHTML=body
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function settings(){
  show('<h2>'+(s.run?'Paused':'Settings')+'</h2>'+
    '<button id="map" class="row">'+icon('gear')+'<span>Machine map</span>'+icon('play',16)+'</button>'+
    '<button id="audio" class="row">'+icon(s.sound?'sound':'mute')+'<span>Sound</span>'+(s.sound?'On':'Off')+'</button>'+
    '<button id="motion" class="row">'+icon('spark')+'<span>Reduced effects</span>'+(s.reduced?'On':'Off')+'</button>'+
    '<p>Hold the crank for steady turns or drag in circles for more power. Tap glowing bolts to start a chain reaction.</p>'+
    '<p>Spend coins between runs. Fit all '+count+' parts to compress a machine. Six modules make a big machine. Ascend three to complete the universal machine.</p>'+
    '<p class="summary">'+s.rounds+' runs · '+fmt(s.turns)+' turns · '+fmt(s.total)+' coins<br>'+(saveWarning?'Saving unavailable':'Saved on this device')+'</p>'+
    (s.run?'<button class="row" id="stop">End run &amp; bank coins</button>':'')+
    '<button class="big red" id="resume">'+(s.run?'Resume':'Back')+'</button>')
  $('map').onclick=()=>journey(0)
  $('audio').onclick=()=>{toggleSound();settings()}
  $('motion').onclick=()=>{s.reduced=!s.reduced;refresh();settings();save()}
  $('resume').onclick=()=>modal.close()
  if(s.run)$('stop').onclick=()=>{modal.close();endRun()}
}
function journey(scale){
  const done=s.phase==='complete', big=Math.min(cycle(s),2)
  let body='<h2>'+(done?'The Perfect Machine':'Machine map')+'</h2><div class="scale">'+['Small','Big','Universal'].map((name,i)=>'<button data-scale="'+i+'" class="'+(i===scale?'selected':'')+'">'+name+'</button>').join('')+'</div>'
  if(scale===0){
    body+='<h3>'+plans[chapter(s)][0]+'</h3><p>'+effects[chapter(s)]+'</p>'
    if(condition(s)>=0)body+='<p class="summary">'+conditions[condition(s)]+'</p>'
    body+='<p>'+s.parts.length+' / '+count+' parts · '+a.duration.toFixed(1)+'s stamina<br>'+(a.power<1000?Number(a.power.toFixed(2)):fmt(a.power))+' coins / turn · '+Math.round(a.auto*60)+' auto RPM</p><p>Tap sparks to trigger up to '+a.links+' links. Consecutive hits boost the next chain.</p>'
  } else {
    const universal=scale===2
    body+='<h3>'+(universal?'Universal machine':greatNames[big])+'</h3><div id="diagram">'+overview(s,universal)+'</div>'
    const collection=universal?s.universe:s.cores
    body+='<div class="track-list">'+(universal?greatNames:plans.map(p=>p[0])).map((name,i)=>{
      const filled=i<collection.length
      return '<div class="'+(i===collection.length?'now':'')+'">'+icon(filled?'check':'gear',17)+name+'<span>'+(filled?(universal?ascensions[collection[i].power][0]:relics[collection[i]][0]):i===collection.length?'Building':'Locked')+'</span></div>'
    }).join('')+'</div>'
    const bonuses=[...new Set(collection.map(item=>universal?item.power:item))]
    body+=bonuses.map(id=>'<p class="caption">'+(universal?ascensions:relics)[id][1]+'</p>').join('')
    if(!collection.length)body+='<p class="caption">'+(universal?'Ascend three big machines to finish.':'Compress six small machines to ascend.')+'</p>'
  }
  if(s.phase==='ascend')body+='<button id="ascend" class="big red">Ascend '+greatNames[big]+'</button>'
  else if(done)body+='<p class="summary">All 18 machines are in sync. You turned a single crank into a universe.<br>'+s.rounds+' runs · '+fmt(s.turns)+' turns · '+fmt(s.total)+' coins</p>'
  show(body)
  document.querySelectorAll('[data-scale]').forEach(el=>el.onclick=()=>journey(+el.dataset.scale))
  if($('ascend'))$('ascend').onclick=compress
}
function compress(){
  const big=s.phase==='ascend'
  const choices=big?ascensions:relics
  const final=big&&cycle(s)===2
  show('<h2>'+(big?'Ascend':'Compress')+'</h2><h3>'+(big?greatNames[cycle(s)]:plans[chapter(s)][0])+' complete!</h3><p>'+
    (final?'Choose the last power to bring the universal machine to life.':big?'The six modules become one permanent universal part. Choose a power for every future build.':'Choose a module for '+greatNames[cycle(s)]+'. It powers each new small machine until you ascend. Coins and upgrades reset.')+'</p>'+
    choices.map(([name,detail],i)=>'<button class="option" data-choice="'+i+'">'+svg('-63 -63 126 126',core(i)).replace('<svg ','<svg width="53" height="53" ')+'<span class="info"><strong>'+name+'</strong>'+detail+'</span></button>').join(''))
  document.querySelectorAll('[data-choice]').forEach(el=>el.onclick=async()=>{
    if(compressing)return
    compressing=true
    const choice=+el.dataset.choice
    if(big)ascend(s,choice);else nextBuild(s,choice)
    save();enable();fx('compress');modal.close()
    $('workshop').hidden=true
    document.body.classList.remove('shopping')
    if(!s.reduced)await $('machine').animate([{transform:'scale(1)'},{transform:'scale(.08) rotate(360deg)',opacity:.1}],{duration:750,easing:'ease-in'}).finished
    compressing=false;draw(s);refresh()
    journey(big?2:1)
  })
}
window.addEventListener('pagehide',save)
window.addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(s.run&&!modal.open)settings();save()}
})
init()
