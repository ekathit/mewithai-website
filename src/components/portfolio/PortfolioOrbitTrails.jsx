import { useEffect, useRef } from 'react'
import { connectHeroEnergy, HERO_TAIL_LENGTH } from '../landing/hero-energy.mjs'
import { portfolioOrbitPaths } from './portfolio-orbits.mjs'
import './portfolio-orbits.css'

const segments=[
 {length:HERO_TAIL_LENGTH,width:3,opacity:.04},
 {length:55,width:2.5,opacity:.09},
 {length:32,width:2.1,opacity:.18},
 {length:14,width:1.8,opacity:.35},
 {length:2,width:8,opacity:.14},
 {length:2,width:3.6,opacity:.95},
 {length:.8,width:1.4,opacity:1,color:'#edffff'},
]
export function PortfolioOrbitTrails({language}) {
 const ref=useRef(null)
 useEffect(()=>{
  const root=ref.current,hero=root.closest('.pf-hero')
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const energy=connectHeroEnergy(root,hero.querySelector('.pf-energy-target'),{
   containerSelector:'.pf-hero',durations:[8200,9400],delays:[0,-2900],
   animationName:'pf-purpose-energy',opacity:.58,
   retargetPaths({paths,rects,matrix}){
    // Use the last actual line when the subtitle wraps on narrow screens.
    const r=rects.at(-1)
    const point=new DOMPoint(r.left+r.width*.55,r.top+r.height*.62).matrixTransform(matrix.inverse())
    portfolioOrbitPaths({x:point.x,y:point.y,width:1440,height:680}).forEach((d,i)=>paths[i].setAttribute('d',d))
   },
  })
  let visible=false,ready=false,disposed=false
  const sync=()=>{
   const running=ready&&visible&&!document.hidden&&!media.matches
   root.dataset.running=String(running);energy.setRunning(running)
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  observer.observe(hero)
  media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync)
  document.fonts.ready.then(()=>{if(!disposed){ready=true;sync()}})
  return()=>{disposed=true;observer.disconnect();media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);energy.destroy()}
 },[language])
 return <div ref={ref} className="pf-orbits" aria-hidden="true" data-running="false">
  <svg className="mwa-orbit-geometry" viewBox="0 0 1440 680" preserveAspectRatio="none" focusable="false"><g className="mwa-orbit-guides">{[0,1].map(i=><path key={i} d="M1530 240 Q720 400 -90 280" fill="none" stroke="currentColor" strokeWidth=".6" />)}</g></svg>
  {[0,1].map(i=><svg key={i} className={`mwa-orbit-comet pf-comet-${i+1}`} focusable="false">{segments.map((s,j)=><path key={j} data-tail-length={s.length} fill="none" stroke={s.color||'currentColor'} strokeWidth={s.width} strokeOpacity={s.opacity} strokeLinecap="round" strokeLinejoin="round" />)}</svg>)}
 </div>
}
