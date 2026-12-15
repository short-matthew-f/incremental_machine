import {chapter,partType,partName,stats} from './engine.js'
import {layoutOf,relocate} from './layout.js'
import {network,roles} from './drive.js'
import {dressed,helper,icon,svg,instrument} from './art.js'
import {motion} from './scene.js'
import {driven,percent,layoutChange} from './guide.js'
import {resources} from './flow.js'
import {school,studies,studyLock,study,workers,hire,forms,formGate,depth,nextForms,evolve,strip,configure,entries,generation} from './invention.js'
import {enable,sound} from './sound.js'
const $=id=>document.getElementById(id)
const panes=['Research','Evolve','Crew','Flow','Journal']
const icons=['spark','wrench','hand','bolt','star']
const off=flag=>flag?' disabled':''
const art=body=>svg('-115 -115 230 230',body.replace(/id="(arm|knob)"/g,''))
const button=(title,action,disabled=false)=>'<button class="labAction" data-act="'+action+'"'+off(disabled)+'>'+title+'</button>'
const ratio=n=>'×'+Math.abs(n.ratio)+' speed · ×'+n.torque+' torque'
function inspection(s,net){
  const layout=layoutOf(s),ch=chapter(s),type=p=>partType(p.id,ch,generation(s))
  const value=n=>n.yieldBonus*100+n.charge*2+n.pairs+n.coast
  let best=value(net),move
  for(const p of layout.slice(1)){
    if(net.nodes[p.id].group!==3)continue
    for(const q of layout.slice(1)){
      const next=relocate(layout,p.id,q)
      if(!next)continue
      const test=network(next,type,ch,s)
      if(value(test)>best+.001){
        best=value(test)
        move='Try swapping '+partName(s,p.id)+' and '+partName(s,q.id)+'. '+(test.yieldBonus>net.yieldBonus?'Yield rises to +'+Math.round(test.yieldBonus*100)+'%.':test.charge>net.charge?'Charge rises to '+test.charge+'.':'The drive gains coast or links.')
      }
    }
  }
  return move||'No simple press swap would help. Pair a weight with a press or a generator with storage.'
}
export function openLab(s,save,initial=0){
  const box=$('lab'),panel=$('labPanel'),bar=$('labAction'),l=s.lab
  if(box.open)return
  let page=initial,id=s.parts.find(i=>i&&nextForms(s.mods[i]||0).length)||0,focus=studies.find(n=>!studyLock(s,n.id))?.id??0
  let animate,raf,last=0,angle=0
  const editable=s.phase==='shop'
  const type=i=>partType(i,chapter(s),generation(s))
  const renderPart=(i,b=s)=>art(dressed(type(i),chapter(s),i,b))
  function wallet(){
    $('insight').textContent=l.insight+' insight'
    $('rivets').textContent=s.rivets+' rivets'
  }
  function selectStudy(i,center=false){
    focus=i
    const n=studies[i],lock=studyLock(s,i)
    $('schoolPick').value=n.branch
    const pin=$('node'+i)
    panel.querySelector('.picked')?.classList.remove('picked')
    pin.classList.add('picked')
    if(center){
      const r=pin.getBoundingClientRect(),p=panel.getBoundingClientRect()
      panel.scrollLeft+=r.left-p.left-p.width/2+r.width/2
      panel.scrollTop+=r.top-p.top-p.height/2+r.height/2
    }
    bar.innerHTML='<div><b>'+n.title+'</b><small>'+n.effect+' · '+school[n.branch][0]+'</small></div>'+
      button(lock||n.cost+' insight','study',!!lock||!editable||l.insight<n.cost)
    if(!lock&&!editable)bar.querySelector('button').textContent='Between runs'
  }
  const canStudy=n=>!studyLock(s,n.id)&&l.insight>=n.cost
  $('schoolPick').onchange=e=>{
    const branch=studies.filter(n=>n.branch===+e.target.value)
    selectStudy((branch.find(canStudy)||branch.find(n=>!studyLock(s,n.id))||branch[0]).id,true)
  }
  $('nextStudy').onclick=()=>{
    const n=[...studies.slice(focus+1),...studies.slice(0,focus+1)].find(canStudy)
    if(n)selectStudy(n.id,true)
  }
  function tree(){
    $('schoolPick').innerHTML=school.map(([name],i)=>{
      const count=studies.filter(n=>n.branch===i&&canStudy(n)).length
      return '<option value="'+i+'">'+name+(count?' · '+count+' ready':'')+'</option>'
    }).join('')
    $('nextStudy').disabled=!editable||!studies.some(canStudy)
    const has=i=>l.known.includes(i)
    let body=''
    school.forEach(([name,iconName,tint],branch)=>{
      body+='<div class="faculty" style="--tint:'+tint+'"><h3>'+icon(iconName,19)+name+'</h3>'
      for(let t=0;t<9;t++){
        const i=branch*27+t*3
        const node=j=>{
          const n=studies[j],known=has(j),lock=studyLock(s,j)
          const hidden=t>0&&!has(i-3)&&!known
          return '<button id="node'+j+'" data-study="'+j+'" class="pin '+(known?'learned':lock?'locked':'open')+'">'+
            (hidden?'<b>?</b>':icon(known?'check':n.lane===0?n.icon:n.lane===1?'gear':'bolt',17))+
            '<span>'+(hidden?'Sealed':n.lane===0?n.title:n.effect)+'</span></button>'
        }
        body+='<div class="tier">'+node(i)+'<div>'+node(i+1)+node(i+2)+'</div></div>'
      }
      body+='</div>'
    })
    panel.innerHTML='<div class="faculties">'+body+'</div>'
    selectStudy(focus,true)
  }
  function transform(){
    const n=s.mods[id]||0,a=stats(s),current=a.net.nodes[id]
    const children=driven(a.net,id)
    const presses=[...children].filter(i=>a.net.nodes[i].group===3).length
    const generators=[...children].filter(i=>a.net.nodes[i].group===4).length
    const dependents=[presses&&presses+' press'+(presses===1?'':'es'),generators&&generators+' generator'+(generators===1?'':'s')].filter(Boolean)
    const connection=dependents.length?'Drives '+dependents.join(' and ')+'.':children.size?'Drives '+children.size+' more '+(children.size===1?'part.':'parts.'):'End of this branch.'
    const preview=form=>{
      const build={...s,mods:{...s.mods,[id]:form}}
      const after=stats(build)
      const diff=percent(a.power,after.power)
      const changes=layoutChange(a.net,after.net).split(' · ').filter(x=>x&&!x.endsWith('coins'))
      const perks=[diff+' coins/turn',...changes].join(' · ')
      const gate=formGate(form)
      return '<article class="labCard">'+renderPart(id,build)+'<div><b>'+forms[form][0]+'</b><small>'+forms[form][1]+'</small><small>'+ratio(after.net.nodes[id])+'<br>'+perks+'</small></div>'+
        button(s.parts.length<gate?gate+' parts':depth(form)+' rivet'+(form>1?'s':''),'evolve'+form,!editable||s.parts.length<gate||s.rivets<depth(form))+'</article>'
    }
    panel.innerHTML='<div class="pages">'+(s.parts.length<4?'<p><b>Fit four parts to evolve your first mechanism.</b> Spend rivets here between runs. Your journal tracks new discoveries.</p>':'')+'<label class="selector">Installed part<select id="partPick">'+s.parts.map(i=>'<option value="'+i+'" '+(id===i?'selected':'')+'>'+partName(s,i)+' · '+forms[s.mods[i]||0][0]+'</option>').join('')+'</select></label>'+
      '<div id="specimen">'+renderPart(id)+'<div><small>'+roles[current.group]+' · Stage '+depth(n)+'/5</small><h3>'+forms[n][0]+'</h3>'+ratio(current)+'<div class="stagePips">'+[1,2,3,4,5].map(k=>'<i class="'+(depth(n)>=k?'lit':'')+'"></i>').join('')+'</div></div></div>'+
      '<p>'+connection+' Speed charges generators faster. Torque earns more at presses. Strip to get every rivet back.</p>'+
      (nextForms(n).map(preview).join('')||'<p>Fully evolved. This build will be preserved at compression.</p>')+
      (n?button('Strip & recover '+depth(n)*(depth(n)+1)/2+' rivet'+(n>1?'s':''),'strip',!editable):'')+
      '<p>Earn two rivets per installed part and one per run of six seconds or more with a full turn. Rivets reset on compression.</p></div>'
    $('partPick').onchange=e=>{id=+e.target.value;paint()}
    $('specimen').dataset.ratio=current.ratio
    animate=motion($('specimen'))
  }
  function staff(){
    panel.innerHTML='<div class="pages"><p>Clockwork helpers travel with you through every compression and ascension. Train each up to three times.</p>'+
      workers.map(([name,,peak,desc],i)=>{
        const level=l.crew[i],cost=3+3*level
        return '<article class="labCard">'+svg('-66 -62 132 124',helper(i,level||1))+'<div><b>'+name+' · '+level+'/3</b><small>'+desc+'</small></div>'+
          button(level===3?'Max':l.peak<peak?peak+' parts':cost+' insight','hire'+i,!editable||level===3||l.peak<peak||l.insight<cost)+'</article>'+
          (i===4&&level?'<p class="advice">'+inspection(s,stats(s).net)+'</p>':'')
      }).join('')+(l.crew[5]?button('Auto-build '+(l.autoBuild?'on':'off'),'builder',!editable)+'<p>Uses your coins for the next parts in order. Hand placement pauses auto-build.</p>':'')+'</div>'
    animate=motion(panel)
  }
  function plumbing(){
    const a=stats(s),m=s.run?.flow.meters||s.last?.meters||[],world=generation(s)
    const opts=value=>s.parts.map(i=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+partName(s,i)+'</option>').join('')
    panel.innerHTML='<div class="pages"><h3>Power train</h3><p>'+(s.run?'Paused readings':'Last run readings')+' · '+a.pipe.count[3]+' boilers · '+a.pipe.count[4]+' generators. Shorter routes carry more power.</p>'+
      (world?'<div class="tooling"><h3>Second deck</h3><p>Stack a free auxiliary dynamo on any axle. Faster axles give more charge.</p><select id="deckPick"><option value="">No dynamo</option>'+opts(s.stack)+'</select>'+button('Mount','stack',!editable)+'</div>':'')+
      (world===2&&s.parts.length>=3?'<div class="tooling"><h3>Wormhole</h3><p>Join two unconnected shafts for a shortcut and two extra links.</p><select id="sourcePick">'+opts(s.portal[0]??0)+'</select><select id="sinkPick">'+opts(s.portal[1]??s.parts.find(i=>i&&!a.net.nodes[0].edges.includes(i))??s.parts.at(-1))+'</select>'+button('Connect','portal',!editable)+button('Remove','unlink',!editable||!s.portal.length)+'<small id="portError"></small></div>':'')+
      resources.map(([name,pic,desc],i)=>{
        const value=m[i]||0
        const read=i===0?Math.round(value)+' RPM':i===1?'×'+value.toFixed(2):Math.round(value*100)+'%'
        return '<article class="flowCard" style="--tint:'+school[i][2]+'">'+icon(pic,27)+'<div><b>'+name+' · '+read+'</b><progress max="1" value="'+(i===0?value/150:value)+'"></progress><small>'+desc+'</small></div></article>'
      }).join('')+'<p>Steam and electricity can feed the crank. Watch the motor take over when you release it. Add a bellows, water wheel or a gravity drive for steam. A planetary drive generates electricity.</p></div>'
  }
  function journal(){
    const sorted=entries.map((_,i)=>i).sort((a,b)=>l.book.indexOf(b)-l.book.indexOf(a))
    const drawings=['gear','coil','sun','hammer','book','magnet','wheel','bellows','ring','fan','crystal','galaxy','vault','satellite','fork','drum','well','gyroscope','dial','bridge','furnace','portal','beacon','swarm']
    panel.innerHTML='<div class="pages"><h3>Field journal · '+l.book.length+'/'+entries.length+'</h3><p>Each discovery earns one permanent insight. You also earn insight every two runs, at build milestones and at prestige.</p>'+
      sorted.map(i=>{
        const [name,text]=entries[i],known=l.book.includes(i)
        return '<article class="labCard seal '+(known?'':'secret')+'">'+art(instrument(drawings[i],school[i%8][2]))+'<div><b>'+(known?name:'Undiscovered')+'</b><small>'+(known||i<10||i===18?text:'A secret waiting in the machinery')+'</small></div>'+(known?icon('check'):'?')+'</article>'
      }).join('')+'</div>'
    l.seen=l.book.length;save()
  }
  function paint(preserve=false){
    $('labNote').classList.remove('reward')
    const scroll=panel.scrollTop
    animate=null
    wallet()
    $('labTabs').innerHTML=panes.map((p,i)=>'<button data-page="'+i+'" aria-pressed="'+(page===i)+'">'+icon(icons[i],18)+p+(i===4&&page!==4&&l.seen<l.book.length?' ★':'')+'</button>').join('')
    $('labNote').textContent=[
      l.peak<7?'Build 7 parts to begin research. Insight carries over.':l.known.length+'/216 · Pick either bonus to unlock the next row.',
      'Select a mechanism to change its transmission.',
      'Crew unlocks follow your largest build.',
      'Flow follows the shafts, including wormholes.',
      'A permanent record of your inventions.'
    ][page]
    $('researchJump').hidden=page!==0
    bar.hidden=page!==0
    panel.className=page===0?'bluepaper':''
    ;[tree,transform,staff,plumbing,journal][page]()
    if(page!==0)panel.scrollTop=preserve?scroll:0
  }
  let pan=null
  panel.onpointerdown=e=>{
    if(!page&&e.pointerType==='mouse')pan=[e.clientX,e.clientY,panel.scrollLeft,panel.scrollTop]
  }
  panel.onpointermove=e=>{
    if(!pan||!e.buttons)return
    if(Math.hypot(e.clientX-pan[0],e.clientY-pan[1])>5){
      panel.setPointerCapture(e.pointerId)
      panel.scrollLeft=pan[2]+pan[0]-e.clientX
      panel.scrollTop=pan[3]+pan[1]-e.clientY
    }
  }
  panel.onpointerup=()=>pan=null
  box.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled)return
    if(b.id==='labClose'){box.close();return}
    if(b.dataset.page!=null){page=+b.dataset.page;paint();return}
    if(b.dataset.study!=null){selectStudy(+b.dataset.study);return}
    const act=b.dataset.act
    if(!act||!editable)return
    const before=l.book.length
    let changed=false
    if(act==='study')changed=study(s,focus)
    if(act.startsWith('evolve'))changed=evolve(s,id,+act.slice(6))
    if(act.startsWith('hire'))changed=hire(s,+act.slice(4))
    if(act==='strip')changed=strip(s,id)
    if(act==='builder'){l.autoBuild=!l.autoBuild;changed=true}
    if(act==='stack')changed=configure(s,'stack',$('deckPick').value===''?[]:[+$('deckPick').value])
    if(act==='unlink')changed=configure(s,'portal',[])
    if(act==='portal'){
      const src=+$('sourcePick').value,dst=+$('sinkPick').value
      if(src===dst||stats(s).net.nodes[src].edges.includes(dst)){
        $('portError').textContent='Choose two different shafts without a direct link.';return
      }
      changed=configure(s,'portal',[src,dst])
    }
    if(!changed)return
    const left=panel.scrollLeft,top=panel.scrollTop
    save();enable();sound('buy',s.sound)
    paint(true)
    if(!page){panel.scrollLeft=left;panel.scrollTop=top}
    if(l.book.length>before){
      const amount=l.book.length-before
      $('labNote').textContent='★ '+entries[l.book.at(-1)][0]+' · Journal +'+amount+' insight'
      $('labNote').classList.add('reward')
    }
    if(!s.reduced)$(page===0?'node'+focus:page===1?'specimen':'insight').animate([{transform:'scale(.89)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:310})
  }
  function tick(now){
    if(animate&&now-last>42&&!s.reduced){
      angle+=Math.min(.06,(now-last)/1000)*.5
      animate(angle,.5);last=now
    }
    raf=requestAnimationFrame(tick)
  }
  box.onclose=()=>{cancelAnimationFrame(raf);panel.replaceChildren();save(true)}
  box.showModal();paint();raf=requestAnimationFrame(tick)
}
