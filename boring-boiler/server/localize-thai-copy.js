import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { createStore } from './model.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataFile =
  process.env.BORING_BOILER_DATA_FILE || path.join(root, '.local', 'data.json')

const updates = {
  'hist-project-npp12-biomass-steam': {
    description:
      'BOI อนุมัติโครงการ Biomass สำหรับผลิตไฟฟ้าและ Steam ที่ 304 Industrial Park จังหวัดปราจีนบุรี แหล่งข้อมูลยังไม่ระบุ pressure, temperature และ supplier ของ Boiler',
    recommended_action:
      'เฝ้าติดตาม EIA, EPC หรือข้อมูล package ของ Boiler/Steam เพิ่มเติม',
    why_now:
      'BOI approval เป็น early signal ว่าโครงการเริ่มเป็นรูปเป็นร่าง เหมาะกับการติดตามต่อ แต่ยังไม่ใช่เหตุผลให้สร้าง alert เร่งด่วนในเดือนกันยายน 2026',
    privilege_fit_reason:
      'Biomass Steam และ Cogeneration อยู่ในขอบเขตที่ Privilege มีหลักฐานสนับสนุน แต่ duty และ procurement route ยังไม่ชัด'
  },
  'hist-project-thai-containers-cogen': {
    description:
      'BOI ระบุโครงการ Cogeneration ผลิตไฟฟ้าและ Steam ของ SCG Group ที่ Map Ta Phut Industrial Estate จังหวัดระยอง แหล่งข้อมูลยังไม่ระบุ Boiler technology หรือ procurement status',
    recommended_action:
      'เฝ้าติดตามข้อมูล EPC, asset และ utility package',
    why_now:
      'สัญญาณนี้ชี้ว่ามีโอกาสด้าน Steam/Power package ในอนาคต แต่ยังไม่มีหลักฐานว่าเริ่ม procurement อุปกรณ์แล้ว',
    privilege_fit_reason:
      'Cogeneration และ Steam fit กับขอบเขต commercial ของ Privilege ส่วน paper/packaging ยังเกี่ยวข้องกับ ESP ได้ แต่ package scope ยังไม่ชัด'
  },
  'hist-project-super-earth-nonthaburi-wte': {
    description:
      'BOI อนุมัติโครงการโรงไฟฟ้าขยะเทศบาลในจังหวัดนนทบุรี แหล่งข้อมูลยังไม่ระบุ waste handling, Boiler หรือ ESP configuration',
    recommended_action: 'เฝ้าติดตาม EIA, PPA, EPC และ package Boiler/ESP',
    why_now:
      'เป็น WTE watch item ที่ดีตั้งแต่ approval stage แต่แหล่งข้อมูลยังไม่พอสำหรับ CONTACT_NOW',
    privilege_fit_reason:
      'Waste-to-energy อยู่ใน scope ผ่าน partner/EPC route แต่ combustion และ air pollution control package ยังไม่ชัด'
  },
  'hist-project-braskem-siam-bioethylene': {
    description:
      'BOI อนุมัติโครงการ bio-ethylene เก็บไว้เป็น watch item ของ process heat เพราะยังไม่มีหลักฐานเรื่อง Boiler, Steam หรือ ESP duty',
    recommended_action: 'หา requirement ด้าน utility/process heat ก่อน',
    why_now:
      'นี่เป็นเคสฝึกความระมัดระวัง การลงทุนเป็นเรื่องจริง แต่ระบบไม่ควรแปลงประกาศโรงงาน chemical ให้เป็น Boiler lead โดยไม่มี evidence',
    privilege_fit_reason:
      'Chemical process อาจต้องมี utility แต่ source ที่ตรวจยังไม่ยืนยัน Boiler, Steam หรือ ESP duty'
  },
  'hist-project-nps-double-a-recovery-boiler': {
    description:
      'ANDRITZ ประกาศ order จาก NPS Group สำหรับ recovery boiler, ESP, ash re-crystallization และ evaporation plant package เป็น direct evidence แต่ core package ถูกประกาศ supplier แล้ว',
    recommended_action: 'เช็ก package ถัดไป เช่น ESP service, BOP หรือ future phase',
    why_now:
      'นี่เป็น benchmark ของเคสที่ช้าไปสำหรับ core package เพราะ supplier ถูกประกาศแล้ว สิ่งที่ควรทำคือดูว่ายังมี scope อื่นเหลือหรือไม่',
    privilege_fit_reason:
      'ความต้องการอุปกรณ์ชัดเจน แต่ recovery boiler ไม่ใช่ capability ที่เอกสารยืนยันว่า Privilege ผลิตเอง ต้องแยกดู ESP/auxiliary route'
  },
  'hist-project-upoic-efb-boiler': {
    description:
      'Lam Soon/UPOIC รายงานโครงการ Empty Fruit Bunch Boiler ที่กำลังดำเนินงานอยู่ เอกสาร Q1 2026 ที่เข้าถึงได้แสดงความคืบหน้า แต่ยังไม่ระบุ technical specification สำคัญ',
    recommended_action:
      'สอบถาม/qualify ว่า scope Boiler, auxiliary หรือ emissions ยังเปิดอยู่หรือไม่',
    why_now:
      'โครงการระบุ Boiler โดยตรงและยังอยู่ระหว่างดำเนินงาน จึงควรให้คน review ว่ายังมี package ใดที่เข้าได้บ้าง',
    privilege_fit_reason:
      'Palm waste และ Boiler duty สอดคล้องกับ evidence ของ Privilege โดยเฉพาะบริบท reciprocating grate/palm waste แต่ TPH, pressure และ supplier ยังไม่ทราบ'
  },
  'hist-project-ptg-ban-phru-rdf': {
    description:
      'PTG รายงาน initiative ด้าน solid waste/RDF ที่ Ban Phru ซึ่งเชื่อมกับพลังงานและ waste management แต่ source ยังไม่ระบุ Boiler หรือ ESP package',
    recommended_action:
      'เฝ้าติดตาม EIA, EPC, Boiler/ESP หรือ combustion technology',
    why_now:
      'สัญญาณนี้น่าสนใจเชิง commercial แต่ยังไม่พอสำหรับ CONTACT_NOW จนกว่าจะเห็น package definition',
    privilege_fit_reason:
      'RDF/WTE อยู่ใน scope ผ่าน partner/EPC route แต่ source ยังไม่ระบุ thermal technology หรือ scope responsibility'
  },
  'hist-project-bangkok-on-nut-wte': {
    description:
      'ข่าวสาธารณะระบุโครงการเพิ่มโรงไฟฟ้าขยะที่ On Nut เป็น signal ช่วง construction/planning ของ WTE แต่ยังไม่ระบุ Boiler หรือ ESP scope',
    recommended_action: 'เช็ก package ที่ยังไม่ปิด หรือ phase ถัดไปของ municipal WTE',
    why_now:
      'เป็น signal ที่น่าจะมาช้าแล้วสำหรับ core thermal technology ใช้เพื่อ tune lead-time detection มากกว่าสร้าง alert ปัจจุบัน',
    privilege_fit_reason:
      'WTE เกี่ยวข้อง แต่ concession municipal project อาจล็อก technology หลักไปแล้ว'
  },
  'hist-project-bangkok-nong-khaem-wte-2': {
    description:
      'ข่าวสาธารณะระบุโรงไฟฟ้าขยะ Nong Khaem แห่งที่สอง แยกจาก On Nut ด้วย site คนละแห่ง',
    recommended_action: 'เช็ก package ที่ยังไม่ปิด หรือ phase ถัดไปของ municipal WTE',
    why_now:
      'โครงการเห็นได้ชัด แต่มีโอกาสช้าไปสำหรับ core technology หากไม่มี package หรือ future phase ที่ยังเปิดอยู่',
    privilege_fit_reason:
      'WTE เกี่ยวข้อง แต่ source ยังไม่ระบุ Boiler/ESP duty หรือ supplier status'
  },
  'hist-project-gulf-chiangmai-wte': {
    description:
      'Sarens project announcement ระบุงานก่อสร้าง Gulf Chiang Mai waste-to-energy และกระบวนการ steam generation แต่ยังไม่ระบุ Boiler/ESP duty รายละเอียด',
    recommended_action: 'เช็ก unawarded package, service scope หรือ future plants',
    why_now:
      'source เป็น construction-stage จึงเป็น benchmark ของ late window มากกว่า current sales alert',
    privilege_fit_reason:
      'WTE เกี่ยวข้อง แต่หลักฐานช่วงก่อสร้างอาจช้าไปสำหรับ core equipment package'
  }
}

