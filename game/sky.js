import { repeat } from './art.js'
const cloud=`<path fill="#fff9df" d="M0 60q0-24 33-26q6-35 41-30q26 3 32 31q25-14 40 8q24-4 30 17Z"/><path fill="#e3f5e7" d="M0 60q9-15 37-11q14-31 49-14q12 6 18 14q32-7 38 6h29l7 6Z"/><rect y="64" x="37" width="99" height="4" rx="2" fill="#fffce6"/>`
function town(offset,hue,s) {
  return `<g transform="translate(${offset} 415) scale(${s})" fill="${hue}">`+repeat(34,i=>{
    const h=44+Math.floor(75*Math.sin(i*51)**2)
    return `<g transform="translate(${i*70} ${-h})">
      <rect width="76" height="250"/><path d="M0 1V-23L35 -7V-23L70 0Z"/>
      ${i%3===1?'<rect x="14" y="-59" width="14" height="60"/><rect x="11" y="-65" width="20" height="8" rx="2"/><path d="M50 0V-49H60V0"/>':''}
      ${i%4===2?'<path d="M10 0L21 -85H42L53 0M12 -88L31 -103L51 -88V-59H12Z"/><rect x="9" y="-68" width="44" height="5"/>':''}
      <path d="M10 17H61M10 37H45" stroke="#dcf3d6" stroke-width="9" stroke-dasharray="9 6" opacity=".5"/>
    </g>`
  }) +'</g>'
}
const pipes=`<g stroke="#346379" stroke-width="4" stroke-linejoin="round">
  <path d="M-20 250H50Q85 250 85 290V340Q85 370 125 370H192 Q215 370 215 395V440" stroke-width="29" fill="none"/>
  <path d="M-20 250H50Q85 250 85 290V340Q85 370 125 370H192 Q215 370 215 395V440" stroke-width="21" fill="none" stroke="#78afbb"/>
  <path d="M-20 244H50Q79 244 79 290V340" stroke-width="5" fill="none" stroke="#bbe0d8"/>
  <rect x="30" y="233" width="11" height="34" rx="3" fill="#79aab3"/>
  <rect x="68" y="303" width="34" height="12" rx="3" fill="#79aab3"/>
  <rect x="143" y="353" width="12" height="34" rx="3" fill="#79aab3"/>
  <path d="M-20 336H26Q55 336 55 366V437H-20" fill="#6595a5"/>
  <path d="M-20 362H55M-20 378H55" stroke-width="6"/>
</g>`
export function landscape() {
  const far=town(-60,'#abd6cf',1.28)
  const near=town(-10,'#79b7bd',.91)
  return `<div class="rays"></div>
    <svg class="cloud left" viewBox="0 0 180 70">${cloud}</svg><svg class="cloud right" viewBox="0 0 180 70">${cloud}</svg>
    <svg class="cloud small" viewBox="0 0 180 70">${cloud}</svg>
    <svg class="birds" viewBox="0 0 100 46" fill="none" stroke="#40778a" stroke-linecap="round" stroke-width="3">
    <path d="M5 15q10 0 15 8q3-11 13-13M45 32q7 0 10 6q4-8 11-8M73 7q6-1 11 3q2-6 9-7"/></svg>
    <svg class="town" preserveAspectRatio="xMidYMax slice" viewBox="0 0 1510 420">
      <path fill="#c2e2d4" d="M0 210q100-90 270 0t230 6q90-60 180 10q100-50 240 0q150-125 300-34q140-80 300 0v230H0Z"/>
      ${far}${near}
      <path fill="#5894a8" d="M0 332h100v-30h55v45h80v-20h78v29h105v-50h58v55h102v-28h165v33h170v-33h110v20h108v-29h66v33h90v-42h70v37h153v70H0Z"/>
      <path stroke="#457f95" stroke-width="8" stroke-dasharray="5 26" d="M0 395H1510"/>
      <path stroke="#457f95" stroke-width="3" fill="none" d="M0 396V374H1510M0 383H1510M0 409H1510"/>
      ${repeat(50,i=>'<rect x="'+i*31+'" y="373" width="3" height="47" fill="#457f95"/>')}
    </svg>
    <svg class="pipes left" viewBox="0 180 230 240">${pipes}</svg><svg class="pipes right" viewBox="0 180 230 240">${pipes}</svg>`
}

// Distant silhouettes stay out of the central play field.
export function scenery(ch){
  if(!ch)return ''
  const stars=repeat(31,i=>{
    const x=12+i*139%966,y=18+i*i*31%434
    return '<path transform="translate('+x+' '+y+') scale('+(i%3*.35+.4)+')" d="M0 -9L2 -2L9 0L2 2L0 9L-2 2L-9 0L-2 -2Z" fill="#fff9cd"/>'
  })
  const rim=(n,r)=>repeat(n,i=>'<path transform="rotate('+(i*360/n)+')" d="M0 -'+r+'v'+(i%5?6:14)+'"/>')
  const props=[
    '',
    '<g transform="translate(145 156) rotate(-9)" stroke="#965c51" fill="#eeac68" stroke-width="4"><path d="M-61 -12L-103 -32V33L-44 12M-41 27L-28 58H26L42 27" fill="#9f7873"/><ellipse rx="85" ry="43"/><ellipse rx="85" ry="22" fill="#ffe6ac"/><path d="M-57 -30V31M-25 -41V40M10 -41V41M48 -35V35" fill="none"/><rect x="-35" y="50" width="68" height="16" rx="6"/></g>',
    '<g transform="translate(905 184)" fill="none" stroke="#546998" stroke-width="6"><path d="M-53 163L0 0L53 163M-43 128H41L-28 86H28L-14 43H14L-8 18"/><path d="M-26 53Q-74 8 -26 -33M-49 70Q-122 9 -49 -49M26 53Q74 8 26 -33M49 70Q122 9 49 -49"/><circle r="14" fill="#fcf0af"/></g>',
    '<g transform="translate(119 136) rotate(-25)"><circle r="71" fill="#eda581"/><path d="M-56 -35Q0 -5 65 -24M-67 -15Q0 9 68 -4M-57 33Q0 50 58 34" stroke="#ffdb88" stroke-width="10" fill="none"/><ellipse rx="120" ry="17" fill="none" stroke="#fff2c4" stroke-width="12"/></g>',
    '<g transform="translate(898 157)" stroke="#608a85" stroke-width="4"><circle r="96" fill="#fff3ce"/>'+rim(60,90)+'<path d="M-48 -21L0 0V-73" fill="none" stroke-width="8"/><circle r="9" fill="#f8aa54"/></g>',
    '<g transform="translate(129 127) rotate(30)" stroke="#c2acfb" fill="none" stroke-width="4"><circle r="63" fill="#4e498b"/><circle r="72" stroke="#fff4bc"/><ellipse rx="122" ry="14"/><path d="M-158 -5H145" stroke="#fff0cb" stroke-width="6"/></g>'
  ]
  return '<svg class="scenery" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMin meet">'+(ch>1?stars:'')+props[ch]+'</svg>'
}
