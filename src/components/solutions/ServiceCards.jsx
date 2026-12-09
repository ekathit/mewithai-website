import { currentBook as book } from '../../../shared/book-catalog.mjs'
import { serviceFragment } from './service-navigation.mjs'
import { ServiceMotionArt } from './ServiceMotionArt'
import { teamPortraitAssets } from '../../content/team-portrait-assets.mjs'
import { Arrow } from '../landing/SiteHeader'

const editorial = {
 automation: { category:'AUTOMATION', title:{th:'ระบบงานอัตโนมัติ',en:'Automation'}, description:{th:'เชื่อมระบบ ลดงานซ้ำ และจัดการเอกสารด้วย AI ให้ทีมมีเวลาทำงานสำคัญและดูแลลูกค้าได้มากขึ้น ออกแบบขั้นตอนให้เข้ากับวิธีทำงานของทีม เริ่มจากงานที่เสียเวลามากที่สุด แล้วค่อยขยายให้เหมาะกับธุรกิจ',en:'Connect systems, reduce repetitive tasks and simplify document work with AI, giving your team more time to focus on customers. Tailor each workflow to the way your team operates. Start with the tasks that take the most time.'} },
 website: { category:'WEB & SEO', title:{th:'เว็บไซต์และการติดอันดับค้นหา',en:'Website & SEO'}, description:{th:'เว็บไซต์ที่เหมาะกับธุรกิจ ใช้งานง่ายทุกหน้าจอ พร้อมวางโครงสร้าง SEO และ AEO ให้ลูกค้าค้นพบบริการของคุณได้ง่ายขึ้น นำเสนอบริการให้เข้าใจง่าย เปิดทางให้ลูกค้าติดต่อทีมได้สะดวก',en:'Websites designed around your business, with clear content, responsive layouts and SEO & AEO to help people discover your services. Present your services clearly and make information easy to find. Give visitors a direct way to contact your team.'} },
 crm: { category:'BUSINESS SYSTEMS', title:{th:'CRM และระบบธุรกิจ',en:'CRM & Business Systems'}, description:{th:'รวมข้อมูลลูกค้า งานขาย และความคืบหน้าโครงการไว้ในที่เดียว ให้ทีมติดตามงานและทำงานร่วมกันได้สะดวกขึ้น ปรับระบบให้เข้ากับวิธีทำงานของธุรกิจ ตั้งแต่รับเรื่องจนส่งมอบโครงการ',en:'Connect customer data, sales and project progress in one place, so your team can follow up and work together more easily. Shape the system around your workflow, from the first inquiry to project delivery.'} },
 book: { category:'KNOWLEDGE', title:{th:'หนังสือและคู่มือ',en:'Books & Guides'}, description:{th:'เรียนรู้วิธีคิดและทำงานร่วมกับ AI ผ่านมุมมองและแนวทางที่นำไปปรับใช้ได้ ทั้งในชีวิตประจำวันและการทำงาน',en:'Explore practical ways to think, learn and work alongside AI, with ideas you can apply in everyday life.'} },
}

const illustrationFiles = {
 automation:'solutions-automation',
 website:'solutions-web',
 crm:'solutions-crm',
}
const serviceCharacters = {
 automation:{id:'wilai',mirrored:true},
 website:{id:'kai',mirrored:false},
 crm:{id:'sirichok',mirrored:true},
}
function CardVisual({ id, motion, characters, corner=false }) {
 const character=characters?serviceCharacters[id]:null
 const illustration = illustrationFiles[id]
 return <div className={`sol-editorial-visual sol-editorial-visual-${id}${character?' sol-editorial-character':''}`} aria-hidden="true">
  {character&&<img className="sol-editorial-portrait" src={teamPortraitAssets[character.id].imageSmall} data-character={character.id} data-mirrored={character.mirrored} width="360" height="394" alt="" loading="lazy" decoding="async" />}
  {!character&&illustration&&<img className="sol-editorial-illustration" src={`/solutions/illustrations/${illustration}.webp`} srcSet={`/solutions/illustrations/${illustration}-small.webp 480w, /solutions/illustrations/${illustration}.webp 960w`} sizes={id==='automation'?'145px':'129px'} width="960" height="640" alt="" loading="lazy" decoding="async"/>}
  {id==='book'&&<><img src={book.coverSmall} width="320" height="453" alt="" loading="lazy" decoding="async"/>{!corner&&<div className="sol-editorial-book-note"><span>{book.title}</span><small>{book.author}</small><small>E-book / PDF</small></div>}</>}
  {motion&&!character&&<ServiceMotionArt id={id} />}
 </div>
}
export function ServiceCards({ services, language, onSelect, motion=false, characters=false }) {
 return <div className="sol-service-grid sol-editorial-grid">
  {services.map((service,index)=>{
   const copy=editorial[service.id]
   const person=characters&&serviceCharacters[service.id]
   const sample=characters&&service.id==='book'
   const Card=sample?'article':'a'
   const title=characters&&service.id==='website'?(language==='th'?'เว็บไซต์ & SEO & AEO':'Website & SEO & AEO'):copy.title[language]
   const heading=<h3 id={`sol-card-${service.id}-title`}>{sample?<a className="sol-editorial-detail-link" href={serviceFragment(service.id)} onClick={event=>onSelect(index,event)}>{title}</a>:title}</h3>
   const description=<p id={`sol-card-${service.id}-description`}>{copy.description[language]}</p>
   return <Card key={service.id} className={`sol-service-choice sol-editorial-card sol-service-${service.id}${person?' sol-editorial-person-card':''}${characters?' sol-editorial-corner-card':''}`} href={sample?undefined:serviceFragment(service.id)} aria-labelledby={`sol-card-${service.id}-title`} aria-describedby={`sol-card-${service.id}-description`} onClick={sample?undefined:event=>onSelect(index,event)}>
    {motion&&<span className="sol-card-spotlight" aria-hidden="true" />}
    {characters?<><CardVisual id={service.id} motion={motion} characters={characters} corner/><div className="sol-editorial-person-copy">{heading}{description}{service.id==='book'&&<><div className="sol-editorial-book-note"><small>E-book / PDF</small></div><a className="sol-editorial-sample" href={book.previewUrl}>{language==='th'?'อ่านฟรี บทที่ 1':'Read Chapter 1 free'}<Arrow /></a></>}</div></>:<><small className="sol-editorial-category">{copy.category}</small><CardVisual id={service.id} motion={motion} characters={characters}/>{heading}{description}</>}
   </Card>
  })}
 </div>
}
