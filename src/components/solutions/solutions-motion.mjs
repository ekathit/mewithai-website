import { connectServiceCardTilt } from '../landing/service-card-tilt.mjs'

export function selectionOrigin(source,panel) {
 if(!source || !(panel.width>0 && panel.height>0))return {x:50,y:50}
 const clamp=value=>Math.max(0,Math.min(100,value))
 return {x:clamp((source.left+source.width/2-panel.left)/panel.width*100),y:clamp((source.top+source.height/2-panel.top)/panel.height*100)}
}

export function connectSolutionsMotion(root) {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const cards=[...root.querySelectorAll('.sol-editorial-card')],heading=root.querySelector('.sol-overview-copy h2')
 const reveals=new Map(cards.map((card,index)=>[card,index*75]))
 if(heading)reveals.set(heading,0)
 const active=new Set(),cleanups=[],artTimers=new Map()
 let lastCard=null,mode=root.dataset.mode
 const permitted=()=>!reduced.matches && !document.hidden
 const pauseArt=card=>{
  clearTimeout(artTimers.get(card));artTimers.delete(card)
  card.dataset.solArtActive='false'
 }
 const pulseArt=(card,duration=4000)=>{
  if(!permitted() || root.dataset.mode!=='explore')return
  clearTimeout(artTimers.get(card));card.dataset.solArtActive='true'
  artTimers.set(card,setTimeout(()=>pauseArt(card),duration))
 }
 const play=(element,keyframes,options)=>{
  const animation=element.animate(keyframes,{fill:'both',...options})
  const record={element,animation};active.add(record)
  animation.onfinish=()=>{active.delete(record);animation.cancel()}
 }
 const show=element=>{
  if(element.dataset.solReveal==='done')return
  element.dataset.solReveal='done'
  if(!permitted())return
  const hero=element===heading
  play(element,hero?[
   {opacity:.35,clipPath:'inset(0 0 100% 0)',transform:'translateY(9px)'},
   {opacity:1,clipPath:'inset(0)',transform:'none'},
  ]:[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{
   duration:hero?720:520,delay:reveals.get(element),easing:'cubic-bezier(.2,.7,.2,1)',
  })
 }
 for(const element of reveals.keys())element.dataset.solReveal=permitted()?'waiting':'done'
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   entry.target.dataset.inView=String(entry.isIntersecting)
   if(cards.includes(entry.target))entry.isIntersecting?pulseArt(entry.target):pauseArt(entry.target)
   if(entry.isIntersecting && reveals.has(entry.target))show(entry.target)
  }
 },{threshold:.08})
 for(const element of [...reveals.keys(),...root.querySelectorAll('.sol-slide')])observer.observe(element)
 const sync=()=>{
  root.dataset.solRunning=String(permitted())
  for(const card of cards)permitted() && card.dataset.inView==='true'?pulseArt(card):pauseArt(card)
  if(reduced.matches){
   for(const {animation} of active)animation.cancel()
   active.clear();for(const element of reveals.keys())element.dataset.solReveal='done'
  }else for(const {animation} of active)document.hidden?animation.pause():animation.play()
 }
 sync();reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync)
 for(const card of cards){
  cleanups.push(connectServiceCardTilt(card,card,{
   onFrame:({bounds,clientX,clientY})=>{
    pulseArt(card,2500)
    card.style.setProperty('--sol-spot-x',`${(clientX-bounds.left).toFixed(1)}px`)
    card.style.setProperty('--sol-spot-y',`${(clientY-bounds.top).toFixed(1)}px`)
   },
   onReset:()=>{card.style.removeProperty('--sol-spot-x');card.style.removeProperty('--sol-spot-y');pauseArt(card)},
  }))
  const remember=()=>{lastCard=card.getBoundingClientRect()}
  card.addEventListener('click',remember,{capture:true});cleanups.push(()=>card.removeEventListener('click',remember,true))
  const focus=()=>pulseArt(card)
  card.addEventListener('focus',focus);cleanups.push(()=>card.removeEventListener('focus',focus))
 }
 const showcase=root.querySelector('.sol-showcase')
 if(showcase)cleanups.push(connectServiceCardTilt(showcase,showcase,{
  onFrame:({tilt})=>{showcase.style.setProperty('--sol-parallax-x',`${(-tilt.y*1.3).toFixed(2)}px`);showcase.style.setProperty('--sol-parallax-y',`${(tilt.x*1.3).toFixed(2)}px`)},
  onReset:()=>{showcase.style.removeProperty('--sol-parallax-x');showcase.style.removeProperty('--sol-parallax-y')},
 }))
 for(const button of root.querySelectorAll('.sol-intro-actions>a,.sol-cta')){
  cleanups.push(connectServiceCardTilt(button,button,{
   onFrame:({tilt})=>{button.style.setProperty('--sol-magnet-x',`${(tilt.y*.8).toFixed(2)}px`);button.style.setProperty('--sol-magnet-y',`${(-tilt.x*.8).toFixed(2)}px`)},
   onReset:()=>{button.style.removeProperty('--sol-magnet-x');button.style.removeProperty('--sol-magnet-y')},
  }))
 }
 return {
  setMode(next){
   if(next===mode)return
   mode=next
   for(const card of cards)next==='explore' && card.dataset.inView==='true'?pulseArt(card):pauseArt(card)
   if(next!=='focus' || !permitted())return
   const panel=root.querySelector('.sol-focus')
   const origin=selectionOrigin(lastCard,panel.getBoundingClientRect())
   panel.style.transformOrigin=`${origin.x}% ${origin.y}%`
   play(panel,[{opacity:.4,transform:'translateY(8px) scale(.975)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.7,.2,1)'})
  },
  destroy(){
   observer.disconnect();for(const cleanup of cleanups)cleanup()
   for(const card of cards)pauseArt(card)
   for(const {animation} of active)animation.cancel()
   reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync)
   delete root.dataset.solRunning
   for(const element of reveals.keys())delete element.dataset.solReveal
  },
 }
}
