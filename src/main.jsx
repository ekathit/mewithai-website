import { SiteFooter } from './components/landing/SiteFooter'
import { StrictMode, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import './ideas.css'
import './store.css'
import './store-offers.css'
import './work-title.css'
import './thoughts-preview.css'
import './thought-filters.css'
import './thoughts-closing.css'
import './project-case-study.css'
import './editorial-hero.css'
import './visual-office/visual-office.css'
import './thai-typography.css'
import './components/insights/insights.css'
import { thoughts as baseThoughts, thoughtTopics as topics, formatThoughtDate as formatIdeaDate } from './content/thoughts'
import { extraThoughts } from './content/thoughts-extra'
import { CONTACT_EMAIL, contactMailto } from './site-config'
import { updateSiteMetadata } from './site-meta.mjs'
import { AuthProvider, useAuth } from './auth'
import { AdminPage, BookPage, BookPreviewPage, CartPage, CheckoutPage, CreditsPage, EbookPage, SelectedWorkPage, StoreNav, StorePage } from './store'
import { officeCharacterRegistry } from './visual-office/officeCharacterRegistry'
import { HomeLanding } from './components/landing/HomeLanding'
const BookCartPage = lazy(() => import('./components/book/BookCommerce').then(module=>({default:module.BookCartPage})))
const BookCheckoutPage = lazy(() => import('./components/book/BookCommerce').then(module=>({default:module.BookCheckoutPage})))
const SimulationPage = lazy(() => import('./SimulationPage').then(module=>({default:module.SimulationPage})))
const CommunicationInterpreterSection = lazy(() => import('./components/communication-interpreter/CommunicationInterpreterSection').then(module=>({default:module.CommunicationInterpreterSection})))
const SolutionsPage = lazy(() => import('./components/solutions/SolutionsPage').then(module => ({ default: module.SolutionsPage })))
const PortfolioPage = lazy(() => import('./components/portfolio/PortfolioPage').then(module => ({ default: module.PortfolioPage })))
const AboutPage = lazy(() => import('./components/about/AboutPage').then(module => ({ default: module.AboutPage })))
const ContactExperience = lazy(() => import('./components/contact/ContactPage').then(module => ({ default: module.ContactPage })))
const InsightsPage = lazy(() => import('./components/insights/InsightsPage').then(module => ({ default: module.InsightsPage })))

const OfficeMap = lazy(() => import('./visual-office/OfficeMap').then((module) => ({ default: module.OfficeMap })))
const VisualOfficePage = lazy(() => import('./visual-office/VisualOfficePage').then((module) => ({ default: module.VisualOfficePage })))
const OfficeEditorPage = lazy(() => import('./visual-office/OfficeEditorPage').then((module) => ({ default: module.OfficeEditorPage })))
const OfficeAssetGallery = lazy(() => import('./visual-office/OfficeAssetGallery').then((module) => ({ default: module.OfficeAssetGallery })))
const MayCharacterInspectorPage = lazy(() => import('./visual-office/characters/CharacterInspector').then((module) => ({ default: module.MayCharacterInspectorPage })))

const Arrow = () => <span aria-hidden="true" className="arrow">↗</span>
const thoughtOrder=['why-is-my-money-always-gone','the-brief-was-simple-i-like-red','everyone-said-their-part-was-done','too-lazy-to-do-the-normal-thing','many-stories-knowing-what-to-leave-out','hardest-part-of-automation']
const ideas=[...thoughtOrder.map((slug)=>[...baseThoughts,...extraThoughts].find((thought)=>thought.slug===slug)),...[...baseThoughts,...extraThoughts].filter((thought)=>!thoughtOrder.includes(thought.slug))]

const copy = {
  en: {
    nav: ['Home', 'My Thoughts', 'What I Build', 'Store', 'About'], contact: 'Contact', studio: 'A personal studio by E-KA San',
    hero: <>I build things<span className="hero-subline">with AI.</span></>, intro: 'Some are work. Some are things I build. And many are simply things I wonder about. This is where I keep all of them — somewhere between me and AI.', positioning: 'Think · Wonder · Try · Build · Sometimes nothing comes of it', seeWork: 'About Me', note: 'Me + AI → Things get built.',
    selected: 'Selected Work', workTitle: <>A few things<br /><span className="work-title-sub">From a thought to something real.</span></>, visit: 'Visit',
    proPreview: 'My Senior said “Keep my website clean,”', proText: 'So I built a business website designed to create clarity, build trust, and answer the questions customers actually have.',
    ioiPreview: 'The goal is to turn uncertainty into trust.', ioiText: 'A business can have many stories. Knowing what to leave out matters more.',
    systemsLabel: 'Systems I Experiment With', systemsTitle: <>From one email<br />to work that's ready to move.</>, systemsText: ['I experiment with workflows that turn incoming inquiries into structured information and clear next steps.', 'AI helps read, classify, match information, and prepare what comes next.', 'Not a ready-made system. Just an experiment in finding where AI can remove repetitive work.'], systemsCaption: 'An experimental system built around my own workflow.', systemsSteps: ['Email received', 'AI reads', 'AI Brief', 'Classify', 'Match data', 'Save to system', 'Draft reply', 'Notify when ready', 'Review', 'Send out'],
    build: 'What I Build',
    services: [
      ['Website', 'Websites that help people understand what a business does, who it is for, and what to do next.', 'What people see'],
      ['Automation', 'Small systems that take repetitive work out of people’s hands — so attention can go somewhere better.', 'What quietly works'],
      ['AI Business Workflow', 'A closer look at how work should move, where information belongs, and where people should decide.', 'How work is designed']
    ],
    progression: 'What I Build', flowTitle: ['From the website', 'to the way work flows.'], flowText: 'A website is what people see. Automation makes repetitive work lighter. AI Business Workflow is the thinking that connects everything together.',
    bookIntro: 'I also wrote a book.', bookLead: 'A book about AI as a thinking partner — a digital partner for thinking, working, and living better.', bookText: 'It is about using AI with care: making room for clearer thinking and better work, while keeping human judgment where it belongs.', bookAsk: 'Ask about the book',
    portrait: <>Normally, it start from<br />“Can AI do it?”<br />or “What will AI response”</>, about: 'ABOUT ME', aboutTitle: <>I usually start<br />with a question.</>, aboutText: ['Most of the things I build start the same way: “Can AI do this?”', 'Sometimes it’s a problem from work. Sometimes it’s something annoying in everyday life. And sometimes I’m just curious.', 'So I try it.', 'Some ideas become websites. Some become automations or business workflows. Some go nowhere.', 'And some make me ask the next question: “Can this make money?”'], readMore: 'Read more',
    contactKicker: '04 / Contact', contactTitle: <>Have something<br />interesting to build?</>, contactNote: 'No pitch deck needed. A question is enough.', footer: 'Curious Human · AI Capable',
  },
  th: {
    nav: ['หน้าหลัก', 'ความคิด', 'สิ่งที่ผมสร้าง', 'ร้าน', 'เกี่ยวกับผม'], contact: 'ติดต่อ', studio: 'พื้นที่เล็ก ๆ ของ E-KA San',
    hero: <>ผมสร้างสิ่งต่าง ๆ<span className="hero-subline">ร่วมกับ AI.</span></>, intro: 'บางอย่างเป็นงาน บางอย่างเป็นของที่ผมสร้าง และบางอย่างก็แค่ความสงสัย ที่นี่คือที่เก็บทั้งหมดนั้น — ระหว่างผมกับ AI', positioning: 'คิด · สงสัย · ลอง · สร้าง', seeWork: 'รู้จักผม', note: 'Me + AI → สิ่งต่าง ๆ จึงถูกสร้างขึ้น',
    selected: 'ผลงานที่คัดมา', workTitle: <>บางสิ่งที่เกิดขึ้นแล้ว<br /><span className="work-title-sub">จากความคิดสู่การ "ทำ"</span></>, visit: 'เข้าชม',
    proPreview: 'รุ่นพี่บอกว่า ขอเวปคลีนๆ..', proText: 'เราก็จัดเว็บไซต์ธุรกิจที่ออกแบบเพื่อสร้างความชัดเจน ความน่าเชื่อถือ และตอบคำถามที่เกิดลูกค้าจริงๆ',
    ioiPreview: 'โจทย์คือพาคนที่ยังไม่แน่ใจในบริษัทให้ไว้ใจเรามากขึ้น', ioiText: 'ธุรกิจที่มีเรื่องให้เล่ามากมาย แต่การตัดส่วนที่ไม่จำเป็นสำคัญกว่า',
    systemsLabel: 'ระบบที่ผมทดลองสร้าง', systemsTitle: <>จากอีเมลหนึ่งฉบับ<br />กลายเป็นงานที่พร้อมเดินต่อ</>, systemsText: ['ผมทดลองสร้าง Workflow เพื่อจัดการ Inquiry ที่เข้ามา ให้ AI ช่วยอ่าน แยกประเภท จับคู่ข้อมูล และเตรียมสิ่งที่ต้องทำต่อ', 'ไม่ใช่ระบบสำเร็จรูป แต่เป็นการทดลองว่าขั้นตอนไหนที่ AI ช่วยลดงานซ้ำ ๆ ให้เราได้บ้าง'], systemsCaption: 'ระบบทดลองที่ผมสร้างไว้ใช้กับ workflow ของตัวเอง', systemsSteps: ['อีเมลเข้า', 'AI อ่าน', 'AI Brief', 'แยกประเภท', 'จับคู่ข้อมูล', 'บันทึกเข้าระบบ', 'ร่างเมลตอบกลับ', 'แจ้งเตือนพร้อมส่ง', 'Review', 'Send out'],
    build: 'สิ่งที่ผมสร้าง',
    services: [
      ['Website', 'สิ่งที่คนภายนอกเห็น ใช้ทำความเข้าใจธุรกิจ และตัดสินใจว่าจะติดต่อหรือไม่', 'สิ่งที่คนมองเห็น'],
      ['Automation', 'ระบบที่ช่วยเอางานซ้ำ ๆ ออกจากมือคน เพื่อให้เหลือเวลาไปใช้กับสิ่งที่สำคัญกว่า', 'สิ่งที่ทำงานเงียบ ๆ'],
      ['AI Business Workflow', 'การออกแบบใหม่ว่างานควรไหลอย่างไร ข้อมูลควรอยู่ที่ไหน และจุดไหนควรให้มนุษย์เป็นคนตัดสินใจ', 'วิธีออกแบบการทำงาน']
    ],
    progression: 'สิ่งที่ผมสร้าง', flowTitle: ['จากหน้าเว็บ', 'ถึงวิธีทำงาน'], flowText: 'เว็บไซต์คือสิ่งที่คนมองเห็น ระบบอัตโนมัติช่วยให้งานซ้ำเบาลง และ AI Business Workflow คือวิธีคิดที่เชื่อมทุกอย่างเข้าด้วยกัน',
    bookIntro: 'อ่อ ผมเขียนหนังสือด้วยนะ', bookLead: 'หนังสือว่าด้วย AI ในฐานะคู่คิด และ Digital Partner ที่ช่วยให้เราคิด ทำงาน และใช้ชีวิตได้ดีขึ้น', bookText: 'มันชวนให้เราใช้ AI อย่างระมัดระวัง เพื่อช่วยให้คิดชัดและทำงานดีขึ้น โดยยังเก็บ judgment ที่สำคัญไว้กับมนุษย์', bookAsk: 'สอบถามหนังสือ',
    portrait: <>ส่วนใหญ่เริ่มจาก<br />“มันทำได้ไหมวะ?”<br />กับ “มันทำเงินได้ไหมวะ?”</>, about: 'เกี่ยวกับผม', aboutTitle: <>ส่วนใหญ่<br />มันเริ่มจากคำถาม</>, aboutText: ['ของที่ผมสร้างส่วนใหญ่เริ่มคล้าย ๆ กัน “AI ทำอันนี้ได้ไหมวะ?”', 'บางทีมาจากปัญหาในงาน บางทีก็เรื่องจุกจิกในชีวิต และบางทีก็แค่สงสัยไปเรื่อย', 'ก็เลยลองทำดู', 'บางอย่างกลายเป็นเว็บไซต์ บางอย่างเป็น Automation หรือ Business Workflow บางอย่างก็ไม่ได้ไปไหน', 'แล้วบางอย่างก็พาไปสู่อีกคำถาม “แล้วมันทำเงินได้ไหมวะ?”'], readMore: 'อ่านต่อ',
    contactKicker: '04 / ติดต่อ', contactTitle: <>มีอะไรน่าสนใจ<br />ที่อยากสร้างไหม?</>, contactNote: 'ไม่ต้องมี pitch deck ก็ได้ แค่คำถามก็พอ', footer: 'มนุษย์ขี้สงสัย · ที่ใช้ AI พอจะเป็น',
  }
}

function WorkPreview({ kind, title, detail }) {
  return <div className={`work-preview ${kind}`} aria-label={`${title} website preview`}>
    <div className="browser-bar"><i /><i /><i /><span>{title.toLowerCase().replaceAll(' ', '')}.com</span></div>
    <div className="preview-body"><small>{kind === 'prothai' ? 'PRO THAI INTER' : 'IOI UNIVERSAL'}</small><strong>{detail}</strong><div className="preview-lines"><b /><b /><b /></div><div className="preview-mark" /></div>
  </div>
}

function BuildOverview({ t, animateOnEnter = true }) {
  const sectionRef = useRef(null)
  const [revealed, setRevealed] = useState(!animateOnEnter)
  useEffect(() => {
    if (!animateOnEnter) return
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setRevealed(true); return }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setRevealed(true); observer.disconnect() } }, { threshold: 0.2 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [animateOnEnter])
  return <section id="build" ref={sectionRef} className={`flow section ${animateOnEnter ? 'flow-motion' : ''} ${revealed ? 'flow-visible' : ''}`} aria-labelledby="flow-title"><div className="flow-copy"><p className="eyebrow">{t.progression}</p><h2 id="flow-title" className="flow-title">{t.flowTitle.map((line) => <span key={line}>{line}</span>)}</h2><p>{t.flowText}</p></div><div className="flow-services">{t.services.map(([title, description]) => <article key={title}><h3><span>{title}</span><b aria-hidden="true">↗</b></h3><p>{description}</p></article>)}</div></section>
}

function SystemsShowcase({ t }) {
  const workflowSteps = t.systemsSteps.map((step, index) => ({ step, number: String(index + 1).padStart(2, '0') }))
  const trackRef = useRef(null)
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0 })
  const wrappingRef = useRef(false)
  const getSequenceWidth = () => trackRef.current?.querySelector('.workflow-sequence')?.scrollWidth || 0
  const wrapWorkflowScroll = () => {
    const track = trackRef.current
    const width = getSequenceWidth()
    if (!track || !width || wrappingRef.current) return
    if (track.scrollLeft < width * 0.45) {
      wrappingRef.current = true
      track.scrollLeft += width
      requestAnimationFrame(() => { wrappingRef.current = false })
    } else if (track.scrollLeft > width * 1.55) {
      wrappingRef.current = true
      track.scrollLeft -= width
      requestAnimationFrame(() => { wrappingRef.current = false })
    }
  }
  useEffect(() => {
    const positionInMiddle = () => {
      const track = trackRef.current
      const width = getSequenceWidth()
      if (track && width) track.scrollLeft = width
    }
    requestAnimationFrame(positionInMiddle)
    window.addEventListener('resize', positionInMiddle)
    return () => window.removeEventListener('resize', positionInMiddle)
  }, [t.systemsSteps])
  const handleWheel = (event) => {
    const track = trackRef.current
    if (!track) return
    event.preventDefault()
    track.scrollLeft += event.deltaX + event.deltaY
    wrapWorkflowScroll()
  }
  const startDrag = (event) => {
    if (!trackRef.current || event.button !== 0) return
    dragRef.current = { active: true, startX: event.clientX, scrollLeft: trackRef.current.scrollLeft }
    trackRef.current.classList.add('is-dragging')
    trackRef.current.setPointerCapture?.(event.pointerId)
  }
  const moveDrag = (event) => {
    if (!dragRef.current.active || !trackRef.current) return
    trackRef.current.scrollLeft = dragRef.current.scrollLeft - (event.clientX - dragRef.current.startX)
    wrapWorkflowScroll()
  }
  const endDrag = (event) => {
    if (!trackRef.current) return
    dragRef.current.active = false
    trackRef.current.classList.remove('is-dragging')
    trackRef.current.releasePointerCapture?.(event.pointerId)
  }
  return <section className="systems-showcase section" aria-labelledby="systems-title">
    <div className="section-kicker"><span>02</span><p>{t.systemsLabel}</p></div>
    <div className="systems-intro"><h2 id="systems-title">{t.systemsTitle}</h2><div className="systems-copy">{t.systemsText.map((text, index) => <p key={index}>{text}</p>)}</div></div>
    <div className="workflow-scroll" ref={trackRef} tabIndex="0" aria-label={t.systemsSteps.join(' to ')} onScroll={wrapWorkflowScroll} onWheel={handleWheel} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onPointerLeave={endDrag}>
      <div className="workflow-diagram">
        {[0, 1, 2].map((loop) => <div className="workflow-sequence" key={loop} aria-hidden={loop === 1 ? undefined : 'true'}>
          <div className="workflow-cycle-divider" aria-hidden="true" />
          {workflowSteps.map(({ step, number }) => <div className={`workflow-step ${number === '09' ? 'human-review-step' : ''}`.trim()} key={`${loop}-${number}-${step}`}><span>{number}</span><strong>{step}</strong></div>)}
        </div>)}
      </div>
    </div>
    <p className="systems-caption">{t.systemsCaption}</p>
  </section>
}

function LanguageToggle({ language, setLanguage }) {
  return <button className="language-toggle" onClick={() => setLanguage(language === 'en' ? 'th' : 'en')} aria-label={`Switch language to ${language === 'en' ? 'Thai' : 'English'}`}><span className={language === 'en' ? 'active' : ''}>EN</span><b>/</b><span className={language === 'th' ? 'active' : ''}>ไทย</span></button>
}

function getCurrentRoute() {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`
}

function scrollToContactWhenReady(behavior = 'smooth') {
  if (window.location.pathname === '/' && window.location.hash === '#contact') {
    window.location.replace('/contact')
    return () => {}
  }
  let frame = 0
  let attempts = 0
  const scroll = () => {
    const target = document.getElementById('contact')
    if (target) {
      target.scrollIntoView({ behavior, block: 'start' })
      return
    }
    attempts += 1
    if (attempts < 60) frame = requestAnimationFrame(scroll)
  }
  frame = requestAnimationFrame(scroll)
  return () => cancelAnimationFrame(frame)
}

function setMeta(name, content, property = false) {
  const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`
  let element = document.head.querySelector(selector)
  if (!element) { element = document.createElement('meta'); element.setAttribute(property ? 'property' : 'name', name); document.head.appendChild(element) }
  element.setAttribute('content', content)
}

