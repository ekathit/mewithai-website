import { useInitialSection } from './useInitialSection'
import { ProjectCTA } from './ProjectCTA'
import { SiteFooter } from './SiteFooter'
import { lazy, Suspense, useEffect, useState } from 'react'
import { localTheme } from './home-theme.mjs'
import { homeOfferings, homeServiceCards } from './home-offerings.mjs'
import { RapeeCharacter } from './RapeeCharacter'
import { HeroOrbitTrails } from './HeroOrbitTrails'
import { ServiceOverviewCard } from './ServiceOverviewCard'
import { currentBook as book } from '../../../shared/book-catalog.mjs'
import { Arrow, SiteHeader } from './SiteHeader'
import { publishedProjects } from '../portfolio/portfolio-data.mjs'
import './home-landing.css'
import './home-tech.css'
import './home-service-portraits.css'

const MobileSolutions = lazy(() => import('../solutions/SolutionsPage').then(module => ({default:module.SolutionsPage})))

const featuredProjects = publishedProjects().filter(project => ['prothai', 'ioi'].includes(project.id))

function OfferingIcon({ kind }) {
 const paths = {
  website:<><rect x="3" y="5" width="26" height="22" rx="3" /><path d="M3 12h26M8 8h1m3 0h1m0 9-4 3 4 3m7-6 4 3-4 3" /></>,
  automation:<><rect x="3" y="3" width="9" height="9" rx="2" /><rect x="20" y="20" width="9" height="9" rx="2" /><path d="M12 7h9a4 4 0 0 1 4 4v9M20 25h-9a4 4 0 0 1-4-4v-9m15 5 3 3 3-3" /></>,
  book:<><path d="M16 7C11 3 6 3 3 5v23c5-2 9-1 13 2 4-3 8-4 13-2V5c-3-2-8-2-13 2Zm0 0v23M7 10l5 2m8 0 5-2" /></>,
  video:<><rect x="3" y="10" width="26" height="20" rx="3" /><path d="M3 10V5l26-3v8M8 4l5 6m4-7 5 7m-9 7 7 4-7 4Z" /></>,
  crm:<path d="m16 3 13 7-13 7L3 10l13-7ZM3 17l13 7 13-7M3 24l13 7 13-7" />,
 }
 return <svg viewBox="0 0 32 34" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>
}
export function HomeLanding({ language, setLanguage, mobile = false, initialSection }) {
 const th = language === 'th'
 useInitialSection('.sol-main', mobile && initialSection==='solutions')
 const previewTheme = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('theme-preview') : null
 const forcedTheme = ['day','night'].includes(previewTheme) ? previewTheme : null
 const [theme,setTheme] = useState(() => forcedTheme || localTheme())
 useEffect(() => {
  const oldTitle = document.title
  document.title = initialSection==='solutions' ? (th?'บริการและโซลูชัน — MeWithAI':'Solutions — MeWithAI') : 'MeWithAI — Websites, Business Systems & AI Automation'
  document.body.dataset.landing = 'true'
  const timer = forcedTheme ? null : setInterval(() => setTheme(localTheme()),30000)
  return () => { clearInterval(timer); delete document.body.dataset.landing; document.title = oldTitle }
 },[forcedTheme,initialSection,th])
 return <div className="mwa-home mwa-landing-tech" data-theme={theme}>
  <a className="mwa-skip" href="#mwa-main">{th ? 'ข้ามไปเนื้อหา' : 'Skip to content'}</a>
  <SiteHeader language={language} setLanguage={setLanguage} active={initialSection==='solutions'?'Solutions':'Home'} />
  <main id="mwa-main">
   <section className="mwa-hero" aria-labelledby="mwa-hero-title">
    <div className="mwa-atmosphere" aria-hidden="true"><img className="mwa-tech-background" src="/landing/digital-globe.webp" srcSet="/landing/digital-globe-small.webp 1086w, /landing/digital-globe.webp 2172w" sizes="100vw" width="2172" height="724" alt="" /><div className="mwa-tech-shade" /><HeroOrbitTrails /></div>
    <div className="mwa-hero-inner">
     <div className="mwa-intro"><p className="mwa-eyebrow">AI × Business × Automation</p>
      <h1 id="mwa-hero-title">{th ? <>รับพัฒนาเว็บไซต์ ระบบธุรกิจ<br className="mwa-title-break" /> และ <span className="mwa-energy-target">AI Automation</span></> : <>Website Development,<br className="mwa-title-break" /> Business Systems & <span className="mwa-energy-target">AI Automation</span></>}</h1>
      <p className="mwa-description">{th ? 'ออกแบบและพัฒนาระบบตามการทำงานจริงของคุณ ตั้งแต่เว็บไซต์ CRM ไปจนถึง AI ที่ช่วยลดงานซ้ำและจัดการเอกสาร' : 'Systems designed around the way you work — from websites and CRM to AI that helps reduce repetitive work and process documents.'}</p>
      <div className="mwa-hero-actions"><a className="mwa-contact" href="/quote">{th ? 'ปรึกษาโปรเจกต์ของคุณ' : 'Discuss Your Project'}<Arrow /></a><a className="mwa-solutions-cta" href={mobile?'#solutions-main':'/solutions'}>{th ? 'ดูบริการทั้งหมด' : 'Explore Our Solutions'}<Arrow /></a></div>
      <ul className="mwa-service-tags" aria-label={th ? 'บริการหลัก' : 'Our services'}>{homeOfferings.map(service => <li key={service.id}><OfferingIcon kind={service.icon} /><span>{service.title[language]}</span></li>)}</ul>
     </div>
     <div className="mwa-character-area"><RapeeCharacter language={language} /></div>
    </div>
   </section>
   {mobile ? <Suspense fallback={<section id="solutions-main" aria-busy="true" style={initialSection==='solutions'?{minHeight:'calc(100svh - 68px)'}:undefined}>{th?'กำลังโหลดบริการ…':'Loading solutions…'}</section>}><MobileSolutions language={language} embedded animated={initialSection==='solutions'} /></Suspense> : <>
   <section className="mwa-offerings" id="mwa-solutions" aria-labelledby="mwa-solutions-title"><header><div><p className="mwa-eyebrow">{th ? 'เราทำอะไรได้บ้าง' : 'WHAT WE DO'}</p><h2 id="mwa-solutions-title">{th ? 'บริการและโซลูชันของเรา' : 'Solutions We Provide'}</h2></div><p>{th ? 'บริการและโซลูชันเพื่อยกระดับธุรกิจของคุณ' : 'Practical digital solutions for your business.'}</p></header>
    <div className="mwa-offering-grid">{homeServiceCards.map(service => <ServiceOverviewCard key={service.id} service={service} language={language} />)}</div>
   </section>
   <section className="mwa-home-work" aria-labelledby="mwa-work-title">
    <header className="mwa-home-work-heading"><div><p className="mwa-eyebrow">{th ? 'จากโจทย์ธุรกิจ สู่เว็บไซต์จริง' : 'FROM BUSINESS BRIEF TO LIVE WEBSITE'}</p><h2 id="mwa-work-title">{th ? 'ตัวอย่างงานที่ส่งมอบแล้ว' : 'Selected Delivered Work'}</h2></div><a href="/works">{th ? 'ดูผลงานทั้งหมด' : 'View all projects'}<Arrow /></a></header>
    <div className="mwa-home-projects">{featuredProjects.map(project => <article className="mwa-home-project" key={project.id} aria-labelledby={`mwa-work-${project.id}`}>
     <figure><a href={`/works#${project.id}`} aria-label={`${th ? 'ดูรายละเอียดผลงาน' : 'View project details'} — ${project.title}`}><img src={project.image} width="1280" height="720" loading="lazy" decoding="async" alt={project.imageAlt[language]} /></a><figcaption>{project.caption[language]}</figcaption></figure>
     <div className="mwa-home-project-copy"><p className="mwa-home-project-status"><span aria-hidden="true" />{th ? 'เว็บไซต์เผยแพร่แล้ว' : 'Published website'}</p><h3 id={`mwa-work-${project.id}`}>{project.title}</h3><dl><div><dt>{th ? 'โจทย์ของงาน' : 'The brief'}</dt><dd>{project.shortDescription[language]}</dd></div><div><dt>{th ? 'สิ่งที่ส่งมอบ' : 'What we delivered'}</dt><dd><ul>{project.features[language].map(feature => <li key={feature}>{feature}</li>)}</ul></dd></div></dl><a className="mwa-home-project-link" href={project.websiteUrl} target="_blank" rel="noreferrer">{th ? 'เยี่ยมชมเว็บไซต์' : 'Visit website'}<Arrow /><span className="mwa-sr-only">{th ? 'เปิดแท็บใหม่' : 'opens a new tab'}</span></a></div>
    </article>)}</div>
   </section>
   <section className="mwa-secondary-offerings" aria-label={th ? 'หนังสือและผลงาน' : 'Books and portfolio'}>
    <a className="mwa-secondary-card mwa-secondary-book" href="/book"><div className="mwa-secondary-copy"><OfferingIcon kind="book" /><h2>{th ? 'ร้านหนังสือ' : 'Book Store'}</h2><p>{th ? 'หนังสือ MewithAI — ชีวิตและการทำงานร่วมกับ AI' : 'MewithAI — a Thai-language book about living and working with AI.'}</p><span>{th ? 'สำรวจหนังสือ' : 'Explore the book'}<Arrow /></span></div><img src={book.coverSmall} width="320" height="453" loading="lazy" alt={th ? 'ปกหนังสือ MewithAI' : 'MewithAI book cover'} /></a>
    <a className="mwa-secondary-card mwa-secondary-video" href="/works#videos"><div className="mwa-secondary-copy"><OfferingIcon kind="video" /><h2>{th ? 'วิดีโอและผลงาน' : 'Video & Portfolio'}</h2><p>{th ? 'ดูผลงานของเรา · วิดีโอแนะนำบริษัทอยู่ระหว่างจัดเตรียม' : 'Explore our work. The company introduction video is in preparation.'}</p><span>{th ? 'ดูผลงาน' : 'View our work'}<Arrow /></span></div><div className="mwa-video-symbol" aria-hidden="true"><OfferingIcon kind="video" /></div></a>
   </section>
   <ProjectCTA language={language} />
   </>}
  </main>
  <SiteFooter home language={language} />
 </div>
}
