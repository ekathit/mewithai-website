import { currentBook as book } from '../../../shared/book-catalog.mjs'
import { serviceFragment } from './service-navigation.mjs'

const editorial = {
 automation: { category:'01 / AUTOMATION', title:{th:'ระบบงานอัตโนมัติ',en:'Automation'}, description:{th:'เชื่อมระบบ ลดงานซ้ำ ให้ทีมทำงานได้คล่องขึ้น',en:'Connect systems, reduce repetitive work and help your team work smoothly.'} },
 website: { category:'02 / WEB', title:{th:'เว็บไซต์และการติดอันดับค้นหา',en:'Website & SEO'}, description:{th:'เว็บไซต์ที่ออกแบบให้เหมาะกับธุรกิจและผู้ใช้งาน',en:'Websites designed around your business and the people who use them.'} },
 crm: { category:'03 / BUSINESS SYSTEMS', title:{th:'CRM และระบบธุรกิจ',en:'CRM & Business Systems'}, description:{th:'เชื่อมข้อมูลลูกค้า งานขาย และการบริหารโครงการ',en:'Connect customer data, sales and project management.'} },
 book: { category:'04 / KNOWLEDGE', title:{th:'หนังสือและคู่มือ',en:'Books & Guides'}, description:{th:'ความรู้และแนวทางใช้ AI ในการทำงานจริง',en:'Knowledge and practical guidance for using AI at work.'} },
}

const illustrationFiles = {
 automation:'solutions-automation',
 website:'solutions-web',
 crm:'solutions-crm',
}
function CardVisual({ id }) {
 const illustration = illustrationFiles[id]
 return <div className={`sol-editorial-visual sol-editorial-visual-${id}`} aria-hidden="true">
  {illustration&&<img className="sol-editorial-illustration" src={`/solutions/illustrations/${illustration}.webp`} srcSet={`/solutions/illustrations/${illustration}-small.webp 480w, /solutions/illustrations/${illustration}.webp 960w`} sizes={id==='automation'?'145px':'129px'} width="960" height="640" alt="" loading="lazy" decoding="async"/>}
  {id==='book'&&<><img src={book.coverSmall} width="320" height="453" alt="" loading="lazy" decoding="async"/><div className="sol-editorial-book-note"><span>{book.title}</span><small>{book.author}</small><small>E-book / PDF</small></div></>}
 </div>
}
export function ServiceCards({ services, language, onSelect }) {
 return <div className="sol-service-grid sol-editorial-grid">
  {services.map((service,index)=>{
   const copy=editorial[service.id]
   return <a key={service.id} className={`sol-service-choice sol-editorial-card sol-service-${service.id}`} href={serviceFragment(service.id)} aria-labelledby={`sol-card-${service.id}-title`} aria-describedby={`sol-card-${service.id}-description`} onClick={event=>onSelect(index,event)}>
    <small className="sol-editorial-category">{copy.category}</small>
    <CardVisual id={service.id}/>
    <h3 id={`sol-card-${service.id}-title`}>{copy.title[language]}</h3>
    <p id={`sol-card-${service.id}-description`}>{copy.description[language]}</p>
   </a>
  })}
 </div>
}