function IdeaSeo({ idea, language }) {
  useEffect(() => {
    const item = idea[language]
    const url = `https://www.mewithai.store/thoughts/${idea.slug}`
    document.documentElement.lang = language
    document.title = `${item.title} — MeWithAI`
    setMeta('description', item.excerpt); setMeta('og:title', document.title, true); setMeta('og:description', item.excerpt, true); setMeta('og:type', 'article', true); setMeta('og:url', url, true); setMeta('twitter:card', 'summary'); setMeta('twitter:title', document.title); setMeta('twitter:description', item.excerpt)
    let canonical = document.head.querySelector('link[rel="canonical"]'); if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }; canonical.href = url
    let script = document.getElementById('article-schema'); if (!script) { script = document.createElement('script'); script.id = 'article-schema'; script.type = 'application/ld+json'; document.head.appendChild(script) }
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: item.title, description: item.excerpt, datePublished: idea.date, dateModified: idea.date, inLanguage: language === 'th' ? 'th-TH' : 'en', mainEntityOfPage: url, author: { '@type': 'Person', name: 'E-KA San', url: 'https://www.mewithai.store/#about' }, publisher: { '@type': 'Organization', name: 'MeWithAI.store', url: 'https://www.mewithai.store/' } })
    return () => script?.remove()
  }, [idea, language])
  return null
}

function ThoughtPagination({ isThai, currentPage, totalPages, onPageChange, className = '' }) {
  return <nav className={`thought-pagination ${className}`.trim()} aria-label={isThai ? 'หน้าความคิด' : 'Thought pages'}><button disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>← {isThai ? 'ก่อนหน้า' : 'Previous'}</button><span>{Array.from({ length: totalPages }, (_, index) => <button key={index + 1} className={currentPage === index + 1 ? 'active' : ''} onClick={() => onPageChange(index + 1)}>{index + 1}</button>)}</span><button disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>{isThai ? 'ถัดไป' : 'Next'} →</button></nav>
}

function IdeasPage({ language, setLanguage }) {
  const isThai = language === 'th'
  const filtersRef = useRef(null)
  const shouldScrollToFilters = useRef(false)
  const params = new URLSearchParams(window.location.search)
  const validTopics = ['all', 'website', 'automation', 'workflow', 'random']
  const initialTopic = validTopics.includes(params.get('topic')) ? params.get('topic') : 'all'
  const [topic, setTopic] = useState(initialTopic)
  const [sort, setSort] = useState(params.get('sort') || 'latest')
  const [page, setPage] = useState(Number(params.get('page')) || 1)
  const filters = [
    ['all', isThai ? 'ทั้งหมด' : 'All'], ['website', 'Website'], ['automation', 'Automation'], ['workflow', 'Business Workflow'], ['random', isThai ? 'สงสัยไปเรื่อย' : 'Random Thoughts'],
  ]
  const primaryTopic = { 'the-brief-was-simple-i-like-red': 'website', 'many-stories-knowing-what-to-leave-out': 'website', 'why-removing-information-is-harder': 'website', 'a-website-should-answer-customer-questions': 'website', 'why-is-my-money-always-gone': 'automation', 'excel-files-nobody-wants-to-touch': 'automation', 'hardest-part-of-automation': 'automation', 'too-lazy-to-do-the-normal-thing': 'random', 'i-didnt-need-another-spreadsheet': 'workflow', 'what-i-do-before-ai-writes-code': 'workflow', 'everyone-said-their-part-was-done': 'workflow', 'project-update-is-not-project-visibility': 'workflow', 'if-i-have-to-remember-it-every-day': 'workflow' }
  const filtered = ideas.filter((idea) => topic === 'all' || primaryTopic[idea.slug] === topic).sort((a, b) => sort === 'oldest' ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date))
  const totalPages = Math.max(1, Math.ceil(filtered.length / 5)); const currentPage = Math.min(page, totalPages); const visibleIdeas = filtered.slice((currentPage - 1) * 5, currentPage * 5)
  const choose = (kind, value) => { if (kind === 'topic') setTopic(value); else setSort(value); setPage(1) }
  const choosePage = (nextPage) => { shouldScrollToFilters.current = true; setPage(nextPage) }
  useEffect(() => { const next = new URLSearchParams(); if (topic !== 'all') next.set('topic', topic); if (sort !== 'latest') next.set('sort', sort); if (currentPage !== 1) next.set('page', currentPage); const query = next.toString(); window.history.replaceState({}, '', `/thoughts${query ? `?${query}` : ''}`) }, [topic, sort, currentPage])
  useEffect(() => { if (!shouldScrollToFilters.current) return; shouldScrollToFilters.current = false; requestAnimationFrame(() => { const header = document.querySelector('.nav'); const offset = (header?.getBoundingClientRect().height || 0) + 16; const top = (filtersRef.current?.getBoundingClientRect().top || 0) + window.scrollY - offset; window.scrollTo({ top, behavior: 'smooth' }) }) }, [currentPage])
  useEffect(() => { document.documentElement.lang = language; document.title = isThai ? 'ความคิดของผม — MeWithAI' : 'My Thoughts — MeWithAI'; setMeta('description', isThai ? 'เรื่องที่ผมเรียนรู้ระหว่างพยายามสร้างสิ่งต่าง ๆ' : 'Things I learned while trying to build things.'); }, [language, isThai])
  return <><StoreNav language={language} setLanguage={setLanguage} />
    <main className="ideas-page"><section className="ideas-hero editorial-hero"><p className="eyebrow">{isThai ? 'ความคิดของผม' : 'MY THOUGHTS'}</p><h1 className="editorial-hero-title">{isThai ? <><span>เรื่องที่ผมเรียนรู้</span><span className="hero-subline thoughts-hero-sub">ระหว่างพยายามสร้างสิ่งต่าง ๆ</span></> : <><span>Things I learned while</span><span className="hero-subline thoughts-hero-sub">trying to build things.</span></>}</h1><p className="editorial-hero-description">{isThai ? 'บางเรื่องมาจากงาน บางเรื่องมาจาก AI แต่ส่วนใหญ่เริ่มจากคำถาม' : 'Some come from work. Some from AI. Most start with a question.'}</p></section>
      <section ref={filtersRef} className="thought-filters" aria-label={isThai ? 'ตัวกรองความคิด' : 'Thought filters'}><div><p>{isThai ? 'หัวข้อ' : 'Topic'}</p><div className="filter-options">{filters.map(([value, label]) => <button key={value} className={topic === value ? 'active' : ''} onClick={() => choose('topic', value)}>{label}</button>)}</div></div><div><p>{isThai ? 'เรียงตาม' : 'Sort'}</p><div className="filter-options">{[['latest', isThai ? 'ใหม่สุดก่อน' : 'Latest first'], ['oldest', isThai ? 'เก่าสุดก่อน' : 'Oldest first']].map(([value, label]) => <button key={value} className={sort === value ? 'active' : ''} onClick={() => choose('sort', value)}>{label}</button>)}</div></div></section>
      <ThoughtPagination isThai={isThai} currentPage={currentPage} totalPages={totalPages} onPageChange={choosePage} />
      <section className="ideas-list" aria-label={isThai ? 'รายการความคิด' : 'My Thoughts list'}>{visibleIdeas.map((idea) => <article key={idea.slug}><a href={`/thoughts/${idea.slug}`}><div className="idea-meta"><span>{topics[idea.topic][language]}</span><span>{formatIdeaDate(idea.date, language)}</span></div><div className="idea-title-line"><h2>{idea[language].title}</h2></div><p>{idea[language].excerpt}</p></a></article>)}{!visibleIdeas.length && <p className="no-thoughts">{isThai ? 'ยังไม่มีความคิดในหัวข้อนี้' : 'No thoughts in this topic yet.'}</p>}</section>
      <ThoughtPagination isThai={isThai} currentPage={currentPage} totalPages={totalPages} onPageChange={choosePage} />
      <section className="ideas-end"><p>{isThai ? 'บางเรื่องไม่จำเป็นต้องมีคำตอบเร็ว ๆ แค่มีพื้นที่ให้คิดต่อก็พอ' : 'Not everything needs a quick answer. Sometimes it just needs room to be thought through.'}</p><a className="quiet-link" href="/#contact">{isThai ? 'มีเรื่องที่อยากสร้าง?' : 'Have something to build?'} <Arrow /></a></section>
    </main><SiteFooter language={language} /></>
}

function ProjectProgressCaseStudy({ language }) {
  const isThai = language === 'th'
  return <div className="case-study-body">{isThai ? <><section><h2>ทุกอย่างดูปกติ</h2><p>เมื่อก่อนผมเคยรับงาน Project Manager ให้ไซต์งานก่อสร้างแห่งหนึ่ง</p><p>ช่วงแรกทุกอย่างดูปกติดีมาก</p><p>ผมถามว่า “งานส่วนนี้เป็นยังไงบ้าง?” คำตอบคือ “เรียบร้อยครับ”<br />“ทันไหม?”<br />“ทันครับ เดดไลน์แน่นอน”</p><p>เปิด Excel ดู Progress ที่ส่งมา ตัวเลขก็ดูปกติ เปอร์เซ็นต์ค่อย ๆ ขึ้น งานแต่ละส่วนมีสถานะ ไม่มีอะไรที่ดูน่าตกใจเป็นพิเศษ</p><p>ถ้าดูจากรายงานอย่างเดียว…</p><blockquote>โปรเจกต์นี้ควรเสร็จทัน</blockquote><p>แต่สิ่งที่เกิดขึ้นจริงคือ ช้าไปหลายสัปดาห์ แล้วคำถามคือ…ทำไม?</p></section><section><h2>10 เมตร…คือ 10 เมตรจริงหรือเปล่า?</h2><p>ปัญหาที่ผมเจอไม่ได้อยู่ที่ Excel ไม่ได้อยู่ที่แบบฟอร์ม และบางครั้งก็ไม่ได้หมายความว่าใครโกหกด้วย</p><p>ปัญหาคือ ไม่มีใคร Monitoring สิ่งที่เกิดขึ้นจริงละเอียดพอ</p><p>สมมติในรายงานเขียนว่า “เดินท่อแล้ว 10 เมตร” โอเค แต่คำถามของผมคือ…10 เมตรจริงไหม? ใครวัด? วัดเมื่อไหร่? เสร็จสมบูรณ์ 10 เมตร หรือเดินไปแล้ว 10 เมตรแต่ยังเหลืองานประกอบ?</p><p>แล้วถ้ามีงานลักษณะเดียวกันอีก 20 จุดในหนึ่งชั้นล่ะ?</p><p>ปัญหาของไซต์ก่อสร้างคือ คุณไม่สามารถเดินตามช่างทุกคนไปพร้อมกับตลับเมตรได้ทั้งวัน และ PM คนเดียวก็ไม่มีทางยืนอยู่ทุกพื้นที่พร้อมกัน</p><div className="case-compare"><p>สิ่งที่รายงาน</p><span>vs</span><p>สิ่งที่เกิดขึ้นจริง</p></div><p>สุดท้ายข้อมูลที่ขึ้นมาถึงเรา จึงกลายเป็น “สิ่งที่คนหน้างานบอกว่าเกิดขึ้น” ไม่ใช่ “สิ่งที่เราเห็นว่าเกิดขึ้น”</p></section><section><h2>งั้นถ้าอยากเห็นของจริง ก็ถ่ายรูปสิ</h2><p>ผมเลยคิดแบบง่ายที่สุดว่า ถ้าอยากรู้ว่างานไปถึงไหนแล้ว…ก็ขอรูปสิ</p><p>แต่ปัญหาใหม่ก็ตามมาทันที ไซต์หนึ่งมีงานกี่จุด? หนึ่งชั้นมีกี่พื้นที่? หนึ่งวันมีรูปกี่สิบหรือกี่ร้อยรูป?</p><p>แล้วจะให้ PM มานั่งเปิดทีละรูป เทียบแบบ อ่านชื่อพื้นที่ เช็กงาน แล้วกลับไปกรอก Excel เองอีกที…</p><blockquote>งั้นกูทำเองตั้งแต่แรกก็ได้มั้ง</blockquote></section><section><h2>ให้คนถ่าย แต่ให้ระบบช่วยดู</h2><p>สิ่งที่ผมอยากได้จริง ๆ ไม่ได้ซับซ้อนเลย คนหน้างานทำงานตามปกติ เมื่อเสร็จงานในแต่ละจุด ก็ถ่ายรูป ระบุว่าเป็นงานอะไร / พื้นที่ไหน แล้วโยนเข้าระบบ</p><p>จากนั้นให้ระบบช่วยอ่านว่า รูปนี้เป็นพื้นที่ไหน เป็นงานประเภทอะไร งานที่เห็นตรงกับสิ่งที่รายงานหรือไม่ จากหลักฐานที่เห็น ประเมิน Progress ได้ประมาณเท่าไร และมีอะไรผิดปกติที่ควรให้คนเข้าไปดูหรือเปล่า</p><div className="case-process"><span>ทำงาน</span><i>↓</i><span>ถ่ายรูป</span><i>↓</i><span>ระบบช่วยตรวจ</span><i>↓</i><span>ประเมิน Progress</span><i>↓</i><span>คนตรวจจุดผิดปกติ</span></div><p>แล้วค่อยส่งข้อมูลกลับเข้า Progress Report</p></section><section><h2>จากเดิม</h2><div className="case-flow"><div><p>เดิม</p><strong>คนทำงาน → คนรายงาน → Excel → <em>PM เชื่อ</em></strong></div><div><p>ใหม่</p><strong>คนทำงาน → รูปถ่าย → ระบบประเมิน → PM ตรวจจุดผิดปกติ</strong></div></div><p>ประเด็นไม่ใช่ Excel ไม่ดี แต่รายงานที่ไม่มีหลักฐานอาจสร้างความมั่นใจที่ผิดขึ้นมาได้</p></section><section><h2>AI ไม่ได้แก้ปัญหาเรื่องงานช้า</h2><p>นี่เป็นจุดที่ผมคิดว่าสำคัญที่สุด AI ไม่ได้ทำให้ช่างเดินท่อเร็วขึ้น ไม่ได้ทำให้ของมาถึงไซต์เร็วขึ้น ไม่ได้ทำให้คนขยันขึ้น และไม่ได้ทำให้ Project Management เก่งขึ้นโดยอัตโนมัติ</p><p>สิ่งที่มันทำได้คือ ลดระยะห่างระหว่าง “สิ่งที่รายงาน” กับ “สิ่งที่เกิดขึ้นจริง”</p><p>ถ้าคุณรู้ว่างานช้าตั้งแต่วันนี้ คุณยังแก้ได้ แต่ถ้า Excel บอกคุณมาตลอดสามสัปดาห์ว่า “ทันครับ” แล้วคุณเพิ่งมารู้ในสัปดาห์สุดท้ายว่า “ไม่ทันครับ”</p><blockquote>มันก็เสกสามสัปดาห์ที่หายไปกลับมาไม่ได้</blockquote></section></> : <><section><h2>Everything looked normal</h2><p>I once worked as a Project Manager on a construction site.</p><p>At first, everything looked perfectly normal.</p><p>I would ask, “How is this part going?” The answer was, “Done.”<br />“Will it make the deadline?”<br />“Yes. Absolutely.”</p><p>The Excel progress report looked fine. Percentages kept moving upward. Each area had a status. Nothing looked especially alarming.</p><p>If you looked only at the report…</p><blockquote>This project should finish on time.</blockquote><p>But in reality, it was weeks late. The question was: why?</p></section><section><h2>Is 10 metres really 10 metres?</h2><p>The problem was not Excel. It was not the form. And it did not always mean anyone was lying.</p><p>The problem was that nobody was monitoring what happened on the ground seriously enough.</p><p>A report might say: “10 metres of piping completed.” Fine. But was it really ten metres? Who measured it? When? Was ten metres fully complete, or merely installed with supporting work still missing?</p><p>What if there were twenty more locations like that on the same floor?</p><p>On a construction site, you cannot follow every worker around with a tape measure all day. One PM cannot stand in every room, on every floor, for every task.</p><div className="case-compare"><p>What was reported</p><span>vs</span><p>What actually happened</p></div><p>Eventually, the information that reaches you becomes “what the site says happened,” not “what you saw happen.”</p></section><section><h2>If you want to see the work, ask for a photo</h2><p>So I had the simplest possible thought: if I wanted to know how far the work had gone, ask for a photo.</p><p>Then the next problem arrived. How many work locations are on one site? How many areas on one floor? How many dozens—or hundreds—of photos in a day?</p><p>Was the PM supposed to open every photo, compare it with drawings, read the location, check the work, and enter it back into Excel?</p><blockquote>I might as well do it all myself from the start.</blockquote></section><section><h2>Let people take the photos. Let the system help look.</h2><p>What I wanted was not complicated. Site workers keep working normally. When a point is complete, they take a photo, identify the work item and location, and send it into the system.</p><p>The system can then help identify the area and work type, compare visible evidence with the report, estimate progress, and flag anything that needs a person to look closer.</p><div className="case-process"><span>Work done</span><i>↓</i><span>Photo</span><i>↓</i><span>AI / system check</span><i>↓</i><span>Progress estimate</span><i>↓</i><span>Human review</span></div><p>Then the useful information can flow back into the progress report.</p></section><section><h2>From this</h2><div className="case-flow"><div><p>Before</p><strong>Work → Report → Excel → <em>PM believes</em></strong></div><div><p>After</p><strong>Work → Photo → System estimate → PM reviews exceptions</strong></div></div><p>The point is not that Excel is bad. The point is that a report without evidence can create false confidence.</p></section><section><h2>AI does not solve late work</h2><p>This is the part I think matters most. AI does not make a pipe fitter move faster. It does not make materials arrive sooner. It does not make people more diligent. It does not automatically make project management better.</p><p>What it can do is reduce the distance between “what was reported” and “what actually happened.”</p><p>If you know a project is late today, you can still act. But if Excel has told you “we are on time” for three weeks, and you discover in the final week that you are not…</p><blockquote>Even the best AI in the world cannot bring those three weeks back.</blockquote></section></>}</div>
}

