import {heads,headOf,colors} from './refit.js'
import {evolution} from './drive.js'
export const ink='#172f3c'
export const palette=[
  ['#39ccc1','#197c86','#116071'],['#f48845','#cc4d32','#89372f'],['#8c96ff','#535ac4','#343874'],
  ['#f27393','#ac3965','#81294f'],['#9bd34b','#618b41','#325551'],['#ffcb43','#dc7728','#ae4933']
]
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const g=(inside,transform='',extra='')=>`<g transform="${transform}" ${extra}>${inside}</g>`
const c=(x,y,r,f,w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke-width="${w}"/>`
const rect=(x,y,w,h,r,f,b=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke-width="${b}"/>`
const p=(d,f='none',b=3,color=ink)=>`<path d="${d}" fill="${f}" stroke="${color}" stroke-width="${b}"/>`
const bolt=(x,y,r=5)=>g(c(0,1,r,ink,2)+c(0,-.6,r,'#d0e3df',2)+p('M-2 1L2 -2','none',1.6),`translate(${x} ${y})`)
const polar=(a,r)=>[+(Math.sin(a)*r).toFixed(2),+(-Math.cos(a)*r).toFixed(2)]
export function cog(r,n,fill='#ffbf37',width=3) {
  const d=repeat(n,i=>[-.5,-.31,-.21,.21,.31].map((v,j)=> (i+j?'L':'M')+polar((i+v)*Math.PI*2/n,j===2||j===3?r:r*.848)).join(''))+'Z'
  return p(d,fill,width)
}
const metal='#aec6c9', gold='#ffbe37', light='#fff2ab', red='#ff5144'
export function badge() {
  return g(cog(22,9,gold,2.6)+c(0,0,12.5,'#fff4d8',2.3)+p('M2 -15L-9 2H-2L-4 15L10 -4H3L6 -15Z',red,2), 'translate(24 24)')
}
const glyphs={
  bolt:'M14 1L3 14H10L9 23L21 9H14Z',
  play:'M6 3L21 12L6 21Z', pause:'M5 4H10V20H5ZM15 4H20V20H15Z',
  close:'M5 5L19 19M19 5L5 19', check:'M3 13L9 19L21 5',
  wrench:'M21 6A6 6 0 0 1 14 14L7 21A3 3 0 0 1 3 17L10 10A6 6 0 0 1 18 3L14 7L17 10Z',
  resonance:'M2 10V14M6 6V18M10 2V22M14 8V16M18 4V20M22 10V14',
  sound:'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 4Q26 12 19 20',
  mute:'M3 9H7L13 4V20L7 15H3ZM17 9L22 15M17 15L22 9',
  rotate:'M20 9A8.5 8.5 0 1 0 20 16M20 3V9H14',
  fast:'M3 5L11 12L3 19ZM13 5L21 12L13 19Z',
  star:'M12 1L15 8L23 9L17 15L19 22L12 18L5 22L7 15L1 9L9 8Z',
  spark:'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z',
  hand:'M7 12V4Q9 1 11 4V10V2Q13 0 15 2V10V4Q17 2 19 5V11V8Q22 6 22 10V14Q22 22 14 22Q9 22 6 18L2 12Q2 9 5 10Z',
  drop:'M12 2Q-3 20 12 22Q27 20 12 2Z',
  fire:'M12 22Q0 21 5 9L8 13Q12 10 10 1Q17 4 17 12L20 9Q24 20 12 22Z',
  gauge:'M3 18A10 10 0 1 1 21 18ZM12 14L17 8M5 11L6 12M12 6V7',
  menu:'M4 5H20M4 12H20M4 19H20',
  focus:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15M9 12H15M12 9V15'
}
export function icon(name,size=22){
  let body
  if(name==='gear') body=g(cog(11,8,'currentColor',0)+c(0,0,4,ink,0),'translate(12 12)')
  else if(name==='coin') body=c(12,12,10.8,'#e28723',1.8)+c(12,10.7,9.7,gold,1.7)+c(12,10.7,6.8,'#ffa521',1.1)+p('M5 8Q7 3 13 3','none',1.5,'#fffac3')+p('M12 5L8 12H11L10 16L16 9H13L14 5Z','#fff6af',0)
  else body=`<path d="${glyphs[name]}" fill="${['bolt','play','star','spark','pause','fast'].includes(name)?'currentColor':'none'}"/>`
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="${name==='coin'?ink:'currentColor'}" fill="none" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
}
export const svg=(view,body)=>`<svg viewBox="${view}" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
function tube(d,width=14,base=metal) {
  return p(d,'none',width+6)+p(d,'none',width,base)+g(p(d,'none',width*.24,'#fff8dc'),'translate(-2 -3)','opacity=".7"')
}
function gauge(){
  return c(0,3,25,ink)+c(0,0,25,metal,3.5)+c(0,0,20,'#fffae7',2)+p('M8 -13Q14 -10 15 -3','none',5,red)+repeat(8,i=>g(p('M0 -16V-12','none',1.8),'rotate('+(-110+i*30)+')'))+g(p('M0 -14L2 5H-2Z',red,1.3),'rotate(-60)','class="needle"')+c(0,0,3,ink,1)
}
export function crank(ch=0) {
  const [paint,shade,dark]=palette[ch]
  const foot=rect(-91,85,182,22,6,dark,4)+rect(-83,77,166,19,6,paint,4)+p('M-72 82H68','none',3,'#d1ffe9')+rect(-63,93,126,9,2,ink,0)
  const exhaust=g(tube('M0 7V-28Q0 -42 14 -42H20',13)+rect(15,-54,11,24,2,metal)+rect(-12,-14,24,10,2,metal),'translate(57 -39)')
  const sleeve=g(rect(-16,-5,32,87,8,dark,4)+rect(-13,0,26,79,6,metal)+rect(-8,6,16,66,6,ink)+
    piston(rect(-6,20,12,43,3,gold)+rect(-15,32,30,15,3,red),.65)+
    rect(-18,-3,36,15,3,paint)+rect(-18,67,36,15,3,paint)+bolt(0,4)+bolt(0,75),'translate(91 -4)')
  const vents=repeat(3,i=>g(p('M-6 0H7','none',4,dark)+p('M-5 3H7','none',1.7,'#fffbd1'),'translate(-67 '+(24+i*8)+')'))
  const shell=foot+exhaust+tube('M-43 63H-81Q-101 63 -101 43V31Q-101 10 -77 10H-66',12,'#ea9a40')+
    tube('M47 69H78Q98 69 98 46V4Q98 -12 78 -12H68',13)+rect(86,19,24,13,3,metal)+
    tube('M-43 -36V-73',15)+g(gauge(),'translate(-52 -76)')+
    p('M-78 79L-69 -2A69 69 0 0 1 69 -2L78 79Z',dark,4)+
    rect(-82,-56,164,140,22,shade,4)+rect(-82,-59,164,132,20,paint,4)+
    p('M-76 1V-37Q-76 -53 -59 -53H50','none',4,'#a3ffea')+
    p('M-76 54Q-76 67 -62 67H61Q76 67 76 53','none',6,shade)+
    [-1,1].map(d=>bolt(68*d,59)+bolt(68*d,-44)).join('')+
    c(0,2,72,dark,4)+c(0,-2,72,paint,4)+p('M-65 -15A66 66 0 0 1 42 -54','none',4,'#d9fff2')+
    c(0,0,62,'#dd8027',4)+c(0,-2,60,gold,2.7)+p('M-55 -6A55 55 0 0 1 13 -56','none',3,light)+
    c(0,0,46,ink)+c(0,3,42,dark,0)+c(0,1,36,shade,2)+
    repeat(20,i=>g(i%5===0?bolt(0,-53,4.6):p('M0 -55V-51','none',2.4),'rotate('+18*i+')'))+
    c(0,0,25,metal,4)+c(0,0,20,ink,2)
  const bar=p('M-17 2L-12 -87Q0 -106 12 -87L17 2A17 17 0 0 1 -17 2Z','#dc7e23',4)+
    p('M-15 0L-11 -88Q0 -106 11 -88L15 0A15 15 0 0 1 -15 0Z',gold,3)+p('M-8 -19L-6 -70','none',4,light)+p('M7 -20L6 -65','none',3,'#dd7f27')+
    c(0,0,11,'#fff2b0',2.8)+bolt(0,0,7)+c(0,-88,17,metal,4)+c(0,-91,11,ink)
  const knob=c(0,5,24,'#9e2f31',4)+c(0,0,24,'#cf3639',4)+c(0,-4,21,red,0)+p('M-17 -7Q-14 -17 -3 -18','none',5,'#ffc491')+c(6,-17,2.6,'#ffd7ab',0)+p('M12 12Q16 9 17 4','none',3,'#f44639')
  const brass=repeat(3,i=>g(p('M-15 -40Q0 -47 15 -40','none',4,'#ffbc42'),'rotate('+120*i+')'))
  const iris=spin(brass,-.5)
  return shell+sleeve+vents+iris+g(g(p('M0 0V-86','none',19,'#0b1923')+c(0,-88,23,'#10212c',0),'translate(4 6)','opacity=".48"')+bar+g(knob,'translate(0 -94) rotate(-51)','id="knob" data-knob=""'),'rotate(51)','id="arm" data-arm=""')
}
function gear(color,r=82,n=16,spokes=6){
  return g(g(cog(80,n,'#674330',5),'translate(0 3)')+g(cog(79,n,color,3)+c(0,0,60,'none',2.5)+c(0,0,51,'#294555',4)+
    repeat(spokes,i=>g(p('M-9 -51L-6 -17H6L9 -51',color,3),'rotate('+360*i/spokes+')'))+
    repeat(n,i=>g(p('M-5 -74H5','none',2.5,'#fff2bc'),'rotate('+360*i/n+')'))+
    c(0,3,24,ink,3)+c(0,0,23,color,3)+p('M-19 -5A20 20 0 0 1 13 -15','none',3,light)+c(0,0,15,metal,3)+bolt(0,0,9),'translate(0 -3)'), 'scale('+r/80+')')
}
const spin=(body,v=1)=>g(body,'',`data-spin="${v}"`)
const piston=(body,scale=1)=>g(body,'',`data-piston="${scale}"`)
function wheel(fill){
  return c(0,0,70,ink,5)+c(0,0,65,fill,3)+c(0,0,51,'#253d49')+repeat(8,i=>g(rect(-8,-61,16,55,6,fill)+bolt(0,-58),'rotate('+i*45+')'))+c(0,0,24,gold)+bolt(0,0,13)
}
function press(color){
  return rect(-60,-60,120,126,12,metal,5)+rect(-46,-54,92,108,4,ink)+rect(-64,-68,128,26,5,color,5)+
    piston(rect(-13,-46,26,54,4,metal)+rect(-35,-4,70,22,3,gold,4)+p('M-27 13L-16 2M-3 13L8 2M21 13L29 2','none',7))+
    rect(-50,38,100,28,5,color)+bolt(-49,-55)+bolt(49,-55)+bolt(-42,53)+bolt(42,53)+
    g([-1,1].map(d=>g(p('M27 35L49 24M39 34L71 34M42 39L59 46','none',4,'#ffb832')+c(61,19,3,'#fff299',0),'scale('+d+' 1)')).join(''),'','data-impact="" opacity="0"')
}
function tank(fill){
  return tube('M-43 18Q-77 18 -77 -22Q-77 -45 -40 -45H21Q77 -45 77 8V29Q77 48 38 48')+
   rect(-50,-70,100,140,32,fill,5)+rect(-39,-64,12,120,7,'#ffedbf',0)+rect(-56,-42,112,16,3,metal)+
   rect(-56,36,112,16,3,metal)+rect(-19,-77,38,14,3,gold)+rect(-14,-17,28,41,4,ink)+
   piston(c(0,3,10,'#fff17d'),.45)+bolt(42,-34)+bolt(-42,44)
}
function special(ch,i,color,direction){
  const t=direction
  if(ch===0) return [flywheel(),press(color)+piston(at(0,31,coin()),.35),
    rect(-63,51,126,21,5,metal,5)+rect(-9,-71,18,130,5,gold)+rect(-62,-7,124,14,4,metal)+radial(2,()=>g(piston(at(0,-45,stud(red,20)),.92),'rotate(90)'))+spin(gear(aqua,35,8,3)),
    rect(-58,-66,116,130,14,gold,5)+rect(-47,-55,94,70,10,ink)+tiny(-18,-23,32,red)+tiny(27,-6,22,aqua,-1.5)+rect(-44,24,88,26,6,ink)+piston(at(0,39,coin()))][i]
  if(ch===1) return [tank(red),press(red),tank('#82dbe8')+g(gauge(),'scale(1.4)'),spin(wheel(color)+gear(metal,36,9),t)][i]
  if(ch===2) return [spin(gear(color,76,12),t)+spin(gear(gold,33),-t), tube('M0 66V-50',27)+repeat(5,j=>rect(-43,j*18-30,86,13,5,color))+piston(c(0,-49,20,'#97f8ff'),.5),tank(color),spin(wheel('#88eeed'),t)+p(glyphs.bolt,gold,1).replace('<path','<path transform="scale(3) translate(-12 -12)"')][i]
  if(ch===3&&i===1)return instrument('sun',gold,.5)+g(instrument('lens',color),'translate(25 24) scale(.76)')
  if(ch===3&&i===2)return instrument('moon',metal,.75)+g(spin(gear(color,31,9)),'translate(-38 39)')
  if(ch===3&&i===3)return instrument('furnace',gold)+g(spin(cog(34,8,color)),'translate(0 -42)')
  if(ch===3) return spin(c(0,0,72,ink)+c(0,0,62,'none',2).replace('<circle','<circle stroke="white"')+c(0,0,40,'none',2).replace('<circle','<circle stroke="#aac7d9"')+c(0,0,20,gold)+c(0,60,14,red)+c(-39,0,10,metal)+c(48,-36,10,color),t)+spin(i%2?cog(40,12,gold):gear(color,26,10),-t)
  if(ch===4 && i===0) return spin(gear(gold,66,12),t)+piston(rect(-8,-53,16,101,6,metal)+c(0,50,24,red)+bolt(0,50,10))
  if(ch===4 && i===2) return spin(wheel(color),t)+spin(gear(gold,40,12,3),-t)
  if(ch===4 && i===3) return g(gauge(),'scale(2.4)')+g(spin(gear(color,35,12),t),'translate(-41 37)')
  if(ch===4) return g(gauge(),'scale(2.7)')+spin(p('M0 14V-49','none',7)+c(0,0,9,gold),t)+spin(p('M0 0L36 0','none',6,red),-t*.5)
  if(i===1)return instrument('crystal',color)+spin(cog(73,9,'none',5),-.5)
  if(i===2)return instrument('portal',color)+spin(gear(metal,28,8))
  if(i===3)return instrument('blackhole',color,-.5)+spin(cog(71,15,'none',4))
  return spin(cog(75,8,color)+repeat(6,j=>g(p('M0 5L-24 -32L0 -56L24 -32Z',['#ff6e64','#76e0d5','#9a9eff'][j%3]),'rotate('+60*j+')')),t)+spin(gear(gold,30,10),-t)
}
function workshopPart(type,paint){
  const blue='#66e3f1', purple='#ad92ff'
  const plate=rect(-72,-67,144,134,18,paint,5)+rect(-61,-56,122,112,10,'#25485a',4)+bolt(-60,55)+bolt(60,55)+bolt(-60,-55)+bolt(60,-55)
  const axle=(x,y,r,v=1)=>g(spin(gear(gold,r,10,4),v),'translate('+x+' '+y+')')
  const base=rect(-75,52,150,22,6,paint,5)+bolt(-60,63)+bolt(60,63)
  const stream=d=>p(d,'none',13)+p(d,'none',8,blue)+p(d,'none',4,light).replace('<path','<path data-belt="" stroke-dasharray="6 10"')
  switch(type){
    case 'pinion':return turbine()
    case 'reducer':return torqueWheel()
    case 'water':return stream('M-78 49V-70H-15Q0 -70 0 -58V5')+
      spin(wheel(paint)+repeat(10,i=>g(p('M-17 -59L-19 -75Q-18 -85 18 -77L15 -58Z',gold,4)+p('M-13 -74H10','none',5,blue),'rotate('+i*36+')')))+
      stream('M-69 68Q-55 58 -44 68T-17 68T10 68T37 68T64 68')
    case 'conveyor':return base+rect(-78,-11,156,67,31,ink)+
      p('M-50 -6H50A27 27 0 0 1 50 48H-50A27 27 0 0 1 -50 -6','none',8,metal).replace('<path','<path data-belt="" stroke-dasharray="11 5"')+
      [-49,0,49].map(x=>axle(x,21,22)).join('')+
      repeat(3,i=>g(c(0,0,20,gold,4)+c(0,0,13,'#ee9031')+p('M0 -8V8','none',6,light),'translate('+(i-1)*47+' -33)','data-roll="'+i+'"'))
    case 'hydraulic':return stream('M-57 45V-74H55V44')+base+press(red)+g(gauge(),'translate(45 -49) scale(1.25)')+
      piston(g(p('M-7 -15Q-15 -4 0 1Q15 -4 7 -15L0 -26Z',blue),'translate(-63 12)'),.65)
    case 'winder':return c(0,0,76,paint,5)+c(0,0,67,ink)+spin(p('M0 0C-20 -22 -34 25 0 25C45 25 48 -37 0 -37C-67 -37 -67 53 0 53Q47 53 58 8','none',11,gold))+bolt(0,0,12)
    case 'computer':return plate+repeat(3,i=>g(rect(-51,-18,102,35,4,metal)+
      repeat(4,j=>g(rect(-10,-14,20,28,4,ink,1)+piston(rect(-6,-6,12,12,2,(i+j)%2?blue:gold,1),((i+j)%2?.42:-.42)),'translate('+(j*24-36)+' 0)')),'translate(0 '+(i-1)*36+')'))+axle(48,47,32)+axle(-49,-52,24,-2)
    case 'generator':return base+shaftCoils()+spin(gear(paint,52,12))+g(p(glyphs.bolt,gold,1),'scale(2.6) translate(-12 -12)')
    case 'battery':return base+repeat(3,i=>g(rect(-19,-72,38,138,12,metal,4)+rect(-15,-59,30,106,9,ink)+
      repeat(4,j=>rect(-11,-52+j*24,22,19,3,[blue,gold,red][i],1))+piston(c(0,-4,10,light),i===1?2:-2)+rect(-13,-81,26,13,3,red),'translate('+(i-1)*46+' 0)'))
    case 'walker':return base+p('M-38 53L-13 -34H13L38 53Z',paint,5)+repeat(2,i=>g(piston(rect(-6,-39,12,88,4,metal)+rect(-18,6,36,42,6,red)+bolt(0,17),i?-1:1),'translate('+(i?57:-57)+' 0)'))+
      g(g(rect(-76,-10,152,20,6,gold,4)+bolt(57,0)+bolt(-57,0)+bolt(0,0,12),'','data-rock=""'),'translate(0 -38)')
    case 'loom':return plate+repeat(6,i=>g(p('M0 -54V54','none',6,i%2?blue:gold)+piston(rect(-8,-14,16,28,4,red)+bolt(0,0),i%2?1.8:-1.8),'translate('+(i*19-47)+' 0)'))+axle(0,54,30)
    case 'gravity':return c(0,0,77,ink,5)+spin(repeat(6,i=>g(p('M0 0Q-77 -24 -25 -69Q-50 -35 15 -18Z',i%2?purple:blue,2)+c(0,-61,7,gold),'rotate('+i*60+')')))+spin(gear(gold,32,10),-2)+c(0,0,14,ink)
  }
}
function shaftCoils(){
  return rect(-73,-52,146,99,12,metal,5)+repeat(2,i=>g(repeat(6,j=>rect(-18,-44+j*15,36,14,5,'#ef7542')),'translate('+(i?58:-58)+' 0)'))
}
// Individual hardware for the shared drive lines. Keep the drive type intact
// so changing the artwork never changes a shaft ratio or a saved layout.
const aqua='#51e7dc',violet='#b593ff',cream='#fff6da'
const at=(x,y,body)=>g(body,'translate('+x+' '+y+')')
const radial=(n,fn)=>repeat(n,i=>g(fn(i),'rotate('+360*i/n+')'))
const stud=(color,r=13)=>c(0,2,r+3,ink,3)+c(0,0,r,color,3)+c(-r*.24,-r*.3,r*.27,cream,0)
const tiny=(x,y,r,color,rate=1)=>at(x,y,spin(cog(r,9,color,4)+c(0,0,r*.52,ink)+p('M0 0V-'+r*.54,'none',6,cream)+bolt(0,0,r*.2),rate))
const coin=()=>c(0,0,20,gold,4)+c(0,0,14,'#de782d',2)+p('M0 -10L6 0L0 10L-6 0Z',light,0)
function turbine(){
  return spin(radial(3,()=>p('M-10 -14Q-53 -57 -7 -79Q-32 -52 17 -10Z',aqua,5)+
    p('M-22 -35Q-26 -54 -16 -62','none',5,cream)))+
    spin(cog(42,8,gold,4)+radial(4,()=>c(0,-24,7,ink)),-1)+stud(red)
}
function flywheel(){
  return spin(c(0,0,65,'#253948',5)+c(0,0,58,'#5a2734',3)+radial(3,()=>
    p('M-9 -12L-19 -57L19 -57L9 -12Z',red,4)+
    p('M-51 -53Q0 -99 51 -53L30 -30Q0 -57 -30 -30Z',red,5)+
    p('M-36 -57Q-7 -75 19 -66','none',5,'#ffbd83')+
    piston(at(0,-58,stud(gold,13)),.44))+c(0,0,24,gold,4)+bolt(0,0,13))
}
function torqueWheel(){
  return spin(cog(84,24,'#7192a0',5)+c(0,0,67,ink)+radial(4,()=>
    rect(-11,-62,22,65,4,'#d36336',4)+p('M-36 -55L-15 -77H15L36 -55L19 -38H-19Z',gold,5)+
    p('M-22 -56L-9 -69H9','none',5,light)+bolt(0,-54,7)))+
    c(0,0,35,'#b55f37',5)+spin(cog(28,8,metal),-2)+stud(red,11)
}
function pulley(id){
  const band=(d)=>p(d,'none',22)+p(d,'none',12,'#bf5d39')+p(d,'none',5,cream).replace('<path','<path data-belt="" stroke-dasharray="7 9"')
  const drum=(x,y,r,tone,rate=1)=>at(x,y,spin(c(0,0,r,tone,5)+c(0,0,r*.69,ink)+
    radial(3,()=>p('M0 0V-'+r*.61,'none',r*.27,tone))+bolt(0,0,r*.27),rate))
  if(id===9)return band('M-66 -37Q-66 -90 -13 -55L51 8Q88 47 48 67Q17 82 1 41L-40 -9Q-64 -14 -66 -37Z')+
    drum(-35,-36,34,red)+drum(32,34,34,gold)+tube('M32 34H49V-52',11)+piston(at(49,-39,stud(aqua,11)),.64)
  if(id===19)return band('M-73 0A34 34 0 0 1 -39 -34H39A34 34 0 1 1 39 34H-39A34 34 0 0 1 -73 0')+
    drum(-39,0,32,aqua)+drum(39,0,32,red)+rect(-47,-10,94,20,9,gold,4)+bolt(-39,0)+bolt(39,0)+tube('M0 0V61',10)+piston(at(0,53,stud(metal)),.75)
  if(id===40)return band('M-72 -28A25 25 0 1 1 -26 -58H26A25 25 0 1 1 72 -28L23 58A25 25 0 0 1 -23 58Z')+
    drum(-49,-39,25,red)+drum(49,-39,25,red)+drum(0,46,25,gold)+tiny(0,-6,27,aqua,-1)
  return spin(c(0,0,77,'#267e87',5)+c(0,0,69,aqua,4)+c(0,0,57,ink)+
    radial(4,()=>p('M-4 -14Q-42 -32 -17 -60L-6 -55Q-17 -31 14 -14Z',aqua,3)+at(0,-62,bolt(0,0,5)))+
    p('M-53 -43A68 68 0 0 1 -4 -68','none',5,cream))+c(0,0,29,'#c97841',4)+stud(gold,19)
}
function mechanismArt(id){
  switch(id){
    case 1:return spin(gear(gold,87,16,5)+at(0,-48,stud(red,9)))+
      c(0,0,26,'#ca703a',4)+spin(c(0,0,20,cream,3)+at(0,-6,stud('#2e8194',10)),-.5)
    case 7:return at(-28,-32,spin(gear(red,52,11,3)))+at(31,34,spin(gear(aqua,44,9,4),-11/9))+
      at(31,34,stud(gold,10))+at(-28,-32,stud(gold,12))
    case 10:return spin(cog(84,14,'#828bfc',4)+c(0,0,63,ink)+radial(8,()=>c(0,-56,6,light,1)))+
      spin(radial(3,()=>tiny(0,-36,21,gold,-2)),.5)+stud(aqua,16)
    case 12:return rect(-68,51,136,23,6,metal,5)+rect(-58,-41,19,97,5,red)+
      at(-49,-30,g(rect(-9,-10,114,20,5,gold,5)+rect(65,-26,48,74,7,'#7f9ea8',5)+
        rect(61,25,56,19,4,red,4)+bolt(0,0,12),'','data-hammer=""'))+
      rect(4,36,63,18,4,gold,4)+tiny(-45,29,27,aqua)
    case 15:return rect(-81,-17,162,34,9,metal,5)+tiny(-53,0,33,gold)+tiny(0,0,27,red,-1.25)+tiny(53,0,33,aqua)
    case 17:return p('M0 -74V0','none',18)+g(p('M-67 -31A74 74 0 0 0 67 -31L48 -19A51 51 0 0 1 -48 -19Z',gold,5)+
      rect(-69,-9,138,18,7,red)+at(-65,0,stud(aqua,14))+at(65,0,stud(aqua,14)),'','data-rock=""')+stud(metal,18)
    case 22:return c(0,0,76,ink,5)+spin(cog(77,12,'#9dd958',4)+c(0,0,57,cream,4)+radial(8,()=>p('M0 -46V-40','none',7)),.25)+
      spin(p('M0 19V-43','none',11)+p('M0 15V-40','none',5,red))+stud(gold,11)
    case 26:return rect(-74,-63,148,126,18,'#496573',5)+rect(-63,-50,126,99,12,ink)+
      tiny(-31,-21,37,gold)+tiny(27,18,42,metal,-.87)+piston(rect(-15,-35,30,70,9,red,4)+bolt(0,0,8))
    case 30:return spin(radial(3,()=>rect(-7,-62,14,62,5,metal)+tiny(0,-57,27,aqua,-2)),.5)+tiny(0,0,36,gold,-1)
    case 35:return spin(cog(85,10,red,5)+c(0,0,63,ink)+radial(5,()=>p('M0 -7L-14 -51L0 -69L14 -51Z',gold,4)))+
      spin(cog(38,9,aqua,4),-1.5)+stud(cream)
    case 38:return rect(-73,-57,146,114,16,'#475776',5)+rect(-60,-44,120,88,9,ink)+
      radial(2,()=>g(piston(p('M-39 -77H39V-20L23 -7L10 -20L-1 -7L-14 -20L-25 -7L-39 -20Z',metal,4)+
        rect(-46,-65,92,21,5,red)+bolt(0,-55),.38),'rotate(90)'))+piston(at(0,0,stud(gold,8)),1.6)
    case 46:return spin(rect(-77,-15,154,30,5,metal)+tiny(-50,0,32,gold,-1)+tiny(50,0,32,aqua,1),.5)+
      spin(cog(35,9,red)+c(0,0,22,ink),-1)+stud(light,10)
    case 50:return tank(aqua)+at(0,-46,g(rect(-74,-9,148,18,7,red,4)+bolt(0,0,11),'','data-rock=""'))+
      piston(at(61,3,p('M0 -31Q31 8 0 14Q-31 8 0 -31Z','#72dfff',4)+c(-4,0,5,cream,0)),1.7)
    case 60:return spin(radial(8,()=>p('M-12 -31L-19 -53L0 -90L19 -53L12 -31Z',gold,5)+at(0,-59,stud(red,7))),.5)+
      spin(cog(55,12,violet,5),-1)+c(0,0,39,ink)+p('M-32 -13L-13 -2L0 -26L13 -2L32 -13L23 17H-23Z',gold,3)+rect(-22,16,44,8,2,cream)
  }
}
// Later editions have a different transmission. Duplex tools work in
// opposition. The final editions carry a revolving three-jewel cage.
function edition(inside,i){
  if(i<31)return inside
  if(i>=52)return spin(radial(3,()=>p('M-57 -54Q-15 -88 47 -65','none',12)+
    p('M-57 -54Q-15 -88 47 -65','none',6,gold)+at(0,-75,stud(violet,12))),-.5)+g(inside,'scale(.81)')
  return rect(-79,-33,158,66,11,'#577181',5)+
    g(inside,'translate(-29 -22) scale(.68)')+
    g(inside.replace(/data-spin="([^"]+)"/g,(_,n)=>'data-spin="'+(-n)+'"').replace(/data-piston="([^"]+)"/g,(_,n)=>'data-piston="'+(-n)+'"'),'translate(38 31) scale(.53)')
}
export function device(type,ch,i) {
  const color=[gold,palette[ch][0],metal,red][i%4]
  const kit=evolution(type)
  if(kit){
    const orbital=kit.world===1,tint=orbital?'#76edfb':'#ffb452'
    const ring=orbital?spin(c(0,0,79,'#244e6b',5)+c(0,0,66,'none',5)+repeat(6,j=>g(c(0,-73,5,j%2?light:tint),'rotate('+j*60+')')),-.25)
      :spin(cog(89,18,'#efa637',5)+c(0,0,68,'#633e50',4)+repeat(12,j=>g(p('M0 -61V-51','none',4,light),'rotate('+j*30+')')),.25)
    const module=g(instrument(kit.instrument,tint,.5),'scale(.78)')
    const tool=g(workshopPart(kit.base,palette[ch][0]),'translate(-48 44) scale(.52)')
    return ring+module+tool
  }
  const dir=1
  if(type.startsWith('special')) return edition(special(ch,Number(type.at(-1)),palette[ch][0],dir),i)
  if(type==='gear'||i>1&&['wheel','twin','press','pipe','crown'].includes(type)){
    const unique=mechanismArt(i)
    if(unique)return unique
  }
  switch(type){
    case 'gear':return spin(gear(i===1?gold:color,86,16),dir)
    case 'crank':return crank(ch)
    case 'belt':return pulley(i)
    case 'wheel':return spin(wheel(color),dir)
    case 'pipe':return tank(color)
    case 'twin':return g(spin(gear(color,50,12),dir),'translate(-28 -30)')+g(spin(gear(gold,43,10),-dir*1.2),'translate(32 30)')
    case 'press':return press(color)
    case 'crown':return spin(gear(gold,86,18),dir)+spin(cog(41,8,red)+c(0,0,23,light),-dir)
    default:return workshopPart(type,color)??edition(instrument(type,color,dir),i)
  }
}
export function link(x,y,u,v,belt) {
  const d='M'+x+' '+y+'L'+u+' '+v
  let body=tube(d,48,'#476673')
  if(!belt){
    const a=Math.atan2(v-y,u-x)*180/Math.PI
    return body+g(rect(-22,-23,44,46,6,metal,4)+rect(-14,-20,28,40,4,ink)+
      p('M-8 -16V16M8 -16V16','none',4,'#cc8941')+
      rect(-29,-22,11,44,3,gold)+rect(18,-22,11,44,3,gold),'translate('+((x+u)/2)+' '+((y+v)/2)+') rotate('+a+')')
  }
  const length=Math.hypot(u-x,v-y), angle=Math.atan2(v-y,u-x)*180/Math.PI
  const path='M0 -56H'+length+'A56 56 0 1 1 '+length+' 56H0A56 56 0 1 1 0 -56Z'
  return body+g(p(path,'none',19)+p(path,'none',10,'#976044')+p(path,'none',6,'#f2b75b').replace('<path','<path data-belt="" stroke-dasharray="8 8"'),'translate('+x+' '+y+') rotate('+angle+')')
}
export function core(i) {
  return rect(-54,-45,108,90,16,ink,4)+rect(-54,-50,108,86,14,[metal,gold,'#bc94ff'][i],5)+
    bolt(-42,-37)+bolt(42,-37)+bolt(-42,23)+bolt(42,23)+
    spin(gear([red,gold,'#64ddff'][i],34,10),-.5)+[ '',c(0,0,17,gold)+c(0,0,11,light),g(p(glyphs.bolt,gold,2),'scale(1.8) translate(-12 -12)')][i]
}
export function pedestal(y) {
  return g(rect(-68,0,136,1700,5,ink)+rect(-61,0,122,1700,3,'#426779')+rect(-46,0,92,1700,0,'#263f50')+
    repeat(7,i=>g(p('M-43 0L43 85L-43 170','none',12,'#578594')+bolt(40,85)+bolt(-40,0),'translate(0 '+(i*170)+')'))+
    g(rect(-26,29,52,97,5,metal,5)+rect(-16,48,32,50,3,ink)+p('M-16 77L16 52M-16 100L16 75','none',9,gold)+rect(-35,96,70,16,5,'#668a95',4)+bolt(0,105),'','data-fly=""')+
    rect(-126,-13,252,28,5,metal,5)+rect(-104,15,208,16,4,'#5e8592')+bolt(-111,1)+bolt(111,1)+
    rect(-88,-9,176,19,2,gold)+repeat(7,i=>p('M'+(-82+i*24)+' 9l12 -17h12l-12 17Z',ink,0)), 'translate(0 '+y+')')
}
// Compressed drives stay visible in their sockets at the two larger scales.
export function overview(s,universal=false){
  const n=universal?3:6, items=universal?s.universe:s.cores
  const nodes=Array.from({length:n},(_,i)=>polar(2*Math.PI*i/n,133))
  let body=nodes.map(([x,y])=>link(0,0,x,y,false)).join('')+c(0,0,133,'none',10)
  body+=g(gear(gold,74,18),'','class="turn"')+g(gear(red,36,10),'','class="reverse"')
  nodes.forEach(([x,y],i)=>{
    const part=items[i]
    const socket=c(0,0,53,'#345061',5)+c(0,0,39,ink)+p('M-13 0H13M0 -13V13','none',6,'#7592a1')
    const filled=universal&&part ? g(gear(palette[i][0],72,16),'','class="reverse"')+repeat(6,j=>g(core(part.cores[j]),'rotate('+60*j+') translate(0 -44) scale(.28)'))+g(core(part.power),'scale(.43)') : core(part||0)
    body+=g(part===undefined?socket:filled,'translate('+x+' '+y+')')
  })
  return svg('-215 -205 430 405',body)
}

// Instruments are centred on the same axle as the original mechanical parts.
// Data attributes give both the workbench and larger assembly views their motion.
export function instrument(kind,color=gold,v=.5){
  const blue='#74e8fa', purple='#ae90fa', white='#fff6d7'
  const foot=rect(-65,48,130,22,7,metal,5)+bolt(-51,59)+bolt(51,59)
  const shaft=tube('M0 50V-36',18)
  const glass=c(0,0,65,color,5)+c(0,0,53,'#244865',4)
  const gem=p('M0 -68L45 -27L28 31L0 67L-38 26L-46 -32Z',purple,5)+p('M0 -68L-12 -16L45 -27L6 12L0 67L-12 -16L-46 -32Z',blue,3)
  const star=(x,y,r,f)=>g(p('M0 -24L7 -7L24 0L7 7L0 24L-7 7L-24 0L-7 -7Z',f,2),'translate('+x+' '+y+') scale('+r/24+')')
  const planet=(r,f)=>c(0,0,r,f,5)+p('M'+(-r*.75)+' -3Q'+(-r*.65)+' '+(-r*.67)+' 0 '+(-r*.75),'none',6,light)
  const lens=c(0,0,43,metal,4)+c(0,0,34,blue,4)+p('M-23 -4Q-19 -21 -4 -22','none',8,white)
  const band=repeat(6,i=>rect(-51,-48+i*17,102,13,5,i%2?gold:color,3))
  const vanes=repeat(6,i=>g(p('M0 0Q-45 -21 -12 -66Q24 -62 0 0Z',i%2?color:gold,4),'rotate('+i*60+')'))
  const arcs=repeat(3,i=>g(p('M-58 0A58 27 0 1 0 58 0A58 27 0 1 0 -58 0','none',6,[blue,gold,purple][i]),'rotate('+i*60+')'))
  const lensStand=foot+shaft+bolt(0,7,11)
  switch(kind){
    case 'fan':return glass+spin(vanes+bolt(0,0,13),v)
    case 'coil':return foot+shaft+rect(-36,-61,72,122,8,metal,5)+band
    case 'spring':return rect(-45,-65,90,17,4,color)+foot+piston(p('M0 -50L-42 -31L42 -14L-42 3L42 20L0 50','none',16)+p('M0 -50L-42 -31L42 -14L-42 3L42 20L0 50','none',8,gold),.45)
    case 'magnet':return g(p('M-39 -51V11A39 39 0 0 0 39 11V-51','none',39)+p('M-39 -51V11A39 39 0 0 0 39 11V-51','none',30,red)+rect(-56,-67,34,32,4,metal)+rect(22,-67,34,32,4,metal)+piston(star(0,-26,18,gold),.65),'rotate(25)')
    case 'cell':return foot+rect(-62,-50,124,105,10,color,5)+rect(-44,-66,26,17,4,metal)+rect(18,-66,26,17,4,red)+g(p(glyphs.bolt,light,2),'scale(3.25) translate(-12 -12)')
    case 'bridge':return rect(-68,-60,136,120,14,metal,6)+repeat(3,i=>g(rect(-12,-42,24,84,7,ink)+piston(c(0,0,16,[red,gold,blue][i]),i%2?-1:1),'translate('+(i-1)*40+' 0)'))
    case 'fork':return foot+shaft+p('M-43 -70V-13Q0 25 43 -13V-70','none',22)+p('M-43 -70V-13Q0 25 43 -13V-70','none',14,gold)+piston(star(0,-37,23,blue))
    case 'valve':return tube('M-70 40H70',38)+shaft+g(spin(wheel(red),v),'translate(0 -24) scale(.72)')
    case 'bellows':return foot+rect(-46,-51,92,105,6,red)+piston(band+rect(-62,-64,124,17,6,metal),.6)
    case 'furnace':return rect(-62,-64,124,130,18,color,5)+rect(-48,-44,96,93,32,ink)+piston(g(p(glyphs.fire,red,1)+g(p(glyphs.fire,gold,0),'translate(6 10) scale(.5)'),'scale(3.4) translate(-12 -12)'),.45)+foot
    case 'scale':return foot+shaft+g(p('M-67 0H67','none',14)+bolt(0,0,15)+c(-59,0,16,gold)+c(59,0,16,red)+rect(-65,-54,12,46,5,gold)+rect(-75,-65,32,34,6,metal),'','data-rock=""')
    case 'vault':return rect(-65,-65,130,130,16,metal,6)+rect(-53,-53,106,106,11,color,4)+g(spin(wheel(gold),v),'scale(.57)')+bolt(-42,0)
    case 'hammer':return foot+piston(g(rect(-8,-43,16,97,6,gold)+rect(-41,-57,82,35,5,metal,5),'rotate(43)'),.85)
    case 'bell':return piston(c(0,37,18,red))+p('M-66 33Q-41 15 -43 -10Q-43 -54 0 -55Q43 -54 43 -10Q41 15 66 33Z',gold,5)+rect(-70,30,140,18,7,color)+bolt(0,-58,10)+p('M-26 -10Q-26 -33 -9 -37','none',8,light)
    case 'drum':return shaft+rect(-61,-50,122,98,24,metal,4)+piston(repeat(4,i=>rect(-43,-34+20*i,86,12,5,i%2?gold:color)),.45)+foot
    case 'pipes':return foot+repeat(4,i=>g(rect(-13,-58+14*i,26,112-14*i,6,i%2?metal:gold)+rect(-16,-67+14*i,32,16,3,color),'translate('+(i*33-49)+' 0)'))
    case 'ring':return spin(cog(76,16,color,5)+c(0,0,50,ink)+arcs,v)
    case 'meter':return g(gauge(),'scale(2.8)')
    case 'dial':return glass+repeat(12,i=>g(p('M0 -44V-37','none',5,white),'rotate('+i*30+')'))+spin(p('M0 -34V0H24','none',7,gold)+bolt(0,0,9),v)
    case 'pendulum':return rect(-65,-65,130,19,7,metal)+piston(rect(-8,-52,16,88,4,gold)+planet(29,color)+g(gear(gold,34,11),'translate(0 33)'),.55)
    case 'lens':return glass+spin(lens,v)
    case 'scope':return foot+shaft+g(rect(-62,-23,112,46,7,color,5)+rect(24,-33,38,66,7,gold)+rect(55,-40,17,80,4,blue)+bolt(0,0,13),'rotate(-32)')
    case 'mirror':return lensStand+g(rect(-58,-40,116,80,9,metal,5)+rect(-48,-30,96,60,5,blue)+p('M-37 2L-17 -19M-35 19L2 -18','none',9,white),'translate(0 -12) rotate(-23)')
    case 'gyroscope':return spin(arcs,v)+planet(17,gold)
    case 'iris':return glass+spin(repeat(8,i=>g(p('M0 -51L26 -43L12 -8L-8 -14Z',i%2?metal:color),'rotate('+45*i+')')),v)
    case 'beacon':return foot+rect(-42,-45,84,101,37,red,5)+piston(star(0,0,23,light),.6)+p('M0 -58V-76M-42 -42L-60 -59M42 -42L60 -59','none',8,gold)
    case 'dish':return lensStand+g(p('M-65 -20Q0 74 65 -20Z',metal,5)+p('M-40 -20L0 -58L40 -20','none',5)+c(0,-58,10,red),'rotate(35)')
    case 'prism':return p('M0 -69L72 52H-72Z',blue,5)+p('M0 -69L-12 30L72 52L0 -69',purple,4)+p('M-72 52L-12 30','none',4)+star(-23,21,18,white)
    case 'crystal':return piston(gem,.55)+star(32,-36,24,light)
    case 'book':return p('M-68 -52Q-22 -65 0 -39Q22 -65 68 -52V51Q22 38 0 61Q-22 38 -68 51Z',white,5)+p('M0 -38V57','none',6)+star(32,-9,23,gold)+p('M-54 -23H-14M-54 -2H-14M-54 19H-14','none',6)
    case 'moon':return c(0,0,65,metal,5)+c(9,-11,44,'#39557c')+spin(star(18,-14,23,light),v)+c(-34,28,10,'#7198ab')
    case 'glass':return p('M-48 -64Q-50 -20 0 0Q50 -20 48 -64ZM-48 64Q-50 20 0 0Q50 20 48 64Z',blue,5)+p('M-34 53L0 15L34 53ZM-25 -32H25L0 -7Z',gold)+rect(-63,-70,126,16,5,metal)+rect(-63,54,126,16,5,metal)
    case 'portal':return spin(arcs,v)+spin(gear(purple,42,13),-v)+star(0,0,22,light)
    case 'well':return spin(repeat(4,i=>c(0,10*i-22,61-11*i,i%2?purple:blue)),v)+c(0,10,18,ink)
    case 'binary':return spin(g(planet(36,gold),'translate(32 0)')+g(planet(29,blue),'translate(-38 0)'),v)
    case 'sail':return p('M0 -71L65 0L0 71L-65 0Z',light,5)+p('M0 -71V71M-65 0H65','none',5)+c(0,0,12,metal)
    case 'satellite':return g(rect(-74,-29,148,58,6,blue,5)+repeat(6,i=>p('M'+(-60+i*24)+' -25v50','none',3))+rect(-22,-45,44,90,7,metal)+c(0,0,16,gold),'rotate(-27)')
    case 'nebula':return spin(repeat(5,i=>g(c(0,-34,32,i%2?purple:blue),'rotate('+72*i+')')),v)+star(0,0,37,gold)
    case 'jet':return g(p('M-58 -25L0 -39L0 39L-58 25Z',metal,5)+p('M0 -23L76 0L0 23Z',blue,5)+star(11,0,25,white),'rotate(35)')
    case 'sun':return spin(cog(77,14,gold,4),v)+planet(46,'#ff8743')
    case 'anchor':return p('M0 -40V55M-59 8Q0 96 59 8M-33 -13H33','none',15)+p('M0 -40V55M-59 8Q0 96 59 8M-33 -13H33','none',8,metal)+c(0,-45,19,gold)
    case 'blackhole':return c(0,0,56,ink,4)+spin(p('M-73 17Q44 59 73 -18Q-20 15 -73 17Z',gold,4),v)
    case 'galaxy':return spin(repeat(4,i=>g(p('M0 0Q-38 -61 21 -69Q-6 -44 0 0Z',i%2?blue:purple),'rotate('+90*i+')')),v)+star(0,0,23,light)
    case 'swarm':return planet(40,gold)+spin(repeat(9,i=>g(rect(-11,-68,22,14,3,blue),'rotate('+40*i+')')),v)
    case 'fold':return spin(repeat(5,i=>g(rect(-43,-43,86,86,6,'none',6).replace('<rect','<rect stroke="'+(i%2?purple:blue)+'"'),'rotate('+18*i+')')),v)
    default:return spin(gear(color,74,15),v)
  }
}

// A removable transmission around the original part. The housings retain the
// silhouette of the tool even when fitted with a second deck or a portal.
// A drive is the enamel backing and a tool is the working mechanism.
// The index marks are fixed, leaving the rotor free to follow its shaft.
export function fitted(code){
  const index=headOf(code),[,type,family]=heads[index],drive=code%10
  const dye=['#39ddd3','#ffba31','#be98ff','#ff8175','#90da55','#7cbeff','#f1d5ff','#f08526','#8af5ff','#fa6dac'][drive]
  const tool=type==='flywheel'?flywheel():device(type,0,1)
  const frame=c(0,3,89,ink,4)+c(0,0,86,dye,5)+c(0,0,73,'#173e51',4)+
    radial(4,j=>at(0,-80,j?bolt(0,0,4):stud(cream,5)))+
    g(tool,'scale(.82)')
  const badge=at(55,55,c(0,0,25,colors[family],4)+g(p(glyphs[['fast','star','bolt','gauge','drop','spark','rotate','fire','focus','resonance'][drive]]||glyphs.bolt,[0,1,2,5].includes(drive)?ink:'none',2.6),'scale(1.36) translate(-12 -12)'))
  return frame+badge
}
export function dressed(type,ch,id,build={}){
  const f=build.mods?.[id]||0,upper=build.stack===id,gate=build.portal?.includes(id)
  const inside=build.kits?.[id]!=null?fitted(build.kits[id]):device(type,ch,id)
  if(!f&&!upper&&!gate)return inside
  const fast=f%2===0,tint=fast?'#4df9e3':'#ff8156'
  // Four enamel corner plates leave open space around reinforced stock.
  const corners=f===1&&repeat(4,i=>g(p('M30 -30L66 -66','none',15,'#5c8491')+p('M50 -79H70Q79 -79 79 -70V-50L66 -53L53 -66Z',gold,5)+bolt(67,-67,6),'rotate('+90*i+')'))
  const rim=f===1?corners:f?c(0,3,89,'#132c40',4)+c(0,-1,86,'#99713c',4)+c(0,-3,83,gold,4)+
    c(0,-3,73,ink)+repeat(12,i=>g(bolt(0,-81,4),'rotate('+30*i+')')):''
  const arms=f<2?'':spin(repeat(fast?3:4,i=>g(p('M-10 -84L-14 -54H14L10 -84Z',tint,4)+bolt(0,-74,5),'rotate('+i*(fast?120:90)+')')),fast?.5:-.25)
  const planetary=f<4?'':spin(repeat(3,i=>g(spin(gear(fast?gold:red,23,9,3),-2),'rotate('+i*120+') translate(0 -64)')),.25)
  const field=f<6?'':spin(repeat(6,i=>g(p('M-10 -83Q0 -96 10 -83','none',6,tint),'rotate('+60*i+')')),-.5)
  const gem=f<8?'':spin(p('M0 -32L23 -12L19 16L0 31L-23 9L-20 -16Z',fast?'#9be5ff':'#df97ff',4)+p('M0 -32L-9 -6L23 -12M-9 -6L0 31','none',4,light))
  const deck=upper?g(c(0,0,40,ink)+spin(gear('#ffb440',37,12),-.75)+g(p(glyphs.bolt,'#8afbff',2),'scale(1.3) translate(-12 -12)'),'translate(49 -48)'):''
  const hole=gate?g(c(0,0,34,'#382460',4)+spin(instrument('portal','#efb7ff'),1),'translate(-48 48) scale(.65)'):''
  return rim+arms+g(inside,'scale('+(f<2 ? 1 : id ? .81 : .68)+')')+planetary+field+gem+deck+hole
}
export function helper(i,rank=1){
  const coat=['#6fd2fc','#ff895a','#ffc139','#b699ff','#84e3ad','#fb97aa'][i]
  const boot=d=>g(rect(-11,0,22,15,6,metal,4)+p('M-10 12H11','none',5),'translate('+d*13+' 22)','data-boot="'+d+'"')
  const wrench=p('M-5 16L-6 -2Q-18 -11 -7 -21V-11H6V-21Q19 -10 6 -2L5 16Z',metal,4)
  const tool=[p('M0 -20Q-24 10 0 13Q24 10 0 -20Z','#7af7fd',3),wrench,c(0,0,15,gold)+c(0,0,9,'#ea8038'),p('M3 -24L-16 1H-2L-6 20L18 -6H4L10 -24Z',gold,3),p('M-14 18L0 0','none',9)+c(4,-6,14,'#9ef2f7',5),rect(-16,-18,32,16,3,metal)+rect(-4,-2,8,24,3,gold)][i]
  return boot(-1)+boot(1)+g(
    tube('M-23 5Q-40 6 -35 22M22 5L39 0',8)+c(-35,23,7,gold)+
    rect(-25,-3,50,32,10,coat,4)+rect(-18,7,36,15,4,ink)+repeat(rank,j=>c(-10+j*10,14,3.7,light,1))+
    p('M0 -27V-42','none',5)+c(0,-42,6,red)+rect(-30,-35,60,39,13,coat,4)+rect(-24,-28,48,23,8,ink)+
    c(-10,-17,6,'#b4ffff',1)+c(10,-17,6,'#b4ffff',1)+p('M-16 -31H6','none',3,light)+
    g(g(tool,'','data-rock=""'),'translate(41 -4) rotate(22)'),'','data-bob=""')
}
export function fuelLine(x,y,u,v,index){
  const d='M'+x+' '+y+'L'+u+' '+v
  return '<path d="'+d+'" stroke-width="10" stroke="#102d40"/><path class="feed" data-fluid="'+index+'" d="'+d+'" stroke-width="6" stroke-dasharray="8 17" stroke="'+['#ffc546','#ef9750','#ff7645','#edfaff','#68ffea','#f79aea','#ffffa7','#c89aff'][index]+'"/>'
}
