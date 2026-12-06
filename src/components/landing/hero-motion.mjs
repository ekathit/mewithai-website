// SVG geometry is read once per layout. Playback uses only these cached points.
export function createMotionPath(pointAt,steps=256) {
 const points=Array.from({length:steps+1},(_,i)=>pointAt(i/steps))
 const at=progress=>{
  const index=Math.max(0,Math.min(1,progress))*steps
  const lo=Math.floor(index),hi=Math.min(steps,lo+1),mix=index-lo
  return {x:points[lo].x+(points[hi].x-points[lo].x)*mix,y:points[lo].y+(points[hi].y-points[lo].y)*mix}
 }
 const tail=(progress,fraction,count=16)=>Array.from({length:count+1},(_,i)=>at(Math.max(0,progress-fraction*i/count)))
 const bounds=(fraction,margin)=>{
  let left=0,right=0,top=0,bottom=0
  for(let i=0;i<=steps;i++){
   const head=points[i]
   for(const point of tail(i/steps,fraction)){
    const x=point.x-head.x,y=point.y-head.y
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
   }
  }
  return {width:Math.ceil(right-left+2*margin),height:Math.ceil(bottom-top+2*margin),anchorX:margin-left,anchorY:margin-top}
 }
 return {points,at,tail,bounds}
}