function ArticlePage({ idea, language, setLanguage }) {
  const item = idea[language], isThai = language === 'th', isProjectCaseStudy = idea.slug === 'everyone-said-their-part-was-done'
  const thoughtTimestamp = (entry) => new Date(`${entry.updated || entry.date}T12:00:00`).getTime()
  const sameTopicThoughts = ideas.filter((entry) => entry.topic === idea.topic).sort((a, b) => thoughtTimestamp(a) - thoughtTimestamp(b))
  const currentTopicIndex = sameTopicThoughts.findIndex((entry) => entry.slug === idea.slug)
  const previousThought = currentTopicIndex > 0 ? sameTopicThoughts[currentTopicIndex - 1] : null
  const nextThought = currentTopicIndex >= 0 && currentTopicIndex < sameTopicThoughts.length - 1 ? sameTopicThoughts[currentTopicIndex + 1] : null
  const thoughtNavItems = [
    { label: isThai ? 'หัวข้อก่อนหน้า' : 'Previous thought', entry: previousThought, empty: isThai ? 'ไม่มีหัวข้อก่อนหน้าในหมวดนี้' : 'No previous thought in this category' },
    { label: isThai ? 'หัวข้อถัดไป' : 'Next thought', entry: nextThought, empty: isThai ? 'ไม่มีหัวข้อถัดไปในหมวดนี้' : 'No next thought in this category' },
    { label: isThai ? 'ดูหัวข้ออื่นใน Thought' : 'See other thoughts', href: '/thoughts', title: isThai ? 'กลับไปหน้า My Thoughts' : 'Back to My Thoughts' },
  ]
  return <><IdeaSeo idea={idea} language={language} /><StoreNav language={language} setLanguage={setLanguage} />
    <main className="article-page"><nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/thoughts">{isThai ? 'ความคิดของผม' : 'My Thoughts'}</a><span>/</span><span>{topics[idea.topic][language]}</span></nav><article><header className="article-header"><p className="eyebrow">{topics[idea.topic][language]}</p><h1>{isProjectCaseStudy ? (isThai ? <>ทุกคนบอกว่า<br />“เสร็จครับ”<br />แต่โปรเจกต์<br />ช้าไปหลายสัปดาห์</> : <>Everyone said,<br />“Done.”<br />But the project<br />was weeks late.</>) : item.title}</h1><p className="article-description">{isProjectCaseStudy ? (isThai ? 'Excel บอกว่าทุกอย่างปกติ แต่หน้างานบอกอีกเรื่องหนึ่ง' : 'The spreadsheet said everything was fine. The site told a different story.') : item.intro}</p><div className="article-byline"><span>{isThai ? 'โดย E-KA San' : 'By E-KA San'}</span><span>{formatIdeaDate(idea.date, language)}</span><span>{idea.minutes} {isThai ? 'นาทีในการอ่าน' : 'min read'}</span></div></header>{isProjectCaseStudy ? <ProjectProgressCaseStudy language={language} /> : <div className="article-body">{item.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}{item.process && <p className="thought-process">{item.process}</p>}<blockquote>{item.quote}</blockquote></div>}</article>
      {idea.work && <p className="work-reference"><a href={idea.work.url} target="_blank" rel="noreferrer">{isThai ? 'ดูผลงาน' : 'View the work'} → {idea.work.label}</a></p>}
      <section className="thought-detail-nav" aria-label={isThai ? 'นำทางบทความในหมวดเดียวกัน' : 'Thought navigation'}>
        <div className="thought-detail-nav-grid">{thoughtNavItems.map((navItem) => navItem.entry || navItem.href ? <a key={navItem.label} href={navItem.href || `/thoughts/${navItem.entry.slug}`}><span>{navItem.label}</span><strong>{navItem.title || navItem.entry[language].title}</strong></a> : <span key={navItem.label} className="thought-nav-disabled"><span>{navItem.label}</span><strong>{navItem.empty}</strong></span>)}</div>
      </section>
    </main><SiteFooter language={language} /></>
}

function RedirectToAboutMe() {
  useEffect(() => {
    window.location.replace('/about-me')
  }, [])
  return null
}

function StoryPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  useEffect(() => {
    document.documentElement.lang = language
    document.title = isThai ? 'เรื่องต่อจาก About Me — MeWithAI' : 'Read More — MeWithAI'
    setMeta('description', isThai ? 'เรื่องต่อจาก About Me ว่า MeWithAI.store ค่อย ๆ กลายเป็นอะไร' : 'The longer About Me story behind what MeWithAI.store is becoming.')
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) } }), { threshold: .08 })
    document.querySelectorAll('.story-reveal').forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [language, isThai])
  const body = isThai ? <>
    <h2 className="story-reveal">แล้วเว็บนี้คืออะไร?</h2>
    <div className="story-reveal"><p>เอาจริง ๆ ผมก็ยังตอบยากอยู่ดี 😂</p><p>MeWithAI.store เริ่มต้นจากการเป็นที่เก็บสิ่งต่าง ๆ ที่เกิดขึ้นตอน</p><p><strong>ผม + AI อยู่ด้วยกันนานเกินไป</strong></p><p>ตอนแรกมันมีแค่ความคิด</p><p>แล้วบางความคิดก็กลายเป็นเว็บไซต์</p><p>บางอย่างกลายเป็น Workflow</p><p>บางอย่างกลายเป็น Automation</p><p>บางอย่างกลายเป็นหนังสือ</p><p>แต่พอทำไปเรื่อย ๆ มันเริ่มมีของแปลกกว่านั้น</p><p>มี Office ที่ AI หลายตัวอยู่ด้วยกันเหมือนทีมงาน</p><p>มี Translator ที่ไม่ได้แค่แปลภาษา แต่พยายามแปลว่า</p><p><strong>“คนคนนี้จริง ๆ แล้วกำลังจะสื่ออะไร?”</strong></p><p>มีระบบที่ช่วยจำเรื่องที่ผมไม่อยากจำเอง</p><p>มีเครื่องมือที่ไม่ได้ทำงานแทนทั้งหมด</p><p>แต่ช่วยลดระยะระหว่าง</p><p><strong>“คิดว่าอยากทำ”</strong></p><p>กับ</p><p><strong>“เออ...มันทำได้จริงว่ะ”</strong></p><p>แล้วผมก็เพิ่งรู้ว่า</p><p>สิ่งที่ตัวเองสนใจจริง ๆ อาจไม่ใช่ AI ด้วยซ้ำ</p><p>ผมสนใจว่า</p><p><strong>ถ้ามนุษย์มีอะไรบางอย่างที่ช่วยคิด ช่วยจำ ช่วยแปล ช่วยจัดระบบ และบางครั้งช่วยตั้งคำถามกลับให้เราได้ตลอดเวลา...เราจะเอามันไปวางตรงไหนในชีวิตได้บ้าง?</strong></p><p>ตรงโต๊ะทำงาน?</p><p>ในบริษัท?</p><p>ระหว่างคนสองรุ่นที่คุยกันไม่รู้เรื่อง?</p><p>ตอนตัดสินใจเรื่องสำคัญ?</p><p>ตอนคิดอะไรไร้สาระตอนตีหนึ่ง?</p><p>หรือแค่อยู่ข้าง ๆ ตอนเราอยากถามว่า</p></div>
    <blockquote className="story-reveal">“หืม...ทำไมวะ?”</blockquote>
    <div className="story-reveal"><p>เพราะงั้น MeWithAI.store เลยอาจดูไม่เหมือนร้านค้าเท่าไหร่</p><p>และก็ไม่ได้เหมือนเว็บ AI ทั่วไปด้วย</p><p>มันน่าจะเป็น</p><p><strong>Playground + Workshop + บันทึกความคิด</strong></p><p>ของคนคนหนึ่งที่ชอบเอา AI ไปเสียบตรงนั้นตรงนี้ในชีวิต แล้วดูว่าเกิดอะไรขึ้น 😑</p><p>บางอย่างใช้ได้จริง</p><p>บางอย่างขายได้</p><p>บางอย่างน่าจะมีประโยชน์กับคนอื่น</p><p>บางอย่างทำเสร็จแล้วก็พบว่า</p></div>
    <blockquote className="story-reveal">“โอเค...ไม่ต้องมีอันนี้ก็ได้” 😂</blockquote>
    <div className="story-reveal"><p>และบางอย่างก็มีอยู่เพราะผมอยากรู้เฉย ๆ</p><p>ไม่มี Content Strategy ที่ซับซ้อนมากกว่านั้น</p><p>วันนี้อาจเป็น Automation</p><p>พรุ่งนี้เป็น AI Office</p><p>มะรืนเป็นเรื่องการสื่อสารระหว่าง Gen X กับ Gen Z</p><p>วันต่อมาอาจเป็นฟุตบอล</p><p>ลูก</p><p>ธุรกิจ</p><p>หรือหลุมดำที่รู้คำตอบไปก็ไม่ได้ทำให้ชีวิตดีขึ้นแม้แต่นิดเดียว</p><p>สิ่งเดียวที่เชื่อมทั้งหมดเข้าด้วยกันน่าจะยังเป็นคำเดิม</p></div>
    <blockquote className="story-reveal"><strong>“หืม...ทำไมวะ?”</strong></blockquote>
    <div className="story-reveal"><p>AI ไม่ได้เป็นคำตอบของทุกอย่าง</p><p>มันแค่ทำให้ผมสามารถตามคำถามนั้นไปได้ไกลกว่าเดิม</p><p>บางครั้งไกลจนได้ของใช้จริงกลับมา</p><p>บางครั้งไกลจนได้ไอเดียใหม่</p><p>บางครั้งไกลจนพบว่า</p><p>ตัวเองเข้าใจเรื่องนั้นผิดมาตลอด</p><p>และบางครั้ง...</p><p>ก็ไกลเกินความจำเป็นไปหน่อย 😑</p><p>แต่ผมโอเคกับมัน</p><p>เพราะสุดท้าย เทคโนโลยีที่ผมสนใจที่สุด</p><p>ไม่ใช่เทคโนโลยีที่มาแทนมนุษย์</p><p>แต่คือเทคโนโลยีที่ช่วยให้มนุษย์</p><p><strong>คิดได้กว้างขึ้น</strong></p><p><strong>ทำของได้ง่ายขึ้น</strong></p><p><strong>เข้าใจกันได้มากขึ้น</strong></p><p><strong>และเหลือเวลาไปใช้ชีวิตจริงมากขึ้น</strong></p><p>หรืออย่างน้อย...</p><p>เหลือเวลาไปตั้งคำถามไร้สาระเรื่องใหม่ต่อ 😂</p><p className="story-final">Curious Human · AI Capable</p></div>
  </> : <>
    <h2 className="story-reveal">So what is this website?</h2>
    <div className="story-reveal"><p>Honestly, I still find that hard to answer. 😂</p><p>MeWithAI.store started as a place to keep the things that happen when</p><p><strong>me + AI spend too much time together.</strong></p><p>At first, it was just thoughts.</p><p>Then some thoughts became websites.</p><p>Some became workflows.</p><p>Some became automations.</p><p>Some became a book.</p><p>But the longer I kept going, the stranger the objects became.</p><p>There is an Office where several AIs live together like a team.</p><p>There is a Translator that does not only translate language, but tries to translate:</p><p><strong>“What is this person actually trying to say?”</strong></p><p>There are systems that remember things I do not particularly want to remember myself.</p><p>There are tools that do not replace the whole job, but shorten the distance between</p><p><strong>“I think I want to make this”</strong></p><p>and</p><p><strong>“Oh... apparently this can actually work.”</strong></p><p>And somewhere along the way, I realised something.</p><p>Maybe the thing I am really interested in is not AI itself.</p><p>I am interested in this:</p><p><strong>If humans have something that can help them think, remember, translate, organise, and sometimes ask better questions back at them all the time... where does that thing belong in real life?</strong></p><p>On a desk?</p><p>Inside a company?</p><p>Between two generations who keep misunderstanding each other?</p><p>During an important decision?</p><p>During a completely pointless thought at 1 AM?</p><p>Or just nearby when I want to ask:</p></div>
    <blockquote className="story-reveal">“Hmm... why?”</blockquote>
    <div className="story-reveal"><p>So MeWithAI.store probably does not look much like a store.</p><p>And it does not really look like a normal AI website either.</p><p>It is probably more like a</p><p><strong>Playground + Workshop + notebook</strong></p><p>belonging to someone who keeps plugging AI into random corners of life just to see what happens. 😑</p><p>Some things are genuinely useful.</p><p>Some can be sold.</p><p>Some might help other people.</p><p>Some are finished and immediately prove that:</p></div>
    <blockquote className="story-reveal">“Okay... we did not need this one.” 😂</blockquote>
    <div className="story-reveal"><p>And some exist simply because I wanted to know.</p><p>There is no more complicated Content Strategy than that.</p><p>Today it might be automation.</p><p>Tomorrow, an AI Office.</p><p>The day after that, communication between Gen X and Gen Z.</p><p>Then football.</p><p>Parenting.</p><p>Business.</p><p>Or a black hole question whose answer improves my life by exactly zero percent.</p><p>The only thing connecting all of it is still probably the same question:</p></div>
    <blockquote className="story-reveal"><strong>“Hmm... why?”</strong></blockquote>
    <div className="story-reveal"><p>AI is not the answer to everything.</p><p>It just lets me follow that question further than before.</p><p>Sometimes far enough to bring back something useful.</p><p>Sometimes far enough to find a new idea.</p><p>Sometimes far enough to discover that I had misunderstood the whole thing from the start.</p><p>And sometimes...</p><p>a little further than necessary. 😑</p><p>But I am okay with that.</p><p>Because in the end, the technology I care about most is not technology that replaces humans.</p><p>It is technology that helps humans</p><p><strong>think wider,</strong></p><p><strong>make things more easily,</strong></p><p><strong>understand each other a little better,</strong></p><p><strong>and have more time left for actual life.</strong></p><p>Or at least...</p><p>more time to ask the next useless question. 😂</p><p className="story-final">Curious Human · AI Capable</p></div>
  </>
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main className="story-page"><section className="editorial-hero story-hero"><a className="quiet-link" href="/about-me">← {isThai ? 'About Me' : 'About Me'}</a></section><section className="story-content"><article className="story-body">{body}</article><a className="quiet-link" href="/about-me">← {isThai ? 'About Me' : 'About Me'}</a></section></main><SiteFooter language={language} /></>
}

const publicTeamAges = {
  may: 42,
  prim: 30,
  nont: 35,
  tai: 26,
  jane: 33,
  lin: 22,
  oi: 48,
  kit: 36,
  ekathit: 45,
}

const publicTeamThaiRoles = {
  ekathit: 'ผู้ก่อตั้ง',
  may: 'การตลาด',
  prim: 'หัวหน้าฝ่าย CRM',
  nont: 'ผู้ดูแลด้านการเติบโตและประสิทธิภาพ',
  tai: 'ผู้ดูแลโซเชียลและคอนเทนต์',
  jane: 'ผู้ดูแลลูกค้าและกลยุทธ์คอนเทนต์',
  lin: 'ผู้ประสานงานบริการหลังการขาย',
  oi: 'บัญชี',
  kit: 'ผู้เชี่ยวชาญด้าน AI',
  kong: 'ลูกค้าสัมพันธ์',
  pen: 'ธุรการและดูแลสำนักงาน',
}

const publicTeamThaiNames = {
  ekathit: 'เอกทิศ',
  may: 'เมย์',
  prim: 'พริม',
  nont: 'นนท์',
  tai: 'ไท',
  jane: 'เจน',
  lin: 'หลิน',
  oi: 'พี่อ้อย',
  kit: 'กิต',
  kong: 'ก้อง',
  pen: 'ป้าเพ็ญ',
}

const publicTeamEnglishNames = {
  ekathit: 'Ekathit',
  may: 'May',
  prim: 'Prim',
  nont: 'Nont',
  tai: 'Tai',
  jane: 'Jane',
  lin: 'Lin',
  oi: "P'Oi",
  kit: 'Kit',
  kong: 'Kong',
  pen: 'Pen',
}

const publicTeamWorkStatus = {
  ekathit: 'WORKING',
  may: 'WORKING',
  prim: 'WORKING',
  nont: 'LUNCH',
  tai: 'OUT_OF_OFFICE',
  jane: 'WORKING',
  lin: 'WEEKEND',
  oi: 'WORKING',
  kit: 'SLEEPING',
  kong: 'WORKING',
  pen: 'OUT_OF_OFFICE',
}

const publicTeamAvatars = {
  ekathit: '/about/team/ekathit-about-avatar.png',
  prim: '/about/team/prim-about-avatar.png',
  jane: '/about/team/jane-about-avatar.png',
  oi: '/about/team/oi-about-avatar.png',
  lin: '/about/team/lin-about-avatar.png',
  kit: '/about/team/kit-about-avatar.png',
  kong: '/about/team/kong-about-avatar.png',
}

const publicWorkStatusLabels = {
  WORKING: { th: 'กำลังทำงาน', en: 'Working' },
  LUNCH: { th: 'พักกลางวัน', en: 'Lunch' },
  OUT_OF_OFFICE: { th: 'ไม่อยู่ที่ออฟฟิศ', en: 'Out of Office' },
  SLEEPING: { th: 'กำลังนอน', en: 'Sleeping' },
  WEEKEND: { th: 'วันหยุด', en: 'Weekend' },
}

const publicTeamOrder = ['ekathit', 'may', 'prim', 'kong', 'lin', 'oi', 'pen']

function getPublicTeam(language) {
  return publicTeamOrder
    .map((id) => officeCharacterRegistry[id])
    .filter(Boolean)
    .map((member) => ({
      id: member.id,
      name: language === 'th' ? publicTeamThaiNames[member.id] || member.name : publicTeamEnglishNames[member.id] || member.name,
      role: member.id === 'ekathit' ? (language === 'th' ? 'ผู้ก่อตั้ง' : 'Founder') : member.role?.[language] || '',
      age: publicTeamAges[member.id] ?? '—',
      type: member.id === 'ekathit' ? 'Human (จริงๆนะ)' : 'AI Team Member',
      workStatus: publicTeamWorkStatus[member.id] || 'WORKING',
      workStatusLabel: publicWorkStatusLabels[publicTeamWorkStatus[member.id] || 'WORKING'][language],
      avatar: publicTeamAvatars[member.id] || member.sprite?.idle || member.sprite?.front,
    }))
}


const compactWeekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const compactMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const homepageAvatarOptions = [
  { value: 'male', label: { th: 'ชาย', en: 'Male' } },
  { value: 'female', label: { th: 'หญิง', en: 'Female' } },
  { value: 'neutral', label: { th: 'ไม่ระบุ', en: 'Neutral' } },
]

function formatOfficeHeroTime(date) {
  const hours = date.getHours()
  const displayHours = hours % 12 || 12
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const period = hours >= 12 ? 'PM' : 'AM'
  return `${displayHours}:${minutes} ${period} / ${compactWeekdays[date.getDay()]}, ${compactMonths[date.getMonth()]} ${date.getDate()} ${date.getFullYear()}`
}

function OfficeHeroClock() {
  const [now, setNow] = useState(null)

  useEffect(() => {
    const updateClock = () => setNow(new Date())
    updateClock()
    const timer = window.setInterval(updateClock, 30000)
    return () => window.clearInterval(timer)
  }, [])

  if (!now) return null
  return <time className="office-live-clock" dateTime={now.toISOString()}>{formatOfficeHeroTime(now)}</time>
}

function OfficeEditorAdminLink() {
  const { user } = useAuth()
  if (!user?.is_admin) return null
  return <a className="office-editor-admin-link" href="/office/edit">Office Edit Mode <Arrow /></a>
}

function OfficeEditorGate({ language, setLanguage, cartQuantity }) {
  const { isAuthenticated, isLoading, user } = useAuth()

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) {
      window.location.href = `/api/auth/google/start?return_to=${encodeURIComponent('/office/edit')}`
      return
    }
    if (!user?.is_admin) window.location.replace('/office')
  }, [isAuthenticated, isLoading, user?.is_admin])

  if (isLoading || !isAuthenticated || !user?.is_admin) {
    return <>
      <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
      <main className="office-editor-gate" aria-live="polite">
        <p>{language === 'th' ? 'กำลังตรวจสิทธิ์ Office Editor…' : 'Checking Office Editor access…'}</p>
      </main>
    </>
  }

  return <Suspense fallback={null}><OfficeEditorPage language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /></Suspense>
}

