import { SiteFooter } from '../landing/SiteFooter'
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { Arrow, SiteHeader } from '../landing/SiteHeader'
import { localTheme } from '../landing/home-theme.mjs'
import { carouselReducer, initialCarousel, swipeDirection } from './carousel.mjs'
import { services } from './services.mjs'
import { currentBook as book } from '../../../shared/book-catalog.mjs'
import './solutions.css'
import './solutions-tech.css'
import './solutions-workspace.css'
import './editorial-cards.css'
import { ServiceCards } from './ServiceCards'
import { connectSolutionsMotion } from './solutions-motion.mjs'
import './solutions-motion.css'
import { serviceFragment, serviceIndexFromHash } from './service-navigation.mjs'

export function ServiceIcon({ kind }) {
  const paths = {
    automation: <><rect x="3" y="3" width="12" height="12" rx="3" /><rect x="25" y="25" width="12" height="12" rx="3" /><path d="M15 9h10a6 6 0 0 1 6 6v10M25 31H15a6 6 0 0 1-6-6V15m19 7 3 3 3-3M6 18l3-3 3 3" /></>,
    website: <><rect x="3" y="5" width="34" height="29" rx="4" /><path d="M3 14h34M8 10h1m4 0h1m-1 12-4 4 4 4m14-8 4 4-4 4m-5-9-3 10" /></>,
    crm: <><path d="m20 3 17 9-17 9L3 12l17-9Zm-17 17 17 9 17-9M3 28l17 9 17-9" /></>,
    book: <><path d="M20 9C14 4 8 4 3 6v27c6-2 11-1 17 3 6-4 11-5 17-3V6c-5-2-11-2-17 3Zm0 0v27M8 11c3 0 5 1 7 2m-7 4c3 0 5 1 7 2m10-6c2-1 4-2 7-2m-7 8c2-1 4-2 7-2" /></>,
  }
  return <svg className="sol-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>
}
function ServiceArt({ id, language }) {
  const th = language === 'th'
  if (!['website', 'book', 'crm'].includes(id)) return null
  return <figure className={`sol-art sol-service-visual sol-visual-${id}`} aria-hidden="true">
    {id === 'website' && <div className="sol-browser-preview"><div className="sol-browser-bar"><i /><i /><i /><span>prothaiinter.com</span></div><img src="/work/screenshots/prothai-02-solutions.jpg" width="1280" height="720" alt="" loading="lazy" /></div>}
    {id === 'crm' && <img className="sol-portal-screenshot" src="/solutions/screenshots/portal-connect-customer.png" width="1440" height="1000" alt="" loading="lazy" />}
    {id === 'book' && <img className="sol-book-cover" src={book.coverSmall} width="320" height="453" alt="" loading="lazy" />}
    <figcaption className="sol-art-caption">{id === 'website' ? (th ? 'ตัวอย่างงานเว็บไซต์ ProThai' : 'ProThai website project') : id === 'book' ? book.title : id === 'crm' ? (th ? 'ภาพหน้าจอ Portal Connect · ข้อมูลตัวอย่าง' : 'Portal Connect screenshot · sample data') : (th ? 'ภาพแนวคิดการทำงาน' : 'Illustrative workflow')}</figcaption>
  </figure>
}

function Detail({ service, language, active }) {
  const th = language === 'th'
  return <article id={active ? `service-${service.id}` : undefined} className="sol-slide" aria-hidden={!active} inert={!active} data-service={service.id}>
    <div className="sol-breadcrumb">{th ? 'บริการ' : 'Solutions'} <span>/</span> <strong>{service.name[language]}</strong></div>
    <div className="sol-detail-title"><ServiceIcon kind={service.icon} /><h2>{service.title[language]}</h2></div>
    <p className="sol-detail-description">{service.description[language]}</p>
    <div className="sol-detail-body"><div className="sol-detail-copy">
      {service.product && <div className="sol-featured-product"><div><h3>{service.product.name}</h3></div><p>{th ? 'ความสามารถที่วางแผนพัฒนา' : 'Planned capabilities'}</p><ul>{service.product.capabilities[language].map(x=><li key={x}>{x}</li>)}</ul></div>}
      <ul className="sol-features">{service.examples[language].map(x=><li key={x}><span aria-hidden="true">✓</span>{x}</li>)}</ul>
      {service.note && <p className="sol-feasibility">{service.note[language]}</p>}
      {service.id === 'book' && <p className="sol-book-offer"><s>{book.listPrice}</s><strong>{book.price}</strong><span>{th ? 'บาท · หนังสืออิเล็กทรอนิกส์ / PDF' : 'THB · E-book / PDF'}</span></p>}
      <a href={service.href} className="mwa-contact sol-cta">{service.cta[language]}<Arrow /></a>
    </div><ServiceArt id={service.id} language={language} /></div>
  </article>
}

