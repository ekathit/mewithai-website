import test from 'node:test'
import assert from 'node:assert/strict'

test('cached motion follows a curved path without querying SVG during playback',async()=>{
 const {createMotionPath}=await import('./hero-motion.mjs')
 assert.equal(typeof createMotionPath,'function')
 let reads=0
 const exact=t=>({x:1000*t,y:100*Math.sin(t*Math.PI*2)})
 const motion=createMotionPath(t=>{reads++;return exact(t)})
 const cachedReads=reads
 for(let i=0;i<=1000;i++){
  const t=i/1000,point=motion.at(t),expected=exact(t)
  assert.ok(Math.hypot(point.x-expected.x,point.y-expected.y)<.02)
  motion.tail(t,.084)
 }
 assert.equal(reads,cachedReads,'playback must use cached coordinates only')
})

test('curved tail stays behind its head and fits inside the small paint surface',async()=>{
 const {createMotionPath}=await import('./hero-motion.mjs')
 const motion=createMotionPath(t=>({x:t*1500,y:200*Math.sin(t*Math.PI*3)}))
 const bounds=motion.bounds(.084,8)
 assert.ok(bounds.width<160,'paint width must be bounded by the tail, not the full hero')
 for(let i=0;i<=100;i++){
  const head=motion.at(i/100),tail=motion.tail(i/100,.084)
  assert.deepEqual(tail[0],head)
  assert.ok(tail.at(-1).x<=head.x)
  for(const p of tail){
   const x=p.x-head.x+bounds.anchorX,y=p.y-head.y+bounds.anchorY
   assert.ok(x>=0 && x<=bounds.width && y>=0 && y<=bounds.height)
  }
 }
})