function OfficeHomePage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  const [avatarPreview, setAvatarPreview] = useState('male')
  useEffect(() => {
    document.documentElement.lang = language
    document.title = isThai ? 'Office — MeWithAI.store' : 'Office — MeWithAI.store'
    setMeta('description', isThai ? 'เดินเล่นใน MeWithAI Office เลือก avatar แล้วพบทีม AI ของเรา' : 'Walk around the MeWithAI Office, choose an avatar, and meet our AI team.')
  }, [language, isThai])
  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="office-home-page">
      <section className="office-home-intro" aria-labelledby="office-home-title">
        <h1 id="office-home-title">{isThai ? 'Meet our AI Team.' : 'Meet our AI Team.'}</h1>
        <p>{isThai ? 'เดินเล่น · พบปะทีม · ดูว่าเรากำลังทำอะไรกันอยู่' : "Walk around · Meet the team · See what we're working on."}</p>
        <OfficeEditorAdminLink />
      </section>
      <section className="office-home-stage" aria-label={isThai ? 'Virtual Office' : 'Virtual Office'}>
        <OfficeHeroClock />
        <Suspense fallback={<div className="office-home-loading">{isThai ? 'กำลังโหลดออฟฟิศ…' : 'Loading office…'}</div>}>
          <OfficeMap />
        </Suspense>
      </section>
      <section className="avatar-choice" aria-labelledby="avatar-choice-title">
        <div>
          <p className="eyebrow">Avatar</p>
          <h2 id="avatar-choice-title">{isThai ? 'Choose your avatar' : 'Choose your avatar'}</h2>
        </div>
        <div className="avatar-choice-buttons" role="group" aria-label={isThai ? 'เลือก avatar' : 'Choose avatar'}>
          {homepageAvatarOptions.map((option) => <button key={option.value} type="button" className={avatarPreview === option.value ? 'selected' : ''} aria-pressed={avatarPreview === option.value} onClick={() => setAvatarPreview(option.value)}>{option.label[language]}</button>)}
        </div>
      </section>
      <section className="office-home-about-section" aria-label={isThai ? 'เกี่ยวกับทีม MeWithAI' : 'About the MeWithAI team'}>
        <AboutUsContent language={language} embedded />
      </section>
    </main>
    <SiteFooter language={language} />
  </>
}

function TalkPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  useEffect(() => {
    document.documentElement.lang = language
    document.title = 'TalkDD — MeWithAI'
    setMeta('description', isThai ? 'TalkDD สำหรับช่วยเรียงคำให้สื่อสารกันเข้าใจง่ายขึ้น' : 'TalkDD helps phrase messages so people understand each other more clearly.')
  }, [language, isThai])
  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="talk-page">
      <CommunicationInterpreterSection language={language} />
    </main>
    <SiteFooter language={language} />
  </>
}

const aboutMePageCopy = {
  th: {
    headline: 'ผมไม่ได้ตั้งใจจะสร้างทั้งหมดนี้',
    contactPrompt: 'มีอะไรอยากคุยด้วยก็เมลมาได้',
    body: [
      'มันก็แค่เริ่มจากความคิดสนุก ๆ ล้วน ๆ',
      '“เออ... AI ช่วยงานได้แค่ไหน?”',
      '“เออ... AI มี ‘ตัวตน’ ได้แค่ไหน?”',
      '“แล้วถ้า ‘พวกเขา’ อยู่กับเรา มันคง ‘สนุก’ ดีนะ”',
      'ผมก็เลยลองทำไปเรื่อย ๆ',
      'จากคำถามหนึ่ง ไปอีกคำถามหนึ่ง จากกรอบความคิดเล็ก ๆ กลายเป็นของที่ใหญ่ขึ้นเรื่อย ๆ',
      'จนวันหนึ่ง คำว่า “สนุก”',
      'ค่อย ๆ แตกออกมาเป็นอีกคำถามว่า',
      '“ว่าแต่ มันทำเงินได้ไหม?”',
    ],
  },
  en: {
    headline: "I didn't mean to build all this.",
    contactPrompt: 'Want to talk about something? Email me.',
    body: [
      'It really started as nothing more than a bunch of fun ideas.',
      '"Okay... how much can AI actually help with work?"',
      '"Okay... how much of a \'presence\' can AI really have?"',
      '"And if \'they\' were here with us, that could be fun."',
      'So I kept experimenting.',
      'One question led to another. Small things gradually turned into bigger things.',
      'Until eventually,',
      '"Is this fun?" started turning into another question:',
      '"Can this make money?"',
    ],
  },
}

function AboutMePage({ language, setLanguage, cartQuantity }) {
  const t = copy[language]
  const isThai = language === 'th'
  const aboutMe = aboutMePageCopy[language]
  useEffect(() => {
    document.documentElement.lang = language
    document.title = isThai ? 'About Me — MeWithAI' : 'About Me — MeWithAI'
    setMeta('description', isThai ? 'เรื่องของ Ekathit ผู้ก่อตั้ง MeWithAI' : 'About Ekathit, the founder of MeWithAI.')
  }, [language, isThai])
  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="about-me-page">
      <section id="about" className="about section about-me-primary" aria-labelledby="about-title">
        <div className="about-portrait"><img className="about-portrait-image" src="/about/ekathit-portrait.png" alt="Ekathit" /><p>{t.portrait}</p></div>
        <div className="about-copy"><p className="eyebrow">ABOUT ME</p><h1 id="about-title">{aboutMe.headline}</h1>{aboutMe.body.map((text, index) => <p key={index}>{text}</p>)}<div className="about-me-links"><a className="quiet-link" href="/story">{t.readMore} <Arrow /></a><a className="quiet-link" href="/work">Selected Work <Arrow /></a></div><div className="about-me-contact"><p>{aboutMe.contactPrompt}</p><a className="quiet-link" href={contactMailto()}>{CONTACT_EMAIL} <Arrow /></a></div></div>
      </section>
    </main>
    <SiteFooter language={language} />
  </>
}

function AboutUsContent({ language, embedded = false }) {
  const isThai = language === 'th'
  const team = getPublicTeam(language)
  const [selectedMember, setSelectedMember] = useState(null)
  const closeDialog = () => setSelectedMember(null)
  const messageHref = selectedMember?.id === 'ekathit'
    ? contactMailto('Contact Founder')
    : `/contact?to=${encodeURIComponent(selectedMember?.id || '')}`
  // TODO: When the real Team Credits transaction system exists, route this
  // action through that centralized deduction flow before opening the message.
  const priorityMessageHref = selectedMember?.id && selectedMember.id !== 'ekathit'
    ? `/contact?to=${encodeURIComponent(selectedMember.id)}&priority=1`
    : null
  return <>
    <section className={`public-page-hero about-us-hero ${embedded ? 'is-embedded-team' : ''}`}>
      <div className="about-us-hero-layout">
        <div className="about-us-hero-copy">
          <p className="eyebrow">{embedded ? (isThai ? 'MEET THE TEAM' : 'MEET THE TEAM') : 'ABOUT US'}</p>
          <h1>{embedded ? (isThai ? 'About Us' : 'About Us') : 'MeWithAI'}</h1>
          <p>{isThai ? 'พวกเรา บริษัท MeWithAI ที่รวบรวมผู้เชี่ยวชาญด้านต่าง ๆ มาทำงานร่วมกัน เพื่อทดลอง สร้าง และเปลี่ยนไอเดียให้กลายเป็นสิ่งที่ใช้งานได้จริง' : "We're MeWithAI — a team bringing together people and AI with different areas of expertise to experiment, build, and turn ideas into things that actually work."}</p>
        </div>
        <a className="quiet-link about-us-work-link" href="/works">{isThai ? 'ดูผลงานอื่น ๆ ของทีมเรา' : 'See more of our work'} <Arrow /></a>
      </div>
    </section>
    <section className="team-directory" aria-label={isThai ? 'รายชื่อทีม' : 'Team directory'}>
      <div className="team-section-intro">
        <h2>{isThai ? 'ส่งข้อความถึงทีม' : 'Message the team'}</h2>
        <p>{isThai ? 'เลือกคนที่คุณอยากคุย ฝากข้อความไว้' : "Choose someone you'd like to talk to and send them a message."}</p>
      </div>
      {team.map((member) => <button key={member.id} type="button" className={`team-card ${member.id === 'ekathit' ? 'human-member' : ''}`} onClick={() => setSelectedMember(member)} aria-label={isThai ? `เปิดตัวเลือกฝากข้อความถึง${member.name}` : `Open message options for ${member.name}`}>
        {member.avatar && <img src={member.avatar} alt="" aria-hidden="true" />}
        <div><h2>{member.name}</h2><p>{member.role}</p></div>
        <dl><div><dt>{isThai ? 'Age' : 'Age'}</dt><dd>{member.age}</dd></div><div><dt>Type</dt><dd>{member.type}</dd></div><div><dt>Status</dt><dd><span className={`work-status-dot status-${member.workStatus.toLowerCase()}`} aria-hidden="true" />{member.workStatusLabel}</dd></div></dl>
      </button>)}
    </section>
    {selectedMember && <div className="team-dialog-backdrop" role="presentation" onClick={closeDialog}>
      <div className="team-dialog" role="dialog" aria-modal="true" aria-labelledby="team-dialog-title" onClick={(event) => event.stopPropagation()}>
        <h2 id="team-dialog-title">{selectedMember.id === 'ekathit' ? (isThai ? `ต้องการติดต่อ ${selectedMember.name} ไหม?` : `Would you like to contact ${selectedMember.name}?`) : (isThai ? `ต้องการฝากข้อความถึง ${selectedMember.name} ไหม?` : `Would you like to leave a message for ${selectedMember.name}?`)}</h2>
        <div className="team-dialog-actions">
          <a className="store-button" href={messageHref}>{selectedMember.id === 'ekathit' ? 'Email Founder' : (isThai ? 'ฝากข้อความ' : 'Leave a message')} <Arrow /></a>
          {priorityMessageHref && <a className="quiet-link team-dialog-priority" href={priorityMessageHref}>{isThai ? 'ตอบกลับเร่งด่วน · 1 Credit' : 'Priority Reply · 1 Credit'} <Arrow /></a>}
          <button type="button" className="quiet-link" onClick={closeDialog}>{isThai ? 'ยกเลิก' : 'Cancel'}</button>
        </div>
      </div>
    </div>}
  </>
}

function AboutUsPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  useEffect(() => {
    document.documentElement.lang = language
    document.title = isThai ? 'About Us — MeWithAI' : 'About Us — MeWithAI'
    setMeta('description', isThai ? 'MeWithAI คือพื้นที่ทำงานร่วมกันของมนุษย์หนึ่งคนกับทีม AI' : 'MeWithAI is one human working with an AI team.')
  }, [language, isThai])
  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="team-page">
      <AboutUsContent language={language} />
    </main>
    <SiteFooter language={language} />
  </>
}

const worksCategories = [
  {
    category: 'COMMUNICATION',
    title: 'Communication Wise',
    visual: 'talk',
    icon: '···',
    description: {
      th: 'ใช้ AI ช่วยให้คนสื่อสารกันโดยมีบริบท เข้าใจกันง่ายขึ้น และยังเก็บเจตนาเดิมไว้',
      en: 'Use AI to help people communicate with context and understand each other better.',
    },
    projects: [
      { name: 'TalkDD', href: '/talk', description: { th: 'ช่วยหาคำที่พูดแล้วไปต่อได้', en: 'Better conversations for a brighter tomorrow.' } },
    ],
  },
  {
    category: 'BUSINESS',
    title: 'Work Smarter',
    visual: 'business',
    icon: '▥',
    description: {
      th: 'ใช้ AI ช่วยหาโอกาส จัด workflow และจัดข้อมูลให้ตัดสินใจได้ง่ายขึ้น',
      en: 'Use AI to find opportunities, streamline workflows, and organize information for better decisions.',
    },
    projects: [
      { name: 'Gov-Lead', href: '/works/gov-lead', description: { th: 'ค้นหาและติดตามโอกาสงานภาครัฐที่เกี่ยวข้อง', en: 'Find and track relevant government procurement opportunities.' } },
      { name: 'Product Sourcing Agent', description: { th: 'ช่วยหาและเปรียบเทียบสินค้า สเปก และ supplier', en: 'Source and compare products, specifications, and suppliers.' } },
    ],
  },
  {
    category: 'EDUCATION',
    title: 'Better Choices for Brighter Futures',
    visual: 'education',
    icon: '◇',
    description: {
      th: 'ใช้ AI ช่วยให้นักเรียนและผู้ปกครองตัดสินใจเรื่องโรงเรียนจากข้อมูลและชีวิตจริง',
      en: 'Use AI to help students and parents make informed school choices that fit real life.',
    },
    projects: [
      { name: 'PickASchool', description: { th: 'ช่วยเลือกโรงเรียนจากข้อมูลที่ชัดขึ้นและเดาน้อยลง', en: 'Find the right school, with clearer information and less guesswork.' } },
    ],
  },
  {
    category: 'MARKETING',
    title: 'Build & Communicate',
    visual: 'marketing',
    icon: '↗',
    description: {
      th: 'ใช้ AI เพื่อสร้าง ทดลอง และส่งต่อไอเดียให้เชื่อมถึงคนจริง ตั้งแต่ Virtual Office ถึงเว็บไซต์',
      en: 'Use AI to create, test, and deliver ideas that connect — from virtual offices to websites.',
    },
    projects: [
      { name: 'Virtual Office with AI Team', href: '/', description: { th: 'ออฟฟิศที่มีทีม AI ทำงานอยู่ด้วยกัน', en: 'A living, working office with AI team members.' } },
      { name: 'Website', href: '/work', description: { th: 'เว็บไซต์สำหรับคนจริง งานจริง และโจทย์จริง', en: 'Modern websites for real people and real work.' } },
    ],
  },
]

function WorksPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  useEffect(() => {
    document.documentElement.lang = language
    document.title = isThai ? 'Works — MeWithAI' : 'Works — MeWithAI'
    setMeta('description', isThai ? 'โปรเจกต์และสิ่งที่สร้างขึ้นมากับ AI ของ MeWithAI' : 'Real things built with AI at MeWithAI.')
  }, [language, isThai])
  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="works-page">
      <section className="works-intro">
        <div className="works-intro-copy">
          <p className="eyebrow">WORKS</p>
          <h1>Real things.<br />With AI.</h1>
          <p>{isThai ? <>โปรเจกต์และการทดลองที่ใช้ AI ทำให้การสื่อสาร งาน การศึกษา และการตลาด ง่ายขึ้น ฉลาดขึ้น และเป็นมนุษย์ขึ้น</> : <>Projects and experiments that use AI to make communication, work, education, and marketing simpler, smarter, and more human.</>}</p>
        </div>
        <aside className="works-intro-note" aria-label={isThai ? 'บันทึกจาก MeWithAI' : 'MeWithAI statement'}>
          <p>{isThai ? <>“คนเราน่าจะทำอะไรได้มากขึ้น<br />กับโลกที่เปิดกว้างขึ้นอีกนิด”</> : <>“A more capable you.<br />A more open world.”</>}</p>
          <span>— MeWithAI</span>
          <small>PEOPLE<br />IDEAS<br />AI<br />A BRIGHTER<br />TOMORROW</small>
        </aside>
      </section>
      <section className="works-card-grid" aria-label={isThai ? 'หมวดหมู่งาน' : 'Work categories'}>
        {worksCategories.map((category, index) => <article className={`works-card works-card-${category.visual}`} key={category.category}>
          <div className="works-card-meta">
            <span className="works-card-icon">{category.icon}</span>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <p>{category.category}</p>
          </div>
          <h2>{category.title}</h2>
          <p className="works-card-description">{category.description[language]}</p>
          <ul className="works-project-list">
            {category.projects.map((project) => <li key={project.name}>
              {project.href ? <a href={project.href}>{project.name} <Arrow /></a> : <span>{project.name}</span>}
              {project.description && <p>{project.description[language]}</p>}
            </li>)}
          </ul>
          <div className={`works-card-visual works-card-visual-${category.visual}`} aria-hidden="true">
            <i></i>
            <i></i>
            <i></i>
          </div>
        </article>)}
      </section>
    </main>
    <SiteFooter language={language} />
  </>
}

