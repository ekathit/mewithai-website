import test from 'node:test'
import assert from 'node:assert/strict'

test('selection expansion uses the chosen card position and stays bounded after responsive changes',async()=>{
 const {selectionOrigin}=await import('./solutions-motion.mjs')
 assert.equal(typeof selectionOrigin,'function')
 const panel={left:100,top:100,width:1000,height:500}
 assert.deepEqual(selectionOrigin({left:100,top:100,width:200,height:100},panel),{x:10,y:10})
 assert.deepEqual(selectionOrigin({left:-900,top:2000,width:10,height:20},panel),{x:0,y:100})
 assert.deepEqual(selectionOrigin(null,panel),{x:50,y:50})
 assert.deepEqual(selectionOrigin({left:100,top:100,width:200,height:100},{...panel,width:0}),{x:50,y:50})
})
