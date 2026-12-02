import test from 'node:test'
import assert from 'node:assert/strict'
import { initialCarousel, carouselReducer } from './carousel.mjs'
const step=(s,action)=>carouselReducer(s,action)
test('Explore defaults to Automation; opening a category focuses that category',()=>{
 assert.deepEqual(initialCarousel,{selected:0,position:1,mode:'explore',moving:false})
 const s=step(initialCarousel,{type:'open',index:2});assert.equal(s.mode,'focus');assert.equal(s.selected,2);assert.equal(s.position,3);assert.equal(s.moving,false)
})
test('forward and backward wrap use identical endpoint clones then settle',()=>{
 let s=step(initialCarousel,{type:'open',index:3});s=step(s,{type:'move',direction:1});assert.equal(s.position,5);assert.equal(s.selected,0);assert.equal(s.moving,true)
 s=step(s,{type:'settle'});assert.equal(s.position,1);assert.equal(s.moving,false)
 s=step(s,{type:'move',direction:-1});assert.equal(s.position,0);assert.equal(s.selected,3);assert.equal(step(s,{type:'settle'}).position,4)
})
test('return to Explore retains selection; automatic selection never opens Focus',()=>{
 const selected=step(initialCarousel,{type:'open',index:2});const s=step(selected,{type:'explore'});assert.equal(s.selected,2);assert.equal(s.mode,'explore')
 const auto=step(s,{type:'move',direction:1,automatic:true});assert.equal(auto.selected,3);assert.equal(auto.mode,'explore');assert.equal(auto.moving,false)
})
test('rapid requests cannot corrupt an in-flight track; dot choice settles independently',()=>{
 const s=step(step(initialCarousel,{type:'open',index:0}),{type:'move',direction:1});assert.equal(step(s,{type:'move',direction:1}),s)
 const dot=step(s,{type:'open',index:3,reduced:true});assert.equal(dot.selected,3);assert.equal(dot.position,4);assert.equal(dot.moving,false)
})
test('reduced motion changes slide immediately without waiting for transitionend',()=>{
 const s=step(step(initialCarousel,{type:'open',index:3}),{type:'move',direction:1,reduced:true});assert.equal(s.position,1);assert.equal(s.selected,0);assert.equal(s.moving,false)
})
test('invalid commands cannot expose missing service content',()=>{
 assert.equal(step(initialCarousel,{type:'open',index:4}),initialCarousel)
 assert.equal(step(initialCarousel,{type:'move',direction:3}),initialCarousel)
})

test('horizontal swipe changes service; vertical reading, small movement and invalid coordinates do not',async()=>{
 const { swipeDirection }=await import('./carousel.mjs')
 assert.equal(swipeDirection(-80,12),1)
 assert.equal(swipeDirection(80,-12),-1)
 assert.equal(swipeDirection(20,2),0)
 assert.equal(swipeDirection(80,100),0)
 assert.equal(swipeDirection(NaN,0),0)
 assert.equal(swipeDirection(Infinity,0),0)
})
test('repeated manual moves loop through every service in both directions without exposing clones after settling',()=>{
 let state=step(initialCarousel,{type:'open',index:0})
 for(const direction of [1,-1])for(let i=0;i<20;i++){
  const previous=state.selected
  state=step(state,{type:'move',direction})
  assert.equal(state.selected,(previous+direction+4)%4)
  state=step(state,{type:'settle'})
  assert.equal(state.position,state.selected+1)
 }
})