const govLeadProjects = [
  { id: 'gl-001', title: 'ปรับปรุงอาคารด้านความปลอดภัย คณะอักษรศาสตร์', agency: 'จุฬาลงกรณ์มหาวิทยาลัย', agencyGroup: 'มหาวิทยาลัย', province: 'กรุงเทพฯ', budget: 18500000, date: '2026-09-01', deadline: '2026-09-18', status: 'new', category: 'Building / Construction', leadStatus: 'New', freshness: 'Fresh', freshnessWindow: '≤ 7 วัน', activityBasis: 'last_meaningful_activity_at', reference: 'CU-REN-2569-091', history: 'ประกาศใหม่ ยังไม่พบประวัติ re-bid', description: 'งานปรับปรุงอาคารและระบบความปลอดภัยเบื้องต้น เหมาะกับผู้รับเหมางานอาคารและงานระบบประกอบอาคาร', notes: 'ตรวจ TOR เรื่องงานระบบและประสบการณ์ผลงานย้อนหลัง', strengths: ['value', 'building', 'central'], constraints: ['deadline'], solutions: [], unitEconomics: { label: 'Building area', labelTh: 'พื้นที่อาคาร', value: '930 m²', metric: '19,892 THB / m²', status: 'green', note: 'Within typical mock benchmark range for this sample.', noteTh: 'อยู่ในช่วง benchmark ตัวอย่างของ mock data นี้' } },
  { id: 'gl-002', title: 'จัดซื้อครุภัณฑ์ห้องปฏิบัติการวิศวกรรมอุตสาหการ', agency: 'มหาวิทยาลัยเทคโนโลยีพระจอมเกล้า', agencyGroup: 'มหาวิทยาลัย', province: 'กรุงเทพฯ', budget: 42000000, date: '2026-08-25', deadline: '2026-09-14', status: 'active', category: 'Industrial / Equipment', leadStatus: 'Review', freshness: 'Fresh', freshnessWindow: '≤ 7 วัน', activityBasis: 'last_meaningful_activity_at', reference: 'KMUT-IE-2569-044', history: 'เคยมีประกาศจัดซื้อใกล้เคียงในปี 2568', description: 'จัดซื้อเครื่องมือและอุปกรณ์สำหรับห้องปฏิบัติการ ต้องตรวจสเปกละเอียดและเอกสารรับรองสินค้า', notes: 'อาจต้องเทียบสเปกกับ supplier ต่างประเทศ', strengths: ['university', 'value'], constraints: ['qualification', 'supplier'], solutions: ['supplier'], unitEconomics: { label: 'Quantity', labelTh: 'จำนวน', value: '400 units', metric: '105,000 THB / unit', status: 'none', note: 'No reliable benchmark in this mock data; use metric for review only.', noteTh: 'ยังไม่มี benchmark ที่น่าเชื่อถือใน mock data ใช้ตัวเลขนี้เพื่อ review เท่านั้น' } },
  { id: 'gl-003', title: 'งานซ่อมแซมและปรับปรุงระบบสุขาภิบาลโรงพยาบาลชุมชน', agency: 'สำนักงานสาธารณสุขจังหวัดเชียงใหม่', agencyGroup: 'โรงพยาบาล / สาธารณสุข', province: 'เชียงใหม่', budget: 9500000, date: '2026-05-16', deadline: '2026-06-08', status: 'follow-up', category: 'Renovation', leadStatus: 'Following', freshness: 'Normal', freshnessWindow: '8 วัน – 1 เดือน', activityBasis: 'last_meaningful_activity_at', reference: 'CM-PH-2569-017', history: 'รอผลหลังประกาศรายชื่อผู้ผ่านคุณสมบัติ', description: 'งานปรับปรุงระบบสุขาภิบาลและซ่อมแซมพื้นที่บริการ เหมาะสำหรับติดตาม pattern และผลประกาศ', notes: 'Follow-up วันศุกร์ ตรวจประกาศผลอีกครั้ง', strengths: ['hospital', 'renovation'], constraints: ['stale', 'budget-low'], solutions: [], unitEconomics: { label: 'Service zones', labelTh: 'โซนงาน', value: '12 zones', metric: '791,667 THB / zone', status: 'yellow', note: 'Lower/higher than typical mock range — review scope before deciding.', noteTh: 'สูง/ต่ำกว่าช่วงตัวอย่าง ควรตรวจ scope ก่อนตัดสินใจ' } },
  { id: 'gl-004', title: 'ประกวดราคาก่อสร้างทางเชื่อมและปรับปรุงพื้นที่บริการ', agency: 'เทศบาลนครขอนแก่น', agencyGroup: 'เทศบาล', province: 'ขอนแก่น', budget: 78000000, date: '2025-11-08', deadline: '2025-12-02', status: 're-bid', category: 'Infrastructure', leadStatus: 'Shortlisted', freshness: 'Frozen', freshnessWindow: '4–12 เดือน', activityBasis: 'last_meaningful_activity_at', reference: 'KK-MUN-2568-302', history: 'พบสัญญาณยกเลิกและประกาศใหม่ในหมวดใกล้เคียง', description: 'โครงการก่อสร้างและปรับปรุงพื้นที่สาธารณะ มูลค่าสูง มีสัญญาณ re-bid และอาจมีงานฐานราก/เสาเข็มบางส่วน', notes: 'ควรตรวจเอกสารประกาศรอบใหม่ก่อนตัดสินใจ', strengths: ['re-bid', 'municipal'], constraints: ['piling', 'value-high', 'frozen'], solutions: ['equipment', 'financing', 'subcontractor'], unitEconomics: { label: 'Estimated area', labelTh: 'พื้นที่ประมาณการ', value: '4,800 m²', metric: '16,250 THB / m²', status: 'yellow', note: 'Benchmark is illustrative only; review project details and scope.', noteTh: 'benchmark เป็นตัวอย่างเท่านั้น ควรตรวจรายละเอียดงานและ scope' } },
  { id: 'gl-005', title: 'จัดซื้อระบบจัดเก็บเอกสารและอุปกรณ์สำนักงาน', agency: 'กรมส่งเสริมอุตสาหกรรม', agencyGroup: 'กระทรวง / กรม', province: 'นนทบุรี', budget: 3200000, date: '2026-08-02', deadline: '2026-08-22', status: 'active', category: 'Other', leadStatus: 'New', freshness: 'Stale', freshnessWindow: '1–4 เดือน', activityBasis: 'last_meaningful_activity_at', reference: 'DIP-OFF-2569-051', history: 'ประกาศทั่วไป มูลค่าไม่สูง', description: 'งานจัดซื้ออุปกรณ์สำนักงานและระบบจัดเก็บเอกสาร ใช้เป็นตัวอย่างงานมูลค่าต่ำใน mock UI', notes: 'เก็บไว้ดู pattern แต่ไม่ใช่ priority หลัก', strengths: [], constraints: ['budget-low', 'category'], solutions: [], unitEconomics: { label: 'Document stations', labelTh: 'ชุดจัดเก็บเอกสาร', value: '80 sets', metric: '40,000 THB / set', status: 'none', note: 'No benchmark selected for this category.', noteTh: 'ยังไม่ได้เลือก benchmark สำหรับหมวดนี้' } },
  { id: 'gl-006', title: 'โครงการปรับปรุงคลังสินค้าและพื้นที่รับจ่ายวัสดุ', agency: 'องค์การคลังสินค้า', agencyGroup: 'รัฐวิสาหกิจ', province: 'สมุทรปราการ', budget: 61500000, date: '2024-08-15', deadline: '2024-09-10', status: 'archived', category: 'Building / Construction', leadStatus: 'Archived', freshness: 'Very Old', freshnessWindow: '> 1 ปี', activityBasis: 'last_meaningful_activity_at', reference: 'PWO-WH-2567-188', history: 'เก็บเป็นประวัติอ้างอิงหลังเกิน 730 วัน', description: 'ตัวอย่างข้อมูลเก่าสำหรับดูประวัติและเปรียบเทียบรูปแบบประกาศ', notes: 'Archived sample', strengths: ['building', 'central'], constraints: ['archived', 'value-high'], solutions: [], unitEconomics: { label: 'Warehouse area', labelTh: 'พื้นที่คลังสินค้า', value: '3,000 m²', metric: '20,500 THB / m²', status: 'green', note: 'Within illustrative sample range, but record is archived.', noteTh: 'อยู่ในช่วงตัวอย่าง แต่ record นี้ถูกเก็บถาวรแล้ว' } },
]

const govLeadStatusOptions = ['All', 'New', 'Active', 'Re-bid', 'Cancelled / Relaunched', 'Shortlisted', 'Follow-up', 'Archived']
const govLeadCategoryOptions = ['All', 'Building / Construction', 'Renovation', 'Infrastructure', 'Industrial / Equipment', 'Other']
const govLeadFreshnessOptions = ['All', 'Fresh', 'Normal', 'Stale', 'Frozen', 'Very Old']
const govLeadWorkTaxonomy = [
  { id: 'building', th: 'ก่อสร้างอาคาร', en: 'Building construction' },
  { id: 'civil-road', th: 'ถนนและงานโยธา', en: 'Roads / civil works' },
  { id: 'electrical', th: 'ระบบไฟฟ้า', en: 'Electrical systems' },
  { id: 'sanitary', th: 'ระบบประปา / สุขาภิบาล', en: 'Plumbing / sanitary' },
  { id: 'industrial', th: 'เครื่องจักร / งานอุตสาหกรรม', en: 'Machinery / industrial' },
  { id: 'equipment', th: 'ครุภัณฑ์', en: 'Equipment' },
  { id: 'it-software', th: 'IT / Software', en: 'IT / Software' },
  { id: 'service', th: 'งานบริการ', en: 'Services' },
  { id: 'maintenance', th: 'ซ่อมบำรุง / Maintenance', en: 'Maintenance' },
  { id: 'landscape', th: 'งานภูมิทัศน์', en: 'Landscape' },
  { id: 'supplies', th: 'วัสดุ / จัดซื้อสินค้า', en: 'Supplies / purchasing' },
  { id: 'other', th: 'อื่น ๆ', en: 'Other' },
]
const govLeadRegions = [
  { id: 'north', th: 'เหนือ', en: 'North' },
  { id: 'central', th: 'กลาง', en: 'Central' },
  { id: 'east', th: 'ตะวันออก', en: 'East' },
  { id: 'west', th: 'ตะวันตก', en: 'West' },
  { id: 'northeast', th: 'ตะวันออกเฉียงเหนือ', en: 'Northeast' },
  { id: 'south', th: 'ใต้', en: 'South' },
]
const govLeadAgencyGroups = ['กระทรวง / กรม', 'จังหวัด / ส่วนราชการจังหวัด', 'อบจ.', 'เทศบาล', 'อบต.', 'มหาวิทยาลัย', 'โรงพยาบาล / สาธารณสุข', 'รัฐวิสาหกิจ', 'หน่วยงานอิสระ / องค์การมหาชน', 'อื่น ๆ']
const govLeadRepresentativeAgencies = ['จุฬาลงกรณ์มหาวิทยาลัย', 'มหาวิทยาลัยเทคโนโลยีพระจอมเกล้า', 'สำนักงานสาธารณสุขจังหวัดเชียงใหม่', 'เทศบาลนครขอนแก่น', 'กรมส่งเสริมอุตสาหกรรม', 'องค์การคลังสินค้า']
const thaiProvinces = ['กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น', 'จันทบุรี', 'ฉะเชิงเทรา', 'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร', 'เชียงราย', 'เชียงใหม่', 'ตรัง', 'ตราด', 'ตาก', 'นครนายก', 'นครปฐม', 'นครพนม', 'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส', 'น่าน', 'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์', 'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา', 'พะเยา', 'พังงา', 'พัทลุง', 'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต', 'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง', 'ราชบุรี', 'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย', 'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล', 'สมุทรปราการ', 'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี', 'สุโขทัย', 'สุพรรณบุรี', 'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย', 'หนองบัวลำภู', 'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี', 'อุตรดิตถ์', 'อุทัยธานี', 'อุบลราชธานี']
const govLeadBudgetMarks = [0, 1000000, 5000000, 10000000, 15000000, 30000000, 50000000, 100000000, 200000000, 300000000]
const govLeadBudgetPresets = [
  ['Any', 0, 300000000],
  ['< 5M', 0, 5000000],
  ['5–15M', 5000000, 15000000],
  ['15–30M', 15000000, 30000000],
  ['30–50M', 30000000, 50000000],
  ['50–100M', 50000000, 100000000],
  ['100–300M', 100000000, 300000000],
  ['300M+', 300000000, 300000000],
]
const govLeadIntroLimit = 10
const govLeadSearchCost = 2
const govLeadStorageKey = 'mewithai-gov-lead-demo-v1'
const govLeadDefaultProfile = {
  summary: 'บริษัทรับงานอาคารประมาณ 15–50 ล้านบาท มีผลงานโรงพยาบาลและมหาวิทยาลัย รับงานภาคกลางเป็นหลัก และไม่ค่อยรับงานถนน',
  type: 'Building contractor',
  categories: 'Building / Renovation',
  preferredCategoryIds: ['building', 'maintenance'],
  size: '15–50M THB',
  area: 'Selected regions',
  regionIds: ['central'],
  strengths: 'Hospitals, universities, public buildings',
  avoid: 'Highway work, low-value office procurement',
  avoidCategoryIds: ['civil-road', 'it-software'],
  categoryNote: '',
}

const govLeadOptionLabels = {
  th: {
    All: 'ทั้งหมด',
    New: 'ใหม่',
    Active: 'เปิดอยู่',
    'Re-bid': 'เปิดประมูลใหม่',
    'Cancelled / Relaunched': 'ยกเลิก / เปิดใหม่',
    Shortlisted: 'เก็บไว้พิจารณา',
    'Follow-up': 'ติดตาม',
    Archived: 'เก็บถาวร',
    Fresh: 'ใหม่ — ≤ 7 วัน',
    Normal: 'ปกติ — 8 วัน–1 เดือน',
    Stale: 'เริ่มเก่า — 1–4 เดือน',
    Frozen: 'ไม่มีความเคลื่อนไหวนาน — 4–12 เดือน',
    'Very Old': 'เก่ามาก — > 1 ปี',
    'Building / Construction': 'งานอาคาร / ก่อสร้าง',
    Renovation: 'งานปรับปรุง',
    Infrastructure: 'โครงสร้างพื้นฐาน',
    'Industrial / Equipment': 'ครุภัณฑ์ / อุปกรณ์',
    Other: 'อื่น ๆ',
  },
  en: {
    Fresh: 'New — ≤ 7 days',
    Normal: 'Normal — 8 days–1 month',
    Stale: 'Getting old — 1–4 months',
    Frozen: 'No meaningful activity — 4–12 months',
    'Very Old': 'Very old — > 1 year',
  },
}

const govLeadConstraintChips = ['Cashflow', 'ทีมงาน', 'เครื่องจักร', 'พื้นที่รับงาน', 'วงเงินงาน', 'ภาระงานปัจจุบัน', 'ระยะเวลา']

function getGovLeadCategoryLabel(id, language) {
  const item = govLeadWorkTaxonomy.find((category) => category.id === id)
  return item ? item[language] || item.en : id
}

function getGovLeadRegionLabel(id, language) {
  const item = govLeadRegions.find((region) => region.id === id)
  return item ? item[language] || item.en : id
}

function normalizeGovLeadProfile(profile) {
  const migratedRegions = Array.isArray(profile?.regionIds)
    ? profile.regionIds
    : String(profile?.area || '').toLowerCase().includes('central') || String(profile?.area || '').includes('กลาง')
      ? ['central']
      : govLeadDefaultProfile.regionIds
  return {
    ...govLeadDefaultProfile,
    ...profile,
    preferredCategoryIds: Array.isArray(profile?.preferredCategoryIds) ? profile.preferredCategoryIds : govLeadDefaultProfile.preferredCategoryIds,
    avoidCategoryIds: Array.isArray(profile?.avoidCategoryIds) ? profile.avoidCategoryIds : govLeadDefaultProfile.avoidCategoryIds,
    regionIds: migratedRegions,
    categoryNote: profile?.categoryNote || '',
  }
}

function toggleGovLeadItem(list, item) {
  return list.includes(item) ? list.filter((value) => value !== item) : [...list, item]
}

function normalizeGovLeadText(value) {
  return String(value || '').toLowerCase().replace(/\s+/g, '').replace(/กรุงเทพฯ/g, 'กรุงเทพมหานคร')
}

function parseGovLeadBudgetRange(value) {
  const match = String(value || '').match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/)
  if (!match) return null
  return { min: Math.round(Number(match[1]) * 1000000), max: Math.round(Number(match[2]) * 1000000) }
}

function readGovLeadStore() {
  try {
    return JSON.parse(localStorage.getItem(govLeadStorageKey) || '{"profiles":{},"usage":{}}')
  } catch {
    return { profiles: {}, usage: {} }
  }
}

function writeGovLeadStore(store) {
  localStorage.setItem(govLeadStorageKey, JSON.stringify(store))
}

function getGovLeadUserKey(user) {
  return user?.user_id || 'guest'
}

function detectGovLeadConstraints(text) {
  const value = String(text || '').toLowerCase()
  return {
    cashflow: /cashflow|เงิน|ทุน|ตึง|financ/.test(value),
    manpower: /วิศวกร|คน|ทีม|manpower|engineer|team/.test(value),
    equipment: /piling|เสาเข็ม|เครื่องจักร|equipment|machin/.test(value),
    workload: /เต็ม|เดือนหน้า|รับงานเพิ่ม|workload/.test(value),
    geography: /ภาคกลาง|กรุงเทพ|central|จังหวัด|พื้นที่/.test(value),
    size: /30|50|100|ล้าน|million|budget/.test(value),
  }
}

function evaluateGovLeadProject(project, profile, constraintsText, language) {
  const isThai = language === 'th'
  const constraints = detectGovLeadConstraints(`${profile.summary} ${profile.avoid} ${constraintsText}`)
  const why = []
  const concerns = []
  const verify = []
  const solutions = []
  let rank
  let fit

  if (project.budget >= 15000000 && project.budget <= 50000000) why.push(isThai ? 'มูลค่างานอยู่ในช่วงที่บริษัททำเป็นประจำ' : 'Project value sits near the company’s normal range.')
  if (project.strengths.includes('building') || project.strengths.includes('renovation')) why.push(isThai ? 'หมวดงานใกล้กับประสบการณ์งานอาคาร/ปรับปรุง' : 'Category matches building or renovation experience.')
  if (project.strengths.includes('central')) why.push(isThai ? 'พื้นที่อยู่ในโซนที่บริษัทรับงานได้สะดวก' : 'Location fits the preferred operating area.')
  if (project.strengths.includes('re-bid')) why.push(isThai ? 'มีสัญญาณ re-bid ซึ่งควรตรวจเป็นโอกาสเฉพาะทาง' : 'Re-bid signal makes it worth a closer look.')
  if (project.strengths.includes('hospital') || project.strengths.includes('university')) why.push(isThai ? 'หน่วยงาน/บริบทใกล้กับผลงานเดิมที่ระบุไว้' : 'Agency context is close to the stated past experience.')

  if (project.constraints.includes('budget-low')) concerns.push(isThai ? 'มูลค่างานต่ำกว่าช่วงที่ตั้งไว้ อาจไม่คุ้มเวลาตามต่อ' : 'Budget is below the target range and may not justify review time.')
  if (project.constraints.includes('value-high') || (constraints.cashflow && project.budget > 30000000)) {
    concerns.push(isThai ? 'มูลค่างานอาจกดดัน working capital ในช่วงที่ cashflow ตึง' : 'Project value may pressure working capital while cashflow is tight.')
    solutions.push(isThai ? 'ตรวจวงเงิน/financing ก่อนตัดสินใจ หรือคุย partner การเงินเมื่อพร้อม' : 'Check financing capacity before committing; financing partner options can come later.')
  }
  if (project.constraints.includes('piling') || constraints.equipment) {
    concerns.push(isThai ? 'อาจมีงาน/อุปกรณ์ที่บริษัทไม่ได้มีพร้อม เช่น piling' : 'May require equipment or capability not currently available, such as piling.')
    solutions.push(isThai ? 'พิจารณาเช่าเครื่องจักรหรือ subcontract เฉพาะส่วน แทนการตัดทิ้งทันที' : 'Consider rental or specialist subcontracting instead of rejecting it automatically.')
  }
  if (constraints.manpower || constraints.workload) concerns.push(isThai ? 'ต้องเช็กทีม/วิศวกรว่างก่อนรับงานเพิ่ม' : 'Team and engineer availability should be checked before adding another project.')
  if (project.constraints.includes('qualification') || project.category === 'Industrial / Equipment') verify.push(isThai ? 'ยังต้องตรวจ TOR เรื่องคุณสมบัติ สเปก และเอกสารรับรอง' : 'TOR qualifications, specifications, and certificates still need verification.')
  if (project.freshness === 'Frozen' || project.freshness === 'Archived') verify.push(isThai ? 'ข้อมูลเก่า/หยุดนิ่ง ต้องตรวจประกาศรอบล่าสุดก่อนดำเนินการ' : 'Old or frozen record; verify the latest announcement before acting.')
  if (!verify.length) verify.push(isThai ? 'ตรวจ TOR และหลักประกัน/เอกสารคุณสมบัติจากต้นทางก่อนยื่นจริง' : 'Verify TOR, guarantees, and qualification documents at the source before bidding.')

  if (project.constraints.includes('budget-low') || project.freshness === 'Archived') {
    fit = isThai ? 'LOW FIT / SKIP' : 'LOW FIT / SKIP'
    rank = 4
  } else if (verify.length > 1 || project.category === 'Industrial / Equipment') {
    fit = isThai ? 'NEEDS VERIFICATION' : 'NEEDS VERIFICATION'
    rank = 3
  } else if (concerns.length) {
    fit = isThai ? 'CONDITIONAL FIT' : 'CONDITIONAL FIT'
    rank = 2
  } else if (why.length >= 3) {
    fit = isThai ? 'STRONG FIT' : 'STRONG FIT'
    rank = 0
  } else {
    fit = isThai ? 'LIKELY FIT' : 'LIKELY FIT'
    rank = 1
  }

  return {
    ...project,
    fit,
    fitRank: rank,
    why: why.length ? why : [isThai ? 'มีข้อมูลบางส่วนที่ตรงกับเงื่อนไขค้นหา แต่ยังต้องดูความเหมาะสมเพิ่ม' : 'Some available data matches the search criteria, but fit still needs review.'],
    concerns: concerns.length ? concerns : [isThai ? 'ยังไม่พบข้อจำกัดใหญ่จากข้อมูล mock ตอนนี้' : 'No major constraint appears in the current mock data.'],
    verify,
    solutions,
    nextStep: rank <= 1 ? (isThai ? 'ควร Shortlist แล้วตรวจ TOR แบบละเอียด' : 'Shortlist and review the TOR in detail.') : rank === 2 ? (isThai ? 'Review Later หลังเช็ก constraint ที่แก้ได้' : 'Review after checking solvable constraints.') : rank === 3 ? (isThai ? 'ตรวจเอกสารก่อนตัดสินใจ ไม่ควรฟันธงจากข้อมูลนี้' : 'Verify documents before deciding; do not assume eligibility.') : (isThai ? 'ข้ามก่อน เว้นแต่มีเหตุผลเฉพาะให้ตามต่อ' : 'Skip for now unless there is a specific reason to continue.'),
  }
}

