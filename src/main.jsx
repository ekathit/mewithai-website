import { StrictMode, useEffect, useRef, useState } from 'react'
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
import { thoughts as baseThoughts, thoughtTopics as topics, formatThoughtDate as formatIdeaDate } from './content/thoughts'
import { extraThoughts } from './content/thoughts-extra'
import { CONTACT_EMAIL, contactMailto } from './site-config'
import { AdminPage, BookPage, BookPreviewPage, CartPage, CheckoutPage, EbookPage, QuotePage, StoreNav, StorePage } from './store'
import { SimulationPage } from './SimulationPage'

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
    contactKicker: '04 / ติดต่อ', contactTitle: <>มีอะไรน่าสนใจ<br />ที่อยากสร้างไหม?</>, contactNote: 'ไม่ต้องมี pitch deck ก็ได้ แค่คำถามก็พอ', footer: 'มนุษย์ช่างสงสัย · ใช้ AI เป็น',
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
    const url = `https://mewithai.store/thoughts/${idea.slug}`
    document.documentElement.lang = language
    document.title = `${item.title} — MeWithAI`
    setMeta('description', item.excerpt); setMeta('og:title', document.title, true); setMeta('og:description', item.excerpt, true); setMeta('og:type', 'article', true); setMeta('og:url', url, true); setMeta('twitter:card', 'summary'); setMeta('twitter:title', document.title); setMeta('twitter:description', item.excerpt)
    let canonical = document.head.querySelector('link[rel="canonical"]'); if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }; canonical.href = url
    let script = document.getElementById('article-schema'); if (!script) { script = document.createElement('script'); script.id = 'article-schema'; script.type = 'application/ld+json'; document.head.appendChild(script) }
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: item.title, description: item.excerpt, datePublished: idea.date, dateModified: idea.date, inLanguage: language === 'th' ? 'th-TH' : 'en', mainEntityOfPage: url, author: { '@type': 'Person', name: 'E-KA San', url: 'https://mewithai.store/#about' }, publisher: { '@type': 'Organization', name: 'MeWithAI.store', url: 'https://mewithai.store/' } })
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
    </main><footer><a className="wordmark" href="/">MeWithAI<span>.store</span></a><p>{isThai ? 'มนุษย์ช่างสงสัย · ใช้ AI เป็น' : 'Curious Human · AI Capable'}</p><p>© 2026 E-KA San</p></footer></>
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
    </main><footer><a className="wordmark" href="/">MeWithAI<span>.store</span></a><p>{isThai ? 'มนุษย์ช่างสงสัย · ใช้ AI เป็น' : 'Curious Human · AI Capable'}</p><p>© 2026 E-KA San</p></footer></>
}

function StoryPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  useEffect(() => {
    document.title = isThai ? 'เรื่องของผม — MeWithAI' : 'My Story — MeWithAI'
    let description = document.querySelector('meta[name="description"]')
    if (!description) { description = document.createElement('meta'); description.name = 'description'; document.head.appendChild(description) }
    description.content = isThai ? 'เรื่องของคนช่างสงสัยที่ใช้ AI เป็นคู่คิด เพื่อตามคำถามให้ไกลขึ้น บางครั้งกลายเป็นงาน บางครั้งกลายเป็นความคิด และบางครั้งก็ไม่ได้มีประโยชน์อะไรเลย' : 'A story about a curious human using AI as a thinking partner to follow questions further. Sometimes it becomes work, sometimes a thought, and sometimes nothing useful at all.'
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) } }), { threshold: .08 })
    document.querySelectorAll('.story-reveal').forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [isThai])
  const body = isThai ? <>
    <div className="story-reveal"><p>ผมเป็นคนประเภทที่ชอบสงสัยอะไรไปเรื่อย บางเรื่องก็มีประโยชน์ บางเรื่องก็ไม่รู้เหมือนกันว่าจะรู้ไปทำไม 😑</p><p>ทำไมมันต้องทำแบบนี้?</p><p>ทำแบบอื่นไม่ได้เหรอ?</p><p>ทำไมงานนี้ยังต้องมานั่งทำมืออยู่?</p><p>ทำไมคนสองคนเห็นเหตุการณ์เดียวกัน แต่กลับมองมันคนละเรื่องได้เลย?</p><p>ทำไมหลุมดำที่ใหญ่โคตร ๆ ถึงมีความหนาแน่นเฉลี่ยต่ำกว่าน้ำได้?</p><p>หรือทำไมเวลาดูเมสซี่เล่นนาน ๆ แล้วรู้สึกว่า...</p></div>
    <blockquote className="story-reveal">“ไอ้หมอนี่แม่งเหมือนเล่นเป่ายิงฉุบ แต่เสือกได้ออกทีหลังชาวบ้าน”</blockquote>
    <div className="story-reveal"><p>บางคำถามก็มีประโยชน์</p><p>บางคำถามก็...</p><p>เออ ช่างมันเถอะ 😂</p><p>ปัญหาคือ พอสงสัยแล้ว ผมมักอยากรู้คำตอบ</p><p>แล้วการมี AI ทำให้นิสัยนี้หนักกว่าเดิมเยอะ</p></div>
    <h2 className="story-reveal">เมื่อก่อน ความสงสัยมันมีต้นทุน</h2>
    <div className="story-reveal"><p>สมมติผมอยากรู้เรื่องอะไรสักอย่างที่ไม่ใช่งานตัวเอง</p><p>เปิด Google</p><p>อ่านบทความหนึ่ง</p><p>ไม่เข้าใจ</p><p>เปิดอีกบทความ</p><p>เจอศัพท์ที่ไม่รู้จักอีกสามคำ</p><p>ไปหาเพิ่ม</p><p>เจอ Paper</p><p>เปิด Paper แล้วพบว่า...</p><p>อ่านรู้เรื่องประมาณ 20%</p><p>แล้วต้องไปหาอีกสามเรื่อง เพื่อที่จะกลับมาเข้าใจหนึ่งย่อหน้าของเรื่องแรก</p><p>สุดท้ายหลายครั้งก็จบที่</p></div>
    <blockquote className="story-reveal">“เออ...ช่างแม่ง”</blockquote>
    <div className="story-reveal"><p>ไม่ใช่เพราะไม่อยากรู้แล้วนะ</p><p>แต่กว่าจะรู้แม่งเหนื่อยเกินความอยากรู้ไปแล้ว 😂</p><p>AI เปลี่ยนเรื่องนี้ไปเยอะมาก</p><p>เพราะอยู่ดี ๆ ผมมีอะไรสักอย่างที่ถามต่อได้ว่า</p></div>
    <blockquote className="story-reveal">“เดี๋ยวนะ ตรงนี้หมายความว่าไง?”</blockquote>
    <div className="story-reveal"><p>หรือ</p></div>
    <blockquote className="story-reveal">“ถ้าเป็นแบบนั้น แล้วทำไมอันนี้ถึงไม่เกิดขึ้น?”</blockquote>
    <div className="story-reveal"><p>หรือบางครั้ง...</p></div>
    <blockquote className="story-reveal">“ไม่ใช่มั้ง ฟังดูมั่ว ๆ เช็คใหม่ดิ” 😑</blockquote>
    <div className="story-reveal"><p>แล้วคุยต่อได้เลย</p><p>คำถามหนึ่งแตกเป็นห้าคำถาม</p><p>ห้าคำถามกลายเป็นยี่สิบ</p><p>บางครั้งก็ได้คำตอบ</p><p>บางครั้งพบว่าสิ่งที่ตัวเองคิดมาตั้งแต่แรกผิดหมดเลย</p><p>และบางครั้งคุยกันเป็นชั่วโมง สุดท้ายคำตอบที่ดีที่สุดคือ</p></div>
    <blockquote className="story-reveal">“ยังไม่รู้”</blockquote>
    <div className="story-reveal"><p>ซึ่งผมว่าเป็นคำตอบที่ดีเหมือนกัน</p></div>
    <h2 className="story-reveal">แล้วนิสัยนี้ก็ลามมาถึงเรื่องงาน</h2>
    <div className="story-reveal"><p>งานจริง ๆ ของผมคือ B2B</p><p>ลูกค้าถาม Technical Specification</p><p>Supplier ส่ง Catalogue</p><p>ข้อมูลอยู่ใน PDF</p><p>อีกส่วนอยู่ใน Email</p><p>อีกส่วนอยู่ใน WhatsApp</p><p>ราคาอยู่อีกไฟล์</p><p>แล้วระบบที่มีหน้าที่เชื่อมข้อมูลทั้งหมดเข้าด้วยกันคือ...</p><p><strong>สมองผมเอง</strong> 😑</p><p>บางทีผมนั่งหาตัวเลขเดียวครึ่งชั่วโมง ทั้ง ๆ ที่รู้ว่ามันอยู่ในไฟล์ไหนสักไฟล์แน่ ๆ</p><p>แล้วคำถามเดิมก็กลับมา</p></div>
    <blockquote className="story-reveal">“ทำไมกูต้องมานั่งทำแบบนี้วะ?”</blockquote>
    <div className="story-reveal"><p>ให้ AI อ่าน Catalogue แทนได้ไหม?</p><p>เอาข้อมูลที่กระจัดกระจายมารวมกันได้ไหม?</p><p>มีระบบที่จำได้ไหมว่า Email นี้ต้อง Follow-up อีกสามวัน เพราะผมมีโอกาสลืมมันแน่นอน?</p><p>เว็บบริษัทอ่านไม่รู้เรื่อง ทำใหม่เองได้ไหม?</p><p>ขั้นตอนน่ารำคาญอันนี้ Automation ได้ไหม?</p><p>ก็เลยลอง</p><p>บางอย่างเวิร์ก</p><p>บางอย่างพัง</p><p>บางอย่างเสียเวลาทำอยู่ครึ่งวัน ก่อนจะได้ข้อสรุปว่า...</p></div>
    <blockquote className="story-reveal">“ทำมือเหมือนเดิมเถอะ เร็วกว่า” 😂</blockquote>
    <div className="story-reveal"><p>แต่บางอย่างก็กลายเป็นของที่ใช้จริง</p><p>แล้วก็เริ่มมีเว็บ</p><p>มี Automation</p><p>มี Workflow</p><p>มีหนังสือ</p><p>แล้ววันหนึ่งผมก็เพิ่งนึกออกว่า...</p></div>
    <h2 className="story-reveal">จริง ๆ แล้ว AI ไม่เคยเป็นเรื่องหลักเลย</h2>
    <div className="story-reveal"><p>มันเป็นแค่สิ่งที่ทำให้ผมตามความคิดหนึ่งไปได้ไกลกว่าเดิม</p><p>บางความคิดสุดท้ายกลายเป็นของที่ใช้ได้จริง</p><p>เว็บไซต์</p><p>Workflow</p><p>ไอเดียธุรกิจ</p><p>วิธีทำงานที่ง่ายขึ้น</p><p>แต่บางความคิดก็ไม่ได้สร้างประโยชน์อะไรเลย</p><p>บางวันผมอาจนั่งสงสัยเรื่องฟุตบอล</p><p>บางวันเรื่องหลุมดำ</p><p>Quantum</p><p>Geopolitics</p><p>พัฒนาการเด็ก</p><p>หรือทำไมมนุษย์ถึงเชื่อในสิ่งที่ตัวเองเชื่อ</p><p>แล้วก็ไม่เป็นไรนี่หว่า</p><p>ไม่ใช่ทุกความคิดต้องกลายเป็นธุรกิจ</p><p>ไม่ใช่ทุกคำถามต้องมี ROI</p><p><strong>บางทีกูก็แค่อยากรู้</strong> 😗</p></div>
    <h2 className="story-reveal">แล้วเว็บนี้คืออะไร?</h2>
    <div className="story-reveal"><p>เอาจริง ๆ ผมก็ไม่แน่ใจเหมือนกัน 😂</p><p>MeWithAI.store ไม่ได้เป็นเว็บเกี่ยวกับ AI ซะทีเดียว</p><p>และถึงจะลงท้ายด้วย `.store` มันก็ไม่ได้เป็นแค่ร้านขายของเหมือนกัน</p><p>น่าจะเรียกว่าเป็นที่เก็บสิ่งต่าง ๆ ที่เกิดขึ้นตอน</p><p><strong>ผม + AI อยู่ด้วยกันนานเกินไป</strong></p><p>บางอย่างกลายเป็นสิ่งที่ผมสร้าง</p><p>บางอย่างเอาไปขายได้</p><p>บางอย่างเป็นการทดลอง</p><p>และอีกเยอะมาก...</p><p>เป็นแค่ <strong>ความคิด</strong></p><p>หัวข้อพวกนี้อาจไม่เกี่ยวอะไรกันเลยก็ได้</p><p>วันนี้ Automation</p><p>พรุ่งนี้ฟุตบอล</p><p>มะรืนเรื่องลูก</p><p>ต่อด้วยธุรกิจ</p><p>แล้วอยู่ดี ๆ อาจมีคำถามเกี่ยวกับจักรวาลที่รู้คำตอบไปก็ไม่ได้ทำให้ชีวิตดีขึ้นแม้แต่นิดเดียว 😑</p><p>ไม่ได้มี Content Strategy อะไรซับซ้อนอยู่เบื้องหลังหรอก</p><p>สิ่งที่เชื่อมทั้งหมดเข้าด้วยกันน่าจะมีแค่ว่า</p></div>
    <blockquote className="story-reveal">“หืม...ทำไมวะ?”</blockquote>
    <div className="story-reveal"><p>แล้วพอคำถามนี้โผล่มา ผมมักจะตามมันไปไกลเกินความจำเป็นอยู่เรื่อย</p><p>AI แค่ทำให้ตามไปได้ง่ายขึ้นเท่านั้นเอง</p><p>ผมยังให้ความสำคัญกับเรื่องเวลาเหมือนเดิม</p><p>เพราะสุดท้ายผมก็เป็นพ่อคนหนึ่ง</p><p>ทุกหนึ่งชั่วโมงที่ไม่ต้องเสียไปกับอะไรที่ไม่จำเป็น คือหนึ่งชั่วโมงที่ผมเอาไปทำอย่างอื่นได้</p><p>ทำงาน</p><p>สร้างอะไรใหม่ ๆ</p><p>เล่นกับลูก</p><p>หรือ...</p><p>เอาเวลาที่เพิ่งประหยัดมาได้ ไปเสียกับการนั่งหาคำตอบเรื่องอื่นที่ไม่มีใครขอให้ผมหา 😑</p><p>ซึ่งถ้าคิดอีกที...</p><p>ก็เหมือนจะผิดวัตถุประสงค์แรกไปนิดหน่อย</p><p>แต่เอาเถอะ</p><p>ผมโอเคกับมัน 😂</p><p className="story-final">Curious Human · AI Capable</p><p>คิดว่านี่น่าจะอธิบายเว็บนี้ได้ดีที่สุดแล้ว</p></div>
  </> : <>
    <div className="story-reveal"><p>I’ve always been the kind of person who gets stuck on things that probably don’t matter.</p><p>Why does this work this way?</p><p>What happens if we do it differently?</p><p>Why are we still doing this manually?</p><p>Why can two people look at exactly the same event and come to completely different conclusions?</p><p>How can a black hole be enormous but have an average density lower than water?</p><p>Why does Messi sometimes look like he is playing rock-paper-scissors — except he gets to choose after everyone else?</p><p>Some questions are useful.</p><p>Some are absolutely useless. 😑</p><p>The problem is, once I become curious about something, I usually want an answer.</p><p>And AI made that habit considerably worse.</p></div>
    <h2 className="story-reveal">Before AI, curiosity had a cost.</h2>
    <div className="story-reveal"><p>If I wanted to understand something outside my field, I had to search for it.</p><p>Open Google.</p><p>Read an article.</p><p>Open another article because I didn’t understand the first one.</p><p>Find a paper.</p><p>Realise I understood about 20% of the paper.</p><p>Search for three more things just to understand one paragraph.</p><p>And eventually...</p></div>
    <blockquote className="story-reveal">“Ah, forget it.”</blockquote>
    <div className="story-reveal"><p>Not because the question stopped being interesting.</p><p>The effort required to get to the answer simply became greater than my curiosity.</p><p>AI changed that.</p><p>Suddenly I had something I could ask:</p></div>
    <blockquote className="story-reveal">“Wait. Explain this part again.”</blockquote>
    <div className="story-reveal"><p>Or:</p></div>
    <blockquote className="story-reveal">“That doesn’t make sense. If that were true, wouldn’t this happen?”</blockquote>
    <div className="story-reveal"><p>Or occasionally:</p></div>
    <blockquote className="story-reveal">“No. That sounds like bullshit. Check it again.” 😑</blockquote>
    <div className="story-reveal"><p>And we could keep going.</p><p>One question became five.</p><p>Five became twenty.</p><p>Sometimes I ended up understanding something.</p><p>Sometimes I discovered that my original assumption was completely wrong.</p><p>And sometimes, after an hour of discussion, the most accurate conclusion was simply:</p></div>
    <blockquote className="story-reveal">“We don’t know.”</blockquote>
    <div className="story-reveal"><p>Which is also a perfectly good answer.</p></div>
    <h2 className="story-reveal">Then the same thing started happening with work.</h2>
    <div className="story-reveal"><p>My actual work is B2B.</p><p>Customers ask for specifications. Suppliers send catalogues. Information lives in PDFs, email, WhatsApp, spreadsheets and, unfortunately, my memory.</p><p>I would spend half an hour looking for one number that I knew existed somewhere.</p><p>And naturally, the same question appeared:</p></div>
    <blockquote className="story-reveal">“Why the hell am I doing this?”</blockquote>
    <div className="story-reveal"><p>Could AI read the catalogue instead?</p><p>Could these scattered pieces of information be connected?</p><p>Could a system remember the follow-up that I would probably forget three days later?</p><p>Could I build the website myself?</p><p>Could this annoying process be automated?</p><p>So I tried.</p><p>Some things worked.</p><p>Some broke spectacularly.</p><p>Sometimes I spent half a day automating something and eventually concluded:</p></div>
    <blockquote className="story-reveal">“Yeah... doing it manually was better.” 😂</blockquote>
    <div className="story-reveal"><p>But other experiments became things I actually use.</p><p>Then websites appeared.</p><p>Then automations.</p><p>Then workflows.</p><p>Then a book.</p><p>And somewhere along the way I realised something.</p></div>
    <h2 className="story-reveal">AI was never really the subject.</h2>
    <div className="story-reveal"><p>It was the thing that allowed me to follow a thought further.</p><p>Sometimes that thought produces something useful.</p><p>A website.</p><p>A workflow.</p><p>A business idea.</p><p>A better way to find information.</p><p>Sometimes it produces absolutely nothing useful.</p><p>I might spend an evening wondering about football.</p><p>Or black holes.</p><p>Or quantum mechanics.</p><p>Or geopolitics.</p><p>Or how children learn.</p><p>Or why people believe what they believe.</p><p>And that's fine.</p><p>Not every thought needs to become a business.</p><p>Not every question needs a return on investment.</p><p>Sometimes I just want to know.</p></div>
    <h2 className="story-reveal">That is what this website is.</h2>
    <div className="story-reveal"><p>MeWithAI.store is not really a website about AI.</p><p>And despite the `.store`, it isn't really just a store either.</p><p>It is a place where I keep some of the things that happen when <strong>me + AI</strong> spend too much time together.</p><p>Some become things I build.</p><p>Some become things I sell.</p><p>Some become experiments.</p><p>And many of them simply become thoughts.</p><p>They may have absolutely nothing to do with each other.</p><p>One day it might be automation.</p><p>The next, football.</p><p>Then parenting.</p><p>Then business.</p><p>Then a question about the universe that has no practical value whatsoever.</p><p>There is no grand content strategy behind that.</p><p>The only common thread is probably:</p></div>
    <blockquote className="story-reveal">“Hmm... why?”</blockquote>
    <div className="story-reveal"><p>And once that question appears, I tend to follow it further than necessary.</p><p>AI just makes it much easier to keep going.</p><p>I still care about saving time.</p><p>That part hasn't changed.</p><p>I am a father, and every hour I don't waste doing something unnecessarily is an hour I can spend somewhere else.</p><p>Sometimes with work.</p><p>Sometimes building something new.</p><p>Sometimes with my daughter.</p><p>And sometimes wasting that recovered hour investigating a completely different question that nobody asked me to investigate. 😑</p><p>Which, admittedly, slightly defeats the original purpose.</p><p>But I think I'm okay with that.</p><p className="story-final">Curious Human · AI Capable</p><p>That probably explains this place better than anything else.</p></div>
  </>
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main className="story-page"><section className="editorial-hero story-hero"><p className="eyebrow">{isThai ? 'เกี่ยวกับผม' : 'About me'}</p><h1 className="editorial-hero-title">{isThai ? <><span>เรื่องของผม</span><span className="hero-subline">มันเริ่มจากคำถาม</span></> : <><span>My Story</span><span className="hero-subline">It started with a question.</span></>}</h1><p className="story-intro editorial-hero-description">{isThai ? 'จริง ๆ ก็...หลายคำถามแหละ' : 'Actually, a lot of questions.'}</p></section><section className="story-content"><article className="story-body">{body}</article><a className="quiet-link" href="/">← {isThai ? 'กลับหน้าหลัก' : 'Back to home'}</a></section></main><footer><a className="wordmark" href="/">MeWithAI<span>.store</span></a><p>{isThai ? 'มนุษย์ช่างสงสัย · ใช้ AI เป็น' : 'Curious Human · AI Capable'}</p><p>© 2026 E-KA San</p></footer></>
}

