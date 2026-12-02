import { useEffect, useRef, useState } from 'react'
import { Arrow } from '../landing/SiteHeader'
import { companyCopy } from './about-content.mjs'
import { spotlightProfiles as profiles } from './team-spotlight-content.mjs'
import { teamToolsPublic, toolStatusLabels } from './team-tools-public.mjs'
import './team-spotlight.css'

const count = profiles.length
const repeatedProfiles = [...profiles, ...profiles, ...profiles]
const personIndex = position => ((position % count) + count) % count

function Character({ profile, selected = false }) {
 return <img src={profile.image} srcSet={`${profile.imageSmall} 360w, ${profile.image} 720w`} sizes={selected ? '(max-width:600px) 290px, 420px' : '230px'} width={profile.imageSize[0]} height={profile.imageSize[1]} draggable={false} alt={selected ? `${profile.thaiName} | ${profile.name}` : ''} decoding="async" loading="eager" fetchPriority={selected ? 'high' : 'auto'} />
}
export function TeamSpotlight({ language, heading }) {
 const th = language === 'th'
 const [position, setPosition] = useState(count)
 const index = personIndex(position)
 const rail = useRef(null)
 const drag = useRef(null)
 const thumbnail = useRef(null)
 const target = useRef(count)
 const scripted = useRef(false)
 const profile = profiles[index]
 const scrollToPerson = (next, behavior) => {
  const element = rail.current, item = element?.children[next]
  if (item) element.scrollTo({ left:item.offsetLeft - (element.clientWidth - item.clientWidth) / 2, behavior })
 }
 const select = next => {
  const logical = personIndex(next)
  target.current = [logical, logical + count, logical + count * 2].reduce((nearest, candidate) => Math.abs(candidate - target.current) < Math.abs(nearest - target.current) ? candidate : nearest)
  scripted.current = true
  scrollToPerson(target.current, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')
 }
 const step = delta => select(target.current + delta)
 useEffect(() => {
  const element = rail.current
  let frame = null, settled = null
  // Rebase into the middle copy without changing the visible fractional scroll position.
  const rebase = nearest => {
   const middle = count + personIndex(nearest)
   if (middle !== nearest) {
    const offset = element.children[middle].offsetLeft - element.children[nearest].offsetLeft
    element.scrollTo({ left:element.scrollLeft + offset, behavior:'instant' })
    if (drag.current) drag.current.left += offset
   }
   return middle
  }
  const synchronize = () => {
   frame = null
   const center = element.scrollLeft + element.clientWidth / 2
   let nearest = 0, distance = Infinity
   for (const [n, item] of [...element.children].entries()) {
    const gap = Math.abs(item.offsetLeft + item.clientWidth / 2 - center)
    if (gap < distance) { nearest = n; distance = gap }
   }
   if (!scripted.current) { nearest = rebase(nearest); target.current = nearest }
   setPosition(nearest)
   clearTimeout(settled)
   settled = setTimeout(() => {
    target.current = rebase(nearest)
    scripted.current = false
    setPosition(target.current)
   }, 120)
  }
  const onScroll = () => { if (frame === null) frame = requestAnimationFrame(synchronize) }
  const resize = new ResizeObserver(() => {
   target.current = count + personIndex(target.current)
   scripted.current = false
   scrollToPerson(target.current, 'instant')
  })
  resize.observe(element)
  element.addEventListener('scroll', onScroll, { passive:true })
  return () => { resize.disconnect(); element.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); clearTimeout(settled) }
 }, [])
 useEffect(() => {
  const item = thumbnail.current?.querySelector('[aria-current="true"]')
  if (item) thumbnail.current.scrollTo({ left:Math.max(0, item.offsetLeft - thumbnail.current.offsetLeft - (thumbnail.current.clientWidth - item.clientWidth) / 2), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
 }, [index])
 const keys = event => {
  if (event.target !== event.currentTarget) return
  const next = { ArrowRight: target.current + 1, ArrowLeft: target.current - 1, Home: 0, End: count - 1 }[event.key]
  if (next !== undefined) { event.preventDefault(); select(next) }
 }
 const toolsForPerson = teamToolsPublic[profile.id]?.tools || []
 return <section className="ts-showcase" tabIndex="0" onKeyDown={keys} aria-label={th ? 'แนะนำทีม ใช้ลูกศรซ้ายขวาเพื่อเลือกสมาชิก' : 'Meet the team. Use left and right arrows to select a member.'} aria-roledescription={th ? 'ชุดแนะนำตัวละคร' : 'character showcase'}>
  <div className="ts-stage">
   <div className="ts-earth" aria-hidden="true"><img src="/landing/digital-globe.webp" width="2172" height="724" alt="" /></div>
   <header className="ts-intro"><p className="ab-eyebrow">{th ? 'มนุษย์กำหนดทิศทาง · ทีม AI แบ่งหน้าที่' : 'Human direction. Specialized AI.'}</p><h1 ref={heading} tabIndex="-1">{th ? 'ทีมของเรา' : 'Our Team'}</h1><p>{companyCopy.teamIntro[language]}</p><span /></header>
   <div className="ts-characters ts-character-rail" ref={rail} onWheel={() => { scripted.current = false }} onPointerDown={event => {
    scripted.current = false
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    event.currentTarget.scrollTo({ left:event.currentTarget.scrollLeft, behavior:'instant' })
    drag.current = { x:event.clientX, left:event.currentTarget.scrollLeft }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.preventDefault()
   }} onPointerMove={event => {
    if (drag.current) event.currentTarget.scrollLeft = drag.current.left - (event.clientX - drag.current.x)
   }} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }} role="group" aria-label={th ? 'แถวตัวละคร เลื่อนซ้ายขวาได้' : 'Horizontally scrollable team portraits'}>
    {repeatedProfiles.map((person, n) => <div className={`ts-rail-item ${n === position ? 'is-selected' : Math.abs(n - position) === 1 ? 'is-adjacent' : ''}`} key={`${person.id}-${n}`} aria-hidden={n < count || n >= count * 2 ? true : undefined}><div className={`ts-character ${n === position ? 'ts-selected' : 'ts-side'}`}><Character profile={person} selected={n === position} /></div></div>)}
   </div>
   <button type="button" className="ts-arrow ts-prev-button" onClick={() => step(-1)} aria-label={th ? 'สมาชิกก่อนหน้า' : 'Previous member'}><Arrow direction="left" /></button>
   <button type="button" className="ts-arrow ts-next-button" onClick={() => step(1)} aria-label={th ? 'สมาชิกถัดไป' : 'Next member'}><Arrow /></button>
   <div className="ts-wave" aria-hidden="true" />
   <p className="ts-counter"><strong>{String(index + 1).padStart(2, '0')}</strong><span>/ {profiles.length}</span></p>
  </div>
  <div className="ts-information" data-employee={profile.id}>
   <div className="ts-story"><div className="ts-name-row"><h2 id="ts-person-name" aria-live="polite" aria-atomic="true">{th ? <b className="ts-name-thai">{profile.thaiName}</b> : profile.name}<span lang={th ? 'en' : 'th'}>{th ? profile.name : profile.thaiName}</span></h2><p className="ts-role">{profile.position[language]}</p></div><blockquote key={profile.id}><span aria-hidden="true">“</span><p>{profile.story[language]}</p></blockquote>
   <section className="ts-duties"><h3>{th ? 'หน้าที่หลัก' : 'Main responsibilities'}</h3><ul>{profile.responsibilities[language].map(item => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul></section></div>
   <section className="ts-tools" aria-labelledby="ts-tools-title"><h3 id="ts-tools-title">{th ? 'ตัวอย่างเครื่องมือและสกิลของแต่ละคน' : 'Examples of Tools & Skills'}</h3><div className="ts-tools-content">
    <p className="ts-tools-person">{profile.name} · {th ? 'ข้อมูลเครื่องมือ' : 'Tool information'}</p>
    {toolsForPerson.length ? <ul>{toolsForPerson.map(tool => <li key={tool.name}><div><strong>{tool.name}</strong><span className={`ts-tool-status ts-status-${tool.publicStatus}`}>{toolStatusLabels[tool.publicStatus][language]}</span></div><p>{tool.publicDescription[language]}</p></li>)}</ul> : <p>{th ? 'รายละเอียดเครื่องมืออยู่ระหว่างการตรวจสอบ' : 'Tool details are being verified.'}</p>}
   </div></section>
  </div>
  <nav className="ts-thumbnails" ref={thumbnail} aria-label={th ? 'เลือกสมาชิกในทีม' : 'Select a team member'}>{profiles.map((person, n) => <button key={person.id} type="button" aria-current={n === index ? 'true' : undefined} aria-label={`${th ? 'แนะนำ' : 'Meet'} ${person.thaiName} | ${person.name}`} onClick={() => select(n)}><span className="ts-thumb-image"><img src={person.imageSmall} width={person.imageSize[0]} height={person.imageSize[1]} alt="" loading="lazy" decoding="async" /></span><strong>{th ? person.thaiName : person.name}</strong><span className="ts-thumb-role">{person.position[language]}</span></button>)}</nav>
 </section>
}
