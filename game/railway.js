import {repeat} from './art.js'
// The train carries the newly built spans to the railhead. The same model
// appears in the order book, where the whole line is visible at once.
const train=`<g stroke="#192e3e" stroke-width="2.5" stroke-linejoin="round">
<rect x="-54" y="-16" width="23" height="14" rx="2" fill="#ffbd47"/>
<path fill="#a3573e" d="M-54 -15v-6l8 3 8-5 6 3v5"/>
<path d="M-30 -10H9L17 -2H-32Z" fill="#b54139"/>
<path d="M-29 -11V-32H-10V-11M0 -21L-3 -32H7L5 -21" fill="#ff6546"/>
<rect x="-31" y="-34" width="23" height="5" rx="2" fill="#f8b141"/>
<rect x="-25" y="-25" width="10" height="9" rx="2" fill="#ffe78e"/>
<rect x="-12" y="-21" width="23" height="12" rx="4" fill="#2bc1b1"/>
<circle cx="10" cy="-16" r="4" fill="#ffed8a"/>
${[-49,-36,-21,-3,9].map(x=>'<circle fill="#ffa73d" cx="'+x+'" cy="-4" r="'+(x===-21?7:4)+'"/>').join('')}
<path stroke="#fff8cd" d="M-21 -4H-3"/>
<g fill="#fff7df" stroke-width="1" opacity=".8"><circle r="4" cy="-40"/><circle r="6" cx="-9" cy="-46"/><circle r="8" cx="-22" cy="-48"/></g></g>`
export function viaduct(n){
  return '<svg viewBox="0 0 440 96" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'+
  '<path fill="#41717a" d="M0 56H58L100 96H0M440 54H412L378 96H440Z"/>'+
  '<path d="M53 58H420" stroke="#2d5565" opacity=".65" stroke-width="4" stroke-dasharray="6 7"/>'+
  repeat(12,i=>'<g data-span="'+i+'" transform="translate('+(54+i*30)+' 60)" stroke="#233e52" stroke-width="2" fill="#468f94" opacity="'+(n*12>=100*(i+1)?1:0)+'"><path d="M0 36V0H30V36H26V24A11 11 0 0 0 4 24V36Z"/><path d="M0 1L15 14L30 1M0 16H30" fill="none" stroke="#ffce69"/></g>')+
  '<path d="M0 58H440" stroke="#142f43" stroke-width="6" pathLength="100" stroke-dasharray="'+(14+n*.86)+' 100" data-track=""/>'+
  '<g data-train="" transform="translate('+(54+n*3.6)+' 53)">'+train+'</g>'+
  '<path d="M421 55V17" stroke="#192e3e" stroke-width="4"/><path fill="'+(n>=100?'#66f2ad':'#ff7256')+'" stroke="#192e3e" stroke-width="2" d="M420 17L393 24L420 31Z"/></svg>'
}
export function renderRail(s,hide){
  const el=document.getElementById('railway')
  el.hidden=hide||s.parts.length<6
  if(el.hidden)return
  if(!el.children.length)el.innerHTML=viaduct(0)
  const n=Math.min(100,s.route+(s.run?.rig?.work||0))
  const stage=Math.floor(n*12/100)
  if(+el.dataset.stage!==stage){
    el.dataset.stage=stage
    el.querySelectorAll('[data-span]').forEach((v,i)=>v.setAttribute('opacity',i<stage?1:0))
  }
  const travel=n<100||!s.run||s.reduced?n:50+50*Math.cos(.65*s.run.time)
  el.querySelector('[data-train]').setAttribute('transform','translate('+(54+travel*3.6)+' 53)')
  el.querySelector('[data-track]').setAttribute('stroke-dasharray',(14+n*.86)+' 100')
}
