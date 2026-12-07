import { services } from '../solutions/services.mjs'
import { teamPortraitAssets } from '../../content/team-portrait-assets.mjs'
const homeCopy = {
 website: { title:{th:'เว็บไซต์และเว็บแอปพลิเคชัน',en:'Website & Web Application'}, description:{ th:'พัฒนาเว็บไซต์และระบบเฉพาะสำหรับธุรกิจของคุณ', en:'Websites and custom web applications built around your business.' }, art:'/solutions/tech-v1/website.webp' },
 automation: { title:{th:'AI และระบบงานอัตโนมัติ',en:'AI & Workflow Automation'}, description:{ th:'เชื่อมระบบ ลดงานซ้ำ และช่วยประมวลผลเอกสาร', en:'Connect systems, reduce repetitive work and assist with document processing.' }, art:'/solutions/tech-v1/automation-network-small.webp' },
 crm: { title:{th:'CRM และระบบธุรกิจ',en:'CRM & Business Systems'}, description:{ th:'จัดการข้อมูลลูกค้า งานขาย และติดตามโครงการ', en:'Bring customer information, sales and project tracking together.' }, art:'/solutions/tech-v1/crm-hologram-small.webp' },
}
// The existing Solutions view has no service-specific routes; use its actual main section.
export const homeOfferings = ['website','automation','crm'].map(id => ({ ...services.find(service => service.id === id), ...homeCopy[id], href:'/solutions#solutions-main' }))

// Card copy/order is independent of the protected Hero service labels.
const serviceCharacters = {
 automation:{id:'wilai',mirrored:true},
 crm:{id:'sirichok',mirrored:false},
 website:{id:'kai',mirrored:true},
}
export const homeServiceCards = [
 { id:'automation', title:{th:'AI และระบบงานอัตโนมัติ',en:'AI & Workflow Automation'}, description:{th:'ลดการคีย์ข้อมูลซ้ำ เชื่อมระบบ และช่วยจัดการเอกสาร',en:'Reduce duplicate data entry, connect systems and simplify document work.'} },
 { id:'crm', title:{th:'CRM และระบบบริหารธุรกิจ',en:'CRM & Business Systems'}, description:{th:'รวมข้อมูลลูกค้า งานขาย และสถานะโครงการไว้ในที่เดียว',en:'Keep customer information, sales and project status in one place.'} },
 { id:'website', title:{th:'เว็บไซต์และเว็บแอปพลิเคชัน',en:'Website & Web Application'}, description:{th:'พัฒนาเว็บไซต์และระบบเฉพาะทางตามการทำงานจริง',en:'Websites and custom applications built around the way you work.'} },
].map(card => {
 const character=serviceCharacters[card.id]
 return { ...homeOfferings.find(service => service.id === card.id), ...card, character:{...character,src:teamPortraitAssets[character.id].imageSmall} }
})
