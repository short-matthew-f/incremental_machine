import {headOf,heads,colors,drives,styles,orders,fitPlan,fitCombo,canFit,unlocked,secrets} from './refit.js'
import {layoutOf} from './layout.js'
import {stats,cycle,partType,partName,available,price,buy,fmt} from './engine.js'
import {dressed,fitted,svg} from './art.js'
import {trick} from './tricks.js'
import {motion} from './scene.js'
import {viaduct} from './railway.js'
import {enable,sound} from './sound.js'

const $=id=>document.getElementById(id)
const model=code=>svg('-100 -100 200 200',fitted(code))
const pct=(a,b)=>Math.round(100*(b/a-1))
const sign=n=>(n>0?'+':'')+n+'%'
const same=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(i=>a[i]===b[i])
export const title=mode=>styles[mode]?.[0]||'Original'
export function highlight(report){
  if(!report||report.mode<0||report.count==null)return ''
  const unit=['sprint','payout','full chain'][report.mode]
  return report.count+' '+(report.mode===1?'press ':'')+unit+(report.count===1?'':'s')
}
const name=(s,i)=>partName({...s,kits:{}},i)
const rigName=i=>['Speed','Coins','Sparks'][i]
const lock=(s,i)=>unlocked(s,i)?'':i<6?drives[i][2]+' parts':orders[i-6][0]
const variant=(i,value)=>'<option value="'+i+'">'+value+'</option>'
const overview=(rig)=>{
  const {mode}=rig
  if(mode<0)return 'Original fittings · No added power'
  return title(mode)+' · '+rig.unique+(rig.unique===1?' pair · ':' pairs · ')+rig.combos.length+(rig.combos.length===1?' combo':' combos')
}
export function openEngineering(s,commit){
  const box=$('engineering'),pane=$('engPane'),nav=$('engNav'),base=$('engBase')
  if(box.open||s.phase!=='shop'||s.parts.length<6)return
  const before=stats(s),original=s.kits,layout=layoutOf(s),ids=s.parts.filter(canFit)
  const choices=styles.map((_,i)=>fitPlan(layout,i))
  const next=available(s).find(canFit)
  const cost=next?price(s,'part',next):0
  let recentRecipe=-1,page=0,focus=ids.at(-1),kits={...original},added=false,history=[],draft,after,raf,spin
  function calculate(){
    draft={...s,parts:s.parts.slice(),kits,patterns:s.patterns.slice(),lab:{...s.lab}}
    if(added)buy(draft,'part',next)
    after=stats(draft)
  }
  const tabs=['Plans','Sockets','Combos','Orders']
  function plans(){
    const report=s.report
    let html='<p class="lead">Try a different way to play. Pick a plan or build your own in Sockets.</p>'
    for(let i=0;i<3;i++){
      const cfg=choices[i]
      html+='<button data-plan="'+i+'" style="--paint:'+colors[i]+'" aria-pressed="'+(same(kits,cfg)&&!added)+'"><span class="planArt">'+
        Object.values(cfg).map(model).join('')+'</span><span><b>'+styles[i][0]+'</b>'+styles[i][1]+'</span></button>'
    }
    html+='<div class="planOptions">'+(s.spare?'<button data-act="previous">Previous build</button>':'')+'<button data-act="stock">Restore originals</button></div>'
    if(report)html+='<article><b>Last run · '+title(report.mode)+(highlight(report)?' · '+highlight(report):'')+'</b><br>'+fmt(report.earned)+' coins · '+Math.round(report.peak*60)+' peak RPM · '+report.links+' links'+
      (report.choice?'<br>'+styles[report.mode][report.choice===1?4:5]:'')+'</article>'
    return html+'<p>A plan replaces your custom tools with three new ones. Your layout and upgrades stay. You can switch back after a run.</p>'
  }
  function sockets(){
    const code=kits[focus],tool=code==null?-1:headOf(code),selected=code==null?0:code%10
    const n=after.net.nodes[focus]
    const timed=trick(focus,after.ch,after.net)
    const near=Object.values(after.net.nodes).filter(q=>canFit(q.id)&&Math.abs(n.x-q.x)+Math.abs(n.y-q.y)===1)
    let html='<div class="socketBar"><select id="socketPick" aria-label="Socket">'+draft.parts.filter(canFit).map(i=>variant(i,'#'+i+' · '+partName(draft,i))).join('')+'</select>'+
      (next&&!added?'<button data-act="new" '+(s.coins<cost?'disabled':'')+'>+ Part · '+fmt(cost)+'</button>':'')+'</div>'
    if(added)html+='<p>New socket #'+next+' · Auto placement · '+fmt(cost)+' coins on install. <button data-act="remove">Cancel part</button></p>'
    html+='<article id="toolReadout">'+svg('-100 -100 200 200',dressed(partType(focus,after.ch,Math.min(cycle(draft),2)),after.ch,focus,draft))+'<div><b>'+(code==null?'Original · '+name(draft,focus):partName(draft,focus))+'</b><br>'+
      (code==null?'Choose a tool below.':heads[tool][4]+' · '+rigName(heads[tool][2]))+'<br>×'+Math.abs(n.ratio)+' speed · ×'+n.torque+' torque<br>✦ '+timed.label+'</div></article>'
    if(near.length)html+='<div class="nearby">Beside '+near.map(q=>'<button data-id="'+q.id+'">#'+q.id+' '+partName(draft,q.id)+'</button>').join(' ')+'</div>'
    html+='<div class="socketBar"><select id="drivePick" aria-label="Drive" '+(code==null?'disabled':'')+'>'+drives.map(([label,effect],i)=>'<option value="'+i+'" '+(lock(s,i)?'disabled':'')+'>'+label+' · '+(lock(s,i)||effect)+'</option>').join('')+'</select><button data-act="clear">Original</button></div>'
    if(code!=null)html+='<small>'+after.rig.tally[selected]+' fitted · '+(after.rig.tally[selected]>4?'Only four drive bonuses count.':'Drive bonus stacks up to four times.')+'</small>'
    for(let k=0;k<3;k++){
      html+='<h3>'+rigName(k)+'</h3><div class="toolbox">'
      heads.forEach(([label,,family],i)=>{
        if(k===family)html+='<button data-head="'+i+'" aria-pressed="'+(tool===i)+'">'+model(i*10+(tool<0?k:selected))+label+'</button>'
      })
      html+='</div>'
    }
    return html+'<p>Mix 20 tools with 10 drives. Tools change shaft behavior and tricks. The frame keeps its upgrade and blueprint bonuses. The crank, first gear, first pulley and crown stay fixed. Most tools of one family set the play style. Ties favor speed, then coins.</p>'
  }
  function recipeList(){
    const rig=after.rig
    const bonus=rig.points.map((n,i)=>'+'+Math.min(10,n)*[3,4,6][i]+'% '+rigName(i).toLowerCase()).join(' · ')
    let html='<article><b>'+rig.unique+' unique pairs</b><br>'+bonus+'</article><p>Refitted tools sharing an edge combine. Each distinct pairing boosts both families once, up to 10 contributions per family. These special recipes add extra effects.</p>'
    const recipes=secrets.map((_,i)=>i).sort((i,j)=>Number(rig.combos.includes(j))-Number(rig.combos.includes(i)))
    for(const i of recipes){
      const [a,b,label,desc,c]=secrets[i],on=rig.combos.includes(i)
      const parts=[a,b,c].filter(v=>v!=null)
      const ready=on||fitCombo(layoutOf(draft),kits,i)
      html+='<button data-pair="'+i+'" '+(on||!ready?'disabled':'')+' class="recipe '+(on?'linked':'')+'"><span class="planArt">'+parts.map(h=>model(10*h+heads[h][2])).join('')+'</span><span><b>'+label+'</b><small>'+parts.map(h=>heads[h][0]).join(' + ')+'</small>'+desc+'</span><em>'+(on?'✓':ready?'Fit':'Need space')+'</em></button>'
    }
    return html+'<p>Fit previews a recipe using nearby sockets. If you need space, use Inspect &amp; move to put two or three adjustable parts next to each other.</p>'
  }
  function goals(){
    const report=s.report
    const rec=report?[report.held?'Crank used':report.turns+' turns',report.crits+' critical turns',report.links+' links',Math.floor(s.route)+'%']:[]
    return '<div id="routeArt">'+viaduct(s.route)+'<b>Summit railway · '+Math.floor(s.route)+'%</b></div>'+
      '<p>Your machine lays track as it turns. Sparks and bonus pay speed up construction. Finish the bridge before compression to keep the Wild drive.</p>'+
      orders.map(([name,goal],i)=>'<article class="order '+(s.patents.includes(i)?'linked':'')+'"><b>'+name+'</b><strong>'+drives[i+6][0]+' drive</strong><br>'+goal+'<small>'+(s.patents.includes(i)?'✓ Permanent · '+drives[i+6][1]:(rec[i]?'Last run · '+rec[i]+' · ':'')+drives[i+6][1])+'</small></article>').join('')+
      '<p>Orders complete automatically. Choose their drives in Sockets. Each machine builds a new railway. Unlocked drives stay through every reset.</p>'
  }
  function paint(top=false){
    const pos=top?0:pane.scrollTop
    calculate()
    const {mode,combos}=after.rig
    nav.innerHTML=tabs.map((t,i)=>'<button aria-pressed="'+(page===i)+'" data-pane="'+i+'">'+t+'</button>').join('')
    pane.innerHTML=[plans,sockets,recipeList,goals][page]()
    if(page===1){
      $('socketPick').value=focus
      $('drivePick').value=kits[focus]==null?0:kits[focus]%10
    }
    const changed=added||!same(kits,original)
    const changes=[['Hand', 'manual'],['Turn','power'],['Spark','spark']].map(([label,k])=>label+' '+sign(pct(before[k],after[k])))
    const metrics=changed?changes.join(' · '):mode>=0?styles[mode][1]:'Pick a plan to preview its effects'
    const newly=combos.filter(i=>!before.rig.combos.includes(i))
    if(newly.includes(recentRecipe))newly.unshift(...newly.splice(newly.indexOf(recentRecipe),1))
    const lost=before.rig.combos.filter(i=>!combos.includes(i))
    const names=list=>secrets[list[0]][2]+(list.length>1?' +'+(list.length-1):'')
    const effect=newly.length?'✦ '+names(newly):''
    base.innerHTML='<b>'+overview(after.rig)+'</b><div>'+metrics+'</div>'+
      (newly.length||lost.length?'<small>'+effect+(lost.length?' Lose '+names(lost):'')+'</small>':'')+
      (mode>=0?'<small>On compression · '+styles[mode][2]+' in future machines</small>':'')+
      '<div class="engActions"><button data-act="undo" '+(history.length?'':'disabled')+'>Undo</button><button class="big red" data-act="apply">'+(changed?added?'Install · '+fmt(cost):'Apply free':'Back to workshop')+'</button></div>'
    pane.scrollTop=pos
    const preview=$('toolReadout')||pane.querySelector('[data-plan][aria-pressed="true"]')
    spin=preview&&!s.reduced?motion(preview):null
  }
  function edit(config,add=added,recipe=-1){
    recentRecipe=recipe
    history.push({kits,focus,added})
    kits=config;added=add
    if(!added&&focus===next)focus=ids.at(-1)
    enable();sound('tick',s.sound)
    paint()
  }
  box.onchange=e=>{
    if(e.target.id==='socketPick'){focus=+e.target.value;paint(true)}
    if(e.target.id==='drivePick'&&kits[focus]!=null&&unlocked(s,+e.target.value))edit({...kits,[focus]:headOf(kits[focus])*10+(+e.target.value)})
  }
  box.onclick=e=>{
    const button=e.target.closest('button')
    if(!button||button.disabled)return
    const d=button.dataset
    if(button.id==='shut')return box.close()
    if(d.pane!=null){page=+d.pane;paint(true);return}
    if(d.plan!=null)return edit(choices[+d.plan],false)
    if(d.head!=null){
      edit({...kits,[focus]:10*(+d.head)+(kits[focus]==null?heads[+d.head][2]:kits[focus]%10)})
      pane.scrollTop=0
      return
    }
    if(d.id!=null){focus=+d.id;paint(true);return}
    if(d.pair!=null){
      const cfg=fitCombo(layoutOf(draft),kits,+d.pair)
      if(cfg){edit(cfg,added,+d.pair);pane.scrollTop=0}
      return
    }
    switch(d.act){
      case 'previous':return edit({...s.spare},false)
      case 'stock':return edit({},false)
      case 'new':focus=next;edit({...kits},true);pane.scrollTop=0;break
      case 'remove':{const copy={...kits};delete copy[next];edit(copy,false);break}
      case 'clear':{const copy={...kits};delete copy[focus];edit(copy);break}
      case 'undo':{
        const old=history.pop()
        kits=old.kits;added=old.added;focus=added||old.focus!==next?old.focus:ids.at(-1)
        paint();break
      }
      case 'apply':
        box.close()
        if(added||!same(kits,original))commit(kits,added?next:null)
    }
  }
  let last=0
  function animate(time){
    if(!box.open)return
    if(spin&&time-last>32){spin(time*.00028,.6);last=time}
    raf=requestAnimationFrame(animate)
  }
  box.onclose=()=>{cancelAnimationFrame(raf);box.onclick=box.onchange=null;pane.replaceChildren()}
  box.showModal();paint(true)
  if(!s.reduced)raf=requestAnimationFrame(animate)
}
