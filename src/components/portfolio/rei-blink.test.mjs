import test from 'node:test'
import assert from 'node:assert/strict'
import { createReiBlinkPlayer, reiBlinkTimeline, nextReiBlinkDelay } from './rei-blink.mjs'
function clock(){let now=0,id=0;const jobs=new Map();return {schedule(fn,ms){jobs.set(++id,{at:now+ms,fn});return id},cancel(id){jobs.delete(id)},advance(ms){const end=now+ms;while(true){const job=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];if(!job||job[1].at>end)break;now=job[1].at;jobs.delete(job[0]);job[1].fn()}now=end},count:()=>jobs.size,time:()=>now}}
test('Rei uses open-half-closed-half-open with 90/100/90ms eyelid steps and 4–7s gaps',()=>{
 assert.deepEqual(reiBlinkTimeline.map(x=>x.state),['open','half','closed','half','open'])
 assert.deepEqual(reiBlinkTimeline.map(x=>x.duration),[0,90,100,90,0])
 assert.equal(nextReiBlinkDelay(()=>0),4000);assert.equal(nextReiBlinkDelay(()=>1),7000)
 const c=clock(),seen=[];const p=createReiBlinkPlayer({showFrame:s=>seen.push([c.time(),s]),schedule:c.schedule,cancel:c.cancel,random:()=>0})
 p.resume();p.resume();assert.equal(c.count(),1);c.advance(3999);assert.deepEqual(seen,[]);c.advance(281)
 assert.deepEqual(seen,[[4000,'open'],[4000,'half'],[4090,'closed'],[4190,'half'],[4280,'open']]);assert.equal(c.count(),1)
 p.destroy();assert.equal(c.count(),0)
})
test('pause resets open and cancels work; resume has one loop; destruction cannot restart',()=>{
 const c=clock(),seen=[];const p=createReiBlinkPlayer({showFrame:s=>seen.push(s),schedule:c.schedule,cancel:c.cancel,random:()=>0})
 p.resume();c.advance(4100);assert.equal(seen.at(-1),'closed');p.pause();assert.equal(seen.at(-1),'open');assert.equal(c.count(),0)
 c.advance(20000);assert.equal(c.count(),0);p.resume();p.resume();assert.equal(c.count(),1);p.destroy();p.resume();c.advance(20000);assert.equal(c.count(),0);assert.equal(seen.at(-1),'open')
})