function BuildPage({ language, setLanguage, cartQuantity }) {
  const t = copy[language]
  useEffect(() => {
    document.documentElement.lang = language
    document.title = language === 'th' ? 'สิ่งที่ผมสร้าง — MeWithAI' : 'What I Build — MeWithAI'
  }, [language])
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main><BuildOverview t={t} animateOnEnter={false} /></main><footer><a className="wordmark" href="/">MeWithAI<span>.store</span></a><p>{t.footer}</p><p>© 2026 E-KA San</p></footer></>
}

function App() {
  const [language, setLanguageState] = useState(() => localStorage.getItem('mewithai-language') === 'en' ? 'en' : 'th')
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('mewithai-cart') || '{"quantity":0}'))
  const [bookCover, setBookCover] = useState('front')
  const [route, setRoute] = useState(getCurrentRoute)
  const setLanguage = (nextLanguage) => {
    const locale = nextLanguage === 'th' ? 'th' : 'en'
    localStorage.setItem('mewithai-language', locale)
    setLanguageState(locale)
  }
  const t = copy[language]
  const path = window.location.pathname.replace(/\/$/, '')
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
    document.addEventListener('click', handleContactNavigation)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      document.removeEventListener('click', handleContactNavigation)
    }
  }, [])
  useEffect(() => {
    if (window.location.pathname === '/' && window.location.hash === '#contact') return scrollToContactWhenReady()
  }, [route])
  useEffect(() => { localStorage.setItem('mewithai-cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { document.documentElement.lang = language }, [language])
  useEffect(() => { if (path === '') { document.documentElement.lang = language; document.title = language === 'th' ? 'MeWithAI — สิ่งที่ผมสร้างร่วมกับ AI' : 'MeWithAI — Things I build with AI' } }, [language, path])
  if (idea) return <ArticlePage idea={idea} language={language} setLanguage={setLanguage} />
  if (path === '/build') return <BuildPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/thoughts') return <IdeasPage language={language} setLanguage={setLanguage} />
  if (path === '/story') return <StoryPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/store/ai-digital-partner-2026/ebook') return <EbookPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} addToCart={() => setCart({ product: 'ebook', quantity: 1 })} />
  if (path === '/store/ai-digital-partner-2026/preview') return <BookPreviewPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/store') return <StorePage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/quote') return <QuotePage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} />
  if (path === '/book') return <BookPage language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} addToCart={() => setCart({ product: 'hardcopy', quantity: cart.product === 'hardcopy' ? Math.max(1, cart.quantity + 1) : 1 })} />
  if (path === '/cart') return <CartPage language={language} setLanguage={setLanguage} cart={cart} setCart={setCart} />
  if (path === '/checkout') return <CheckoutPage language={language} setLanguage={setLanguage} cart={cart} setCart={setCart} />
  if (path === '/admin') return <AdminPage language={language} setLanguage={setLanguage} />
  if (path === '/ai-team') return <SimulationPage />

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
    <footer><a className="wordmark" href="#top">MeWithAI<span>.store</span></a><p>{t.footer}</p><p>© 2026 E-KA San</p></footer>
  </>
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
