import test from 'node:test'
import assert from 'node:assert/strict'
import { distanceToText, createContactGate, cometProgress } from './hero-energy.mjs'

test('distance uses actual wrapped text fragments, not empty space in their union',()=>{
 const rects=[{left:10,right:65,top:10,bottom:30},{left:10,right:150,top:40,bottom:60}]
 assert.equal(distanceToText({x:110,y:20},rects),20)
 assert.equal(distanceToText({x:110,y:45},rects),0)
})
test('negative rendered dash offsets move forward from the left-hand path start',()=>{
 assert.equal(cometProgress(0),0)
 assert.equal(cometProgress(-500),.5)
 assert.equal(cometProgress(-1000),1)
})
test('contact flashes once and holds while the tail remains under text',()=>{
 const gate=createContactGate();gate.begin(0)
 assert.deepEqual(gate.sample(150,100),{glow:0,flash:false,contact:false})
 assert.equal(gate.sample(30,30).flash,false)
 assert.equal(gate.sample(0,0).flash,true)
 const tail=gate.sample(85,0)
 assert.equal(tail.contact,true);assert.equal(tail.glow,1);assert.equal(tail.flash,false)
 assert.equal(gate.sample(150,110).contact,false)
 assert.equal(gate.sample(0,0).flash,false)
 gate.begin(1);assert.equal(gate.sample(0,0).flash,true)
})
test('near misses and responsive repositioning do not flash',()=>{
 const gate=createContactGate();gate.begin(0)
 for(const d of [200,100,40,15,25,50]) assert.equal(gate.sample(d,d).flash,false)
 gate.cancel();assert.equal(gate.sample(0,0).contact,false)
 gate.begin(0);assert.equal(gate.sample(0,0).flash,false)
 gate.begin(1);assert.equal(gate.sample(0,0).flash,true)
})

test('overlapping stars keep the glow until the last head or tail leaves',async()=>{
 const {mergeLightContacts}=await import('./hero-energy.mjs')
 assert.equal(typeof mergeLightContacts,'function')
 const a=createContactGate(),b=createContactGate();a.begin(0);b.begin(0)
 a.sample(0,0);b.sample(0,0)
 const mixed=mergeLightContacts([a.sample(150,100),b.sample(90,0)])
 assert.equal(mixed.contact,true);assert.equal(mixed.glow,1);assert.equal(mixed.flash,false)
 assert.equal(mergeLightContacts([a.sample(180,140),b.sample(180,100)]).contact,false)
})
