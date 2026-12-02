import { characterStatuses, officeZones } from './officeTypes'
import { officeCharacterRegistry } from './officeCharacterRegistry'
import { officeRoles } from './officeRoles.js'

export const projectBoard = {
  zone: officeZones.projectBoard,
  title: { th: 'Project Board', en: 'Project Board' },
  sections: [
    { label: 'ACTIVE', items: ['MeWithAI.store', 'Client Website', 'AI Team'] },
  ],
}

export const officeSlots = {
  may_desk: { zone: officeZones.openWorkspace, x: 31, y: 38, desk: 'strategy' },
  nont_desk: { zone: officeZones.openWorkspace, x: 42, y: 32, desk: 'data' },
  prim_desk: { zone: officeZones.openWorkspace, x: 56, y: 32, desk: 'creative' },
  jane_desk: { zone: officeZones.openWorkspace, x: 25, y: 54, desk: 'content' },
  tai_desk: { zone: officeZones.openWorkspace, x: 39, y: 54, desk: 'production' },
  oi_desk: { zone: officeZones.openWorkspace, x: 53, y: 54, desk: 'finance' },
  lin_desk: { zone: officeZones.openWorkspace, x: 64, y: 44, desk: 'culture' },
  kong_desk: { zone: officeZones.openWorkspace, x: 58, y: 58, desk: 'client' },
  kit_desk: { zone: officeZones.openWorkspace, x: 64, y: 58, desk: 'technical' },
  coffee_1: { zone: officeZones.coffeeCounter, x: 76, y: 49 },
  coffee_2: { zone: officeZones.coffeeCounter, x: 82, y: 49 },
  coffee_3: { zone: officeZones.coffeeCounter, x: 88, y: 49 },
  coffee_4: { zone: officeZones.coffeeCounter, x: 92, y: 45 },
  small_meeting_1: { zone: officeZones.smallMeetingRoom, x: 78, y: 62 },
  small_meeting_2: { zone: officeZones.smallMeetingRoom, x: 78, y: 70 },
  small_meeting_3: { zone: officeZones.smallMeetingRoom, x: 87, y: 66 },
  main_meeting_1: { zone: officeZones.mainMeetingRoom, x: 33, y: 78 },
  main_meeting_2: { zone: officeZones.mainMeetingRoom, x: 42, y: 78 },
  main_meeting_3: { zone: officeZones.mainMeetingRoom, x: 51, y: 78 },
  main_meeting_4: { zone: officeZones.mainMeetingRoom, x: 60, y: 78 },
  main_meeting_5: { zone: officeZones.mainMeetingRoom, x: 69, y: 78 },
  main_meeting_6: { zone: officeZones.mainMeetingRoom, x: 78, y: 80 },
  main_meeting_7: { zone: officeZones.mainMeetingRoom, x: 42, y: 92 },
  main_meeting_8: { zone: officeZones.mainMeetingRoom, x: 51, y: 92 },
  main_meeting_9: { zone: officeZones.mainMeetingRoom, x: 60, y: 92 },
  main_meeting_10: { zone: officeZones.mainMeetingRoom, x: 69, y: 92 },
}

export const workstationSlots = ['may_desk', 'nont_desk', 'prim_desk', 'jane_desk', 'tai_desk', 'oi_desk', 'lin_desk', 'kong_desk', 'kit_desk']

const capabilityCopy = {
  may: { th: 'วางทิศทาง การตัดสินใจเชิง marketing และ synthesis ก่อนเสนอ owner', en: 'Positioning, marketing judgment, and synthesis before owner approval' },
  nont: { th: 'วัดผล ทดลอง hypothesis และดูว่าอะไรขยับธุรกิจจริง', en: 'Measurement, testing, attribution, and performance evidence' },
  prim: { th: 'ผลักความต่าง concept และทิศทางภาพรวมให้มีแรงจำ', en: 'Creative direction, differentiation, concepts, and visual direction' },
  jane: { th: 'แปลงปัญหาลูกค้าให้เป็นภาษาและ insight ที่ใช้งานได้', en: 'Customer language, insight, messaging, and content strategy' },
  tai: { th: 'ทำให้ไอเดียกลายเป็นชิ้นงาน social ที่ปล่อยและเรียนรู้ได้เร็ว', en: 'Short-form execution, hooks, production, and platform behavior' },
  oi: { th: 'คุมความสมเหตุสมผลเรื่องเงิน เวลา และภาระ admin', en: 'Spend discipline, timing, admin feasibility, and cash risk' },
  lin: { th: 'อ่านบริบทจีน วัฒนธรรม global และสัญญาณจากคนรุ่นใหม่', en: 'China, global culture, youth signals, and fandom instincts' },
  kong: { th: 'ช่วยแปลง request ที่ยุ่งให้เป็น scope ที่ทีมทำงานต่อได้', en: 'Turns messy client requests into workable scope and alignment' },
  kit: { th: 'ออกแบบ AI, automation, API, workflow และจุดที่ต้องให้คนตัดสินใจ', en: 'AI, automation, APIs, workflow architecture, and human-in-the-loop design' },
  pen: { th: 'มุมมนุษย์ธรรมดา ๆ ที่ทำให้ทีมไม่หลุดจากชีวิตจริง', en: 'A grounded human presence that keeps the office close to real life' },
}

