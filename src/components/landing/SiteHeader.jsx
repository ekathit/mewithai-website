import { useEffect, useRef, useState } from 'react'
import './home-landing.css'
const logo = '/brand/mewithai-logo.png'
const navigation = [['Home', '/'], ['Solutions', '/solutions'], ['Portfolio', '/works'], ['Insights', '/insights'], ['About Us', '/about-us'], ['Contact', '/contact']]
export function Arrow({ direction = 'right' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={`mwa-arrow mwa-arrow-${direction}`}><path d="M4 12h16m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
export function Brand({ hero = false }) {
  return <span className={`mwa-brand ${hero ? 'mwa-brand-hero' : ''}`}><img src={logo} alt="MeWithAI.store" width="324" height="174" /></span>
}
export function SiteHeader({ language, setLanguage, active = 'Home', showProjectCTA = active !== 'Home' }) {
  const th = language === 'th'
  const label = name => th ? ({Home:'หน้าหลัก',Solutions:'บริการ',Portfolio:'ผลงาน',Insights:'เรื่องเล่า','About Us':'เกี่ยวกับเรา',Contact:'ติดต่อเรา'}[name] || name) : name
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const menu = useRef(null)
  useEffect(() => {
    if (menuOpen) menu.current?.querySelector('a')?.focus()
    const onKey = event => {
      if (event.key === 'Escape' && menuOpen) { setMenuOpen(false); menuButton.current?.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])
  return (
    <header className="mwa-header">
      <a href="/" className="mwa-home-logo" aria-label="MeWithAI Home"><Brand /></a>
      <nav className="mwa-desktop-nav" aria-label={th ? 'เมนูหลัก' : 'Main navigation'}>{navigation.map(([name, href]) => <a key={name} href={href} aria-current={name === active ? 'page' : undefined}>{label(name)}</a>)}</nav>
      <div className="mwa-header-actions">
        <button className="mwa-language" onClick={() => setLanguage(th ? 'en' : 'th')} aria-label={th ? 'Switch language to English' : 'เปลี่ยนเป็นภาษาไทย'}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></svg><span>{th ? 'TH' : 'EN'}</span><svg className="mwa-language-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {showProjectCTA && <a className="mwa-discuss" href="/quote">{th ? 'ปรึกษาโปรเจกต์ของคุณ' : 'Discuss Your Project'} <Arrow /></a>}
        <button ref={menuButton} className="mwa-menu-button" aria-expanded={menuOpen} aria-controls="mwa-mobile-nav" aria-label={menuOpen ? (th ? 'ปิดเมนู' : 'Close menu') : (th ? 'เปิดเมนู' : 'Open menu')} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
      </div>
      <nav ref={menu} id="mwa-mobile-nav" className="mwa-mobile-nav" aria-label={th ? 'เมนูมือถือ' : 'Mobile navigation'} data-open={menuOpen} aria-hidden={!menuOpen} inert={!menuOpen}>{navigation.map(([name,href]) => <a key={name} href={href} aria-current={name === active ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{label(name)}</a>)}</nav>
    </header>
  )
}
