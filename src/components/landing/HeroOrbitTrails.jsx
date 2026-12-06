import { useEffect, useRef } from 'react'
import { connectHeroEnergy, HERO_TAIL_LENGTH } from './hero-energy.mjs'
import './hero-orbit-trails.css'

const arcs = [
 'M-90 600 C170 570 270 420 500 440 C730 460 820 240 1060 245 C1260 250 1360 100 1530 80',
 'M-90 560 C250 70 1100 70 1530 500',
 'M-90 -40 L1530 730',
 'M-90 550 C140 50 400 650 650 300 C900 40 1150 650 1530 350',
]

// Dashes end at the moving head; the fading tail remains behind it on the curve.
const tail = [
 { length:HERO_TAIL_LENGTH, width:3, opacity:0.045 },
 { length:55, width:2.6, opacity:0.095 },
 { length:32, width:2.2, opacity:0.18 },
 { length:14, width:2, opacity:0.36 },
 { length:2, width:9, opacity:0.15 },
 { length:2, width:3.8, opacity:0.95 },
 { length:0.8, width:1.6, opacity:1, color:'#f2fdff' },
]

export function HeroOrbitTrails() {
 const root = useRef(null)
 useEffect(() => {
  const element = root.current
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const energy = connectHeroEnergy(element,element.closest('.mwa-hero').querySelector('.mwa-energy-target'))
  let visible = false, ready = false, disposed = false
  const reconcile = () => { const running=ready && visible && !document.hidden && !media.matches; element.dataset.running=String(running); energy.setRunning(running) }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; reconcile() })
  observer.observe(element.closest('.mwa-hero'))
  document.addEventListener('visibilitychange',reconcile)
  media.addEventListener('change',reconcile)
  document.fonts.ready.then(() => { if(!disposed) { ready=true; reconcile() } })
  return () => { disposed=true; energy.destroy(); observer.disconnect(); document.removeEventListener('visibilitychange',reconcile); media.removeEventListener('change',reconcile) }
 },[])
 return <div ref={root} className="mwa-hero-orbits" aria-hidden="true" data-running="false">
  <svg className="mwa-orbit-geometry" viewBox="0 0 1440 680" preserveAspectRatio="none" focusable="false">
   <g className="mwa-orbit-guides">{arcs.map(d=><path key={d} d={d} fill="none" stroke="currentColor" strokeWidth="0.7" />)}</g>
  </svg>
  {arcs.map((d,index) => <svg key={d} className={`mwa-orbit-comet mwa-orbit-comet-${index + 1}`} focusable="false">
   {tail.map((segment,i) => <path key={i} data-tail-length={segment.length} fill="none" stroke={segment.color || 'currentColor'} strokeWidth={segment.width} strokeOpacity={segment.opacity} strokeLinecap="round" strokeLinejoin="round" />)}
  </svg>)}
 </div>
}
