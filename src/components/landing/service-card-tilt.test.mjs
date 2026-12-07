import test from 'node:test'
import assert from 'node:assert/strict'

test('card tilt stays within three degrees, is neutral at center and handles invalid geometry',async()=>{
 const {tiltAtPoint}=await import('./service-card-tilt.mjs')
 assert.equal(typeof tiltAtPoint,'function')
 const rect={left:100,top:200,width:400,height:300}
 assert.deepEqual(tiltAtPoint(rect,300,350),{x:0,y:0})
 assert.deepEqual(tiltAtPoint(rect,100,200),{x:3,y:-3})
 assert.deepEqual(tiltAtPoint(rect,500,500),{x:-3,y:3})
 assert.deepEqual(tiltAtPoint(rect,20000,-20000),{x:3,y:3})
 assert.deepEqual(tiltAtPoint({...rect,width:0},300,350),{x:0,y:0})
 assert.deepEqual(tiltAtPoint(rect,NaN,350),{x:0,y:0})
})
