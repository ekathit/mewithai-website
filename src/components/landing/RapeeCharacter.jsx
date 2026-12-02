import { useEffect, useRef } from 'react'
import { createBlinkPlayer } from './rapee-blink.mjs'
import { Arrow } from './SiteHeader'
const eyeStates = ['open','half','closed']
const asset = state => `/landing/rapee-blink/rapee-eyes-${state}.webp`
export function RapeeCharacter({ language }) {
 const image = useRef(null)
 useEffect(() => {
  const element = image.current
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let ready = false, visible = false, disposed = false
  const player = createBlinkPlayer({ showFrame: state => { element.dataset.eyeState = state } })
  const reconcile = () => {
   const playing = ready && visible && !document.hidden && !media.matches
   element.dataset.blinkStatus = playing ? 'playing' : !ready ? 'loading' : 'paused'
   if (playing) player.resume(); else player.pause()
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; reconcile() }, { threshold:0 })
  observer.observe(element)
  document.addEventListener('visibilitychange',reconcile)
  media.addEventListener('change',reconcile)
  Promise.all([...element.querySelectorAll('img')].map(img => img.decode())).then(() => {
   if (!disposed) { ready = true; reconcile() }
  }).catch(() => {
   // A failed alternate frame leaves the approved open-eye fallback static.
   if (!disposed) { element.dataset.blinkStatus = 'unavailable'; player.pause() }
  })
  return () => { disposed = true; player.destroy(); observer.disconnect(); document.removeEventListener('visibilitychange',reconcile); media.removeEventListener('change',reconcile) }
 },[])
 return <figure className="mwa-home-character">
  <div ref={image} className="mwa-rapee-frames" data-eye-state="open" data-blink-status="loading" role="img" aria-label={language === 'th' ? 'รพี — ผู้จัดการโครงการ MeWithAI ในท่ากอดอก' : 'Rapee — MeWithAI Project Manager, arms crossed'}>
   {eyeStates.map(state => <img className={`mwa-eye-layer mwa-eye-${state}`} key={state} src={asset(state)} width="900" height="985" alt="" aria-hidden="true" decoding="async" fetchPriority={state === 'open' ? 'high' : 'auto'} onError={state === 'open' ? event => { if (!event.currentTarget.src.endsWith('/rapee-hero.webp')) event.currentTarget.src = '/landing/rapee-hero.webp' } : undefined} />)}
  </div>
  <figcaption><div className="mwa-character-nameplate"><strong>{language === 'th' ? 'รพี' : 'Rapee'}</strong><span>{language === 'th' ? 'ผู้จัดการโครงการ' : 'Project Manager'}</span><p className="mwa-character-tagline">{language === 'th' ? 'จากไอเดีย สู่ระบบที่ใช้งานได้จริง' : 'From Ideas to Working Solutions'}</p></div><a className="mwa-meet-link" href="/about-us?view=team">{language === 'th' ? 'ทำความรู้จักทีมของเรา' : 'Meet Our Team'}<Arrow /></a></figcaption>
 </figure>
}
