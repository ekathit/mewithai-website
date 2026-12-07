export function tiltAtPoint(rect,clientX,clientY) {
 if(!(rect.width>0 && rect.height>0) || ![rect.left,rect.top,clientX,clientY].every(Number.isFinite))return {x:0,y:0}
 const clamp=value=>Math.max(-1,Math.min(1,value))
 return {x:clamp(1-2*(clientY-rect.top)/rect.height)*3 || 0,y:clamp(2*(clientX-rect.left)/rect.width-1)*3 || 0}
}

// Same fine-pointer/reduced-motion lifecycle as the existing GlowingEffect.
// A frame is scheduled only in response to pointer movement, never while idle.
export function connectServiceCardTilt(card,hitArea=card,{onFrame,onReset}={}) {
 const fine=matchMedia('(hover: hover) and (pointer: fine)')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let attached=false,frame=0,bounds=null,lastX=0,lastY=0
 const reset=()=>{
  cancelAnimationFrame(frame);frame=0;bounds=null
  if(card.dataset.tilting==='true'){
   delete card.dataset.tilting
   card.style.removeProperty('--mwa-tilt-x');card.style.removeProperty('--mwa-tilt-y')
   onReset?.()
  }
 }
 const enter=event=>{if(event.pointerType==='mouse')bounds=hitArea.getBoundingClientRect()}
 const move=event=>{
  if(event.pointerType!=='mouse')return
  bounds ||= hitArea.getBoundingClientRect()
  lastX=event.clientX;lastY=event.clientY
  if(frame)return
  frame=requestAnimationFrame(()=>{
   frame=0
   const tilt=tiltAtPoint(bounds,lastX,lastY)
   card.style.setProperty('--mwa-tilt-x',`${tilt.x.toFixed(2)}deg`)
   card.style.setProperty('--mwa-tilt-y',`${tilt.y.toFixed(2)}deg`)
   card.dataset.tilting='true'
   onFrame?.({tilt,bounds,clientX:lastX,clientY:lastY})
  })
 }
 const detach=()=>{
  hitArea.removeEventListener('pointerenter',enter);hitArea.removeEventListener('pointermove',move)
  hitArea.removeEventListener('pointerleave',reset);hitArea.removeEventListener('pointercancel',reset)
  attached=false;reset()
 }
 const sync=()=>{
  const enabled=fine.matches && !reduced.matches && !document.hidden
  if(enabled && !attached){
   hitArea.addEventListener('pointerenter',enter,{passive:true});hitArea.addEventListener('pointermove',move,{passive:true})
   hitArea.addEventListener('pointerleave',reset);hitArea.addEventListener('pointercancel',reset)
   attached=true
  }else if(!enabled && attached)detach()
 }
 sync();fine.addEventListener('change',sync);reduced.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('blur',reset);window.addEventListener('resize',reset)
 window.addEventListener('scroll',reset,{passive:true,capture:true})
 return ()=>{
  detach();fine.removeEventListener('change',sync);reduced.removeEventListener('change',sync)
  document.removeEventListener('visibilitychange',sync)
  window.removeEventListener('blur',reset);window.removeEventListener('resize',reset)
  window.removeEventListener('scroll',reset,true)
 }
}