export function SolutionsPage({ language, setLanguage, embedded = false, animated = false }) {
  const Main=embedded?'div':'main', Heading=embedded?'h2':'h1'
  const enhance=!embedded || animated
  const th = language === 'th'
  const interaction = useRef(null)
  const motionRoot = useRef(null)
  const motionController = useRef(null)
  const focusRequested = useRef(false)
  const trackElement = useRef(null)
  const gesture = useRef(null)
  const suppressClick = useRef(false)
  const wheelGesture = useRef({distance:0,last:0,lockedUntil:0})
  const [panelHeight, setPanelHeight] = useState(null)
  const [state, dispatch] = useReducer(carouselReducer, undefined, () => {
    const index = serviceIndexFromHash(window.location.hash)
    return index < 0 ? initialCarousel : carouselReducer(initialCarousel, { type:'open', index, reduced:true })
  })
  const [theme, setTheme] = useState(localTheme)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const focus = state.mode === 'focus'
  const open = (index, event) => {
    if (event && (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return
    event?.preventDefault()
    focusRequested.current = true
    const hash = serviceFragment(services[index].id)
    if (window.location.hash !== hash) window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
    dispatch({ type:'open', index, reduced })
  }
  const move = direction => {
    if (!focus || state.moving) return
    const next=(state.selected+direction+services.length)%services.length
    window.history.replaceState(null,'',`${window.location.pathname}${window.location.search}${serviceFragment(services[next].id)}`)
    dispatch({type:'move',direction,reduced})
  }
  const startGesture = event => {
    suppressClick.current=false
    if (!focus || state.moving || event.button!==0 || event.target.closest('a,button,input,select,textarea')) return
    gesture.current={id:event.pointerId,x:event.clientX,y:event.clientY,horizontal:false}
  }
  const dragGesture = event => {
    const start=gesture.current
    if (!start || start.id!==event.pointerId) return
    const dx=event.clientX-start.x,dy=event.clientY-start.y
    if (Math.abs(dx)<12 && Math.abs(dy)<12) return
    if (!start.horizontal && Math.abs(dy)>Math.abs(dx)) { gesture.current=null; return }
    start.horizontal=true
    event.currentTarget.setPointerCapture(event.pointerId)
    event.preventDefault()
  }
  const endGesture = event => {
    const start=gesture.current
    gesture.current=null
    if (!start || start.id!==event.pointerId || !start.horizontal) return
    suppressClick.current=true
    setTimeout(()=>{suppressClick.current=false},0)
    const direction=swipeDirection(event.clientX-start.x,event.clientY-start.y)
    if (direction) move(direction)
  }
  const carouselKeys = event => {
    if (event.target.closest('input,select,textarea') || !['ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    move(event.key==='ArrowRight'?1:-1)
  }
  useEffect(() => {
    if (!focus) return
    const viewport=trackElement.current?.parentElement
    const wheel=event=>{
      if (event.ctrlKey || Math.abs(event.deltaX)<=Math.abs(event.deltaY)) return
      event.preventDefault()
      const now=Date.now(), gesture=wheelGesture.current
      if (state.moving || now<gesture.lockedUntil) return
      if (now-gesture.last>180 || Math.sign(gesture.distance)!==Math.sign(event.deltaX)) gesture.distance=0
      gesture.last=now
      gesture.distance+=event.deltaX
      if (Math.abs(gesture.distance)>=48) {
        move(gesture.distance>0?1:-1)
        gesture.distance=0
        gesture.lockedUntil=now+600
      }
    }
    viewport?.addEventListener('wheel',wheel,{passive:false})
    return ()=>viewport?.removeEventListener('wheel',wheel)
  },[focus,state.selected,state.moving,reduced])
  const explore = () => {
    focusRequested.current = true
    if (serviceIndexFromHash(window.location.hash) >= 0) window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`)
    dispatch({ type:'explore' })
  }
  useEffect(() => {
    const sync = () => {
      focusRequested.current = !(embedded && window.location.hash === '#solutions-main')
      const index = serviceIndexFromHash(window.location.hash)
      dispatch(index < 0 ? { type:'explore' } : { type:'open', index, reduced:true })
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [embedded])
  useLayoutEffect(() => {
    if (!focusRequested.current) return
    focusRequested.current = false
    const target = focus ? interaction.current?.querySelector('.sol-back') : interaction.current?.querySelectorAll('.sol-service-choice')[state.selected]
    target?.focus()
  }, [focus, state.selected])
  useEffect(() => {
    const oldTitle = document.title
    if (!embedded) {
      document.title = th ? 'บริการและโซลูชัน — MeWithAI' : 'Solutions — MeWithAI'
      document.body.dataset.landing = 'true'
    }
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => { setReduced(media.matches); if (media.matches) dispatch({ type:'settle' }) }
    media.addEventListener('change', onMotion)
    const themeTimer = setInterval(() => setTheme(localTheme()), 30000)
    return () => { clearInterval(themeTimer); media.removeEventListener('change', onMotion); if (!embedded) { delete document.body.dataset.landing; document.title = oldTitle } }
  }, [th, embedded])
  // A transition cancelled by a responsive/reduced-motion change must not lock controls.
  useEffect(() => {
    if (!state.moving) return
    const fallback = setTimeout(() => dispatch({ type:'settle' }), 650)
    return () => clearTimeout(fallback)
  }, [state.moving, state.position])
  useLayoutEffect(() => {
    if (!focus || !trackElement.current) return
    const panel = trackElement.current.children[state.position]
    const measure = () => setPanelHeight(panel.getBoundingClientRect().height)
    const observer = new ResizeObserver(measure)
    observer.observe(panel)
    measure()
    return () => observer.disconnect()
  }, [focus, state.position, language])
  useLayoutEffect(() => {
    if(!enhance)return
    const controller=connectSolutionsMotion(motionRoot.current)
    motionController.current=controller
    return ()=>{controller.destroy();motionController.current=null}
  },[enhance])
  useLayoutEffect(()=>{motionController.current?.setMode(state.mode)},[state.mode])
  const dismissBackground = event => { if (focus && event.target === event.currentTarget) explore() }
  const track = [services[3], ...services, services[0]]
  return <div ref={motionRoot} className={`mwa-home mwa-solutions sol-workspace${enhance ? ' sol-motion' : ''}`} data-theme={theme} data-mode={state.mode} data-selected={services[state.selected].id}>
    {!embedded && <a className="mwa-skip" href="#solutions-main">{th ? 'ข้ามไปเนื้อหา' : 'Skip to content'}</a>}
    {!embedded && <SiteHeader language={language} setLanguage={setLanguage} active="Solutions" showProjectCTA={false} />}
    <Main id="solutions-main" className="sol-main" onClick={dismissBackground} onKeyDown={event => { if (event.key === 'Escape' && focus) { explore(); event.stopPropagation() } }}>
      <Heading className="mwa-sr-only">{th ? 'บริการและโซลูชัน — MeWithAI' : 'Our Solutions — MeWithAI'}</Heading>
      <div className="sol-environment" aria-hidden="true" />
      <div className={`sol-layout ${focus ? 'is-focus' : ''}`} onClick={dismissBackground}>
        <section className="sol-showcase" data-dismiss-background onClick={dismissBackground} aria-label={th ? 'โซลูชัน AI สำหรับธุรกิจ' : 'AI solutions for business'}>
          <picture className="sol-office" aria-hidden="true"><source type="image/webp" srcSet="/solutions/workspace-20261201-small.webp 640w, /solutions/workspace-20261201.webp 1120w" sizes="(max-width:1100px) 100vw, 55vw" /><img src="/solutions/workspace-20261201.webp" width="1120" height="1400" alt="" decoding="async" fetchPriority="high" /></picture>
          <div className={`sol-overview-copy ${focus ? 'sol-copy-quiet' : ''}`} aria-hidden={focus}><p className="sol-kicker">{th ? 'บริการของเรา' : 'OUR SOLUTIONS'}</p><h2>{th ? 'โซลูชันดิจิทัล' : 'Digital solutions'}<br /><em>{th ? 'ที่ช่วยให้ธุรกิจ' : 'that move you'}</em>{!th && ' '}<span>{th ? 'เดินหน้า' : 'forward'}</span></h2><p className="sol-business-description">{th ? 'ออกแบบและพัฒนาระบบที่ตอบโจทย์งานจริง ผสานความเชี่ยวชาญของทีมกับ AI เพื่อให้งานง่ายขึ้น เป็นระบบ และเติบโตได้อย่างมั่นคง' : 'We design and build systems around real work, combining our team’s expertise with AI to make everyday work simpler, more organized and ready to grow.'}</p>
            <div className="sol-intro-actions">
              <a className="sol-consult" href="/quote" tabIndex={focus ? -1 : undefined}>{th ? 'ปรึกษาโซลูชันสำหรับธุรกิจ' : 'Discuss Your Project'}<Arrow /></a>
              <a className="sol-portfolio" href="/works" tabIndex={focus ? -1 : undefined}><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke="currentColor" /><path d="m8 6 6 4-6 4V6Z" fill="currentColor" /></svg>{th ? 'ดูผลงานของเรา' : 'View Portfolio'}</a>
            </div>
            <ul className="sol-proof-points">{(th ? ['เน้นใช้งานได้จริง', 'ปรับให้เหมาะกับธุรกิจ', 'ดูแลต่อเนื่อง'] : ['Built for real work', 'Tailored to your business', 'Ongoing support']).map(point => <li key={point}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" /><path d="m7.5 12 3 3 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>{point}</li>)}</ul>
          </div>
        </section>
        <section ref={interaction} className="sol-interaction" aria-label={th ? 'เลือกโซลูชัน' : 'Choose a solution'}>
          <div className="sol-overview" hidden={focus}><div className="sol-overview-heading"><p className="sol-kicker">{th ? 'เราทำอะไรได้บ้าง' : 'WHAT WE DO'}</p><h2>{th ? 'ออกแบบให้เข้ากับธุรกิจคุณ' : 'Built around your business.'}</h2><p>{th ? 'เลือกบริการที่ตรงกับเป้าหมาย และเริ่มต้นคุยกับเรา' : 'Choose a service that fits your goals. Let’s talk.'}</p></div><ServiceCards services={services} language={language} onSelect={open} motion={enhance} characters={enhance} /></div>
          <div className="sol-focus" hidden={!focus}><button className="sol-back" onClick={explore}><Arrow direction="left" />{th ? 'กลับไปภาพรวม' : 'Back to overview'}</button><div className="sol-carousel-stage" role="region" aria-roledescription="carousel" aria-label={th?'รายละเอียดบริการ เลื่อนซ้ายขวาเพื่อเปลี่ยนบริการ':'Service details. Move left or right to change service.'} tabIndex={focus?0:-1} onKeyDown={carouselKeys}>
            <button type="button" className="sol-edge-arrow sol-edge-previous" onClick={()=>move(-1)} aria-disabled={state.moving} aria-label={th?'บริการก่อนหน้า':'Previous solution'} aria-controls="solutions-detail-viewport"><svg viewBox="0 0 40 28" aria-hidden="true"><path d="M2 3Q2 1 4 2L20 12Q23 14 20 16L4 26Q2 27 2 25ZM20 3Q20 1 22 2L38 12Q41 14 38 16L22 26Q20 27 20 25Z"/></svg></button>
            <div id="solutions-detail-viewport" className="sol-viewport" style={{height:panelHeight ? `${panelHeight}px` : undefined}} onPointerDown={startGesture} onPointerMove={dragGesture} onPointerUp={endGesture} onPointerCancel={()=>{gesture.current=null}} onDragStart={event=>event.preventDefault()} onClickCapture={event=>{if(suppressClick.current){event.preventDefault();event.stopPropagation();suppressClick.current=false}}}><div ref={trackElement} className={`sol-track ${state.moving ? 'is-moving' : ''}`} style={{transform:`translateX(-${state.position*100}%)`}} onTransitionEnd={event => { if (event.target === event.currentTarget && event.propertyName === 'transform') dispatch({type:'settle'}) }}>{track.map((service,position)=><Detail key={`${position}-${service.id}`} service={service} language={language} active={focus && position===state.position} />)}</div></div>
            <button type="button" className="sol-edge-arrow sol-edge-next" onClick={()=>move(1)} aria-disabled={state.moving} aria-label={th?'บริการถัดไป':'Next solution'} aria-controls="solutions-detail-viewport"><svg viewBox="0 0 40 28" aria-hidden="true"><path d="M2 3Q2 1 4 2L20 12Q23 14 20 16L4 26Q2 27 2 25ZM20 3Q20 1 22 2L38 12Q41 14 38 16L22 26Q20 27 20 25Z"/></svg></button>
            <p className="mwa-sr-only" role="status" aria-live="polite" aria-atomic="true">{services[state.selected].name[language]} · {state.selected+1} / {services.length}</p>
          </div></div>
        </section>
      </div>
    </Main>
    {!embedded && <SiteFooter />}
  </div>
}
