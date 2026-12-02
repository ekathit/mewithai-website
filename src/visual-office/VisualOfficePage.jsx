import { SiteFooter } from '../components/landing/SiteFooter'
import { useEffect } from 'react'
import { useAuth } from '../auth'
import { StoreNav } from '../store'
import { VisualOffice } from './VisualOffice'
import './visual-office.css'

const Arrow = () => <span aria-hidden="true" className="arrow">↗</span>

export function VisualOfficePage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  const { user } = useAuth()
  useEffect(() => {
    document.documentElement.lang = language
    document.title = isThai ? 'AI Office — MeWithAI' : 'AI Office — MeWithAI'
  }, [language, isThai])

  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="office-page">
      <section className="office-hero">
        <p className="eyebrow">{isThai ? 'MeWithAI AI Office — Empty Structure' : 'MeWithAI AI Office — Empty Structure'}</p>
        <h1>{isThai ? <>MeWithAI<br />Office</> : <>MeWithAI<br />Office</>}</h1>
        <p>{isThai ? 'โครงสร้างออฟฟิศเปล่าที่ประกอบจาก floor, wall, door และ window assets แยกชิ้น เพื่อเตรียมวางของทีละห้องในขั้นต่อไป' : 'An empty office shell assembled from separate floor, wall, door, and window assets before room-by-room furnishing begins.'}</p>
        {user?.is_admin ? <a className="office-editor-admin-link" href="/office/edit">Office Edit Mode <Arrow /></a> : null}
      </section>
      <VisualOffice language={language} />
    </main>
    <SiteFooter />
  </>
}
