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
