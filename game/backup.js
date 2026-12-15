import {canFit,heads,drives} from './refit.js'
import {entries,studies,forms} from './invention.js'
import {count,tunes,fresh,finish,available,restoreSystems} from './engine.js'
import {patterns} from './drive.js'
import {finishSystem,emptySystem,options} from './systems.js'

// Files contain a checkpoint between runs. Bank active runs in a copy only.
export function backup(state){
  const s=JSON.parse(JSON.stringify(state))
  finish(s)
  finishSystem(s.big)
  finishSystem(s.cosmos)
  return JSON.stringify({machine:1,save:s})
}
function check(ok){if(!ok)throw Error('Invalid checkpoint')}
function num(n){check(Number.isFinite(n)&&n>=0&&n<1e100);return n}
function index(n,size){check(Number.isInteger(n)&&n>=0&&n<size);return n}
function modules(list){check(Array.isArray(list)&&list.length<=6);return list.map(i=>index(i,3))}
function build(b){
  const parts=[0]
  check(b.parts[0]===0&&b.parts.length<=count)
  for(const id of b.parts.slice(1)){
    check(available({parts}).includes(id))
    parts.push(id)
  }
  const levels=tunes.map((t,i)=>index(b.levels[i],t[4]+1))
  const layout=b.layout?.map(({id,x,y,parent},i)=>{
    check(id===parts[i]&&Number.isInteger(x)&&Number.isInteger(y))
    if(!i){check(!x&&!y);return {id:0,x:0,y:0}}
    return {id,x,y,parent}
  })??null
  if(layout){
    const nodes=new Map(layout.map(p=>[p.id,p]))
    check(layout.length===parts.length&&new Set(layout.map(p=>p.x+','+p.y)).size===layout.length)
    for(let p of layout){
      for(let n=0;p.id;n++){
        const q=nodes.get(p.parent)
        check(n<count&&q&&Math.abs(q.x-p.x)+Math.abs(q.y-p.y)===1)
        p=q
      }
    }
  }
  const mods={}
  for(const id of parts)if(b.mods?.[id])mods[id]=index(b.mods[id],forms.length)
  const portal=b.portal??[],stack=b.stack??null
  check(Array.isArray(portal)&&(!portal.length||portal.length===2&&portal[0]!==portal[1]&&portal.every(i=>parts.includes(i))))
  check(stack===null||parts.includes(stack))
  const kits={}
  for(const id of parts)if(b.kits?.[id]!=null){
    check(canFit(id))
    kits[id]=index(b.kits[id],heads.length*drives.length)
  }
  const route=num(b.route??0)
  check(route<=100)
  return {kits,route,parts,levels,layout,mods,portal,stack,design:index(b.design,patterns.length),angle:num(b.angle)}
}
function system(data,kind,n){
  const out=emptySystem()
  for(const id of data.built){
    check(options(kind,out,n).includes(id))
    out.built.push(id)
  }
  for(const key of ['bank','best','rounds'])out[key]=num(data[key])
  if(data.archive&&kind!==3){
    out.archive={}
    for(let i=0;i<n;i++){
      if(!data.archive[i])continue
      const b=build(data.archive[i])
      check(b.parts.length===count&&b.layout)
      out.archive[i]=b
    }
  }
  return out
}
// Copy only known fields. Never pass user-supplied markup to the renderer.
export function restoreFile(text){
  check(text.length<500000)
  const {machine,save:s}=JSON.parse(text)
  check(machine===1&&['ready','shop','ascend','universal','complete'].includes(s.phase))
  const out={...fresh(modules(s.cores)),...build(s),phase:s.phase}
  check(Array.isArray(s.universe)&&s.universe.length<=3)
  out.universe=s.universe.map((unit,i)=>{
    const cores=modules(unit.cores)
    check(cores.length===6)
    return {cores,power:index(unit.power,3),assembly:unit.assembly?system(unit.assembly,i,6):undefined}
  })
  const n=out.universe.length
  check((n===3)===['universal','complete'].includes(out.phase))
  check((out.cores.length===6)===['ascend','universal','complete'].includes(out.phase))
  for(const k of ['coins','total','rounds','turns'])out[k]=num(s[k])
  for(const k of ['sound','music','reduced','manual'])out[k]=!!s[k]
  out.patents=[...new Set((s.patents??[]).map(i=>index(i,4)))]
  if(s.spare)out.spare=build({...s,kits:s.spare}).kits
  out.momentum=Math.min(1e6,num(s.momentum??0))
  out.patterns=[...new Set([0,...s.patterns.map(i=>index(i,patterns.length))])]
  check(out.patterns.includes(out.design))
  out.big=system(s.big,Math.min(n,2),out.cores.length)
  out.cosmos=system(s.cosmos,3,n)
  const l=s.lab
  if(l){
    const ids=(items,n)=>[...new Set(items.map(i=>index(i,n)))]
    check(Array.isArray(l.crew)&&l.crew.length===6)
    out.lab={insight:num(l.insight),peak:index(l.peak,count+1),known:ids(l.known,studies.length),
      book:ids(l.book,entries.length),crew:l.crew.map(i=>index(i,4)),seen:index(l.seen,entries.length+1),autoBuild:!!l.autoBuild}
    out.rivets=num(s.rivets)
  }else delete out.lab
  return restoreSystems(out)
}