const shortDescription = {
  may: { th: 'คิดเป็นระบบและมองธุรกิจก่อนความเท่', en: 'Structured, business-first, and skeptical of fashionable noise.' },
  nont: { th: 'เชื่อในหลักฐานมากกว่าความรู้สึก แต่ไม่ปิดกั้นการทดลอง', en: 'Evidence-first, experiment-friendly, and careful with claims.' },
  prim: { th: 'ชอบ possibility แต่ยังต้องทำให้มันมีเหตุผลพอจะเกิดขึ้นจริง', en: 'Possibility-driven, but still wants ideas to become real.' },
  jane: { th: 'ฟังคนเก่ง และมักเห็นว่าปัญหาจริงอยู่ตรงคำพูดเล็ก ๆ', en: 'A listener who finds real problems inside ordinary customer language.' },
  tai: { th: 'เร็ว ชอบลงมือ และไม่ค่อยทนกับประชุมที่ไม่มี output', en: 'Fast, practical, output-oriented, and allergic to meetings with no result.' },
  oi: { th: 'ถามเรื่องเงินก่อนที่ทุกคนจะตื่นเต้นเกินไป', en: 'Asks about money before everyone gets too excited.' },
  lin: { th: 'ไม่ชอบ corporate bullshit และอ่าน culture ได้ไวแบบคนอยู่ในโลกจริง', en: 'Culture-sensitive, direct, and allergic to corporate pretending.' },
  kong: { th: 'จับความต้องการที่กระจัดกระจายให้คุยกันรู้เรื่อง', en: 'Keeps client-facing conversations calm, clear, and scoped.' },
  kit: { th: 'ทำได้ครับ...แต่ก่อนทำ มันแก้ปัญหาอะไร?', en: 'We can build it. But before we do—what problem does it solve?' },
  pen: { th: 'ไม่ได้เป็น desk หลักของทีม แต่อาจโผล่มาคุยเรื่องเครื่องปริ้นได้', en: 'Not a core desk member, but may appear with very real-life questions.' },
}

const appearance = {
  may: { hairStyle: 'neat', hairTone: '#2d2924', clothingStyle: 'structured', clothingTone: '#27384c', accessory: 'collar', bodyVariant: 'upright' },
  nont: { hairStyle: 'short', hairTone: '#272522', clothingStyle: 'relaxed', clothingTone: '#59636b', accessory: 'sleeves', bodyVariant: 'compact' },
  prim: { hairStyle: 'wave', hairTone: '#2b211d', clothingStyle: 'creative', clothingTone: '#9d5a46', accessory: 'side-mark', bodyVariant: 'confident' },
  jane: { hairStyle: 'soft-bob', hairTone: '#342a24', clothingStyle: 'warm', clothingTone: '#6f7d68', accessory: 'soft-collar', bodyVariant: 'soft' },
  tai: { hairStyle: 'casual', hairTone: '#2b2925', clothingStyle: 'young', clothingTone: '#627889', accessory: 'tee', bodyVariant: 'slim' },
  oi: { hairStyle: 'tidy', hairTone: '#423a34', clothingStyle: 'conservative', clothingTone: '#6e675c', accessory: 'cardigan', bodyVariant: 'steady' },
  lin: { hairStyle: 'modern', hairTone: '#1f1e1c', clothingStyle: 'modern', clothingTone: '#7b6f91', accessory: 'short-sleeve', bodyVariant: 'small' },
  kong: { hairStyle: 'cropped', hairTone: '#302b26', clothingStyle: 'smart-casual', clothingTone: '#516458', accessory: 'open-collar', bodyVariant: 'broad' },
  kit: { hairStyle: 'technical', hairTone: '#252525', clothingStyle: 'technical', clothingTone: '#29415d', accessory: 'badge', bodyVariant: 'practical' },
  pen: { hairStyle: 'bun', hairTone: '#d8d0c6', clothingStyle: 'helper', clothingTone: '#8b7a62', accessory: 'apron', bodyVariant: 'rounded' },
}