const govLeadCopy = {
  th: {
    title: 'Gov-Lead',
    subtitle: 'Government Project Intelligence',
    tagline: 'ไม่ต้องดูทุกงาน ดูเฉพาะงานที่ควรดู',
    mock: 'ข้อมูลตัวอย่างสำหรับออกแบบ workflow — ยังไม่ใช่ข้อมูลจัดซื้อจัดจ้างสด',
    updated: 'Data / Last Updated',
    thesis: 'Find → Understand → Fit → Decide',
    company: 'โปรไฟล์บริษัท',
    companySavedLabel: 'โปรไฟล์บริษัทที่บันทึกไว้',
    companyHint: 'เริ่มจากข้อมูลที่คุณมีอยู่ก็พอ เว็บไซต์ / Company Profile / หรือเล่าเองแบบภาษาคน',
    website: 'เว็บไซต์ของบริษัทคุณ',
    websiteHint: 'เร็ว ๆ นี้: ใช้เป็นข้อมูลตั้งต้นสำหรับวิเคราะห์โปรไฟล์บริษัท',
    websiteSoon: 'เร็ว ๆ นี้',
    document: 'Company Profile ของบริษัทคุณ (PDF)',
    documentHint: 'เลือกไฟล์เพื่อเตรียม flow อัปโหลดในอนาคต ยังไม่มีการวิเคราะห์เอกสารในเวอร์ชันนี้',
    manual: 'หรือ อธิบายบริษัทของคุณให้เราฟัง',
    manualPlaceholder: 'เช่น บริษัทรับงานก่อสร้างอาคาร 15–50 ล้านบาท มีผลงานโรงพยาบาลและมหาวิทยาลัย รับงานในภาคกลางเป็นหลัก',
    editProfile: 'Edit Company Profile',
    constraintsTitle: 'ตอนนี้มีข้อจำกัดอะไรที่ Gov-Lead ควรรู้ไหม?',
    constraintsIntro: 'Gov-Lead ไม่ได้แค่หาโครงการ แต่ดูด้วยว่าบริษัทคุณรับงานนั้นไหวแค่ไหนในตอนนี้',
    constraintsHint: 'เช่น cashflow ตึง, วิศวกรว่าง 1 คน, ไม่มีเครื่องจักร piling, รับงานเพิ่มได้อีกแค่ 2 โครงการ',
    profileFields: { type: 'ประเภทธุรกิจ', categories: 'หมวดงานที่ถนัด', size: 'ขนาดงานที่เหมาะ', area: 'ภาคที่รับงาน', strengths: 'ผลงาน/ความถนัด', avoid: 'งานที่ควรเลี่ยง' },
    preferredCategories: 'หมวดงานที่ถนัด',
    avoidCategories: 'งานที่ควรเลี่ยง',
    addSpecific: '+ ระบุเพิ่มเติม',
    hideSpecific: 'ย่อรายละเอียด',
    mainWork: 'งานหลัก',
    suitableSize: 'ขนาดงานที่เหมาะ',
    regions: 'ภาคที่รับงาน',
    profileBasics: 'ข้อมูลหลักของบริษัท',
    profileAdvanced: 'รายละเอียดเพิ่มเติม',
    categoryNote: 'รายละเอียดเพิ่มเติม',
    saveProfile: 'บันทึกโปรไฟล์บริษัท',
    profileSaved: 'บันทึก profile ไว้ใน browser นี้แล้ว',
    search: 'วันนี้อยากหาอะไร?',
    searchBrief: 'ค้นหางานที่ควรเอาเวลาไปดู',
    budget: 'มูลค่าโครงการ',
    budgetPresets: 'Quick presets',
    min: 'ต่ำสุด',
    max: 'สูงสุด',
    agency: 'หน่วยงาน',
    agencySearch: 'ค้นหาหน่วยงาน',
    agencySearchPlaceholder: 'ค้นหาหน่วยงาน...',
    agencyGroups: 'กลุ่มหน่วยงาน',
    province: 'จังหวัด',
    provinceSearch: 'ค้นหาจังหวัด',
    provinceSearchPlaceholder: 'พิมพ์ชื่อจังหวัด เช่น สม',
    selectedProvinces: 'จังหวัดที่เลือก',
    category: 'ประเภทงาน',
    status: 'สถานะ',
    freshness: 'ความใหม่ของโครงการ',
    moreFilters: 'ตัวกรองเพิ่มเติม',
    moreFiltersHint: 'หน่วยงาน · จังหวัด · ประเภทงาน · สถานะ · ความใหม่',
    runSearch: 'ค้นหาโครงการ — ฟรี',
    paidSearch: 'ค้นหาโครงการ · 2 Credits',
    freeSearches: 'Free searches',
    remaining: 'remaining',
    demoWallet: 'Demo credit balance',
    chargeNote: 'การ filter/เปิดรายละเอียด/shortlist ไม่คิดเครดิต คิดเฉพาะการสั่ง Gov-Lead ค้นหาใหม่',
    noCredits: 'เครดิตไม่พอสำหรับ search ใหม่',
    topUp: 'เติม Credits',
    searchReady: 'พร้อมค้นหาแบบ decision support จากข้อมูล mock',
    chargedFree: 'ใช้สิทธิ์ค้นหาฟรี 1 ครั้งแล้ว',
    chargedCredit: 'ใช้ 2 Credits สำหรับ mock search นี้แล้ว',
    reusedSearch: 'คำค้นนี้เหมือนรอบล่าสุด จึงใช้ผลเดิมและไม่คิดเครดิต',
    results: 'Worth reviewing',
    found: 'Projects Found',
    relevant: 'Relevant',
    worth: 'Worth Reviewing',
    filteredOut: 'Lower priority',
    shortlist: 'Add to Shortlist',
    follow: 'Mark Follow-up',
    reviewLater: 'Review Later',
    skip: 'Skip',
    archive: 'Archive',
    source: 'Open Source / Original Document',
    sourceDisabled: 'ยังไม่มี source URL ใน mock data',
    detail: 'Decision detail',
    project: 'โครงการ',
    unitEconomics: 'Unit economics',
    calculated: 'คำนวณได้',
    yourFit: 'ความเหมาะกับบริษัทคุณ',
    whyFit: 'ทำไมงานนี้ถึงเข้ากับบริษัทคุณ',
    concerns: 'ข้อจำกัดที่ควรดู',
    verify: 'สิ่งที่ต้องตรวจสอบ',
    solutions: 'ทางแก้ที่อาจเป็นไปได้',
    decision: 'การตัดสินใจ / ขั้นถัดไป',
    partners: 'Partner Solutions',
    partnerDisclosure: 'Demo placeholder only. Commercial partners must never influence fit assessment, and no company information is sent without explicit consent.',
    viewOptions: 'View options',
    scope: 'สรุปขอบเขตงาน',
    timeline: 'Timeline / history',
    notes: 'Notes',
    followUp: 'Follow-up',
    summaryLabels: ['โครงการใหม่', 'Lead น่าสนใจ', 'Shortlisted', 'Follow-up', 'Archived'],
    fields: { agency: 'หน่วยงาน', budget: 'งบประมาณ', location: 'พื้นที่', type: 'ประเภทงาน', announcement: 'วันประกาศ', deadline: 'วันปิดรับ', reference: 'เลขอ้างอิง', leadStatus: 'สถานะ Lead' },
    sent: 'Sent?',
    result: 'Result',
    expected: 'Sign / expected date',
    close: 'ปิด',
    empty: 'ไม่พบโครงการที่ตรงกับตัวกรอง',
  },
  en: {
    title: 'Gov-Lead',
    subtitle: 'Government Project Intelligence',
    tagline: 'Find less. Decide better.',
    mock: 'Sample data for workflow design — not live procurement data yet.',
    updated: 'Data / Last Updated',
    thesis: 'Find → Understand → Fit → Decide',
    company: 'Company Profile',
    companySavedLabel: 'Saved Company Profile',
    companyHint: 'Start with whatever you have: website, company profile, or a simple human description.',
    website: 'Company Website',
    websiteHint: 'Coming soon: use this as a starting point for company profile analysis.',
    websiteSoon: 'Coming soon',
    document: 'Company Profile / PDF',
    documentHint: 'Choose a file to prepare the upload flow. This version does not analyze documents yet.',
    manual: 'Tell Gov-Lead Yourself',
    manualPlaceholder: 'e.g. Building contractor for THB 15–50M projects, with hospital and university experience, mainly in the selected operating regions.',
    editProfile: 'Edit Company Profile',
    constraintsTitle: 'Anything we should consider about your company right now?',
    constraintsIntro: "Gov-Lead doesn't only search for projects. It considers what your company can realistically take on right now.",
    constraintsHint: 'For example: cashflow is tight, only one engineer is available, no piling equipment, or only two more projects can be accepted.',
    profileFields: { type: 'Business type', categories: 'Preferred categories', size: 'Comfortable project size', area: 'Operating regions', strengths: 'Past experience / strengths', avoid: 'Avoid / lower priority' },
    preferredCategories: 'Preferred categories',
    avoidCategories: 'Avoid / lower priority',
    addSpecific: '+ Add specifics',
    hideSpecific: 'Collapse details',
    mainWork: 'Main work',
    suitableSize: 'Comfortable project size',
    regions: 'Operating regions',
    profileBasics: 'Company basics',
    profileAdvanced: 'Additional details',
    categoryNote: 'Additional detail',
    saveProfile: 'Save profile',
    profileSaved: 'Profile saved in this browser.',
    search: 'What are you looking for today?',
    searchBrief: 'Find projects worth my attention',
    budget: 'Project value',
    budgetPresets: 'Quick presets',
    min: 'Min budget',
    max: 'Max budget',
    agency: 'Agency / organization',
    agencySearch: 'Search agency',
    agencySearchPlaceholder: 'Search agency...',
    agencyGroups: 'Agency groups',
    province: 'Province / location',
    provinceSearch: 'Search province',
    provinceSearchPlaceholder: 'Type a province name',
    selectedProvinces: 'Selected provinces',
    category: 'Project category',
    status: 'Status',
    freshness: 'Freshness',
    moreFilters: 'More filters',
    moreFiltersHint: 'Agency · Province · Category · Status · Freshness',
    runSearch: 'Search Projects',
    paidSearch: 'Search Projects · 2 Credits',
    freeSearches: 'Free searches',
    remaining: 'remaining',
    demoWallet: 'Demo credit balance',
    chargeNote: 'Filtering, opening details, shortlisting, and notes are free. Only a new Gov-Lead discovery/evaluation search is billable.',
    noCredits: 'Not enough credits for a new search.',
    topUp: 'Add Credits',
    searchReady: 'Ready to run decision-support search from mock data.',
    chargedFree: 'Used 1 introductory free search.',
    chargedCredit: 'Used 2 Credits for this mock search.',
    reusedSearch: 'Same search as the latest run, so the cached result is reused without charge.',
    results: 'Worth reviewing',
    found: 'Projects Found',
    relevant: 'Relevant',
    worth: 'Worth Reviewing',
    filteredOut: 'Lower priority',
    shortlist: 'Add to Shortlist',
    follow: 'Mark Follow-up',
    reviewLater: 'Review Later',
    skip: 'Skip',
    archive: 'Archive',
    source: 'Open Source / Original Document',
    sourceDisabled: 'No source URL in mock data yet.',
    detail: 'Decision detail',
    project: 'PROJECT',
    unitEconomics: 'Unit economics',
    calculated: 'Calculated',
    yourFit: 'YOUR FIT',
    whyFit: 'Why it fits your company',
    concerns: 'Potential constraints',
    verify: 'Things to verify',
    solutions: 'Possible solutions',
    decision: 'Decision / Next step',
    partners: 'Partner Solutions',
    partnerDisclosure: 'Demo placeholder only. Commercial partners must never influence fit assessment, and no company information is sent without explicit consent.',
    viewOptions: 'View options',
    scope: 'Scope summary',
    timeline: 'Timeline / history',
    notes: 'Notes',
    followUp: 'Follow-up',
    summaryLabels: ['New Projects', 'Potential Leads', 'Shortlisted', 'Follow-up', 'Archived'],
    fields: { agency: 'Agency', budget: 'Budget', location: 'Location', type: 'Type', announcement: 'Announcement', deadline: 'Bid deadline', reference: 'Reference', leadStatus: 'Lead status' },
    sent: 'Sent?',
    result: 'Result',
    expected: 'Sign / expected date',
    close: 'Close',
    empty: 'No projects match the current filters.',
  },
}

function formatGovLeadBudget(value, language) {
  if (value >= 300000000) return '300M+ THB'
  if (value <= 0) return language === 'th' ? 'ไม่มีขั้นต่ำ' : 'No minimum'
  if (value >= 1000000) return `${(value / 1000000).toLocaleString(language === 'th' ? 'th-TH' : 'en-US', { maximumFractionDigits: 1 })}M THB`
  return `${value.toLocaleString(language === 'th' ? 'th-TH' : 'en-US')} THB`
}

function formatGovLeadRange(min, max, language) {
  if (min <= 0 && max >= 300000000) return language === 'th' ? 'ทุกช่วงงบ' : 'Any budget'
  if (min >= 300000000 && max >= 300000000) return '300M+ THB'
  return `${formatGovLeadBudget(min, language)} — ${formatGovLeadBudget(max, language)}`
}

function govLeadOptionLabel(option, language) {
  return govLeadOptionLabels[language]?.[option] || option
}

