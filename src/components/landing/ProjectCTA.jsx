import { Arrow } from './SiteHeader'
import './project-cta.css'

export function ProjectCTA({ language, titleId = 'mwa-closing-title' }) {
  const th = language === 'th'
  return <section className="mwa-home-closing" aria-labelledby={titleId}>
    <div><p className="mwa-eyebrow">{th ? 'เริ่มจากสิ่งที่คุณอยากแก้' : 'START WITH WHAT YOU WANT TO SOLVE'}</p><h2 id={titleId}>{th ? 'มีโปรเจคอะไรที่อยากทำไหม?' : 'Have a project in mind?'}</h2><p>{th ? 'เล่าโจทย์ วิธีทำงานปัจจุบัน และสิ่งที่คุณอยากให้ดีขึ้น เพื่อเริ่มคุยเรื่องขอบเขตและแนวทางที่เหมาะกับธุรกิจของคุณ' : 'Tell us about your goals, how you work today and what you want to improve. We can start with the scope and an approach that fits your business.'}</p></div>
    <div className="mwa-home-closing-actions"><a className="mwa-contact" href="/quote">{th ? 'ปรึกษาโปรเจกต์ของคุณ' : 'Discuss Your Project'}<Arrow /></a></div>
  </section>
}
