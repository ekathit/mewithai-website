const both = (th, en) => ({ th, en })
export const statusLabels = {
  live: both('เปิดใช้งานแล้ว', 'Live'),
  completed: both('เสร็จสมบูรณ์', 'Completed'),
  tested: both('ทดสอบในเครื่องแล้ว', 'Tested locally'),
  development: both('กำลังพัฒนา', 'In Development'),
  prototype: both('แนวคิด / ต้นแบบ', 'Concept / Prototype'),
  paused: both('พักโครงการ', 'Paused'),
  inactive: both('ไม่ได้ใช้งานแล้ว', 'Inactive'),
}

// Evidence and withheld candidates live in the internal QA inventory, outside the public bundle.
export const projects = [
  {
    id: 'boring-building', title: 'Boring Building', category: 'Boring Things / Opportunity Tracking', group: 'boring-things',
    shortDescription: both('จัดระเบียบโอกาสงานก่อสร้างภาครัฐ ตั้งแต่ค้นพบโครงการ คัดกรอง ไปจนถึงติดตามความคืบหน้า เพื่อช่วยให้ทีมตัดสินใจจากข้อมูลที่ตรวจสอบได้', 'A private workspace for discovering, screening and tracking public construction opportunities, with evidence available for human review.'),
    features: both(['ค้นหาและทบทวนโอกาสโครงการ', 'คัดกรองและจัดคิวงานที่สนใจ', 'ติดตามโครงการและบันทึกการทำงาน'], ['Opportunity discovery and review', 'Screening and watchlists', 'Project tracking and activity notes']),
    image: '/portfolio/boring-building.jpg', imageAlt: both('หน้าจอ Overview ของ Boring Building รุ่น Local V1', 'Boring Building Local V1 overview'),
    caption: both('ภาพหน้าจอจริงจากรุ่น Local V1 · ข้อมูลในภาพเป็นบันทึกย้อนหลัง', 'Actual Local V1 screenshot · historical data shown'),
    status: 'completed', scope: both('ส่งมอบ Local V1 สำหรับการทดลองใช้งานภายในแล้ว ขอบเขตแหล่งข้อมูลยังมีข้อจำกัด และไม่ได้เปิดเป็นบริการสาธารณะ', 'Local V1 delivered for internal pilot use. Source coverage has limitations; this is not a public service.'),
    detailUrl: null, visibility: 'public', verified: true, displayOrder: 1,
  },
  {
    id: 'mewithai-app', title: 'MeWithAI App', category: 'Private Intelligence / AI Team Workspace', group: 'private-intelligence',
    shortDescription: both('แอปเดสก์ท็อปสำหรับพื้นที่ทำงานส่วนตัวร่วมกับทีม AI แบ่งบทบาทเฉพาะทาง เชื่อมการวางแผน โครงการ และการตรวจทานงานภายใต้ทิศทางของมนุษย์', 'A desktop workspace for working with a specialized AI team, bringing planning, projects and review together under human direction.'),
    features: both(['พื้นที่ทำงานร่วมกับทีม AI ที่แบ่งหน้าที่ชัดเจน', 'จัดระเบียบโครงการ งาน และผลลัพธ์', 'มนุษย์กำหนดทิศทางและตรวจทานก่อนนำงานไปใช้'], ['A workspace with clearly defined AI team roles', 'Organize projects, tasks and work outputs', 'Human direction and review before using the results']),
    image: '/portfolio/mewithai-app-employee-dock.webp', imageSize: [1600, 1050],
    imageAlt: both('หน้าจอจริง MeWithAI App แสดงพื้นที่โครงการและ Employee Dock พร้อมสมาชิก AI ทั้งสิบคน', 'Actual MeWithAI App workspace with its expanded Employee Dock and all ten AI team members'),
    caption: both('ภาพหน้าจอจริง · Employee Dock และพื้นที่ทำงาน · บันทึก 30 พ.ย. 2026', 'Actual screenshot · Employee Dock and workspace · captured 30 Nov 2026'),
    gallery: [
      { image:'/portfolio/mewithai-app-employee-dock.webp', imageSize:[1600,1050], label:both('ทีม AI · Employee Dock','AI Team · Employee Dock'), imageAlt:both('หน้าจอจริง MeWithAI App พร้อม Employee Dock ที่เปิดแสดงสมาชิก AI ทั้งสิบคน','Actual MeWithAI App with the expanded Employee Dock showing all ten AI team members'), caption:both('ภาพหน้าจอจริง · Employee Dock และพื้นที่ทำงาน · บันทึก 30 พ.ย. 2026','Actual screenshot · Employee Dock and workspace · captured 30 Nov 2026') },
      { image:'/portfolio/mewithai-app-completed.webp', imageSize:[1600,665], label:both('โครงการที่เสร็จแล้ว','Completed Projects'), imageAlt:both('หน้าจอจริง Completed Projects ของ MeWithAI App แสดงโครงการและปุ่มดูรายละเอียด','Actual MeWithAI App Completed Projects screen with project details controls'), caption:both('ภาพหน้าจอจริง · โครงการที่เสร็จแล้ว · บันทึก 30 พ.ย. 2026','Actual screenshot · Completed Projects · captured 30 Nov 2026') },
      { image:'/portfolio/mewithai-app-ongoing.webp', imageSize:[1600,665], label:both('โครงการที่กำลังดำเนินการ','Ongoing Projects'), imageAlt:both('หน้าจอจริง Ongoing Projects ของ MeWithAI App แสดงการค้นหา หมวดหมู่ และโครงการ Portal Connect','Actual MeWithAI App Ongoing Projects screen showing search, categories and the Portal Connect project'), caption:both('ภาพหน้าจอจริง · โครงการที่กำลังดำเนินการ · ข้อมูลย้อนหลัง 30 พ.ย. 2026','Actual screenshot · Ongoing Projects · historical data from 30 Nov 2026') },
    ],
    status: 'development', scope: both('ใช้งานภายในและพัฒนาต่อเนื่อง ยังไม่ใช่บริการสาธารณะหรือแอปที่เปิดดาวน์โหลดทั่วไป', 'In internal use and ongoing development. This is not a public service or a generally available app download.'),
    detailUrl: null, visibility: 'public', verified: true, displayOrder: 2,
  },
  {
    id: 'boring-boiler', title: 'Boring Boiler', category: 'Boring Things / Industrial Project Research', group: 'boring-things',
    shortDescription: both('พื้นที่ทำงานส่วนตัวสำหรับรวบรวมและทบทวนข้อมูลโครงการอุตสาหกรรม เชื่อมแหล่งข้อมูล สถานะโครงการ และบันทึกการติดตามไว้ในที่เดียว', 'A private workspace for collecting and reviewing industrial project research, bringing sources, project stages and follow-up notes together.'),
    features: both(['ค้นหาและจัดระเบียบข้อมูลโครงการ', 'ทบทวนแหล่งข้อมูลและสัญญาณที่เกี่ยวข้อง', 'บันทึกสถานะและกิจกรรมติดตาม'], ['Search and organize project research', 'Review sources and relevant signals', 'Record project stages and follow-up activity']),
    image: '/portfolio/boring-boiler-projects.jpg', imageSize: [1280, 720],
    imageAlt: both('ภาพหน้าโครงการของ Boring Boiler ที่บันทึกไว้จากระบบเดิม', 'Archived Boring Boiler Projects screen'),
    caption: both('ภาพหน้าจอจริงที่บันทึกไว้จากระบบเดิม · ข้อมูลย้อนหลัง', 'Archived application screenshot · historical data shown'),
    status: 'inactive',
    scope: both('ผลงาน Local V1 สำหรับใช้งานภายใน ปัจจุบันไม่ได้ใช้งานแล้ว แสดงไว้เป็นผลงานย้อนหลัง ไม่ได้เปิดเป็นบริการสาธารณะ', 'A Local V1 project for internal use, now no longer active. Shown as historical work; it is not a public service.'),
    detailUrl: null, visibility: 'public', verified: true, displayOrder: 2.5,
  },
  {
    id: 'quickquote', title: 'QuickQuote', group: 'crm-support', category: 'Business Automation / Quotation System',
    shortDescription: both('เปลี่ยนใบราคาจาก supplier ให้เป็นร่างราคาเพื่อทบทวนต้นทุน ราคาขาย และกำไร ก่อนตรวจรายละเอียดและอนุมัติใน workflow เดียว', 'Turn supplier quotations into a pricing draft: review costs, selling prices and profit, then check the details and approve within one workflow.'),
    features: both(['อ่านและตรวจข้อมูลใบราคา supplier', 'คำนวณต้นทุนและสร้าง PDF รีวิวภายใน', 'ตรวจรายละเอียดและอนุมัติร่างราคา'], ['Supplier quotation extraction and review', 'Costing and internal review PDFs', 'Draft review and approval']),
    image: null, status: 'development',
    scope: both('ผ่านการทดสอบ workflow ด้วยข้อมูลจำลองใน Staging แล้ว การเชื่อมต่อ FlowAccount จริงยังไม่พร้อมใช้งาน', 'The Staging workflow has passed mock-data tests. Live FlowAccount integration is not yet available.'),
    detailUrl: null, visibility: 'public', verified: true, displayOrder: 3,
  },
  {
    id: 'portal-connect', title: 'Portal Connect', group: 'crm-support', category: 'CRM Support / Customer Portal',
    shortDescription: both('พัฒนาพื้นที่เชื่อมงานขายและการดูแลลูกค้า ตั้งแต่คำสอบถาม ใบเสนอราคา ไปจนถึงการติดตามโครงการ', 'A customer workspace in development, bringing inquiries, quotations and project follow-up together.'),
    features: both(['ติดตามคำสอบถาม', 'จัดการใบเสนอราคา', 'ติดตามโครงการ', 'พื้นที่บริการลูกค้า'], ['Inquiry Tracking', 'Quotation Management', 'Project Tracking', 'Customer Portal']),
    image: null, status: 'development',
    scope: both('อยู่ระหว่างพัฒนา ตามขอบเขต Portal Connect ที่นำเสนอในหน้าบริการ CRM', 'In development, following the Portal Connect scope presented in our CRM services.'),
    detailUrl: null, visibility: 'public', verified: true, displayOrder: 3.5,
  },
  {
    id: 'prothai', title: 'ProThai International', category: 'Corporate Website / Industrial Supply',
    shortDescription: both('เว็บไซต์องค์กรที่จัดเรื่องราวของธุรกิจ สินค้าและโซลูชันอุตสาหกรรมให้อยู่ในโครงสร้างที่เข้าถึงง่าย พร้อมเส้นทางติดต่อบริษัท', 'A corporate website that brings the business, industrial products and solutions into a clear structure, with accessible company contact routes.'),
    features: both(['หน้าโซลูชันและกลุ่มอุตสาหกรรม', 'เนื้อหาบริษัทและโครงการ', 'เมนูภาษาไทยและอังกฤษ'], ['Solutions and industry pages', 'Company and project content', 'Thai and English navigation']),
    image: '/work/screenshots/prothai-02-solutions.jpg', imageAlt: both('หน้า Industrial Solutions ของเว็บไซต์ ProThai', 'ProThai Industrial Solutions website page'),
    caption: both('ภาพหน้าจอเว็บไซต์จริงที่เก็บไว้ · เนื้อหาปัจจุบันอาจเปลี่ยนแปลง', 'Archived screenshot of the actual website · current content may differ'),
    status: 'completed', scope: both('เว็บไซต์องค์กรเผยแพร่แล้ว สถานะนี้ครอบคลุมเว็บไซต์ ไม่รวมระบบ Portal ที่อยู่ระหว่างพัฒนา', 'The corporate website is published. This status covers the website, excluding the portal under development.'),
    detailUrl: null, websiteUrl: 'https://prothaiinter.com', visibility: 'public', verified: true, displayOrder: 4,
  },
  {
    id: 'ioi', title: 'IOI Universal', category: 'Corporate Website / Industrial Solutions',
    shortDescription: both('ลูกค้าชอบสีแดง และอยากให้ผู้เข้าชมเข้าใจภายใน 3 วินาทีแรกที่เปิดเข้ามาว่า เพจขาย coupling เป็นหลัก', 'The client likes red and wants visitors to understand within the first 3 seconds that the page primarily sells couplings.'),
    features: both(['หมวดผลิตภัณฑ์และโซลูชัน', 'หน้าบริการและข้อมูลบริษัท', 'รองรับเนื้อหาภาษาไทยและอังกฤษ'], ['Product and solution categories', 'Service and company pages', 'Thai and English content']),
    image: '/work/screenshots/ioi-01-home.jpg', imageAlt: both('หน้าแรกของเว็บไซต์ IOI Universal', 'IOI Universal website homepage'),
    caption: both('ภาพหน้าจอเว็บไซต์จริงที่เก็บไว้ · เนื้อหาปัจจุบันอาจเปลี่ยนแปลง', 'Archived screenshot of the actual website · current content may differ'),
    status: 'completed', scope: both('เว็บไซต์องค์กรเผยแพร่แล้ว โดยไม่อ้างผลลัพธ์ด้านยอดขายหรือประสิทธิภาพทางธุรกิจ', 'The corporate website is published. No sales or business-performance results are claimed.'),
    detailUrl: null, websiteUrl: 'https://www.ioiuniversal.com/en', visibility: 'public', verified: true, displayOrder: 5,
  },
  {
    id: 'mewithai', title: 'MeWithAI.store', category: 'Website / Business Solutions',
    shortDescription: both('เว็บไซต์นำเสนอทีมและโซลูชันของ MeWithAI ใช้ภาษาภาพเดียวกันตั้งแต่ Home ถึง Solutions พร้อมโครงสร้างที่ปรับตามขนาดหน้าจอ', 'The MeWithAI team and solutions website, with a shared visual language across Home and Solutions and layouts that adapt to different screen sizes.'),
    features: both(['หน้า Home และ Solutions', 'สลับภาษาไทยและอังกฤษ', 'รองรับเดสก์ท็อป แท็บเล็ต และมือถือ'], ['Home and Solutions pages', 'Thai and English switching', 'Desktop, tablet and mobile layouts']),
    image: '/portfolio/mewithai-home-20261201.webp', imageSize: [1440, 900], imageAlt: both('หน้า Home ของ MeWithAI ใน Local Staging', 'MeWithAI Home in local Staging'),
    caption: both('ภาพหน้าจอจริงจาก Local Staging · บันทึก 1 ธ.ค. 2026', 'Actual local Staging screenshot · captured 1 Dec 2026'),
    status: 'live', scope: both('เว็บไซต์เปิดใช้งานแล้ว พร้อมหน้าบริการ ผลงาน เรื่องเล่า และแบบฟอร์มติดต่อที่บันทึกคำขอเข้าระบบ', 'The website is live, with solutions, portfolio, insights and contact forms that save inquiries.'),
    detailUrl: null, websiteUrl: '/', visibility: 'public', verified: true, displayOrder: 6,
  },
  {
    id: 'skydiveptt', title: 'SkydivePTT', category: 'macOS / Menu Bar Utility',
    shortDescription: both(
      'เราสร้าง Push-to-Talk สำหรับ Skydive บน macOS ให้เปิดไมค์เฉพาะตอนพูด โดยมีเป้าหมายเพื่อลดการใช้โทเคนจากการเปิดไมค์ค้างไว้ กด Option ขวาค้างไว้ รอไอคอนไมค์เป็นสีเขียวแล้วพูด ปล่อยปุ่มเพื่อปิดไมค์โดยไม่ต้องจบเซสชัน Voice',
      'We built Push-to-Talk for Skydive on macOS so you can keep the mic off between turns. Our goal is to reduce unnecessary token use while you’re not speaking. Hold the right Option key and speak when the mic turns green. Release to mute without ending the Voice session.',
    ),
    features: both(
      ['ดูสถานะไมค์ได้จากแถบเมนู', 'เลือกปุ่มลัดและตั้งเวลาพูดสูงสุดได้', 'ถ้าคุณเปิดไมค์ไว้เอง แอปจะไม่ปิดให้'],
      ['Check mic status in the menu bar', 'Choose a shortcut and set a time limit', 'Only mutes the mic if SkydivePTT turned it on'],
    ),
    image: '/portfolio/skydiveptt.svg', imageSize: [1200, 720],
    imageAlt: both('คลื่นเสียงเชื่อมปุ่ม Option กับไอคอนไมค์สีเขียว', 'A sound wave connects the Option key to a green microphone icon'),
    caption: both('ภาพประกอบ · Option ขวาเป็นปุ่มลัดเริ่มต้น', 'Illustration · Right Option is the default shortcut'),
    status: 'tested',
    scope: both(
      'ทดสอบ SkydivePTT 1.0.2 กับ Skydive บิลด์ 1002552 ที่ใช้ปุ่มภาษาอังกฤษ โดยเริ่มจากเซสชัน Voice ที่ปิดไมค์อยู่',
      'Tested SkydivePTT 1.0.2 with Skydive build 1002552 and English controls, starting in a muted Voice session.',
    ),
    detailUrl: null, visibility: 'public', verified: true, displayOrder: 7,
  },
]

export function publishedProjects(catalog = projects) {
  return catalog.filter(project => project.visibility === 'public' && project.verified === true && Object.hasOwn(statusLabels, project.status)).sort((a, b) => a.displayOrder - b.displayOrder)
}
