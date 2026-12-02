import { OfficeBackground } from './OfficeBackground'
import { useCallback, useRef, useState } from 'react'
import { publicProfiles } from './about-content.mjs'
import './team-ensemble.css'

const members = ['rei', 'roza', 'kai', 'sasin', 'fon', 'wilai', 'rapee'].map(id => publicProfiles().find(profile => profile.id === id))

export function TeamEnsemble({ language }) {
 const th = language === 'th'
 const [hovered, setHovered] = useState(null)
 const alphaMaps = useRef(new WeakMap())
 const cacheAlpha = useCallback(image => {
  const canvas = document.createElement('canvas')
  canvas.width = Math.min(image.naturalWidth, 360)
  canvas.height = Math.round(image.naturalHeight * canvas.width / image.naturalWidth)
  const context = canvas.getContext('2d', { willReadFrequently:true })
  if (!context) return
  try {
   context.drawImage(image, 0, 0, canvas.width, canvas.height)
   alphaMaps.current.set(image, { pixels:context.getImageData(0, 0, canvas.width, canvas.height).data, width:canvas.width, height:canvas.height })
  } catch { /* Leave the illustration static if pixel data is unavailable. */ }
 }, [])
 const prepareImage = useCallback(image => {
  if (image?.complete && image.naturalWidth && !alphaMaps.current.has(image)) cacheAlpha(image)
 }, [cacheAlpha])
 const pointAtMember = event => {
  if (event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine)').matches) return
  // Transparent parts of a foreground portrait must not cover teammates behind it.
  const pictures = [...event.currentTarget.querySelectorAll('picture')].reverse()
  let next = null
  for (const picture of pictures) {
   const bounds = picture.getBoundingClientRect(), image = picture.querySelector('img'), alpha = alphaMaps.current.get(image)
   if (!alpha || !bounds.width || !bounds.height) continue
   let x = (event.clientX - bounds.left) / bounds.width
   const y = (event.clientY - bounds.top) / bounds.height
   if (x < 0 || x >= 1 || y < 0 || y >= 1) continue
   if (picture.dataset.member === 'kai') x = 1 - x
   const column = Math.min(alpha.width - 1, Math.floor(x * alpha.width)), row = Math.floor(y * alpha.height)
   if (alpha.pixels[(row * alpha.width + column) * 4 + 3] > 24) { next = picture.dataset.member; break }
  }
  setHovered(current => current === next ? current : next)
 }
 return <figure className="ab-team-ensemble" aria-label={th ? 'ทีม AI MeWithAI โดยมีรพีเป็นผู้จัดการโครงการ' : 'The MeWithAI AI team with Rapee as Project Manager'}>
  <div className="ab-ensemble-stage" onPointerMove={pointAtMember} onPointerLeave={() => setHovered(null)}>
   <OfficeBackground />
   {members.map(member => <picture className={`ab-ensemble-member ab-ensemble-${member.id}${hovered === member.id ? ' is-hovered' : ''}`} data-member={member.id} key={member.id}>
    <source type="image/webp" srcSet={`/about/portraits-v2/${member.id}-small.webp 360w, /about/portraits-v2/${member.id}.webp 720w`} sizes="(max-width:600px) 42vw, (max-width:1100px) 30vw, 320px" />
    <img src={`/about/team-ensemble/${member.id}.png`} width={['fon', 'sasin'].includes(member.id) ? 1312 : 1199} height={['fon', 'sasin'].includes(member.id) ? 1199 : 1312} alt={`${th ? member.thaiName : member.name} — ${member.id === 'rapee' ? (th ? 'ผู้จัดการโครงการ' : 'Project Manager') : (th ? 'สมาชิกทีม AI' : 'AI team member')}`} decoding="async" ref={prepareImage} onLoad={event => cacheAlpha(event.currentTarget)} />
   </picture>)}
  </div>
  <figcaption>{th ? 'มนุษย์กำหนดทิศทาง · ทีม AI แบ่งหน้าที่ทำงานร่วมกัน' : 'Human direction · A specialized AI team working together'}</figcaption>
 </figure>
}
