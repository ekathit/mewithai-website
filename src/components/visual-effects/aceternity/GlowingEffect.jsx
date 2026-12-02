import { memo, useEffect, useRef } from 'react'
import { glowPosition, nearestAngle } from '../effect-options.mjs'
// Aceternity Glowing Effect adaptation: retain pointer geometry/conic highlight,
// use CSS interpolation instead of Motion, and listen only on the decorated element.
export const GlowingEffect = memo(function GlowingEffect({ className = '', style, interactive = true }) {
 const ref = useRef(null)
 useEffect(() => {
  const element = ref.current, target = element?.parentElement
  if (!target || !interactive) return
  const fine = matchMedia('(hover: hover) and (pointer: fine)'), motion = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0, attached = false
  const clear = () => { cancelAnimationFrame(frame); frame = 0; element.style.setProperty('--mwe-active','0') }
  const move = event => {
   cancelAnimationFrame(frame)
   frame = requestAnimationFrame(() => {
    const position = glowPosition(target.getBoundingClientRect(),event.clientX,event.clientY)
    element.style.setProperty('--mwe-active',position.active?'1':'0')
    if(position.active) { const current = parseFloat(element.style.getPropertyValue('--mwe-glow-angle')) || 95; element.style.setProperty('--mwe-glow-angle',`${nearestAngle(current,position.angle)}deg`) }
    frame = 0
   })
  }
  const detach = () => { target.removeEventListener('pointermove',move); target.removeEventListener('pointerleave',clear); clear(); attached = false }
  const sync = () => {
   const enabled = fine.matches && !motion.matches && !document.hidden
   if(enabled&&!attached){target.addEventListener('pointermove',move,{passive:true});target.addEventListener('pointerleave',clear);attached = true}
   else if(!enabled&&attached) detach()
  }
  sync();fine.addEventListener('change',sync);motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync)
  return () => { detach(); fine.removeEventListener('change',sync);motion.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync) }
 }, [interactive])
 return <span ref={ref} className={`mwe-glow ${className}`} style={style} aria-hidden="true" />
})