const genericByPrefix = [
  {
    prefix: 'hist-project-tes-',
    values: {
      description:
        'TGE public materials ระบุโครงการ community waste-to-energy นี้ พร้อมกำลังผลิตที่ระบุได้ในบาง source แต่ยังไม่ระบุ Boiler, fuel preparation หรือ ESP package',
      recommended_action: 'เฝ้าติดตาม PPA, EIA, EPC และ equipment package',
      why_now:
        'หลักฐาน selection/development ทำให้เป็น WTE project จริงที่ควรติดตาม แต่ยังไม่พบหลักฐานว่า Boiler หรือ ESP procurement เปิดอยู่',
      privilege_fit_reason:
        'WTE/RDF อยู่ใน scope ผ่าน partner หรือ EPC integration แต่ thermal package รายละเอียดยังไม่ชัด'
    }
  },
  {
    prefix: 'hist-project-gulf-iwte-',
    values: {
      description:
        'AIIB/ADB ระบุบริษัทนี้เป็นหนึ่งใน 12 project companies ของ Gulf industrial waste-to-energy program รวม contracted capacity 96 MW แต่ยังไม่ระบุ site/package แยกรายโรง',
      recommended_action:
        'qualify ว่า package decision ของบริษัทนี้หรือ cluster นี้ยังเปิดอยู่หรือไม่',
      why_now:
        'project disclosure แสดง program ก่อสร้างจริง แต่เพราะยังไม่แยกราย site ควร review เป็น program signal ก่อนเริ่ม sales action',
      privilege_fit_reason:
        'Industrial WTE ที่มี CEMS และ air-emissions obligations เกี่ยวข้องกับ Boiler/ESP qualification แต่ duty รายโรงยังไม่ทราบ'
    }
  }
]

