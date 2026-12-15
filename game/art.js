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
  return shell+g(bar+g(knob,'translate(0 -94) rotate(-51)','id="knob" data-knob=""'),'rotate(51)','id="arm" data-arm=""')
}
function gear(color,r=82,n=16,spokes=6){
  return g(cog(80,n,ink,5)+g(cog(79,n,color,3)+c(0,0,60,'none',2.5)+c(0,0,51,'#294555',4)+
    repeat(spokes,i=>g(p('M-9 -51L-6 -17H6L9 -51',color,3),'rotate('+360*i/spokes+')'))+
    repeat(n,i=>g(p('M-5 -74H5','none',2.5,'#fff2bc'),'rotate('+360*i/n+')'))+
    c(0,0,23,color,3)+c(0,0,15,metal,3)+bolt(0,0,9),'translate(0 -3)'), 'scale('+r/80+')')
}
const spin=(body,v=1)=>g(body,'',`data-spin="${v}"`)
const piston=(body,scale=1)=>g(body,'',`data-piston="${scale}"`)
function wheel(fill){
  return c(0,0,70,ink,5)+c(0,0,65,fill,3)+c(0,0,51,'#253d49')+repeat(8,i=>g(rect(-8,-61,16,55,6,fill)+bolt(0,-58),'rotate('+i*45+')'))+c(0,0,24,gold)+bolt(0,0,13)
}
function press(color){
  return rect(-60,-60,120,126,12,metal,5)+rect(-46,-54,92,108,4,ink)+rect(-64,-68,128,26,5,color,5)+
    piston(rect(-13,-46,26,54,4,metal)+rect(-35,-4,70,22,3,gold,4)+p('M-27 13L-16 2M-3 13L8 2M21 13L29 2','none',7))+
    rect(-50,40,100,26,5,color)+bolt(-49,-55)+bolt(49,-55)+bolt(-42,53)+bolt(42,53)
}
function tank(fill){
  return tube('M-43 18Q-77 18 -77 -22Q-77 -45 -40 -45H21Q77 -45 77 8V29Q77 48 38 48')+
   rect(-50,-70,100,140,32,fill,5)+rect(-39,-64,12,120,7,'#ffedbf',0)+rect(-56,-42,112,16,3,metal)+
   rect(-56,36,112,16,3,metal)+rect(-19,-77,38,14,3,gold)+rect(-14,-17,28,41,4,ink)+
   piston(c(0,3,10,'#fff17d'),.45)+bolt(42,-34)+bolt(-42,44)
}
function special(ch,i,color,direction){
  const t=direction*(.25+i*.2)
  if(ch===0) return [spin(wheel(red),t),press(color),spin(gear(gold,75,12,3),t)+spin(gear(metal,33,9),-t*2),press(gold)+g(spin(gear(gold,28,10),-t),'translate(41 -45)')][i]
  if(ch===1) return [tank(red),press(red),tank('#82dbe8')+g(gauge(),'scale(1.4)'),spin(wheel(color)+gear(metal,36,9),t)][i]
  if(ch===2) return [spin(gear(color,76,12),t)+spin(gear(gold,33),-t), tube('M0 66V-50',27)+repeat(5,j=>rect(-43,j*18-30,86,13,5,color))+piston(c(0,-49,20,'#97f8ff'),.5),tank(color),spin(wheel('#88eeed'),t)+p(glyphs.bolt,gold,1).replace('<path','<path transform="scale(3) translate(-12 -12)"')][i]
  if(ch===3) return spin(c(0,0,72,ink)+c(0,0,62,'none',2).replace('<circle','<circle stroke="white"')+c(0,0,40,'none',2).replace('<circle','<circle stroke="#aac7d9"')+c(0,0,20,gold)+c(0,60,14,red)+c(-39,0,10,metal)+c(48,-36,10,color),t)+spin(i%2?cog(40,12,gold):gear(color,26,10),-t)
  if(ch===4 && i===0) return spin(gear(gold,66,12),t)+piston(rect(-8,-53,16,101,6,metal)+c(0,50,24,red)+bolt(0,50,10))
  if(ch===4 && i===2) return spin(wheel(color),t)+spin(gear(gold,40,12,3),-t)
  if(ch===4 && i===3) return g(gauge(),'scale(2.4)')+g(spin(gear(color,35,12),t),'translate(-41 37)')
  if(ch===4) return g(gauge(),'scale(2.7)')+spin(p('M0 14V-49','none',7)+c(0,0,9,gold),t)+spin(p('M0 0L36 0','none',6,red),-t*.5)
  return spin(cog(75,8,color)+repeat(6,j=>g(p('M0 5L-24 -32L0 -56L24 -32Z',['#ff6e64','#76e0d5','#9a9eff'][j%3]),'rotate('+60*j+')')),t)+spin(gear(gold,30,10),-t)
}
export function device(type,ch,i) {
  const color=[gold,palette[ch][0],metal,red][i%4]
  const dir=i<=2?-.5:(i%2?1:-1)*(i%4+1)*.23
  if(type.startsWith('special')) return special(ch,Number(type.at(-1)),palette[ch][0],Math.sign(dir))
  switch(type){
    case 'crank':return crank(ch)
    case 'belt':return spin(gear(gold,83,17),dir)+spin(wheel(metal),dir)
    case 'wheel':return spin(wheel(color),dir)
    case 'pipe':return tank(color)
    case 'twin':return g(spin(gear(color,50,12),dir),'translate(-28 -30)')+g(spin(gear(gold,43,10),-dir*1.2),'translate(32 30)')
    case 'press':return press(color)
    case 'crown':return spin(gear(gold,86,18),dir)+spin(cog(41,8,red)+c(0,0,23,light),-dir)
    default:return spin(gear(i===1?gold:color,86,16),dir)
  }
}
export function link(x,y,u,v,belt) {
  const d='M'+x+' '+y+'L'+u+' '+v
  let body=tube(d,32,'#476673')
  if(!belt) return body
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
