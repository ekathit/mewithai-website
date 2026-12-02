import { SiteFooter } from '../landing/SiteFooter'
import { useEffect } from 'react'
import { Arrow, SiteHeader } from '../landing/SiteHeader'
import './book-page.css'

export function BookPageLayout({ language, setLanguage, cartQuantity, children, backHref = "/solutions", backLabel }) {
  const th = language === 'th'
  useEffect(() => {
    const previous = document.body.dataset.landing
    document.body.dataset.landing = 'true'
    return () => {
      if (previous === undefined) delete document.body.dataset.landing
      else document.body.dataset.landing = previous
    }
  }, [])
  return <div className="mwa-home mwa-book">
    <a className="mwa-skip" href="#book-main">{th ? 'ข้ามไปยังหนังสือ' : 'Skip to book'}</a>
    <SiteHeader language={language} setLanguage={setLanguage} active="Solutions" />
    <div className="bk-context"><a href={backHref}><Arrow direction="left" />{backLabel || (th ? 'กลับไป Solutions' : 'Back to Solutions')}</a><a href="/cart">{th ? 'ตะกร้า' : 'Cart'}<span>{cartQuantity || 0}</span><Arrow /></a></div>
    {children}
    <SiteFooter language={language} />
  </div>
}