const signalSummaries = {
  'historical-pilot-2024-2026:npp12-biomass-steam':
    'BOI approval ระบุ investment กลุ่ม biochemicals และ power projects ใช้เป็น benchmark signal สำหรับ Steam/Power ในช่วงต้น timeline',
  'historical-pilot-2024-2026:thai-containers-cogen':
    'BOI approval ระบุ investment กลุ่ม biochemicals และ power projects ใช้เป็น benchmark signal สำหรับ Cogeneration/Steam',
  'historical-pilot-2024-2026:super-earth-nonthaburi-wte':
    'BOI approval ระบุ municipal waste power project ใช้เป็น early WTE watch signal',
  'historical-pilot-2024-2026:braskem-siam-bioethylene':
    'BOI approval ระบุ bio-ethylene investment แต่ยังไม่ยืนยัน Boiler/Steam/ESP duty',
  'historical-pilot-2024-2026:nps-double-a-recovery-boiler':
    'Supplier announcement ระบุ order recovery boiler, ESP, ash re-crystallization และ evaporation plant',
  'historical-pilot-2024-2026:upoic-efb-boiler':
    'Company disclosure รายงานความคืบหน้า Empty Fruit Bunch Boiler project',
  'historical-pilot-2024-2026:ptg-ban-phru-rdf':
    'Annual report กล่าวถึง alternative-fuel/RDF development จาก solid waste ที่ Ban Phru',
  'historical-pilot-2024-2026:bangkok-on-nut-wte':
    'ข่าวระบุโครงการเพิ่ม waste-to-energy plant ที่ On Nut และ Nong Khaem',
  'historical-pilot-2024-2026:bangkok-nong-khaem-wte-2':
    'ข่าวระบุโครงการเพิ่ม waste-to-energy plant ที่ On Nut และ Nong Khaem',
  'historical-pilot-2024-2026:gulf-chiangmai-wte':
    'Supplier project announcement ระบุงานก่อสร้าง Gulf Chiang Mai WTE และกระบวนการ steam generation'
}

