import { useInitialSection } from '../landing/useInitialSection'
import { ContactOverview } from '../contact/ContactOverview'
import { SiteFooter } from '../landing/SiteFooter'
import { useEffect, useRef, useState } from 'react'
import { Arrow, SiteHeader } from '../landing/SiteHeader'
import { TeamSpotlight } from './TeamSpotlight'
import { TeamEnsemble } from './TeamEnsemble'
import { aboutView, companyCopy as copy } from './about-content.mjs'
import './about.css'

function AboutIcon({ kind }) {
  return <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{kind === 'team' ? <><circle cx="20" cy="12" r="6" /><path d="M8 34v-4a12 12 0 0 1 24 0v4H8ZM8 9a5 5 0 0 0 0 10M32 9a5 5 0 0 1 0 10M5 23a9 9 0 0 0-3 7v4h3m30-11a9 9 0 0 1 3 7v4h-3" /></> : kind === 'contact' ? <path d="M8 7h24a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H19l-9 7v-7H8a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4Z" /> : <path d="m20 4 17 9-17 9L3 13 20 4ZM3 21l17 9 17-9M3 29l17 9 17-9" />}</svg>
}
export function AboutPage({ language, setLanguage, initialSection }) {
  const contactEntry=initialSection==='contact' && location.pathname==='/contact', OverviewHeading=contactEntry?'h2':'h1'
  useInitialSection('#mobile-contact',contactEntry)
  const th = language === 'th'
  const [view, setView] = useState(() => aboutView(location.search))
  const heading = useRef(null)
  const navigated = useRef(false)
  useEffect(() => {
    const previousTitle = document.title, previousLanding = document.body.dataset.landing
    document.body.dataset.landing = 'true'
    const sync = () => { navigated.current = true; setView(aboutView(location.search)) }
    window.addEventListener('popstate', sync)
    return () => { window.removeEventListener('popstate', sync); document.title = previousTitle; if (previousLanding === undefined) delete document.body.dataset.landing; else document.body.dataset.landing = previousLanding }
  }, [])
  useEffect(() => {
    document.title = `${view === 'team' ? 'Our Team' : contactEntry ? (th?'ติดต่อเรา':'Contact Us') : 'About Us'} — MeWithAI`
    if (navigated.current) { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }) }
  }, [view, contactEntry, th])
  const navigate = (event, next) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    history.pushState({}, '', next === 'team' ? '/about-us?view=team' : '/about-us')
    navigated.current = true
    setView(next)
  }
  return <div className={`mwa-home mwa-about${view === 'overview' ? ' ab-tech-overview' : ' ab-tech-team'}`}>
    <a className="mwa-skip" href={contactEntry?'#mobile-contact':'#about-main'}>{th ? 'ข้ามไปยังเนื้อหา' : 'Skip to content'}</a>
    <SiteHeader language={language} setLanguage={setLanguage} active={contactEntry?'Contact':'About Us'} showProjectCTA={view === 'team'} />
    {contactEntry && <h1 className="mwa-sr-only">{th?'ติดต่อเรา':'Contact Us'}</h1>}
    <main id="about-main" className={view === 'team' ? 'ab-main ab-team-view' : 'ab-main'}>
      {view === 'overview' ? <>
        <section className="ab-panel" aria-labelledby="ab-title">
        <div className="ab-introduction"><p className="ab-eyebrow">ABOUT US <span /></p><OverviewHeading className="ab-overview-title" ref={heading} tabIndex="-1" id="ab-title">MeWithAI</OverviewHeading><p className="ab-subtitle">{copy.subtitle}</p><div className="ab-rule" /><p className="ab-lead">{copy.introduction[language]}</p><p className="ab-supporting">{copy.supporting[language]}</p></div>
        <TeamEnsemble language={language} />
        <div className="ab-company"><section className="ab-who"><AboutIcon kind="team" /><div>
          <h2>{th ? 'เราคือใคร' : 'Who we are'}</h2>
          <p><strong>{copy.whoLead[language]}</strong></p>
          <p>{copy.who[language]}</p>
          <p>{copy.whoSupporting[language]}</p>
          <p><strong>{copy.whoClosing[language]}</strong></p>
        </div></section><section className="ab-services"><AboutIcon kind="services" /><div><h2>{th ? 'เราทำอะไรได้บ้าง' : 'What we do'}</h2><ul>{copy.services[language].map(service => <li key={service}>{service}</li>)}</ul><p className="ab-service-note">{copy.serviceNote[language]}</p></div></section></div>
        <div className="ab-actions"><a className="mwa-contact" href="/about-us?view=team" onClick={event => navigate(event, 'team')}><AboutIcon kind="team" /><span>{th ? 'รู้จักทีมทั้ง 10 คน' : 'Meet all 10 team members'}</span><Arrow /></a><a className="ab-secondary" href="/quote"><AboutIcon kind="contact" /><span>{th ? 'ติดต่อสอบถามโปรเจคที่อยากทำ' : 'Discuss your project'}</span><Arrow /></a></div>
      </section></> : <>
        <a href="/about-us" className="ab-back" onClick={event => navigate(event, 'overview')}><Arrow direction="left" />{th ? 'กลับไป About Us' : 'Back to About Us'}</a>
        <TeamSpotlight language={language} heading={heading} />
      </>}
    </main>
    {view==='overview' && <section id="mobile-contact" tabIndex="-1" className="mwa-home mwa-contact-page ab-mobile-contact" aria-label={th?'ติดต่อเรา':'Contact Us'}>
      <div className="ct-main ct-view-overview"><ContactOverview language={language} embedded /></div>
    </section>}
    <SiteFooter />
  </div>
}
