import test from 'node:test'
import assert from 'node:assert/strict'
import { effectOptions, glowPosition, nearestAngle } from './effect-options.mjs'
test('visual configuration is bounded and static mode explicitly pauses movement',()=>{
 const s=effectOptions({intensity:9,opacity:-1,blur:Infinity,speed:0,animated:false})
 assert.equal(s['--mwe-intensity'],1.5);assert.equal(s['--mwe-opacity'],0);assert.equal(s['--mwe-blur'],'18px');assert.equal(s['--mwe-speed'],'8s');assert.equal(s['--mwe-play'],'paused')
})
test('cursor glow remains inactive at center, outside proximity and zero-size elements',()=>{
 const r={left:10,top:20,width:100,height:50}
 assert.equal(glowPosition(r,60,45).active,false);assert.equal(glowPosition(r,200,45).active,false);assert.equal(glowPosition({...r,width:0},10,30).active,false)
 assert.equal(glowPosition(r,112,45).active,true);assert.equal(glowPosition(r,112,45).angle,90)
})

test('cursor highlight crosses the angle boundary without a full revolution',()=>{assert.equal(nearestAngle(179,-179),181);assert.equal(nearestAngle(-179,179),-181)})
