import { useEffect, useRef, useState } from 'react'
import { AuroraBackground } from './aceternity/AuroraBackground'
import { Spotlight } from './aceternity/Spotlight'
import { GlowingEffect } from './aceternity/GlowingEffect'
import { effectOptions } from './effect-options.mjs'
import './effects.css'

export function MeWithAIAurora({ running = false, className = '', ...options }) { return <AuroraBackground className={className} running={running} style={effectOptions(options)}/> }
export function MeWithAISpotlight({ className = '', fill, blur = 18, ...options }) { const style = effectOptions({ ...options, blur }); return <Spotlight className={className} fill={fill} blur={parseFloat(style['--mwe-blur'])*151/18} style={style}/> }
export function MeWithAIGlowBorder({ className = '', interactive = true, ...options }) { return <GlowingEffect className={className} interactive={interactive} style={effectOptions(options)}/> }
export function MeWithAIAmbientBackground({ intensity = 1, opacity = .64, blur = 20, speed = 45, animated = true, ...palette }) {
 const root = useRef(null), [running,setRunning] = useState(false)
 useEffect(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)'), desktop = matchMedia('(min-width: 901px)')
  let visible = true
  const sync = () => setRunning(animated && visible && !document.hidden && !motion.matches && desktop.matches)
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting ?? false;sync()}) : null
  observer?.observe(root.current);sync();motion.addEventListener('change',sync);desktop.addEventListener('change',sync);document.addEventListener('visibilitychange',sync)
  return()=>{observer?.disconnect();motion.removeEventListener('change',sync);desktop.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync)}
 }, [animated])
 return <div ref={root} className="mwe-ambient-background" style={effectOptions({ intensity, opacity, blur, speed, animated, ...palette })} data-running={running} aria-hidden="true">
  <MeWithAIAurora running={running} intensity={intensity} opacity={opacity} blur={blur} speed={speed} animated={animated} {...palette}/>
  <MeWithAISpotlight className="mwe-hero-cyan" intensity={intensity} opacity={.95} {...palette}/>
  <MeWithAISpotlight className="mwe-hero-purple" fill="var(--mwe-purple)" intensity={intensity} opacity={.82} {...palette}/>
  <div className="mwe-bloom"/>
 </div>
}
