import test from 'node:test'
import assert from 'node:assert/strict'
import { createBlinkPlayer, blinkTimeline, nextBlinkDelay } from './rapee-blink.mjs'
function clock(){let now=0,id=0;const jobs=new Map();return {schedule(fn,ms){jobs.set(++id,{at:now+ms,fn});return id},cancel(id){jobs.delete(id)},advance(ms){const end=now+ms;while(true){const job=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];if(!job||job[1].at>end)break;now=job[1].at;jobs.delete(job[0]);job[1].fn()}now=end},count:()=>jobs.size,time:()=>now}}
test('blink uses exact five states over 240ms and randomized 4–8 second gaps',()=>{
 assert.deepEqual(blinkTimeline.map(x=>x.state),['open','half','closed','half','open']);assert.equal(blinkTimeline.reduce((n,s)=>n+s.duration,0),240)
 assert.equal(nextBlinkDelay(()=>0),4000);assert.equal(nextBlinkDelay(()=>1),8000)
 const c=clock(),seen=[];const p=createBlinkPlayer({showFrame:s=>seen.push([c.time(),s]),schedule:c.schedule,cancel:c.cancel,random:()=>0});p.resume();c.advance(3999);assert.deepEqual(seen,[]);c.advance(241);assert.deepEqual(seen,[[4000,'open'],[4045,'half'],[4090,'closed'],[4150,'half'],[4195,'open']]);assert.equal(c.count(),1);p.destroy();assert.equal(c.count(),0)
})
test('pause resets open, cancels all work, and resume never creates duplicate loops',()=>{
 const c=clock(),seen=[];const p=createBlinkPlayer({showFrame:s=>seen.push(s),schedule:c.schedule,cancel:c.cancel,random:()=>0});p.resume();p.resume();assert.equal(c.count(),1);c.advance(4090);assert.equal(seen.at(-1),'closed');p.pause();assert.equal(seen.at(-1),'open');assert.equal(c.count(),0);c.advance(20000);assert.equal(c.count(),0);p.resume();assert.equal(c.count(),1);p.destroy();c.advance(20000);assert.equal(c.count(),0)
})