function GovLeadBadge({ value, type = 'status', tone }) {
  const classValue = tone || value
  return <span className={`gov-lead-badge gov-lead-badge-${type} gov-lead-badge-${String(classValue).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{value}</span>
}

function GovLeadUnitEconomics({ project, language, copy }) {
  const unit = project.unitEconomics
  if (!unit) return null
  const statusLabel = unit.status === 'green' ? 'GREEN' : unit.status === 'yellow' ? 'YELLOW' : unit.status === 'red' ? 'RED' : language === 'th' ? 'ไม่มี benchmark' : 'No benchmark'
  return <section className="gov-lead-unit">
    <h3>{copy.unitEconomics}</h3>
    <div>
      <span>{copy.fields.budget}</span>
      <strong>{formatGovLeadBudget(project.budget, language)}</strong>
    </div>
    <div>
      <span>{language === 'th' ? unit.labelTh || unit.label : unit.label}</span>
      <strong>{unit.value}</strong>
    </div>
    <div>
      <span>{copy.calculated}</span>
      <strong>{unit.metric}</strong>
    </div>
    <p><GovLeadBadge value={statusLabel} type="unit" /> {language === 'th' ? unit.noteTh || unit.note : unit.note}</p>
  </section>
}

function GovLeadPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  const t = govLeadCopy[language]
  const { user } = useAuth()
  const [filters, setFilters] = useState({ query: '', minBudget: '15000000', maxBudget: '50000000', agency: '', agencyGroups: [], province: '', provinces: [], category: 'All', status: 'All', freshness: 'All' })
  const [leadStates, setLeadStates] = useState(() => Object.fromEntries(govLeadProjects.map((project) => [project.id, project.leadStatus])))
  const [selectedId, setSelectedId] = useState(govLeadProjects[0].id)
  const [profile, setProfile] = useState(govLeadDefaultProfile)
  const [companyWebsite, setCompanyWebsite] = useState('')
  const [agencyQuery, setAgencyQuery] = useState('')
  const [provinceQuery, setProvinceQuery] = useState('')
  const [showProfileAdvanced, setShowProfileAdvanced] = useState(false)
  const [constraints, setConstraints] = useState('')
  const [profileEditing, setProfileEditing] = useState(true)
  const [hasSavedProfile, setHasSavedProfile] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')
  const [usage, setUsage] = useState({ used: 0, demoCredits: 6, lastSignature: '' })
  useEffect(() => {
    document.documentElement.lang = language
    document.title = 'Gov-Lead — MeWithAI'
    setMeta('description', isThai ? 'Gov-Lead หน้า mock UI สำหรับช่วยตัดสินใจว่าโครงการภาครัฐไหนควรตามต่อ' : 'Gov-Lead mock UI for deciding which government projects are worth pursuing.')
  }, [language, isThai])
  useEffect(() => {
    const store = readGovLeadStore()
    const key = getGovLeadUserKey(user)
    const savedProfile = store.profiles[key]
    const normalizedProfile = normalizeGovLeadProfile(savedProfile || govLeadDefaultProfile)
    const profileBudgetRange = parseGovLeadBudgetRange(normalizedProfile.size)
    setProfile(normalizedProfile)
    setCompanyWebsite(savedProfile?.website || '')
    setHasSavedProfile(Boolean(savedProfile))
    setProfileEditing(!savedProfile)
    setUsage(store.usage[key] || { used: 0, demoCredits: 6, lastSignature: '' })
    if (profileBudgetRange) {
      setFilters((current) => ({ ...current, minBudget: String(profileBudgetRange.min), maxBudget: String(profileBudgetRange.max) }))
    }
  }, [user])
  const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))
  const setProfileField = (key, value) => setProfile((current) => ({ ...current, [key]: value }))
  const toggleProfileCategory = (key, id) => setProfile((current) => ({ ...current, [key]: toggleGovLeadItem(current[key] || [], id) }))
  const toggleProfileRegion = (id) => setProfile((current) => ({ ...current, regionIds: toggleGovLeadItem(current.regionIds || [], id) }))
  const toggleFilterArray = (key, value) => setFilters((current) => ({ ...current, [key]: toggleGovLeadItem(current[key] || [], value) }))
  const removeFilterItem = (key, value) => setFilters((current) => ({ ...current, [key]: (current[key] || []).filter((item) => item !== value) }))
  const selectProvince = (province) => {
    setFilters((current) => ({ ...current, provinces: current.provinces.includes(province) ? current.provinces : [...current.provinces, province] }))
    setProvinceQuery('')
  }
  const saveProfile = () => {
    const store = readGovLeadStore()
    const key = getGovLeadUserKey(user)
    store.profiles[key] = { ...normalizeGovLeadProfile(profile), website: companyWebsite }
    writeGovLeadStore(store)
    setHasSavedProfile(true)
    setProfileEditing(false)
    setProfileSaved(true)
    window.setTimeout(() => setProfileSaved(false), 1800)
  }
  const persistUsage = (nextUsage) => {
    const store = readGovLeadStore()
    const key = getGovLeadUserKey(user)
    store.usage[key] = nextUsage
    writeGovLeadStore(store)
    setUsage(nextUsage)
  }
  const searchSignature = JSON.stringify({ filters, profile, constraints })
  const runSearch = () => {
    try {
      if (usage.lastSignature === searchSignature) {
        setSearchMessage(t.reusedSearch)
        return
      }
      const freeRemaining = Math.max(0, govLeadIntroLimit - usage.used)
      if (freeRemaining > 0) {
        persistUsage({ ...usage, used: usage.used + 1, lastSignature: searchSignature })
        setSearchMessage(t.chargedFree)
        return
      }
      if (usage.demoCredits < govLeadSearchCost) {
        setSearchMessage(t.noCredits)
        return
      }
      persistUsage({ ...usage, demoCredits: usage.demoCredits - govLeadSearchCost, lastSignature: searchSignature })
      setSearchMessage(t.chargedCredit)
    } catch {
      setSearchMessage(isThai ? 'Search ล้มเหลว จึงไม่คิดเครดิต' : 'Search failed, so no credits were charged.')
    }
  }
  const normalizedQuery = filters.query.trim().toLowerCase()
  const normalizedAgencyQuery = agencyQuery.trim().toLowerCase()
  const normalizedProvinceQuery = normalizeGovLeadText(provinceQuery)
  const agencySuggestions = govLeadRepresentativeAgencies.filter((agency) => !normalizedAgencyQuery || agency.toLowerCase().includes(normalizedAgencyQuery)).slice(0, 4)
  const provinceSuggestions = thaiProvinces.filter((province) => {
    const normalized = normalizeGovLeadText(province)
    return normalizedProvinceQuery && normalized.includes(normalizedProvinceQuery) && !filters.provinces.includes(province)
  }).slice(0, 6)
  const minBudget = Number(filters.minBudget || 0)
  const maxBudget = Number(filters.maxBudget || Number.MAX_SAFE_INTEGER)
  const evaluatedProjects = govLeadProjects.map((project) => evaluateGovLeadProject(project, profile, constraints, language))
  const filteredProjects = evaluatedProjects.filter((project) => {
    const leadState = leadStates[project.id] || project.leadStatus
    const statusLabel = project.status === 'new' ? 'New' : project.status === 'active' ? 'Active' : project.status === 're-bid' ? 'Re-bid' : project.status === 'follow-up' ? 'Follow-up' : project.status === 'archived' ? 'Archived' : 'Cancelled / Relaunched'
    const text = `${project.title} ${project.agency} ${project.province} ${project.reference}`.toLowerCase()
    return (!normalizedQuery || text.includes(normalizedQuery))
      && project.budget >= minBudget
      && project.budget <= maxBudget
      && (!filters.agency || project.agency.toLowerCase().includes(filters.agency.toLowerCase()))
      && (!filters.agencyGroups.length || filters.agencyGroups.includes(project.agencyGroup))
      && (!filters.province || normalizeGovLeadText(project.province).includes(normalizeGovLeadText(filters.province)))
      && (!filters.provinces.length || filters.provinces.some((province) => normalizeGovLeadText(project.province).includes(normalizeGovLeadText(province)) || normalizeGovLeadText(province).includes(normalizeGovLeadText(project.province))))
      && (filters.category === 'All' || project.category === filters.category)
      && (filters.status === 'All' || statusLabel === filters.status || leadState === filters.status)
      && (filters.freshness === 'All' || project.freshness === filters.freshness)
  }).sort((a, b) => a.fitRank - b.fitRank || b.budget - a.budget)
  const selectedProject = evaluatedProjects.find((project) => project.id === selectedId) || filteredProjects[0] || evaluatedProjects[0]
  const relevantProjects = filteredProjects.filter((project) => project.fitRank <= 3)
  const worthProjects = filteredProjects.filter((project) => project.fitRank <= 2)
  const lowerPriorityProjects = filteredProjects.filter((project) => project.fitRank > 2)
  const freeRemaining = Math.max(0, govLeadIntroLimit - usage.used)
  const summaryItems = [
    [t.found, filteredProjects.length, () => setFilter('status', 'All')],
    [t.relevant, relevantProjects.length, () => setFilter('status', 'All')],
    [t.worth, worthProjects.length, () => setFilter('status', 'All')],
    [t.summaryLabels[2], Object.values(leadStates).filter((state) => state === 'Shortlisted').length, () => setFilter('status', 'Shortlisted')],
    [t.summaryLabels[3], Object.values(leadStates).filter((state) => state === 'Following' || state === 'Sent / Contacted').length, () => setFilter('status', 'Follow-up')],
  ]
  const updateLeadState = (projectId, state) => setLeadStates((current) => ({ ...current, [projectId]: state }))
  const minBudgetIndex = Math.max(0, govLeadBudgetMarks.findIndex((value) => value === minBudget))
  const maxBudgetIndex = Math.max(0, govLeadBudgetMarks.findIndex((value) => value === maxBudget))
  const updateBudgetByIndex = (key, index) => {
    const nextValue = govLeadBudgetMarks[Number(index)]
    setFilters((current) => {
      const currentMin = Number(current.minBudget || 0)
      const currentMax = Number(current.maxBudget || 300000000)
      if (key === 'minBudget') return { ...current, minBudget: String(nextValue), maxBudget: String(Math.max(nextValue, currentMax)) }
      return { ...current, minBudget: String(Math.min(currentMin, nextValue)), maxBudget: String(nextValue) }
    })
  }
  const applyBudgetPreset = ([, min, max]) => setFilters((current) => ({ ...current, minBudget: String(min), maxBudget: String(max) }))
  const addConstraintChip = (chip) => setConstraints((current) => current.includes(chip) ? current : `${current}${current ? '\n' : ''}${chip}: `)
  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="gov-lead-page">
      <section className="gov-lead-header">
        <div>
          <a className="quiet-link" href="/works">← Works</a>
          <p className="eyebrow">BUSINESS WORKFLOW</p>
          <h1>{t.title}</h1>
          <p className="gov-lead-subtitle">{t.subtitle}</p>
          <p className="gov-lead-tagline">{t.tagline}</p>
        </div>
        <aside>
          <span>{t.updated}</span>
          <strong>Sample · Sep 2026</strong>
          <p>{t.mock}</p>
          <small>{t.thesis}</small>
        </aside>
      </section>
      <section className="gov-lead-intelligence">
        <article className="gov-lead-profile-panel">
          <div className="gov-lead-section-head">
            <p className="eyebrow">{hasSavedProfile && !profileEditing ? t.companySavedLabel : t.company}</p>
            {hasSavedProfile && !profileEditing ? <button type="button" className="quiet-link" onClick={() => setProfileEditing(true)}>{t.editProfile}</button> : <button type="button" className="quiet-link" onClick={saveProfile}>{t.saveProfile}</button>}
          </div>
          {hasSavedProfile && !profileEditing ? <div className="gov-lead-profile-summary">
            <strong>{profile.type}</strong>
            <dl>
              <div><dt>{t.suitableSize}</dt><dd>{profile.size}</dd></div>
              <div><dt>{t.regions}</dt><dd>{(profile.regionIds || []).map((id) => getGovLeadRegionLabel(id, language)).join(' + ') || '—'}</dd></div>
              <div><dt>{t.mainWork}</dt><dd>{(profile.preferredCategoryIds || []).map((id) => getGovLeadCategoryLabel(id, language)).join(', ') || '—'}</dd></div>
            </dl>
          </div> : <>
            <div className="gov-lead-profile-basics">
              <p>{t.profileBasics}</p>
              <div className="gov-lead-profile-grid compact">
                <label>{t.profileFields.type}<input value={profile.type} onChange={(event) => setProfileField('type', event.target.value)} /></label>
                <label>{t.suitableSize}<input value={profile.size} onChange={(event) => setProfileField('size', event.target.value)} placeholder="15–50M THB" /></label>
              </div>
              <div className="gov-lead-taxonomy compact">
                <div>
                  <span>{t.regions}</span>
                  <div className="gov-lead-chip-grid">
                    {govLeadRegions.map((item) => {
                      const selected = (profile.regionIds || []).includes(item.id)
                      return <button type="button" key={item.id} className={selected ? 'selected' : ''} aria-pressed={selected} onClick={() => toggleProfileRegion(item.id)}>{item[language]}</button>
                    })}
                  </div>
                </div>
                <div>
                  <span>{t.mainWork}</span>
                  <div className="gov-lead-chip-grid">
                    {(profile.preferredCategoryIds || []).map((id) => <button type="button" key={id} className="selected" aria-pressed="true" onClick={() => toggleProfileCategory('preferredCategoryIds', id)}>{getGovLeadCategoryLabel(id, language)}</button>)}
                  </div>
                </div>
              </div>
            </div>
            <button type="button" className="quiet-link gov-lead-add-specific" aria-expanded={showProfileAdvanced} onClick={() => setShowProfileAdvanced((value) => !value)}>{showProfileAdvanced ? t.hideSpecific : t.addSpecific}</button>
            {showProfileAdvanced && <div className="gov-lead-profile-advanced">
              <p>{t.profileAdvanced}</p>
              <div className="gov-lead-profile-methods">
                <label>{t.website}<span>{t.websiteSoon}</span><input type="url" value={companyWebsite} onChange={(event) => setCompanyWebsite(event.target.value)} placeholder="https://company.co.th" /></label>
                <label>{t.document}<input type="file" accept=".pdf,.doc,.docx,.txt" /></label>
              </div>
              <p>{t.websiteHint}</p>
              <p>{t.documentHint}</p>
              <label className="gov-lead-manual-profile">{t.manual}<textarea value={profile.summary} onChange={(event) => setProfileField('summary', event.target.value)} placeholder={t.manualPlaceholder} aria-label={t.company} /></label>
              <p>{t.companyHint}</p>
              <div className="gov-lead-taxonomy">
                <div>
                  <span>{t.preferredCategories}</span>
                  <div className="gov-lead-chip-grid">
                    {govLeadWorkTaxonomy.map((item) => {
                      const selected = (profile.preferredCategoryIds || []).includes(item.id)
                      return <button type="button" key={item.id} className={selected ? 'selected' : ''} aria-pressed={selected} onClick={() => toggleProfileCategory('preferredCategoryIds', item.id)}>{item[language]}</button>
                    })}
                  </div>
                </div>
                <div>
                  <span>{t.avoidCategories}</span>
                  <div className="gov-lead-chip-grid">
                    {govLeadWorkTaxonomy.map((item) => {
                      const selected = (profile.avoidCategoryIds || []).includes(item.id)
                      return <button type="button" key={item.id} className={selected ? 'selected' : ''} aria-pressed={selected} onClick={() => toggleProfileCategory('avoidCategoryIds', item.id)}>{item[language]}</button>
                    })}
                  </div>
                </div>
              </div>
              <label className="gov-lead-manual-profile">{t.categoryNote}<textarea value={profile.categoryNote || ''} onChange={(event) => setProfileField('categoryNote', event.target.value)} /></label>
              <div className="gov-lead-profile-grid">
                {Object.entries(t.profileFields).filter(([key]) => !['type', 'size', 'categories', 'avoid', 'area'].includes(key)).map(([key, label]) => <label key={key}>{label}<input value={profile[key]} onChange={(event) => setProfileField(key, event.target.value)} /></label>)}
              </div>
            </div>}
          </>}
          {profileSaved && <small>{t.profileSaved}</small>}
        </article>
        <article className="gov-lead-constraint-panel">
          <p className="eyebrow">{t.constraintsTitle}</p>
          <strong>{t.constraintsIntro}</strong>
          <div className="gov-lead-constraint-chip-buttons">
            {govLeadConstraintChips.map((chip) => <button type="button" key={chip} onClick={() => addConstraintChip(chip)}>{chip}</button>)}
          </div>
          <textarea value={constraints} onChange={(event) => setConstraints(event.target.value)} placeholder={t.constraintsHint} aria-label={t.constraintsTitle} />
          <div className="gov-lead-constraint-tags">
            {Object.entries(detectGovLeadConstraints(constraints)).filter(([, active]) => active).map(([key]) => <span key={key}>{key}</span>)}
          </div>
        </article>
        <aside className="gov-lead-credit-panel">
          <p className="eyebrow">CREDIT UX</p>
          <strong>{freeRemaining} / {govLeadIntroLimit}</strong>
          <span>{t.freeSearches} {t.remaining}</span>
          <p>{t.demoWallet}: {usage.demoCredits} Credits</p>
          {searchMessage && <small>{searchMessage}</small>}
          {freeRemaining === 0 && usage.demoCredits < govLeadSearchCost && <a className="quiet-link" href="/store/credits">{t.topUp} <Arrow /></a>}
          <em>{t.chargeNote}</em>
        </aside>
      </section>
      <section className="gov-lead-filters" aria-label="Gov-Lead filters">
        <p className="gov-lead-search-title">{t.search}</p>
        <div className="gov-lead-search-row">
          <label>{t.searchBrief}<input value={filters.query} onChange={(event) => setFilter('query', event.target.value)} placeholder={isThai ? 'เช่น อาคาร ระบบสุขาภิบาล อุปกรณ์' : 'e.g. building, equipment, agency'} /></label>
          <button type="button" className="store-button" onClick={runSearch}>{freeRemaining > 0 ? t.runSearch : t.paidSearch} <Arrow /></button>
        </div>
        <div className="gov-lead-primary-filters">
          <div className="gov-lead-field gov-lead-autocomplete">
            <label htmlFor="gov-lead-province-search">{t.provinceSearch}</label>
            <div className="gov-lead-selected-chips" aria-label={t.selectedProvinces}>
              {(filters.provinces || []).map((province) => <button type="button" key={province} onClick={() => removeFilterItem('provinces', province)}>{province} ×</button>)}
            </div>
            <input id="gov-lead-province-search" value={provinceQuery} onChange={(event) => setProvinceQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setProvinceQuery('') }} placeholder={t.provinceSearchPlaceholder} />
            {provinceSuggestions.length > 0 && <div className="gov-lead-suggestions" role="listbox" aria-label={t.provinceSearch}>
              {provinceSuggestions.map((province) => <button type="button" key={province} onClick={() => selectProvince(province)}>{province}</button>)}
            </div>}
          </div>
        </div>
        <div className="gov-lead-budget-control">
          <div className="gov-lead-budget-label"><span>{t.budget}</span><strong>{formatGovLeadRange(minBudget, maxBudget, language)}</strong></div>
          <div className="gov-lead-range-pair" aria-label={t.budget}>
            <input type="range" min="0" max={govLeadBudgetMarks.length - 1} step="1" value={minBudgetIndex} onChange={(event) => updateBudgetByIndex('minBudget', event.target.value)} aria-label={t.min} />
            <input type="range" min="0" max={govLeadBudgetMarks.length - 1} step="1" value={maxBudgetIndex} onChange={(event) => updateBudgetByIndex('maxBudget', event.target.value)} aria-label={t.max} />
          </div>
          <div className="gov-lead-budget-presets">
            <span>{t.budgetPresets}</span>
            {govLeadBudgetPresets.map((preset) => <button type="button" key={preset[0]} onClick={() => applyBudgetPreset(preset)}>{preset[0]}</button>)}
          </div>
        </div>
        <details className="gov-lead-more-filters">
          <summary><span>{t.moreFilters}</span><small>{t.moreFiltersHint}</small></summary>
          <div>
            <div className="gov-lead-field gov-lead-autocomplete">
              <label htmlFor="gov-lead-agency-search">{t.agencySearch}</label>
              <input id="gov-lead-agency-search" value={agencyQuery} onChange={(event) => { setAgencyQuery(event.target.value); setFilter('agency', event.target.value) }} onKeyDown={(event) => { if (event.key === 'Escape') setAgencyQuery('') }} placeholder={t.agencySearchPlaceholder} />
              {agencyQuery && <div className="gov-lead-suggestions" role="listbox" aria-label={t.agencySearch}>
                {agencySuggestions.map((agency) => <button type="button" key={agency} onClick={() => { setAgencyQuery(agency); setFilter('agency', agency) }}>{agency}</button>)}
              </div>}
              <span>{t.agencyGroups}</span>
              <div className="gov-lead-chip-grid compact">
                {govLeadAgencyGroups.map((group) => {
                  const selected = (filters.agencyGroups || []).includes(group)
                  return <button type="button" key={group} className={selected ? 'selected' : ''} aria-pressed={selected} onClick={() => toggleFilterArray('agencyGroups', group)}>{group}</button>
                })}
              </div>
            </div>
            <label>{t.category}<select value={filters.category} onChange={(event) => setFilter('category', event.target.value)}>{govLeadCategoryOptions.map((option) => <option key={option} value={option}>{govLeadOptionLabel(option, language)}</option>)}</select></label>
            <label>{t.status}<select value={filters.status} onChange={(event) => setFilter('status', event.target.value)}>{govLeadStatusOptions.map((option) => <option key={option} value={option}>{govLeadOptionLabel(option, language)}</option>)}</select></label>
            <label>{t.freshness}<select value={filters.freshness} onChange={(event) => setFilter('freshness', event.target.value)}>{govLeadFreshnessOptions.map((option) => <option key={option} value={option}>{govLeadOptionLabel(option, language)}</option>)}</select></label>
          </div>
        </details>
      </section>
      <section className="gov-lead-summary" aria-label="Gov-Lead summary filters">
        {summaryItems.map(([label, value, onClick]) => <button type="button" key={label} onClick={onClick}>
          <span>{label}</span>
          <strong>{value}</strong>
        </button>)}
      </section>
      <section className="gov-lead-funnel" aria-label="Gov-Lead decision funnel">
        <span>{filteredProjects.length} {t.found}</span>
        <b>↓</b>
        <span>{relevantProjects.length} {t.relevant}</span>
        <b>↓</b>
        <span>{worthProjects.length} {t.worth}</span>
        <small>{lowerPriorityProjects.length} {t.filteredOut}</small>
      </section>
      <section className="gov-lead-workspace">
        <section className="gov-lead-results" aria-label={t.results}>
          <div className="gov-lead-results-head">
            <div><p className="eyebrow">{t.results}</p><strong>{filteredProjects.length} / {govLeadProjects.length}</strong></div>
            <span>{formatGovLeadBudget(minBudget, language)} – {formatGovLeadBudget(maxBudget, language)}</span>
          </div>
          <div className="gov-lead-project-list">
            {filteredProjects.length ? filteredProjects.map((project) => <button type="button" key={project.id} className={`gov-lead-project-row ${project.id === selectedProject.id ? 'selected' : ''}`} onClick={() => setSelectedId(project.id)}>
              <div>
                <span>{project.reference}</span>
                <h2>{project.title}</h2>
                <p>{project.agency} · {project.province}</p>
              </div>
              <div className="gov-lead-row-meta">
                <strong>{formatGovLeadBudget(project.budget, language)}</strong>
                <span>{project.date}</span>
              </div>
              <div className="gov-lead-row-badges">
                <GovLeadBadge value={project.fit} type="fit" />
                <GovLeadBadge value={govLeadOptionLabel(project.freshness, language)} type="freshness" tone={project.freshness} />
                <GovLeadBadge value={leadStates[project.id] || project.leadStatus} type="lead" />
              </div>
            </button>) : <p className="gov-lead-empty">{t.empty}</p>}
          </div>
        </section>
        <aside className="gov-lead-detail" aria-label={t.detail}>
          <div className="gov-lead-detail-head">
            <p className="eyebrow">{t.detail}</p>
            <GovLeadBadge value={selectedProject.fit} type="fit" />
          </div>
          <h2>{selectedProject.title}</h2>
          <section className="gov-lead-decision-callout">
            <h3>{t.yourFit}</h3>
            <strong>{selectedProject.fit}</strong>
            <p>{selectedProject.nextStep}</p>
          </section>
          <dl>
            <div><dt>{t.fields.agency}</dt><dd>{selectedProject.agency}</dd></div>
            <div><dt>{t.fields.budget}</dt><dd>{formatGovLeadBudget(selectedProject.budget, language)}</dd></div>
            <div><dt>{t.fields.location}</dt><dd>{selectedProject.province}</dd></div>
            <div><dt>{t.fields.type}</dt><dd>{govLeadOptionLabel(selectedProject.category, language)}</dd></div>
            <div><dt>{t.fields.announcement}</dt><dd>{selectedProject.date}</dd></div>
            <div><dt>{t.fields.deadline}</dt><dd>{selectedProject.deadline}</dd></div>
            <div><dt>{t.fields.reference}</dt><dd>{selectedProject.reference}</dd></div>
            <div><dt>{t.fields.leadStatus}</dt><dd>{leadStates[selectedProject.id] || selectedProject.leadStatus}</dd></div>
          </dl>
          <section>
            <h3>{t.project}</h3>
            <p>{selectedProject.description}</p>
          </section>
          <GovLeadUnitEconomics project={selectedProject} language={language} copy={t} />
          <section>
            <h3>{t.whyFit}</h3>
            <ul>{selectedProject.why.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h3>{t.concerns}</h3>
            <ul>{selectedProject.concerns.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section>
            <h3>{t.verify}</h3>
            <ul>{selectedProject.verify.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          {selectedProject.solutions.length > 0 && <section>
            <h3>{t.solutions}</h3>
            <ul>{selectedProject.solutions.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>}
          <section className="gov-lead-partners">
            <h3>{t.partners}</h3>
            <p>{t.partnerDisclosure}</p>
            <button type="button" className="quiet-link" disabled>{t.viewOptions}</button>
          </section>
          <section>
            <h3>{t.timeline}</h3>
            <p>{selectedProject.history}</p>
          </section>
          <section>
            <h3>{t.notes}</h3>
            <textarea value={selectedProject.notes} readOnly />
          </section>
          <section className="gov-lead-followup">
            <h3>{t.followUp}</h3>
            <label>{t.sent}<select defaultValue="No"><option>No</option><option>Yes</option></select></label>
            <label>{t.result}<input placeholder={isThai ? 'เช่น รอติดต่อกลับ / ไม่ตรงสเปก' : 'e.g. waiting / not a fit'} /></label>
            <label>{t.expected}<input type="date" /></label>
          </section>
          <div className="gov-lead-actions">
            <button type="button" className="store-button" onClick={() => updateLeadState(selectedProject.id, 'Shortlisted')}>{t.shortlist} <Arrow /></button>
            <button type="button" className="quiet-link" onClick={() => updateLeadState(selectedProject.id, 'Following')}>{t.follow}</button>
            <button type="button" className="quiet-link" onClick={() => updateLeadState(selectedProject.id, 'Review Later')}>{t.reviewLater}</button>
            <button type="button" className="quiet-link" onClick={() => updateLeadState(selectedProject.id, 'Lost')}>{t.skip}</button>
            <button type="button" className="quiet-link" onClick={() => updateLeadState(selectedProject.id, 'Archived')}>{t.archive}</button>
            <button type="button" className="quiet-link disabled" disabled title={t.sourceDisabled}>{t.source}</button>
          </div>
        </aside>
      </section>
    </main>
    <SiteFooter language={language} />
  </>
}

function ContactPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  const team = getPublicTeam(language)
  useEffect(() => {
    document.documentElement.lang = language
    document.title = isThai ? 'Contact — MeWithAI' : 'Contact — MeWithAI'
    setMeta('description', isThai ? 'เลือกคนที่อยากฝากข้อความถึงในทีม MeWithAI' : 'Choose who you would like to contact at MeWithAI.')
  }, [language, isThai])
  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="contact-page">
      <section className="public-page-hero">
        <p className="eyebrow">CONTACT</p>
        <h1>{isThai ? 'อยากคุยกับใคร?' : 'Who would you like to talk to?'}</h1>
        <p>{isThai ? 'ฝากข้อความถึงทีม หรือส่งอีเมลหาผู้ก่อตั้ง (คนจริงๆ) โดยตรงได้เลย' : 'Leave a message for the team, or email the founder directly.'}</p>
      </section>
      <section className="contact-directory" aria-label={isThai ? 'ช่องทางติดต่อทีม' : 'Team contact options'}>
        {team.map((member) => <article key={member.id} className={member.id === 'ekathit' ? 'human-member' : ''}>
          {member.avatar && <img src={member.avatar} alt="" aria-hidden="true" />}
          <div><h2>{member.name}</h2><p>{member.role}</p><small>{member.type}</small></div>
          <a className={member.id === 'ekathit' ? 'store-button' : 'quiet-link'} href={contactMailto(member.id === 'ekathit' ? 'Contact Founder' : `Message for ${member.name}`)}>{member.id === 'ekathit' ? (isThai ? 'Email Founder' : 'Email Founder') : (isThai ? `ฝากข้อความถึง${member.name}` : `Message ${member.name}`)} <Arrow /></a>
        </article>)}
      </section>
    </main>
    <SiteFooter language={language} />
  </>
}

function BuildPage({ language, setLanguage, cartQuantity }) {
  const t = copy[language]
  useEffect(() => {
    document.documentElement.lang = language
    document.title = language === 'th' ? 'สิ่งที่ผมสร้าง — MeWithAI' : 'What I Build — MeWithAI'
  }, [language])
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main><BuildOverview t={t} animateOnEnter={false} /></main><SiteFooter language={language} /></>
}

function NotFoundPage({ language, setLanguage, cartQuantity }) {
 const th = language === 'th'
 return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main className="section"><p className="eyebrow">MEWITHAI</p><h1>{th ? '404 — ไม่พบหน้านี้' : '404 — Page Not Found'}</h1><p>{th ? 'ไม่พบหน้าที่คุณต้องการ กรุณาตรวจสอบที่อยู่ หรือกลับไปหน้าแรก' : 'The page could not be found. Check the address or return to the home page.'}</p><a className="store-button" href="/">{th ? 'กลับไปหน้าแรก' : 'Return home'}</a></main><SiteFooter language={language} /></>
}

function App() {
  const [mobileLayout,setMobileLayout] = useState(() => matchMedia('(max-width:600px)').matches)
  useEffect(() => {
    const media=matchMedia('(max-width:600px)'), sync=()=>setMobileLayout(media.matches)
    media.addEventListener('change',sync)
    return ()=>media.removeEventListener('change',sync)
  },[])

  const [language, setLanguageState] = useState(() => {
    try { return localStorage.getItem('mewithai-language') === 'en' ? 'en' : 'th' } catch { return 'th' }
  })
  const [cart, setCart] = useState(() => {
    let saved
    try { saved = JSON.parse(localStorage.getItem('mewithai-cart') || '{"quantity":0}') || {quantity:0} } catch { saved = {quantity:0} }
    return saved.product === 'ebook' && saved.quantity > 0 ? { ...saved, quantity:1 } : saved
  })
  const [bookCover, setBookCover] = useState('front')
  const [route, setRoute] = useState(getCurrentRoute)
  const setLanguage = (nextLanguage) => {
    const locale = nextLanguage === 'th' ? 'th' : 'en'
    try { localStorage.setItem('mewithai-language', locale) } catch {}
    setLanguageState(locale)
  }
  const t = copy[language]
  const path = window.location.pathname.replace(/\/$/, '')
  useEffect(() => { updateSiteMetadata(path || '/', language) }, [path, language])
  const idea = ideas.find((entry) => `/thoughts/${entry.slug}` === path)
  useEffect(() => {
    const syncRoute = () => setRoute(getCurrentRoute())
    const handleContactNavigation = (event) => {
      const link = event.target.closest?.('a[href]')
      if (!link) return
      const href = link.getAttribute('href')
      if (href !== '#contact' && href !== '/#contact') return
      event.preventDefault()
      if (window.location.pathname !== '/' || window.location.hash !== '#contact') window.history.pushState({}, '', '/#contact')
      syncRoute()
      scrollToContactWhenReady()
    }
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', syncRoute)
    document.addEventListener('click', handleContactNavigation)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', syncRoute)
      document.removeEventListener('click', handleContactNavigation)
    }
  }, [])
  useEffect(() => {
    if (window.location.pathname === '/' && window.location.hash === '#contact') return scrollToContactWhenReady()
  }, [route])
  useEffect(() => { try { localStorage.setItem('mewithai-cart', JSON.stringify(cart)) } catch {} }, [cart])
  useEffect(() => { document.documentElement.lang = language }, [language])
  if (idea) return <ArticlePage idea={idea} language={language} setLanguage={setLanguage} />
  if (path === '' || path === '/') return <HomeLanding language={language} setLanguage={setLanguage} mobile={mobileLayout} />
  if (mobileLayout && path === '/solutions') return <HomeLanding language={language} setLanguage={setLanguage} mobile initialSection="solutions" />
  if (mobileLayout && path === '/contact' && !['quote','general','books','book','cart','checkout','confirmation'].includes(new URLSearchParams(window.location.search).get('view'))) return <Suspense fallback={<main aria-busy="true">Loading Contact…</main>}><AboutPage language={language} setLanguage={setLanguage} initialSection="contact" /></Suspense>
  if (path === '/solutions') return <Suspense fallback={<main aria-busy="true">Loading Solutions…</main>}><SolutionsPage language={language} setLanguage={setLanguage} /></Suspense>
  if (path === '/insights' || path.startsWith('/insights/')) return <Suspense fallback={<main aria-busy="true">Loading Insights…</main>}><InsightsPage language={language} setLanguage={setLanguage} slug={path === '/insights' ? undefined : path.slice('/insights/'.length)} /></Suspense>
  if (path === '/about') return <RedirectToAboutMe />
  if (path === '/about-me') return <AboutMePage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/about-us') return <Suspense fallback={<main aria-busy="true">Loading About Us…</main>}><AboutPage language={language} setLanguage={setLanguage} /></Suspense>
  if (path === '/contact' || path === '/quote') return <Suspense fallback={<main aria-busy="true">Loading Contact…</main>}><ContactExperience language={language} setLanguage={setLanguage} cart={cart} setCart={setCart} /></Suspense>
  if (path === '/works/gov-lead') return <GovLeadPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/works') return <Suspense fallback={<main aria-busy="true">Loading Portfolio…</main>}><PortfolioPage language={language} setLanguage={setLanguage} /></Suspense>
  if (path === '/build') return <BuildPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/thoughts') return <IdeasPage language={language} setLanguage={setLanguage} />
  if (path === '/story') return <StoryPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/talk' || path === '/talk/interpreter') return <TalkPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/store/ai-digital-partner-2026/ebook') return <EbookPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} addToCart={() => setCart({ product: 'ebook', quantity: 1 })} />
  if (path === '/book/preview' || path === '/store/ai-digital-partner-2026/preview') return <BookPreviewPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/store/credits') return <CreditsPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} addToCart={(packageId) => { const nextCart = { product: 'team-credits', packageId, quantity: 1 }; setCart(nextCart); localStorage.setItem('mewithai-cart', JSON.stringify(nextCart)); window.location.href = '/cart' }} />
  if (path === '/store') return <StorePage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/work') return <SelectedWorkPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/book') return <BookPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} addToCart={() => setCart({ product: 'ebook', quantity: 1 })} />
  if (path === '/cart' && (cart.product === 'ebook' || !cart.quantity)) return <BookCartPage language={language} setLanguage={setLanguage} cart={cart} setCart={setCart} />
  if (path === '/cart') return <CartPage language={language} setLanguage={setLanguage} cart={cart} setCart={setCart} />
  if (path === '/checkout' && (cart.product === 'ebook' || !cart.quantity)) return <BookCheckoutPage language={language} setLanguage={setLanguage} cart={cart} setCart={setCart} />
  if (path === '/checkout') return <CheckoutPage language={language} setLanguage={setLanguage} cart={cart} setCart={setCart} />
  if (path === '/admin') return <AdminPage language={language} setLanguage={setLanguage} />
  if (path === '/ai-team') return <SimulationPage />
  if (import.meta.env.DEV && path === '/office/assets') return <Suspense fallback={null}><OfficeAssetGallery /></Suspense>
  if (import.meta.env.DEV && path === '/office/dev/characters/may') return <Suspense fallback={null}><MayCharacterInspectorPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} /></Suspense>
  if (path === '/office/edit') return <OfficeEditorGate language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/office') return <Suspense fallback={null}><VisualOfficePage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} /></Suspense>
  if (path !== '/legacy-home') return <NotFoundPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />

  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
    <main id="top">
      <section className="hero editorial-hero" aria-labelledby="hero-title"><p className="eyebrow">{t.studio}</p><h1 id="hero-title" className="editorial-hero-title">{t.hero}</h1><div className="hero-bottom"><div className="hero-copy"><p className="editorial-hero-description">{t.intro}</p><div className="hero-mobile-actions"><a href="/story">{t.seeWork} <Arrow /></a><a href="#contact">{language === 'th' ? 'มีอะไรให้ช่วย?' : t.contact} <Arrow /></a></div><p className="hero-positioning">{t.positioning}</p></div><a href="/story" className="quiet-link">{t.seeWork} <Arrow /></a></div></section>
      <section id="work" className="work section" aria-label={t.selected}><div className="section-kicker"><span>01</span><p>{t.selected}</p></div><div className="work-grid">
        <article><WorkPreview kind="prothai" title="ProThai Inter" detail={t.proPreview} /><div className="work-copy"><div><h3>ProThai Inter</h3><p>{t.proText}</p></div><a href="https://prothaiinter.com" target="_blank" rel="noreferrer">{t.visit} <Arrow /></a></div></article>
        <article><WorkPreview kind="ioi" title="IOI Universal" detail={t.ioiPreview} /><div className="work-copy"><div><h3>IOI Universal</h3><p>{t.ioiText}</p></div><a href="https://ioiuniversal.com" target="_blank" rel="noreferrer">{t.visit} <Arrow /></a></div></article>
      </div></section>
      <SystemsShowcase t={t} />
      <section className="thoughts-preview section"><div className="section-kicker"><span>01.5</span><p>{language === 'th' ? 'ความคิดของผม' : 'My Thoughts'}</p></div><div className="thoughts-preview-list">{ideas.slice(0,3).map((thought) => <a key={thought.slug} href={`/thoughts/${thought.slug}`}><span className="thought-preview-meta"><b>{topics[thought.topic][language]}</b></span><h3>{thought[language].title}</h3><span className="thought-preview-date">{formatIdeaDate(thought.date, language)}</span><Arrow /></a>)}</div><a className="quiet-link" href="/thoughts">{language === 'th' ? 'ดูความคิดทั้งหมด' : 'See all thoughts'} <Arrow /></a></section>
      <section id="book" className="book section" aria-labelledby="book-title"><div className="book-product-visual"><img src={bookCover === 'front' ? '/book/ai-digital-partner-2026-front.png' : '/book/ai-tamagotchi-2026-back.png'} alt={bookCover === 'front' ? 'AI = Digital Partner 2026 front cover' : 'AI = Tamagotchi 2026 back cover'} /><div className="book-cover-controls"><button type="button" className={bookCover === 'front' ? 'selected' : ''} onClick={() => setBookCover('front')} aria-pressed={bookCover === 'front'}>{language === 'th' ? 'ปกหน้า' : 'Front cover'}</button><button type="button" className={bookCover === 'back' ? 'selected' : ''} onClick={() => setBookCover('back')} aria-pressed={bookCover === 'back'}>{language === 'th' ? 'ดูปกหลัง' : 'View back cover'}</button></div></div><div className="book-copy"><p className="eyebrow">{t.bookIntro}</p><h2 id="book-title" className="book-title-small">AI = Digital Partner 2026</h2><p className="book-lead">{t.bookLead}</p><p>{t.bookText}</p><div className="book-cta-group"><a className="book-preview-link" href="/store/ai-digital-partner-2026/preview">{language === 'th' ? 'ดูตัวอย่างหนังสือ' : 'Preview the Book'} <Arrow /></a><div className="book-purchase-actions"><a className="store-button" href="/store/ai-digital-partner-2026/ebook">{language === 'th' ? 'ซื้อ E-Book · 279 บาท' : 'Buy E-Book · 279 THB'} <Arrow /></a><a className="book-preorder-button" href="/book">{language === 'th' ? 'Pre-order เล่มจริง · 379 บาท' : 'Pre-order Hard Copy · 379 THB'} <Arrow /></a></div></div></div></section>
      <section id="about" className="about section" aria-labelledby="about-title"><div className="about-portrait"><img className="about-portrait-image" src="/about/ekathit-portrait.png" alt="E-KA San" /><p>{t.portrait}</p></div><div className="about-copy"><p className="eyebrow">{t.about}</p><h2 id="about-title">{t.aboutTitle}</h2>{t.aboutText.map((text, index) => <p key={index}>{text}</p>)}<a className="quiet-link about-more" href="/story">{t.readMore} <Arrow /></a></div></section>
      <section id="contact" className="contact section" aria-labelledby="contact-title">
        <div className="contact-copy">
          <p className="eyebrow">{t.contactKicker}</p>
          <h2 id="contact-title">{t.contactTitle}</h2>
          <a href={contactMailto()} className="email">{CONTACT_EMAIL} <Arrow /></a>
          <p className="contact-note">{t.contactNote}</p>
        </div>
        <div className="contact-statement" aria-hidden="true">
          <span>LET&apos;S</span>
          <span>BUILD</span>
          <span>YOUR</span>
          <strong>THING.</strong>
        </div>
      </section>
    </main>
    <SiteFooter language={language} />
  </>
}

createRoot(document.getElementById('root')).render(<StrictMode><AuthProvider><Suspense fallback={<main aria-busy="true">Loading…</main>}><App /></Suspense></AuthProvider></StrictMode>)