const mockUpdates = {
  'project-1': {
    latest: 'พบ EIA amendment และข้อมูลขยาย capacity',
    action: 'แนะนำ Privilege',
    why:
      'mock expansion เริ่มเข้าใกล้ช่วงวางแผนอุปกรณ์ การแนะนำตัวเร็วอาจช่วย shape Steam specification ได้',
    reason:
      'กระบวนการใช้ Steam สูงและ capability ด้าน Biomass ทำให้มี fit ที่น่าสนใจ แต่ต้องให้คน verify requirement'
  },
  'project-2': {
    latest: 'มี project activity ใหม่หลังจากเงียบไปนาน',
    action: 'ติดตามต่อ',
    why:
      'เคยเข้าเยี่ยมเมื่อประมาณ 11 เดือนก่อน ควร refresh ความสัมพันธ์ระหว่าง mock project กำลังถูก scope',
    reason:
      'กระบวนการใช้ Steam สูงและ capability ด้าน Biomass ทำให้มี fit ที่น่าสนใจ แต่ต้องให้คน verify requirement'
  },
  'project-3': {
    latest: 'Feasibility scope ถูกอัปเดต และ project กลับมาจาก dormant',
    action: 'เช็ก scope โครงการ',
    why:
      'mock feasibility study กลับมามี movement แต่ combustion และ fuel requirement ยังต้อง qualify',
    reason: 'มี application ที่เป็นไปได้ แต่ยังต้อง qualify fuel, pressure และ scope'
  },
  'project-4': {
    latest: 'เพิ่ม engineering study เข้าไปใน expansion plan',
    action: 'รอดูการแต่งตั้ง engineer/EPC',
    why:
      'Expansion ที่นำโดย Steam อาจ fit ดี แต่ควรรอหลักฐานเรื่อง engineering partner ก่อน',
    reason:
      'กระบวนการใช้ Steam สูงและ capability ด้าน Biomass ทำให้มี fit ที่น่าสนใจ แต่ต้องให้คน verify requirement'
  },
  'project-5': {
    latest: 'early concept ชี้ไปทาง electric process heat',
    action: 'ถาม requirement ความร้อน',
    why:
      'กระบวนการ mock นี้อาจใช้ electric heating ทำให้ boiler suitability ยังต่ำ',
    reason: 'Technology หรือ timing ยังไม่น่าจะเข้ากับ offering ปัจจุบัน'
  },
  'project-6': {
    latest: 'land study ยังเดินต่อ แต่ยังไม่มี procurement movement',
    action: 'รักษาความสัมพันธ์',
    why:
      'โครงการยังอยู่ระยะต้นมานาน ยังไม่มีเหตุผลให้เร่ง sales action ตอนนี้',
    reason: 'มี application ที่เป็นไปได้ แต่ยังต้อง qualify fuel, pressure และ scope'
  },
  'project-7': {
    latest: 'maintenance review กล่าวถึง steam assets ที่เริ่มเก่า',
    action: 'รอรอบ budget ถัดไป',
    why:
      'replacement need ใน mock นี้ดูเป็นไปได้ แต่ยังไม่เห็น budget approval',
    reason:
      'กระบวนการใช้ Steam สูงและ capability ด้าน Biomass ทำให้มี fit ที่น่าสนใจ แต่ต้องให้คน verify requirement'
  },
  'project-8': {
    latest: 'ไม่มี activity ใหม่หลัง feasibility ถูกพัก',
    action: 'รอ project กลับมา',
    why:
      'fuel supply uncertainty ทำให้ project หยุดไปก่อน เก็บ history ไว้รอ restart',
    reason: 'มี application ที่เป็นไปได้ แต่ยังต้อง qualify fuel, pressure และ scope'
  },
  'project-9': {
    latest: 'capacity plan ระบุ drying line ใหม่',
    action: 'เช็ก Steam demand',
    why:
      'drying process ใน mock นี้อาจต้องใช้ saturated Steam ต่อเนื่อง แต่ utility sizing ยังไม่ทราบ',
    reason:
      'กระบวนการใช้ Steam สูงและ capability ด้าน Biomass ทำให้มี fit ที่น่าสนใจ แต่ต้องให้คน verify requirement'
  },
  'project-10': {
    latest: 'scenario ระบุว่า tender shortlist น่าจะจบแล้ว',
    action: 'ดู package ถัดไป',
    why:
      'package นี้น่าจะช้าไปแล้ว ควรใช้เวลาต่อเมื่อ scope เปิดใหม่หรือมี package ถัดไป',
    reason: 'Technology หรือ timing ยังไม่น่าจะเข้ากับ offering ปัจจุบัน'
  },
  'project-11': {
    latest: 'mock supply agreement เสร็จแล้ว',
    action: 'ดูแลความสัมพันธ์',
    why: 'ตัวอย่างนี้เป็นงานที่ได้แล้ว เก็บ history และคุยต่อเรื่อง delivery',
    reason:
      'กระบวนการใช้ Steam สูงและ capability ด้าน Biomass ทำให้มี fit ที่น่าสนใจ แต่ต้องให้คน verify requirement'
  },
  'project-12': {
    latest: 'scenario ระบุว่าอีก technology ถูกเลือกแล้ว',
    action: 'เก็บเป็นบทเรียน',
    why: 'mock package นี้ปิดแล้ว เก็บ context ไว้สำหรับ phase อนาคต',
    reason: 'มี application ที่เป็นไปได้ แต่ยังต้อง qualify fuel, pressure และ scope'
  }
}