const officeCharacterData = [
  { id: 'may', name: 'May', age: 42, role: { th: 'Marketing Director', en: 'Marketing Director' }, homeSlot: 'may_desk', available: true, desk: 'strategy', appearance: appearance.may, capability: capabilityCopy.may, description: shortDescription.may },
  { id: 'nont', name: 'Nont', age: 35, role: { th: 'Growth / Performance', en: 'Growth / Performance' }, homeSlot: 'nont_desk', available: true, desk: 'data', appearance: appearance.nont, capability: capabilityCopy.nont, description: shortDescription.nont },
  { id: 'prim', name: 'Prim', age: 30, role: { th: 'Creative Director', en: 'Creative Director' }, homeSlot: 'prim_desk', available: true, desk: 'creative', appearance: appearance.prim, capability: capabilityCopy.prim, description: shortDescription.prim },
  { id: 'jane', name: 'Jane', age: 33, role: { th: 'Customer / Content Strategist', en: 'Customer / Content Strategist' }, homeSlot: 'jane_desk', available: true, desk: 'content', appearance: appearance.jane, capability: capabilityCopy.jane, description: shortDescription.jane },
  { id: 'tai', name: 'Tai', age: 26, role: { th: 'Social / Content Producer', en: 'Social / Content Producer' }, homeSlot: 'tai_desk', available: true, desk: 'production', appearance: appearance.tai, capability: capabilityCopy.tai, description: shortDescription.tai },
  { id: 'oi', name: 'Oi', age: 48, role: { th: 'Finance / Admin', en: 'Finance / Admin' }, homeSlot: 'oi_desk', available: true, desk: 'finance', appearance: appearance.oi, capability: capabilityCopy.oi, description: shortDescription.oi },
  { id: 'lin', name: 'Lin', age: 22, role: { th: 'China / Global Culture', en: 'China / Global Culture' }, homeSlot: 'lin_desk', available: true, desk: 'culture', appearance: appearance.lin, capability: capabilityCopy.lin, description: shortDescription.lin },
  { id: 'kong', name: 'Kong', age: 40, role: { th: 'Senior Harmonizer / Client-facing', en: 'Senior Harmonizer / Client-facing' }, homeSlot: 'kong_desk', available: true, desk: 'client', appearance: appearance.kong, capability: capabilityCopy.kong, description: shortDescription.kong },
  { id: 'kit', name: 'Kit', age: 36, role: { th: 'AI & Automation Architect', en: 'AI & Automation Architect' }, homeSlot: 'kit_desk', available: true, desk: 'technical', appearance: appearance.kit, capability: capabilityCopy.kit, description: shortDescription.kit },
  { id: 'pen', name: 'Pen', age: 68, role: { th: 'Occasional human context', en: 'Occasional human context' }, homeSlot: 'coffee_4', available: false, desk: 'visitor', appearance: appearance.pen, capability: capabilityCopy.pen, description: shortDescription.pen },
]

export const officeCharacters = officeCharacterData.map((character) => ({
  ...officeCharacterRegistry[character.id],
  ...character,
  role: officeRoles[character.id]?.role || character.role,
  responsibility: officeRoles[character.id]?.scope,
  capability: officeRoles[character.id] ? { th: officeRoles[character.id].scope, en: officeRoles[character.id].scope } : character.capability,
  defaultLocation: officeCharacterRegistry[character.id]?.defaultLocation || character.homeSlot,
  sprite: officeCharacterRegistry[character.id]?.sprite,
  status: character.status,
  location: character.homeSlot,
  direction: 'down',
  activity: 'idle',
  availability: character.available ? 'available' : 'occasional',
  isOnline: character.available,
  workingHours: null,
  weekendBehavior: null,
}))

export const allOfficeCharacterRegistry = officeCharacterRegistry

const normalWork = {
  may: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'may_desk' },
  nont: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'nont_desk' },
  prim: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'prim_desk' },
  jane: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'jane_desk' },
  tai: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'tai_desk' },
  oi: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'oi_desk' },
  lin: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'lin_desk' },
  kong: { status: characterStatuses.meeting, zone: officeZones.smallMeetingRoom, slot: 'small_meeting_3' },
  kit: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'kit_desk' },
  pen: { status: characterStatuses.coffee, zone: officeZones.coffeeCounter, slot: 'coffee_4' },
}

