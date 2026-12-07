import { createMotionPath } from './hero-motion.mjs'

export function distanceToText(point,rects) {
 return Math.min(...rects.map(r => Math.hypot(Math.max(r.left-point.x,0,point.x-r.right),Math.max(r.top-point.y,0,point.y-r.bottom))))
}
export const cometProgress=offset=>Math.max(0,Math.min(1,-offset/1000))
export const HERO_TAIL_LENGTH=84

export function mergeLightContacts(states) {
 return {glow:Math.max(0,...states.map(s=>s.glow)),contact:states.some(s=>s.contact),flash:states.some(s=>s.flash)}
}

export function createContactGate() {
 let pass, cancelled=false, flashed=false
 return {
  begin(next) {if(next!==pass){pass=next;cancelled=false;flashed=false}},
  cancel() {cancelled=true},
  sample(headDistance,tailDistance) {
   if(cancelled || !Number.isFinite(tailDistance))return {glow:0,flash:false,contact:false}
   const contact=tailDistance<=5,flash=contact && !flashed
   if(flash)flashed=true
   return {glow:contact?1:Math.max(0,Math.min(.65,(65-Math.min(headDistance,tailDistance))/90)),flash,contact}
  },
 }
}

// Each moving SVG paints only its tail-sized tile. Transform playback is composited.
export function connectHeroEnergy(root,target,options={}) {
 const {containerSelector='.mwa-hero',durations=[7200,7200,7200,8600],delays=[0,-1200,-2400,-600],retargetPaths,animationName='mwa-headline-energy',opacity}=options
 const svg=root.querySelector('.mwa-orbit-geometry')
 const paths=[...svg.querySelectorAll('.mwa-orbit-guides path')]
 const tracks=[...root.querySelectorAll('.mwa-orbit-comet')].map((element,index)=>({
  element,path:paths[index],gate:createContactGate(),index,
  segments:[...element.querySelectorAll('path')].map(path=>({path,length:Number(path.dataset.tailLength),width:Number(path.getAttribute('stroke-width'))})),
 }))
 let running=false,disposed=false,frame=0,lastSample=0,geometry,strength=0,touching=false
 const clear=()=>{touching=false;target.dataset.energy='idle';target.dataset.energyContact='false';target.style.removeProperty('--mwa-energy-strength');strength=0}
 const finish=event=>{if(event.animationName===animationName)target.dataset.energy=touching?'holding':'idle'}
 const draw=(track,progress)=>{
  const head=track.motion.at(progress),{anchorX,anchorY}=track.bounds
  for(const segment of track.segments){
   const points=track.motion.tail(progress,segment.length/1000,segment.length<=2?1:16).reverse()
   const d=points.map((point,i)=>`${i?'L':'M'}${(point.x-head.x+anchorX).toFixed(2)} ${(point.y-head.y+anchorY).toFixed(2)}`).join(' ')
   if(segment.d!==d){segment.path.setAttribute('d',d);segment.d=d}
  }
 }
 const measure=()=>{
  if(disposed)return
  const hero=root.closest(containerSelector).getBoundingClientRect()
  const textRange=document.createRange()
  textRange.selectNodeContents(target)
  const clientRects=[...(retargetPaths?textRange.getClientRects():target.getClientRects())].filter(r=>r.width && r.height)
  const matrix=svg.getScreenCTM()
  if(!clientRects.length || !matrix || !hero.width || !hero.height)return
  const rects=clientRects.map(r=>({left:r.left-hero.left,top:r.top-hero.top,right:r.right-hero.left,bottom:r.bottom-hero.top}))
  const signature=JSON.stringify([hero.width,hero.height,rects])
  if(geometry?.signature===signature)return
  const resized=Boolean(geometry)
  clear()
  const node=target.firstChild,range=document.createRange()
  let wordRects=clientRects
  if(node?.nodeType===Node.TEXT_NODE && node.textContent.includes('Automation')){
   const start=node.textContent.indexOf('Automation')
   range.setStart(node,start);range.setEnd(node,start+'Automation'.length)
   wordRects=[...range.getClientRects()].filter(r=>r.width && r.height)
  }
  const r=wordRects.at(-1) || clientRects.at(-1)
  const point=new DOMPoint(r.left+r.width*.5,r.top+r.height*.6).matrixTransform(matrix.inverse())
  const {x,y}=point,remaining=1530-x
  if(retargetPaths)retargetPaths({paths,target,rects:clientRects,matrix,hero})
  else paths[3].setAttribute('d',`M-90 ${y+210} C${x*.24} ${y-210} ${x*.55} ${y+180} ${x} ${y} C${x+remaining*.3} ${y-220} ${x+remaining*.7} ${y+240} 1530 ${Math.min(600,y+100)}`)
  const alpha=opacity ?? (hero.width<=560?.6:.72),strokeScale=Math.sqrt(Math.abs(matrix.a*matrix.d-matrix.b*matrix.c))
  for(const track of tracks){
   const currentTime=track.animation?.currentTime ?? 0
   track.animation?.cancel()
   const length=track.path.getTotalLength()
   track.motion=createMotionPath(t=>{
    const p=track.path.getPointAtLength(length*t)
    return {x:matrix.a*p.x+matrix.c*p.y+matrix.e-hero.left,y:matrix.b*p.x+matrix.d*p.y+matrix.f-hero.top}
   })
   track.bounds=track.motion.bounds(HERO_TAIL_LENGTH/1000,Math.max(8,strokeScale*9))
   const {width,height,anchorX,anchorY}=track.bounds
   track.element.setAttribute('width',width);track.element.setAttribute('height',height)
   for(const segment of track.segments)segment.path.setAttribute('stroke-width',String(segment.width*strokeScale))
   const keyframes=track.motion.points.map((p,index)=>{
    const progress=index/(track.motion.points.length-1)
    const fade=Math.max(0,Math.min(1,progress/.03,(1-progress)/.03,p.x/(hero.width*.12),(hero.width-p.x)/(hero.width*.06)))
    return {transform:`translate3d(${p.x-anchorX}px,${p.y-anchorY}px,0)`,opacity:alpha*fade}
   })
   track.animation=track.element.animate(keyframes,{duration:durations[track.index],delay:delays[track.index],iterations:Infinity,easing:'linear',fill:'both'})
   track.animation.id=`mwa-orbit-pass-${track.index+1}`
   track.animation.pause();track.animation.currentTime=currentTime
   const timing=track.animation.effect.getComputedTiming()
   track.gate.begin(timing.currentIteration)
   if(resized)track.gate.cancel()
   draw(track,timing.progress ?? 0)
   if(running)track.animation.play()
  }
  geometry={rects,signature}
 }
 const apply=(glow,contact,flash,identity)=>{
  touching=contact
  if(target.dataset.energyContact!==String(contact))target.dataset.energyContact=String(contact)
  if(Math.abs(strength-glow)>.025){strength=glow;target.style.setProperty('--mwa-energy-strength',String(glow))}
  if(flash){target.dataset.energy='active';target.dataset.energyPass=identity}
  else if(target.dataset.energy!=='active' && target.dataset.energy!==(contact?'holding':'idle'))target.dataset.energy=contact?'holding':'idle'
 }
 const tick=now=>{
  frame=0
  if(!running || !geometry)return
  if(now-lastSample>=32){
   lastSample=now
   const states=[]
   let identity=''
   for(const track of tracks){
    const timing=track.animation.effect.getComputedTiming(),progress=timing.progress ?? 0
    track.gate.begin(timing.currentIteration)
    draw(track,progress)
    const points=track.motion.tail(progress,HERO_TAIL_LENGTH/1000)
    const headDistance=distanceToText(points[0],geometry.rects)
    const tailDistance=Math.min(...points.map(p=>distanceToText(p,geometry.rects)))
    const state=track.gate.sample(headDistance,tailDistance)
    states.push(state)
    if(state.flash)identity=`${track.index}:${timing.currentIteration}`
   }
   const combined=mergeLightContacts(states)
   apply(combined.glow,combined.contact,combined.flash,identity)
  }
  frame=requestAnimationFrame(tick)
 }
 const start=()=>{if(running && geometry && !frame)frame=requestAnimationFrame(tick)}
 const resize=new ResizeObserver(()=>{if(geometry || running){measure();start()}})
 resize.observe(root.closest(containerSelector));resize.observe(target)
 const remeasure=()=>{if(geometry || running){measure();start()}}
 window.addEventListener('resize',remeasure)
 target.addEventListener('animationend',finish)
 return {
  setRunning(value){
   if(disposed)return
   running=value
   if(value){measure();for(const track of tracks)track.animation?.play();start()}
   else{cancelAnimationFrame(frame);frame=0;for(const track of tracks)track.animation?.pause();clear()}
  },
  destroy(){disposed=true;cancelAnimationFrame(frame);for(const track of tracks)track.animation?.cancel();resize.disconnect();window.removeEventListener('resize',remeasure);target.removeEventListener('animationend',finish);clear()},
 }
}
