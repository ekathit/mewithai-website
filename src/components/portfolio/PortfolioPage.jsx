import { ProjectCTA } from '../landing/ProjectCTA'
import { SiteFooter } from '../landing/SiteFooter'
import { useEffect, useRef, useState } from 'react'
import { Arrow, SiteHeader } from '../landing/SiteHeader'
import { publishedProjects, statusLabels } from './portfolio-data.mjs'
import { currentBook as book } from '../../../shared/book-catalog.mjs'
import './portfolio.css'
import { ReiCharacter } from './ReiCharacter'
import { PortfolioOrbitTrails } from './PortfolioOrbitTrails'
import { useInitialSection } from '../landing/useInitialSection'

function ProjectPreview({ project, language }) {
  const [failed, setFailed] = useState(false)
  const [selected, setSelected] = useState(0)
  const preview = project.gallery?.[selected] ?? project
  const th = language === 'th'
  return <figure className="pf-figure">
    {preview.image && !failed ? <a className="pf-image-link" href={preview.image} target="_blank" rel="noreferrer" aria-label={`${th ? 'เปิดภาพขนาดเต็ม' : 'Open full-size preview'} — ${project.title}`}>
      <img src={preview.image} width={preview.imageSize?.[0] ?? 1280} height={preview.imageSize?.[1] ?? 720} alt={preview.imageAlt[language]} loading={project.displayOrder === 1 ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />
    </a> : <div className="pf-pending"><svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="8" y="5" width="32" height="38" rx="4" /><path d="M16 15h16M16 23h16M16 31h8" /></svg><span>{th ? 'รอภาพตัวอย่างที่ตรวจสอบแล้ว' : 'Verified preview pending'}</span><small>{project.title}</small></div>}
    <figcaption aria-live={project.gallery ? 'polite' : undefined}>{preview.image && !failed ? preview.caption[language] : (th ? 'ยังไม่แสดงภาพตัวอย่างของระบบ' : 'An application preview is not yet displayed.')}</figcaption>
    {project.gallery && <div className="pf-preview-options" role="group" aria-label={th ? 'เลือกภาพหน้าจอ MeWithAI App' : 'Choose a MeWithAI App screenshot'}>{project.gallery.map((item, index) => <button type="button" key={item.image} aria-pressed={selected === index} onClick={() => { setSelected(index); setFailed(false) }}><img src={item.image} width={item.imageSize[0]} height={item.imageSize[1]} loading="lazy" alt="" /><span>{item.label[language]}</span></button>)}</div>}
  </figure>
}

function ProjectCopy({ project, language, index, compact = false, nested = false }) {
  const th = language === 'th'
  const Heading = compact || nested ? 'h3' : 'h2'
  return <div className="pf-project-copy">
    {!compact && <p className="pf-category"><span>{String(index + 1).padStart(2, '0')}</span>{project.category}</p>}
    <Heading id={`title-${project.id}`}>{project.title}</Heading>
    {compact && project.id !== 'mewithai' && <p className="pf-website-domain">{new URL(project.websiteUrl).hostname.replace(/^www\./, '')}</p>}
    <span className={`pf-status pf-status-${project.status}`}><i />{statusLabels[project.status][language]}</span>
    <p className="pf-description">{project.shortDescription[language]}</p>
    <ul className="pf-features">{project.features[language].map(feature => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul>
    <p className="pf-scope">{project.scope[language]}</p>
    {project.detailUrl && <a className="pf-project-link" href={project.detailUrl}>{th ? 'ดูรายละเอียด' : 'View Details'}<Arrow /></a>}
    {project.websiteUrl && <a className="pf-project-link" href={project.websiteUrl} {...(project.websiteUrl.startsWith('https:') ? { target: '_blank', rel: 'noreferrer' } : {})}>{project.id === 'mewithai' ? (th ? 'ดูเว็บไซต์' : 'View website') : (th ? 'เยี่ยมชมเว็บไซต์' : 'Visit website')}<Arrow />{project.websiteUrl.startsWith('https:') && <span className="mwa-sr-only">{th ? 'เปิดแท็บใหม่' : 'opens a new tab'}</span>}</a>}
  </div>
}

export function PortfolioPage({ language, setLanguage }) {
  const th = language === 'th'
  const root = useRef(null)
  const catalog = publishedProjects()
  const websites = ['prothai', 'ioi', 'mewithai'].map(id => catalog.find(project => project.id === id)).filter(Boolean)
  const privateProjects = catalog.filter(project => project.group === 'private-intelligence')
  const boringProjects = catalog.filter(project => project.group === 'boring-things')
  const crmProjects = catalog.filter(project => project.group === 'crm-support')
  const individualProjects = catalog.filter(project => !websites.includes(project) && !privateProjects.includes(project) && !boringProjects.includes(project) && !crmProjects.includes(project))
  const projectCount = 2 + privateProjects.length + individualProjects.length
  const section = window.location.hash
  useInitialSection(section, ['#videos', '#mackchain'].includes(section) || individualProjects.some(project => section === `#${project.id}`))
  useEffect(() => {
    const landing = document.body.dataset.landing
    document.body.dataset.landing = 'true'
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        if (!motion.matches) entry.target.classList.add('pf-enter')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12 }) : null
    root.current?.querySelectorAll('.pf-project').forEach(node => observer?.observe(node))
    return () => {
      observer?.disconnect()
      if (landing === undefined) delete document.body.dataset.landing
      else document.body.dataset.landing = landing
    }
  }, [])
  return <div ref={root} className="mwa-home mwa-portfolio">
    <a className="mwa-skip" href="#portfolio-main">{th ? 'ข้ามไปยังผลงาน' : 'Skip to projects'}</a>
    <SiteHeader language={language} setLanguage={setLanguage} active="Portfolio" showProjectCTA={false} />
    <main id="portfolio-main">
      <section className="pf-hero" aria-labelledby="pf-title"><img className="pf-hero-globe" src="/landing/digital-globe.webp" srcSet="/landing/digital-globe-small.webp 1086w, /landing/digital-globe.webp 2172w" sizes="(max-width:700px) 100vw, 68vw" width="2172" height="724" alt="" aria-hidden="true" /><PortfolioOrbitTrails language={language} /><div className="pf-hero-inner">
        <p className="pf-eyebrow">PORTFOLIO <span /></p>
        <h1 id="pf-title">{th ? <b className="pf-title-thai">ผลงานของเรา</b> : 'Our Work'}<span className="pf-energy-target">{th ? 'Our Work' : 'Built with purpose.'}</span></h1>
        <p className="pf-intro">{th ? 'ตัวอย่างโครงการและโซลูชันที่เราพัฒนา เพื่อช่วยให้การทำงานเป็นระบบ ลดงานซ้ำ และเพิ่มประสิทธิภาพในการดำเนินธุรกิจ' : 'Projects and solutions we develop to bring structure to everyday work, reduce repetition and support better business operations.'}</p>
        <nav className="pf-quicklinks" aria-label={th ? 'เลือกหมวดผลงาน' : 'Browse project categories'}>
          <a href="#websites">{th ? 'เว็บไซต์' : 'Websites'}</a>
          <a href="#boring-things">Boring Things</a>
          <a href="#private-intelligence">MeWithAI App</a>
          <a href="#crm-support">CRM Support</a>
          {individualProjects.map(project => <a key={project.id} href={`#${project.id}`}>{project.title}</a>)}
          <a href="#videos">{th ? 'วิดีโอ' : 'Video'}</a>
          <a href="#books">{th ? 'หนังสือและองค์ความรู้' : 'Books & Knowledge'}</a>
        </nav>
      </div><ReiCharacter language={language}/><div className="pf-hero-art" aria-hidden="true"><i /><i /><i /><span /></div></section>
      <div className="pf-showcase">
        <section className="pf-websites" id="websites" aria-labelledby="pf-websites-title">
          <header className="pf-websites-heading"><p className="pf-category"><span>01</span>WEBSITE DESIGN & DEVELOPMENT</p><h2 id="pf-websites-title">{th ? 'เว็บไซต์' : 'Websites'}</h2><p>{th ? 'รวมผลงานเว็บไซต์ของเรา' : 'Our website projects, together in one place.'}</p></header>
          <div className="pf-website-grid">{websites.map(project => <article className="pf-website-card" key={project.id} id={project.id} aria-labelledby={`title-${project.id}`}>
            <ProjectPreview project={project} language={language} />
            <ProjectCopy project={project} language={language} compact />
          </article>)}</div>
        </section>
        <section className="pf-private-intelligence" id="boring-things" aria-labelledby="pf-boring-title">
          <header className="pf-private-heading"><p className="pf-category"><span>02</span>PRIVATE INTELLIGENCE</p><h2 id="pf-boring-title">Boring Things</h2><p>{th ? 'การรอคอยโอกาสเป็นเรื่องน่าเบื่อ ผมเลยสร้างเครื่องมือช่วยติดตามโครงการที่อาจเกิดขึ้นในอนาคต เพื่อให้กลับมาดูความคืบหน้าได้โดยไม่ต้องเริ่มค้นหาใหม่ทุกครั้ง' : 'Waiting for opportunities can be boring. I built tools to follow projects that may take shape in the future, so I can revisit their progress without starting the search from scratch.'}</p></header>
          <article className="pf-boring-case" aria-labelledby="pf-boring-title">
            <div className="pf-boring-summary">
              <p className="pf-description">{th ? 'Boring Building และ Boring Boiler เป็นเครื่องมือ Private Intelligence ที่ใช้แนวคิดเดียวกัน: รวบรวมสัญญาณ คัดกรองข้อมูล และติดตามโครงการในพื้นที่ส่วนตัว เพื่อให้ผมกลับมาทบทวนและตัดสินใจได้เมื่อโอกาสเริ่มชัดเจนขึ้น' : 'Boring Building and Boring Boiler share one Private Intelligence approach: collect signals, review the evidence and follow projects in a private workspace, so I can revisit them and make decisions as opportunities become clearer.'}</p>
              <ul className="pf-features">{(th ? ['รวบรวมสัญญาณและแหล่งข้อมูล', 'คัดกรองโครงการที่เกี่ยวข้อง', 'ติดตามความคืบหน้าและบันทึกการทำงาน'] : ['Collect signals and sources', 'Screen relevant projects', 'Track progress and follow-up notes']).map(feature => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul>
            </div>
            <div className="pf-boring-examples">{boringProjects.map(project => <section className="pf-boring-example" key={project.id} id={project.id} aria-labelledby={`title-${project.id}`}>
              <div className="pf-boring-heading"><h3 id={`title-${project.id}`}>{project.title}</h3></div>
              <p className="pf-boring-purpose">{project.id === 'boring-building' ? (th ? 'ติดตามโอกาสงานก่อสร้างภาครัฐ' : 'Follow public construction opportunities') : (th ? 'ติดตามโครงการอุตสาหกรรม' : 'Follow industrial projects')}</p>
              <ProjectPreview project={project} language={language} />
            </section>)}</div>
          </article>
        </section>
        <section className="pf-private-intelligence" id="private-intelligence" aria-labelledby="title-mewithai-app">
          {privateProjects.map((project,index) => <article className={`pf-project${project.image ? '' : ' pf-project-pending'}`} key={project.id} id={project.id} aria-labelledby={`title-${project.id}`}>
            <ProjectCopy project={project} language={language} index={index + 2} />
            {project.image && <ProjectPreview project={project} language={language} />}
          </article>)}
        </section>
        <section className="pf-crm-support" id="crm-support" aria-labelledby="pf-crm-title">
          <header className="pf-private-heading"><p className="pf-category"><span>{String(privateProjects.length + 3).padStart(2, '0')}</span>SALES & CUSTOMER OPERATIONS</p><h2 id="pf-crm-title">CRM Support</h2><p>{th ? 'เครื่องมือสนับสนุนงานขายและการดูแลลูกค้า ตั้งแต่เตรียมราคา ไปจนถึงติดตามงานและโครงการ' : 'Tools that support sales and customer operations, from preparing quotations to following up on work and projects.'}</p><span className="pf-status pf-status-development"><i />{statusLabels.development[language]}</span></header>
          <div className="pf-crm-tools">{crmProjects.map(project => <article className="pf-crm-tool" key={project.id} id={project.id} aria-labelledby={`title-${project.id}`}>
            <p className="pf-eyebrow">{project.id === 'quickquote' ? (th ? 'เตรียมราคาและตรวจทาน' : 'PRICING & REVIEW') : (th ? 'ดูแลลูกค้าและติดตามงาน' : 'CUSTOMERS & PROJECTS')}</p>
            <h3 id={`title-${project.id}`}>{project.title}</h3>
            <p className="pf-description">{project.shortDescription[language]}</p>
            <ul className="pf-features">{project.features[language].map(feature => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul>
          </article>)}</div>
        </section>
        {individualProjects.map((project, index) => <article className={`pf-project${project.image ? '' : ' pf-project-pending'}`} key={project.id} id={project.id} aria-labelledby={`title-${project.id}`}>
        {project.image && <ProjectPreview project={project} language={language} />}
        <ProjectCopy project={project} language={language} index={privateProjects.length + index + 3} />
      </article>)}
        <section className="pf-videos" id="videos" aria-labelledby="pf-videos-title">
          <header className="pf-websites-heading"><p className="pf-category"><span>{String(projectCount + 2).padStart(2, '0')}</span>VIDEO SAMPLES</p><h2 id="pf-videos-title">{th ? 'วิดีโอ' : 'Video'}</h2><p>{th ? 'ตัวอย่างผลงานวิดีโอ' : 'Sample video work.'}</p></header>
          <div className="pf-video-grid">
          <article className="pf-video-project pf-qed" id="qed-2056" aria-labelledby="pf-qed-title">
            <figure className="pf-qed-film">
              <a className="pf-qed-stills" href="https://www.tiktok.com/@qed.me" target="_blank" rel="noopener noreferrer" aria-label={th ? 'ดูซีรีส์ 2056 ของ QED me บน TikTok — เปิดแท็บใหม่' : 'Watch the 2056 series by QED me on TikTok — opens a new tab'}>
                <img src="/portfolio/qed-2056/natee-chip.jpg" width="360" height="520" loading="lazy" decoding="async" alt={th ? 'นทีกับชิปเอไอในสมอง ภาพสไตล์ Paper Cutout' : 'Natee and his neural AI implant in paper cutout style'} />
                <img src="/portfolio/qed-2056/piano-hands.jpg" width="360" height="520" loading="lazy" decoding="async" alt={th ? 'นิ้วมือของนทีบนคีย์เปียโน' : "Natee’s hands on the piano keys"} />
                <img src="/portfolio/qed-2056/natee-rin.jpg" width="360" height="520" loading="lazy" decoding="async" alt={th ? 'นทีกับรินกำลังฟังเพลงที่บ้าน' : 'Natee and Rin listening to music at home'} />
              </a>
              <figcaption>{th ? 'ภาพจากซีรีส์ · Paper Cutout · เสียงพากย์ภาษาไทย' : 'Stills from the series · Paper cutout · Thai narration'}</figcaption>
            </figure>
            <div className="pf-project-copy">
              <h3 id="pf-qed-title">2056 — The Last Human Thought</h3>
              <p className="pf-description">{th ? 'ความคิดสุดท้ายของมนุษย์ — ซีรีส์เรื่องแต่งไซไฟจิตวิทยา 5 ตอน โดย QED me เมื่อชิปเอไอมีคำตอบให้ทุกเรื่อง ความคิดที่เกิดขึ้นในหัว…ยังเป็นของเราอยู่ไหม?' : 'A five-part psychological sci-fi story by QED me. When a neural AI implant has every answer, are the thoughts in our heads still our own?'}</p>
              <a className="pf-project-link" href="https://www.tiktok.com/@qed.me" target="_blank" rel="noopener noreferrer">{th ? 'ดูซีรีส์บน TikTok · QED me' : 'Watch on TikTok · QED me'}<Arrow /><span className="mwa-sr-only">{th ? 'เปิดแท็บใหม่' : 'opens a new tab'}</span></a>
            </div>
          </article>
          <article className="pf-video-project pf-mackchain" id="mackchain" aria-labelledby="pf-video-title">
            <figure className="pf-mackchain-film">
              <video controls playsInline preload="none" width="1920" height="1080"
                poster="https://media.mewithai.store/mackchain/2026-12/poster-20261211.jpg"
                aria-label={th ? 'วิดีโอแนะนำ Mackchain' : 'Mackchain company film'}
                aria-describedby="pf-mackchain-caption">
                <source src="https://media.mewithai.store/mackchain/2026-12/company-film-v4-web.mp4" type="video/mp4" />
                <a href="https://media.mewithai.store/mackchain/2026-12/company-film-v4-web.mp4">{th ? 'เปิดวิดีโอ Mackchain' : 'Open the Mackchain film'}</a>
              </video>
              <figcaption id="pf-mackchain-caption">{th ? '1:56 นาที · เสียงบรรยายภาษาอังกฤษ · คำบรรยายไทยในวิดีโอ' : '1:56 · English narration · Thai subtitles included'}</figcaption>
            </figure>
            <div className="pf-project-copy">
              <h3 id="pf-video-title">Mackchain</h3>
              <p className="pf-description">{th ? 'วิดีโอแนะนำ Mackchain เทคโนโลยีจากออสเตรเลีย สำหรับอุตสาหกรรมชีวมวลปาล์ม ซีเมนต์ และน้ำตาล' : 'A company film for Mackchain: Australian technologies for palm biomass, cement and sugar.'}</p>
            </div>
          </article>
          </div>
        </section>
        <section className="pf-publications" id="books" aria-labelledby="pf-books-title">
          <header className="pf-websites-heading"><p className="pf-category"><span>{String(projectCount + 3).padStart(2, '0')}</span>BOOKS & KNOWLEDGE</p><h2 id="pf-books-title">{th ? 'หนังสือและองค์ความรู้' : 'Books & Knowledge'}</h2></header>
          <article className="pf-book-project" aria-labelledby="pf-book-title">
            <a className="pf-book-preview" href="/book" aria-label={`${th ? 'ดูหนังสือ' : 'View book'} — ${book.title}`}><img src={book.cover} srcSet={`${book.coverSmall} 320w, ${book.cover} 640w`} sizes="(max-width:700px) 200px, 240px" width="640" height="907" alt={`${book.title} — ${book.subtitle}`} loading="lazy" decoding="async" /></a>
            <div className="pf-project-copy"><p className="pf-eyebrow">E-BOOK / PDF</p><h3 id="pf-book-title">{book.title}</h3><p className="pf-book-subtitle">{th ? book.subtitle : 'Me and (what might be) another me.'}</p><p className="pf-description">{th ? 'เรื่องเล่าของคนทำงานที่กลับไปคุยกับ AI ทุกวัน ตั้งแต่วิธีให้บริบท การใช้ AI ใน workflow ไปจนถึงการตรวจคำตอบและความรับผิดชอบของมนุษย์' : 'An ongoing conversation with AI in everyday working life: clear context, practical workflows, checking responses and human responsibility.'}</p><p className="pf-book-meta">{book.author} <span>·</span> {book.pages} {th ? 'หน้า · ภาษาไทย' : 'pages · Thai language'}</p><div className="pf-book-links"><a className="pf-project-link" href="/book">{th ? 'ดูหนังสือ' : 'View book'}<Arrow /></a><a className="pf-project-link" href={book.previewUrl}>{th ? 'อ่านฟรีจนจบบทที่ 1' : 'Read Chapter 1 for free'}<Arrow /></a></div></div>
          </article>
        </section>
      </div>
      <ProjectCTA language={language} titleId="pf-cta-title" />
    </main>
    <SiteFooter />
  </div>
}