export const officeScenarios = {
  normal: { label: { th: 'ทำงานปกติ', en: 'Normal Work' }, states: normalWork },
  coffee: { label: { th: 'พักกาแฟ', en: 'Coffee Break' }, states: { ...normalWork, prim: { status: characterStatuses.coffee, zone: officeZones.coffeeCounter, slot: 'coffee_1' }, tai: { status: characterStatuses.coffee, zone: officeZones.coffeeCounter, slot: 'coffee_2' }, lin: { status: characterStatuses.coffee, zone: officeZones.coffeeCounter, slot: 'coffee_3' }, kong: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'kong_desk' } } },
  small_meeting: { label: { th: 'คุยงานเล็ก', en: 'Small Meeting' }, states: { ...normalWork, kong: { status: characterStatuses.meeting, zone: officeZones.smallMeetingRoom, slot: 'small_meeting_1' }, kit: { status: characterStatuses.meeting, zone: officeZones.smallMeetingRoom, slot: 'small_meeting_2' }, oi: { status: characterStatuses.meeting, zone: officeZones.smallMeetingRoom, slot: 'small_meeting_3' } } },
  full_meeting: { label: { th: 'ประชุมทั้งทีม', en: 'Full Team Meeting' }, states: { ...normalWork, may: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_1' }, nont: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_2' }, prim: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_3' }, jane: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_4' }, tai: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_5' }, oi: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_7' }, lin: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_8' }, kong: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_9' }, kit: { status: characterStatuses.meeting, zone: officeZones.mainMeetingRoom, slot: 'main_meeting_10' } } },
  away: { label: { th: 'พักกลางวัน / ไม่อยู่', en: 'Lunch / Away' }, states: { ...normalWork, may: { status: characterStatuses.away, zone: 'away', slot: null }, nont: { status: characterStatuses.away, zone: 'away', slot: null }, prim: { status: characterStatuses.away, zone: 'away', slot: null }, jane: { status: characterStatuses.away, zone: 'away', slot: null }, tai: { status: characterStatuses.away, zone: 'away', slot: null }, kong: { status: characterStatuses.away, zone: 'away', slot: null }, oi: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'oi_desk' }, lin: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'lin_desk' }, kit: { status: characterStatuses.working, zone: officeZones.openWorkspace, slot: 'kit_desk' } } },
}

export const resolveOfficeCharacters = (scenarioKey = 'normal') => {
  const scenario = officeScenarios[scenarioKey] || officeScenarios.normal
  return officeCharacters.map((character) => {
    const state = scenario.states[character.id] || { status: characterStatuses.away, zone: 'away', slot: null }
    const slot = state.slot ? officeSlots[state.slot] : null
    return { ...character, currentState: state, status: state.status, zone: state.zone, slot: state.slot, x: slot?.x, y: slot?.y, visible: state.zone !== 'away' && Boolean(slot) }
  })
}

export const officeSceneCharacterAnchors = {
  may: { x: 14.2, y: 36.2, zone: officeZones.mayRoom },
  nont: { x: 35.8, y: 48.2, zone: officeZones.openWorkspace },
  prim: { x: 44.1, y: 54.8, zone: officeZones.openWorkspace },
  jane: { x: 19.1, y: 66.5, zone: officeZones.openWorkspace },
  tai: { x: 33.6, y: 63.2, zone: officeZones.openWorkspace },
  oi: { x: 50.0, y: 31.3, zone: officeZones.openWorkspace },
  lin: { x: 43.5, y: 35.5, zone: officeZones.openWorkspace },
  kong: { x: 44.0, y: 82.8, zone: officeZones.mainMeetingRoom },
  kit: { x: 56.5, y: 82.8, zone: officeZones.mainMeetingRoom },
  pen: { x: 70.5, y: 53.5, zone: officeZones.coffeeCounter },
}

export const resolveOfficeSceneCharacters = () => officeCharacters.map((character) => {
  const anchor = officeSceneCharacterAnchors[character.id]
  return {
    ...character,
    currentState: { status: characterStatuses.available, zone: anchor?.zone || officeZones.openWorkspace, slot: null },
    status: characterStatuses.available,
    zone: anchor?.zone || officeZones.openWorkspace,
    slot: null,
    x: anchor?.x,
    y: anchor?.y,
    visible: Boolean(anchor),
  }
})

export const founderOffice = {
  id: 'founder',
  name: 'EKATHIT',
  role: { th: 'Founder — MeWithAI Co., Ltd.', en: 'Founder — MeWithAI Co., Ltd.' },
  status: { th: 'OUT OF OFFICE', en: 'OUT OF OFFICE' },
  links: [
    { href: '/story', label: { th: 'About Me', en: 'About Me' } },
    { href: '/build', label: { th: 'What I Build', en: 'What I Build' } },
    { href: '/thoughts', label: { th: 'My Thoughts', en: 'My Thoughts' } },
    { href: '/#contact', label: { th: 'Contact', en: 'Contact' } },
  ],
}
