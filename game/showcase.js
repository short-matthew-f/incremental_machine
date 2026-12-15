import {trick} from './tricks.js'
import {partOffer} from './guide.js'
import {chapter,partName,partType,stats,available} from './engine.js'
import {dressed,icon,ink,svg} from './art.js'
import {motion} from './scene.js'
import {enable,playTrick} from './sound.js'

const $=id=>document.getElementById(id)
const tau=2*Math.PI
const star='<path d="M0 -21L6 -6L21 0L6 6L0 21L-6 6L-21 0L-6 -6Z"/>'
const coin='<circle r="19" fill="#ffbe29"/><circle r="13" fill="#e97d29" stroke-width="2"/><path fill="#fff995" stroke="none" d="M0 -10L7 0L0 10L-7 0Z"/>'
const cloud='<path d="M-15 9Q-32 0 -18 -10Q-14 -27 2 -20Q19 -24 19 -8Q34 5 15 10Z" fill="#fffdeb"/>'
const nut='<path fill="#e2f0ed" fill-rule="evenodd" d="M0 -19L17 -9V9L0 19L-17 9V-9ZM0 -7a7 7 0 1 0 .01 0Z"/>'
const screw='<path fill="#ccdbe4" d="M-8 -12H8V14L0 24L-8 14Z"/><path d="M-8 7L8 1M-8 15L8 9"/><rect x="-15" y="-22" width="30" height="14" rx="4" fill="#ffcd50"/>'
const accents={
  smash:['#ff8647',coin],bounce:['#ffe472',coin],rain:['#8bfcff','<path d="M0 -24Q-30 13 0 18Q30 13 0 -24Z"/><circle r="5" cx="-5" fill="white" stroke="none"/>'],
  music:['#ffafeb','<path d="M-5 6V-21L14 -15V-5L2 -9V10Q-1 24 -16 17Q-24 10 -13 5Z"/>'],
  zip:['#86faff','<path d="M2 -26L-16 3H-3L-7 26L17 -6H5L12 -26Z"/>'],
  float:['#a0f6fa','<circle r="18" fill-opacity=".75"/><path d="M-12 -3Q-11 -11 -2 -12" fill="none" stroke="white"/>'],
  rewind:['#c3a4ff','<path d="M-22 0L0 -17V-4L19 -17V17L0 4V17Z"/>'],
  orbit:['#ffdb71',star],twins:['#92f5fe',star],vortex:['#d3a3ff',star],prism:['#ffa6f3',star],
  ribbon:['#6affce','<path d="M-22 -12H6V-20L25 0L6 20V12H-22L-12 0Z"/>'],
  steam:['#ffeecc',cloud],spring:['#c4ff79',star],cyclone:['#74fff0',cloud],
  magnet:['#ff7356','<rect x="-8" y="-20" width="16" height="39" rx="5"/><path d="M-8 -6H8V19H-8Z" fill="#7dfaff"/>'],
  crown:['#fff397','<path d="M-22 -15L-9 -6L0 -21L9 -6L22 -15L17 14H-17Z"/>']
}
const rainbow=['#ff9265','#ffe05c','#93ef8c','#6ce2ff','#ae9aff','#ff94dc']
const layer='[data-trick-flare]'
// Animate in axle space so the same effect follows a moved part, from a
// single gear on a phone through to a zoomed specimen in the parts viewer.
export function perform(surface,info,reduced=false){
  surface.querySelector(layer)?.remove()
  const mount=surface.querySelector('[data-axle="'+info.id+'"]')
  if(!mount||reduced)return
  const host=document.createElementNS(surface.namespaceURI,'g')
  host.setAttribute('transform',mount.getAttribute('transform')||'')
  host.setAttribute('data-trick-flare',info.art)
  host.setAttribute('pointer-events','none')
  host.setAttribute('stroke-width',4)
  const {art}=info,[color,shape]=accents[art]
  const tool=mount.querySelector('[data-tool]')
  // Recoil and wind-up are on a wrapper, leaving the actual shaft angle
  // and spark hit target untouched. The clock visibly runs backwards.
  const actions={
    smash:['translateY(-19px)','translateY(8px)','translateY(-4px)'],
    spring:['scale(1.1,.7)','scale(.85,1.28)','scale(1.05,.89)'],
    rewind:['rotate(-30deg)','rotate(-265deg)','rotate(-345deg)'],
    float:['translateY(-13px) rotate(-6deg)','translateY(-18px)','translateY(-9px) rotate(6deg)'],
    vortex:['scale(1.09)','scale(.55)','scale(1.12)'],
    cyclone:['rotate(-30deg)','rotate(155deg)','rotate(325deg)'],
    ribbon:['rotate(-12deg)','rotate(135deg)','rotate(285deg)'],
    zip:['translateX(-6px)','translateX(6px)','translateX(-3px)']
  }
  if(actions[art])tool.animate(['none',...actions[art],['cyclone','ribbon'].includes(art)?'rotate(360deg)':art==='rewind'?'rotate(-360deg)':'none'].map(transform=>({transform})),{duration:art==='zip'?180:art==='smash'?520:1260,iterations:art==='zip'?3:1})
  const parent=surface.querySelector('[data-axle="'+info.parent+'"]')
  const link=parent&&[parent,mount].map(el=>el.transform.baseVal.getItem(0).matrix)
  const dx=link?link[0].e-link[1].e:0,dy=link?link[0].f-link[1].f:0
  const n=art==='twins'?2:art==='bounce'?3:art==='steam'||art==='zip'?5:8
  const cap=surface.id==='machine'&&document.body.classList.contains('dense')?1.38:1
  host.innerHTML='<circle stroke="'+ink+'" r="85" fill="none" stroke-width="12"/><circle r="85" stroke="'+color+'" fill="none" stroke-width="7"/>'+
    Array.from({length:n},(_,i)=>'<g fill="'+(art==='prism'?rainbow[i%6]:color)+'">'+(art==='cyclone'&&info.id===3?(i%2?nut:screw):info.key==='cash'&&art==='rain'?coin:shape)+'</g>').join('')
  const orbs=[...host.children].slice(2)
  if(art==='twins'){
    for(const el of orbs){
      const clone=mount.querySelector('[data-tool]').cloneNode(true)
      clone.removeAttribute('data-tool')
      el.replaceChildren(clone)
    }
  }
  surface.append(host)
  const time=performance.now()
  function animate(now){
    if(!host.isConnected)return
    const t=(now-time)/1420
    if(t>=1||document.body.classList.contains('reduced')){host.remove();return}
    for(const el of [host.firstElementChild,host.children[1]]){
      el.setAttribute('r',65+76*Math.min(1,t*2))
      el.setAttribute('opacity',Math.max(0,1-t*2))
    }
    for(let i=0;i<n;i++){
      const f=Math.max(0,Math.min(1,(t-i*.18/n)*1.24))
      const lift=Math.sin(Math.PI*f),angle=tau*i/n
      let a=angle+f,r=56+72*lift,x=0,y=0,rotation=0,scale=1
      switch(art){
        case 'bounce':
          if(link&&info.id===1){
            x=dx*lift+dy*.39*Math.sin(tau*f)
            y=dy*lift-dx*.39*Math.sin(tau*f)
          }else{x=(i-1)*75*lift;y=-55-91*Math.abs(Math.sin(tau*f))*(1-f)+46*f}
          rotation=720*f;break
        case 'smash':x=(i%2?1:-1)*(30+108*f);y=34-(45+i*12)*lift+42*f;rotation=365*f;break
        case 'rain':x=(i-3.5)*31;y=210*f*f-124;rotation=info.key==='cash'?i*80+300*f:0;break
        case 'float':case 'music':case 'steam':
          x=(i%2?1:-1)*(72+35*Math.sin(f*7+i));y=60-220*f
          rotation=20*Math.sin(7*f+i);scale=art==='steam'?.5+f*1.4:1;break
        case 'twins':x=(i?1:-1)*108*lift;y=-38*lift;rotation=(i?1:-1)*360*f;scale=.62;break
        case 'cyclone':rotation=info.id===3?f*620:0;x=Math.sin(angle+tau*1.7*f)*(68+59*f);y=80-205*f+17*Math.cos(angle);scale=.5+.55*f;break
        case 'spring':x=(i-3.5)*28;y=-26-101*Math.abs(Math.sin((2+Math.floor(i/3))*Math.PI*f));break
        case 'magnet':case 'vortex':a=angle+tau*f;r=138*(1-f)+20;rotation=f*540;break
        case 'rewind':a=angle-tau*f;rotation=a*360/tau+90;break
        case 'orbit':a=angle+tau*f;r=109;scale=1+.25*Math.sin(a);break
        case 'ribbon':
          if(link){
            const q=tau*f+angle
            const pos=.5+.73*Math.cos(q),side=.34*Math.sin(q)
            x=dx*pos-dy*side;y=dy*pos+dx*side
            rotation=(Math.atan2(dy,dx)+Math.atan2(.34*Math.cos(q),-.73*Math.sin(q)))*360/tau
            scale=.66
          }else{a=angle+tau*f;rotation=a*360/tau+90;r=94;scale=.78}
          break
        case 'prism':case 'zip':case 'crown':r=58+89*f;a=angle+.5*f;rotation=angle*360/tau;break
      }
      if(x===0&&y===0){x=Math.cos(a)*r;y=Math.sin(a)*r}
      const el=orbs[i]
      el.setAttribute('transform','translate('+x*cap+' '+y*cap+') rotate('+rotation+') scale('+Math.max(.001,Math.min(1,lift*3)*scale*cap)+')')
      el.setAttribute('opacity',Math.min(1,4*lift))
    }
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
}

// This viewer only turns a model. It doesn't advance the run or pay coins.
export function openTricks(s,net,id=s.parts.at(-1)){
  const book=$('trickBook'),select=$('pickTrick'),specimen=$('specimenWindow')
  const installed=s.parts.slice(1).reverse()
  const offers=s.phase==='shop'&&!$('bench').open?available(s):[]
  const ids=installed.concat(offers)
  if(!ids.length)return
  const ch=chapter(s)
  const options=list=>list.map(i=>'<option value="'+i+'">'+partName(s,i)+'</option>').join('')
  select.innerHTML=offers.length?'<optgroup label="Installed">'+options(installed)+'</optgroup><optgroup label="Up next">'+options(offers)+'</optgroup>':options(ids)
  let raf
  function choose(next){
    cancelAnimationFrame(raf)
    id=next;select.value=id
    const preview=offers.includes(id)
    const layout=preview?partOffer(s,id,stats(s)).after.net:net
    const info=trick(id,ch,layout)
    $('bookHeading').textContent=preview?'Up next':'Part tricks'
    $('trickTitle').textContent=info.title
    $('trickPower').textContent=info.label
    $('trickDetail').textContent=info.detail||(preview?'Preview with automatic placement. No coins spent.':'The latest part goes first. Others take turns while the machine spins.')
    $('trickNumber').textContent=(ids.indexOf(id)+1)+' / '+ids.length
    specimen.innerHTML=svg('-168 -158 336 316','<g data-axle="'+id+'" transform="translate(0 0)" data-ratio="'+layout.nodes[id].ratio+'"><g data-tool="">'+dressed(partType(id,ch,s.universe.length),ch,id,s)+'</g></g>')
    const surface=specimen.firstElementChild,spin=motion(surface)
    const start=performance.now()
    function run(now){
      if(!book.open)return
      spin((now-start)*.0006,.6)
      raf=requestAnimationFrame(run)
    }
    spin(0,0)
    if(!s.reduced)raf=requestAnimationFrame(run)
    const replay=()=>{
      enable();playTrick(info.art,s.sound)
      perform(surface,info,s.reduced)
    }
    $('replayTrick').onclick=replay
    replay()
  }
  $('prevTrick').disabled=$('nextTrick').disabled=ids.length===1
  $('prevTrick').onclick=()=>choose(ids[(ids.indexOf(id)+ids.length-1)%ids.length])
  $('nextTrick').onclick=()=>choose(ids[(ids.indexOf(id)+1)%ids.length])
  select.onchange=()=>choose(+select.value)
  $('leaveTricks').onclick=()=>book.close()
  book.onclose=()=>{cancelAnimationFrame(raf);specimen.replaceChildren()}
  $('replayTrick').innerHTML=icon(s.reduced?'sound':'rotate',21)+(s.reduced?'Hear trick':'Replay trick')
  book.showModal()
  choose(id)
}
