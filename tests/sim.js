import {fresh, stats, tunes, available, price, start, finish, hit, step, buy, count} from '../game/engine.js'
export function simulate(cores,input=1,sparks=true,universe=[],big,cosmos){
 const s=fresh(cores)
 s.universe=universe
 if(big)s.big=big
 if(cosmos)s.cosmos=cosmos
 let time=0,dead=0,streak=0,log=[],seed=89
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 while (s.parts.length<count && s.rounds<1500) {
  s.phase='ready'
  const a=stats(s)
  start(s)
  while (s.run.left>0){
    step(s,a,.05,input,random)
    if(sparks) hit(s,a,random)
  }
  time+=s.run.time
  finish(s)
  const bought=[]
  while(s.parts.length<count){
   const choices=[['part',available(s)[0]],...tunes.flatMap((t,i)=>s.levels[i]<t[4] && s.parts.length>=t[3] && i!==3 && (sparks || ![4,6,9,10,12].includes(i))?[['tune',i]]:[])]
   choices.sort((a,b)=>price(s,...a)-price(s,...b))
   if(!buy(s,...choices[0]))break
   bought.push(choices[0].join(''))
  }
  streak=bought.length?0:streak+1
  dead=Math.max(dead,streak)
  log.push([s.rounds,s.parts.length,Math.floor(s.last.earned),bought.join(' ')])
 }
 return {s,time:Math.round(time),dead,log}
}
if(process.argv[1]===new URL(import.meta.url).pathname)
for(const [input,hits] of [[1,true],[1.6,true],[1,false]])for(let i=0;i<6;i++){
 const {s,time,dead,log}=simulate([0,1,2,0,1].slice(0,i),input,hits)
 console.log(input,hits,i,s.rounds,time,dead)
 if(!i&&hits&&input===1) console.table(log.slice(0,50))
}
