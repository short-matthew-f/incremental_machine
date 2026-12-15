import { cog,repeat,instrument,core,svg,overview,ink } from './art.js'
import { systems,TAU,point } from './systems.js'
const put=(x,y,scale,body)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>'
const path=(d,color,w,extra='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" '+extra+'/>'
const circle=(x,y,r,f,b=ink,w=2,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+b+'" stroke-width="'+w+'" '+extra+'/>'
const colors=['#ffcb44','#59dacb','#f79193']
const gold='#ffcd4c'
export function assembly(kind,board,source){
  const sys=systems[kind],tint=sys.theme
  const slots=kind===3?3:6
  let body=circle(180,212,133,'#102137',ink,12)+circle(180,212,133,'none',tint,2)+circle(180,212,86,'#1f3c53','#446583',11)
  // Counter-rotating races and bus bars carry power from modules to sockets.
  const race=(radius,teeth,speed,color)=>put(180,212,1,'<g data-spin="'+speed+'">'+
    cog(radius,teeth,'none',2.5).replace(ink,color)+
    circle(0,0,radius*.88,'none',color,2,'stroke-dasharray="2 6"')+
    repeat(8,i=>'<g transform="rotate('+i*45+')">'+circle(0,-radius*.91,2.7,gold,ink,1)+'</g>')+'</g>')
  body+=race(130,48,.12,tint)+race(77,32,-.22,'#dc9952')
  for(let i=0;i<slots;i++){
    const {x,y}=point(i*TAU/slots-Math.PI/2,93)
    body+=path('M180 212L'+x+' '+y,'#527187',19)+path('M180 212L'+x+' '+y,tint,3)
    if(source[i]==null)body+=circle(x,y,17,'#122132','#4a6983',3)
    else if(kind!==3)body+=put(x,y,.345,core(source[i]))
    else body+=circle(x,y,25,'#182d48',colors[i],2)+
      put(x,y,.31,instrument(['coil','scope','dial'][i],colors[source[i]]))
  }
  for(let i=0;i<6;i++){
    const a=(i+.5)*TAU/6-Math.PI/2
    const pos=point(a,93)
    body+=put(pos.x,pos.y,.28,'<g data-spin="-.76">'+cog(54,12,board.built.length>i*3?'#f6b648':'#4b6478',5)+circle(0,0,32,'#21465b',ink,5)+circle(0,0,17,tint,ink,3)+path('M0 -42V-15',gold,5)+'</g>')
  }
  body+=circle(180,212,61,'#101f32',gold,4)
  const main=['coil','scope','dial','galaxy'][kind]
  body+=put(180,212,.78,instrument(main,tint,.4))
  if(kind===0)body+=put(180,212,.95,'<path d="M8 -42L-27 7H-4L-11 43L29 -9H8L18 -42Z" stroke-width="4" fill="#fff789"/>')
  if(kind===3)body+=put(180,212,1,'<g data-spin=".37">'+repeat(6,i=>'<g transform="rotate('+i*60+')">'+circle(0,-49,4,colors[i%3],'#fff5c9',1)+'</g>')+'</g>')+put(180,212,.29,instrument('sun',gold))
  const total=sys.parts.length
  for(let i=0;i<total;i++){
    const angle=(Math.floor(i/3)+i%3*total/3)*TAU/total-Math.PI/2
    const {x,y}=point(angle,151)
    const anchor=point(angle,123)
    const fitted=board.built.includes(i)
    const size=kind===3?16:22
    body+=path('M'+anchor.x+' '+anchor.y+'L'+x+' '+y,fitted?colors[i%3]:'#3a5677',8)
    if(fitted)body+=circle(x,y,size+3,'none',colors[i%3],1,'stroke-dasharray="2 3"')
    body+=circle(x,y,size,'#172939',fitted?colors[i%3]:'#47647d',2)
    body+=fitted?'<g data-node="'+i+'">'+put(x,y,size/82,instrument(sys.parts[i][2],colors[i%3],.25+(i%4)*.12))+'</g>':circle(x,y,4,'#465b78')
  }
  return body
}

export function mapMachine(s,universal){
  const board=universal?s.cosmos:s.big
  if(!board.built.length)return overview(s,universal)
  const source=universal?s.universe.map(x=>x.power):s.cores
  const kind=universal?3:Math.min(s.universe.length,2)
  return svg('-2 30 364 364',assembly(kind,board,source))
}
