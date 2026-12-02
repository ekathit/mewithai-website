import { useEffect, useRef } from 'react'
import { createReiBlinkPlayer } from './rei-blink.mjs'
import './rei-character.css'

const states = ['open','half','closed']
export function ReiCharacter({ language }) {
 const frames = useRef(null)
 useEffect(() => {
  const element = frames.current
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let ready = false, visible = false, disposed = false
  const player = createReiBlinkPlayer({ showFrame: state => { element.dataset.eyeState = state } })
  const reconcile = () => {
   const playing = ready && visible && !document.hidden && !media.matches
   element.dataset.blinkStatus = playing ? 'playing' : !ready ? 'loading' : 'paused'
   if (playing) player.resume(); else player.pause()
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; reconcile() }, { threshold:0 })
  observer.observe(element)
  document.addEventListener('visibilitychange', reconcile)
  media.addEventListener('change', reconcile)
  Promise.all([...element.querySelectorAll('img')].map(img => img.decode())).then(() => {
   if (!disposed) { ready = true; reconcile() }
  }).catch(() => {
   if (!disposed) { element.dataset.blinkStatus = 'unavailable'; player.pause() }
  })
  return () => {
   disposed = true; player.destroy(); observer.disconnect()
   document.removeEventListener('visibilitychange', reconcile)
   media.removeEventListener('change', reconcile)
  }
 }, [])
 return <div className="pf-rei-character" ref={frames} data-eye-state="open" data-blink-status="loading" role="img" aria-label={language==='th'?'เรย์ สมาชิกทีม QA/QC ของ MeWithAI ถือแฟ้มเอกสารที่เปิดอยู่':'Rei, a MeWithAI QA/QC team member, holding an open document folder'}>
  {states.map(state=><img key={state} className={`pf-rei-layer pf-rei-${state}`} src={`/portfolio/rei-blink/rei-blink-${state}.webp`} srcSet={`/portfolio/rei-blink/rei-blink-${state}-small.webp 324w, /portfolio/rei-blink/rei-blink-${state}.webp 647w`} sizes="(max-width:700px) 63vw, (max-width:1100px) 206px, 350px" width="647" height="856" alt="" aria-hidden="true" decoding="async"/>)}
 </div>
}
