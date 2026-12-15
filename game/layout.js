// Saved coordinates are measured in axle spacings. Links reference stable part IDs.
const sides=[[1,0],[0,-1],[-1,0],[0,1]]
const key=(x,y)=>x+','+y
const index=points=>new Map(points.map(p=>[key(p.x,p.y),p]))
const adjacent=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y)===1
export const pitchX=187, pitchY=186
export function pixels(points){
  const result=points.map(p=>({...p,x:p.x*pitchX,y:p.y*pitchY}))
  const lookup=new Map(result.map(p=>[p.id,p]))
  for(const p of result)p.parent=lookup.get(p.parent)
  return result
}
export function sockets(points,id){
  const occupied=index(points), slots=new Map()
  for(const parent of points){
    // The first belt needs a drive gear on the other end.
    if(id===2 && points.length===2 && parent.id!==1)continue
    for(const [dx,dy] of sides){
      const x=parent.x+dx,y=parent.y+dy,k=key(x,y)
      if(!occupied.has(k)&&!slots.has(k))slots.set(k,{x,y,id,parent:parent.id})
    }
  }
  return [...slots.values()]
}
function automatic(points,id,ch){
  const choices=sockets(points,id)
  if(id===1)return choices[0]
  if(id===2)return choices.find(p=>p.y===points[1].y-1)??choices[0]
  function score({x,y}){
    const bias=[x,y,-x][id%3]
    return x*x*1.17+y*y+.58*bias+.26*y+Math.sin(x*13+y*7+ch)*.27
  }
  return choices.sort((a,b)=>score(a)-score(b))[0]
}
export function layoutOf(s){
  if(s.layout)return s.layout
  // Reproduce the original build order exactly for saves made before manual placement.
  const points=[{id:0,x:0,y:0}]
  for(const id of s.parts.slice(1)) points.push(automatic(points,id,s.cores.length))
  return points
}
export function addPart(s,id,spot){
  if(spot===undefined&&!s.layout)return true
  const points=layoutOf(s)
  const next=spot===undefined ? automatic(points,id,s.cores.length)
    : sockets(points,id).find(p=>p.x===spot?.x && p.y===spot?.y)
  if(!next)return false
  s.layout=[...points,next]
  return true
}
// Rebuild the drive tree from the crank after moving or exchanging two parts.
// A part cannot move if that would leave any mechanism without power.
export function relocate(points,id,spot){
  const source=points.find(p=>p.id===id)
  if(!source||!id||!Number.isInteger(spot?.x)||!Number.isInteger(spot?.y))return null
  const to=points.find(p=>p.x===spot.x&&p.y===spot.y)
  if(to?.id===0||to===source)return null
  const next=points.map(p=>{
    const dest=p===source?spot:p===to?source:p
    return {...p,x:dest.x,y:dest.y}
  })
  const grid=index(next),queue=[next[0]],seen=new Set([0])
  if(grid.size!==next.length)return null
  for(const parent of queue){
    for(const [dx,dy] of sides){
      const p=grid.get(key(parent.x+dx,parent.y+dy))
      if(!p||seen.has(p.id))continue
      // Keep the first pulley on its original drive gear whenever possible.
      if(p.id===2&&parent.id!==1&&adjacent(p,next[1])&&adjacent(next[1],next[0]))continue
      p.parent=parent.id
      queue.push(p)
      seen.add(p.id)
    }
  }
  return seen.size===next.length?next:null
}
