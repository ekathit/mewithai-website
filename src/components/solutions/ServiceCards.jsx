import { currentBook as book } from '../../../shared/book-catalog.mjs'
import { serviceFragment } from './service-navigation.mjs'
import { ServiceMotionArt } from './ServiceMotionArt'
import { teamPortraitAssets } from '../../content/team-portrait-assets.mjs'

const editorial = {
 automation: { category:'AUTOMATION', title:{th:'ระบบงานอัตโนมัติ',en:'Automation'}, description:{th:'เชื่อมระบบ ลดงานซ้ำ ให้ทีมทำงานได้คล่องขึ้น',en:'Connect systems, reduce repetitive work and help your team work smoothly.'} },
 website: { category:'WEB & SEO', title:{th:'เว็บไซต์และการติดอันดับค้นหา',en:'Website & SEO'}, description:{th:'เว็บไซต์ที่ออกแบบให้เหมาะกับธุรกิจและผู้ใช้งาน',en:'Websites designed around your business and the people who use them.'} },
 crm: { category:'BUSINESS SYSTEMS', title:{th:'CRM และระบบธุรกิจ',en:'CRM & Business Systems'}, description:{th:'เชื่อมข้อมูลลูกค้า งานขาย และการบริหารโครงการ',en:'Connect customer data, sales and project management.'} },
 book: { category:'KNOWLEDGE', title:{th:'หนังสือและคู่มือ',en:'Books & Guides'}, description:{th:'ความรู้และแนวทางใช้ AI ในการทำงานจริง',en:'Knowledge and practical guidance for using AI at work.'} },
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
   const title=characters&&service.id==='website'?(language==='th'?'เว็บไซต์ & SEO & AEO':'Website & SEO & AEO'):copy.title[language]
   const heading=<h3 id={`sol-card-${service.id}-title`}>{title}</h3>
   const description=<p id={`sol-card-${service.id}-description`}>{copy.description[language]}</p>
   return <a key={service.id} className={`sol-service-choice sol-editorial-card sol-service-${service.id}${person?' sol-editorial-person-card':''}${characters?' sol-editorial-corner-card':''}`} href={serviceFragment(service.id)} aria-labelledby={`sol-card-${service.id}-title`} aria-describedby={`sol-card-${service.id}-description`} onClick={event=>onSelect(index,event)}>
    {motion&&<span className="sol-card-spotlight" aria-hidden="true" />}
    {characters?<><CardVisual id={service.id} motion={motion} characters={characters} corner/><div className="sol-editorial-person-copy">{heading}{description}{service.id==='book'&&<div className="sol-editorial-book-note"><small>E-book / PDF</small></div>}</div></>:<><small className="sol-editorial-category">{copy.category}</small><CardVisual id={service.id} motion={motion} characters={characters}/>{heading}{description}</>}
   </a>
  })}
 </div>
}
