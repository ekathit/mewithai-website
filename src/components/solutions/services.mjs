import { currentBook as book } from '../../../shared/book-catalog.mjs'
export const services = [
  {
    id:'automation',name:{en:'Automation',th:'ระบบงานอัตโนมัติ'},icon:'automation',title:{en:'Automation & AI Integration',th:'ระบบงานอัตโนมัติและการเชื่อมต่อ AI'},
    summary:{en:'Connect systems. Make repetitive work lighter.',th:'เชื่อมระบบ ลดงานซ้ำ ให้ทีมทำงานได้คล่องขึ้น'},
    description:{en:'We develop business automation and AI-assisted workflows to reduce repetitive tasks and improve operational efficiency.',th:'เราพัฒนาระบบอัตโนมัติและเวิร์กโฟลว์ที่มี AI ช่วยทำงาน เพื่อลดงานซ้ำและเพิ่มประสิทธิภาพการทำงานของธุรกิจ'},
    examples:{en:['Workflow Automation','AI Integration','Document Processing','System Integration','Custom Internal Tools'],th:['ระบบงานอัตโนมัติ','การเชื่อมต่อ AI','การประมวลผลเอกสาร','การเชื่อมต่อระบบ','เครื่องมือเฉพาะสำหรับใช้งานภายใน']},
    cta:{en:'Discuss Your Automation Project',th:'ปรึกษาเรื่องระบบงานอัตโนมัติ'},href:'/quote',
  },
  {
    id:'website',name:{en:'Website & SEO',th:'เว็บไซต์และการติดอันดับค้นหา'},icon:'website',title:{en:'Website & SEO',th:'เว็บไซต์และการติดอันดับค้นหา'},
    summary:{en:'A thoughtful digital presence, built for your business.',th:'เว็บไซต์ที่ออกแบบให้เหมาะกับธุรกิจและผู้ใช้งาน'},
    description:{en:'We design and develop professional websites and web applications tailored to business needs.',th:'เราออกแบบและพัฒนาเว็บไซต์และเว็บแอปพลิเคชันอย่างมืออาชีพ ให้เหมาะกับความต้องการของธุรกิจ'},
    examples:{en:['Corporate Websites','Product and Service Websites','Web Applications','UX/UI Design','Responsive Design','SEO Optimization'],th:['เว็บไซต์บริษัท','เว็บไซต์สินค้าและบริการ','เว็บแอปพลิเคชัน','ออกแบบประสบการณ์และหน้าจอผู้ใช้','รองรับทุกขนาดหน้าจอ','ปรับเว็บไซต์ให้ค้นหาเจอได้ง่ายขึ้น']},
    cta:{en:'Request a Website Quotation',th:'ขอใบเสนอราคาเว็บไซต์'},href:'/quote',
  },
  {
    id:'crm',name:{en:'CRM',th:'CRM และระบบธุรกิจ'},icon:'crm',title:{en:'CRM & Business Systems',th:'CRM และระบบธุรกิจ'},
    summary:{en:'Connect customer information, sales and project operations.',th:'เชื่อมข้อมูลลูกค้า งานขาย และการบริหารโครงการ'},
    description:{en:'We develop CRM and business management solutions that connect sales, customer information and project operations.',th:'เราพัฒนา CRM และระบบบริหารธุรกิจ เพื่อเชื่อมงานขาย ข้อมูลลูกค้า และการดำเนินโครงการเข้าด้วยกัน'},
    examples:{en:['Custom CRM Development','Business Workflow Integration'],th:['พัฒนาระบบ CRM ตามความต้องการ','เชื่อมต่อกระบวนการทำงานของธุรกิจ']},
    cta:{en:'Discuss Your CRM Requirements',th:'ปรึกษาความต้องการระบบ CRM'},href:'/quote',
    product:{name:'Portal Connect',status:{en:'In Development',th:'อยู่ระหว่างพัฒนา'},capabilities:{en:['Inquiry Tracking','Quotation Management','Project Tracking','Customer Portal'],th:['ติดตามคำสอบถาม','จัดการใบเสนอราคา','ติดตามโครงการ','พื้นที่บริการลูกค้า']}},
    note:{en:'Selected ERP Modules, subject to feasibility assessment.',th:'รองรับการพัฒนาบางส่วนของระบบบริหารทรัพยากรองค์กร โดยต้องประเมินความเป็นไปได้ก่อน'},
  },
  {
    id:'book',name:{en:'Book',th:'หนังสือ'},icon:'book',title:{en:book.title,th:book.title},
    summary:{en:'MewithAI — an E-book about living and working with AI.',th:'MewithAI — หนังสือว่าด้วยชีวิตและการทำงานร่วมกับ AI'},
    description:{en:'MewithAI by E-KA San — a Thai-language book about living and working with AI as a thinking partner.',th:'หนังสือ MewithAI — ฉันและ (สิ่งที่อาจจะเป็น) ตัวฉันอีกคนนึง โดย E-KA San'},
    examples:{en:[book.format, `${book.pages} pages · Thai language`, 'Read Chapter 1 for free'],th:['หนังสืออิเล็กทรอนิกส์ / PDF', `${book.pages} หน้า · ภาษาไทย`, 'อ่านฟรีจนจบบทที่ 1']},
    cta:{en:'Explore Books',th:'สำรวจหนังสือ'},href:'/book',
  },
]