const store = createStore(dataFile)
const data = store.read()

for (const project of data.projects) {
  const direct = updates[project.id]
  const generic = genericByPrefix.find((item) => project.id.startsWith(item.prefix))
  const update = direct || generic?.values
  if (update) Object.assign(project, update)
  const mock = mockUpdates[project.id]
  if (mock) {
    project.description = `Mock planning scenario สำหรับ ${project.project_name} ที่ ${project.location} ข้อมูล project, วันที่ และ relationship เป็นข้อมูลสมมติสำหรับทดสอบ UI`
    project.recommended_action = mock.action
    project.why_now = mock.why
    project.privilege_fit_reason = mock.reason
    for (const signal of data.signals.filter((s) => s.project_id === project.id)) {
      if (signal.summary !== 'Invented historical signal for testing a persistent project timeline.')
        signal.summary = mock.latest
    }
  }
}

for (const signal of data.signals) {
  if (signalSummaries[signal.external_key]) signal.summary = signalSummaries[signal.external_key]
  if (signal.external_key?.startsWith('historical-pilot-2024-2026:tes-'))
    signal.summary =
      'TGE disclosures ระบุ project community waste-to-energy ที่ถูกเลือกหรือกำลังพัฒนา พร้อม capacity เมื่อ source ระบุ'
  if (signal.external_key?.startsWith('historical-pilot-2024-2026:gulf-iwte-'))
    signal.summary =
      'AIIB/ADB disclosure ระบุ 12 IWTE plants, combined contracted capacity และ borrower companies'
}

store.save(data)
console.log(
  JSON.stringify(
    {
      dataFile,
      projects: data.projects.length,
      historical: data.projects.filter((p) => !p.mock).length,
      mock: data.projects.filter((p) => p.mock).length
    },
    null,
    2
  )
)
