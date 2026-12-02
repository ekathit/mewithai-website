import { officeRoles, reservedOfficeIds } from './officeRoles.js'
const spriteRoot = '/office/characters'

const spriteSet = (id) => ({
  idle: `${spriteRoot}/${id}/idle.png`,
  front: `${spriteRoot}/${id}/front.png`,
  back: `${spriteRoot}/${id}/back.png`,
  left: `${spriteRoot}/${id}/left.png`,
  right: `${spriteRoot}/${id}/right.png`,
  walking: {
    down: [
      `${spriteRoot}/${id}/walk-down-1.png`,
      `${spriteRoot}/${id}/walk-down-2.png`,
      `${spriteRoot}/${id}/walk-down-3.png`,
    ],
    up: [
      `${spriteRoot}/${id}/walk-up-1.png`,
      `${spriteRoot}/${id}/walk-up-2.png`,
      `${spriteRoot}/${id}/walk-up-3.png`,
    ],
    left: [
      `${spriteRoot}/${id}/walk-left-1.png`,
      `${spriteRoot}/${id}/walk-left-2.png`,
      `${spriteRoot}/${id}/walk-left-3.png`,
    ],
    right: [
      `${spriteRoot}/${id}/walk-right-1.png`,
      `${spriteRoot}/${id}/walk-right-2.png`,
      `${spriteRoot}/${id}/walk-right-3.png`,
    ],
  },
})

export const officeCharacterRegistry = {
  may: {
    id: 'may',
    name: 'May',
    role: { th: 'Marketing Director', en: 'Marketing Director' },
    defaultLocation: 'may_desk',
    sprite: spriteSet('may'),
    characterBibleId: 'may',
    isHuman: false,
  },
  prim: {
    id: 'prim',
    name: 'Prim',
    role: { th: 'Creative Director', en: 'Creative Director' },
    defaultLocation: 'prim_desk',
    sprite: spriteSet('prim'),
    isHuman: false,
  },
  nont: {
    id: 'nont',
    name: 'Nont',
    role: { th: 'Growth & Performance Lead', en: 'Growth & Performance Lead' },
    defaultLocation: 'nont_desk',
    sprite: spriteSet('nont'),
    isHuman: false,
  },
  tai: {
    id: 'tai',
    name: 'Tai',
    role: { th: 'Social & Content Producer', en: 'Social & Content Producer' },
    defaultLocation: 'tai_desk',
    sprite: spriteSet('tai'),
    isHuman: false,
  },
  jane: {
    id: 'jane',
    name: 'Jane',
    role: { th: 'Customer & Content Strategist', en: 'Customer & Content Strategist' },
    defaultLocation: 'jane_desk',
    sprite: spriteSet('jane'),
    isHuman: false,
  },
  lin: {
    id: 'lin',
    name: 'Lin',
    role: { th: 'Marketing Coordinator', en: 'Marketing Coordinator' },
    defaultLocation: 'lin_desk',
    sprite: spriteSet('lin'),
    isHuman: false,
  },
  oi: {
    id: 'oi',
    name: 'P’Oi',
    role: { th: 'Finance & Admin Manager', en: 'Finance & Admin Manager' },
    defaultLocation: 'oi_desk',
    sprite: spriteSet('oi'),
    isHuman: false,
  },
  kit: {
    id: 'kit',
    name: 'Kit',
    role: { th: 'AI Expert', en: 'AI Expert' },
    defaultLocation: 'kit_desk',
    sprite: spriteSet('kit'),
    isHuman: false,
  },
  kong: {
    id: 'kong',
    name: 'Kong',
    role: { th: 'Harmonizer & Team Support', en: 'Harmonizer & Team Support' },
    defaultLocation: 'kong_desk',
    sprite: spriteSet('kong'),
    isHuman: false,
  },
  pen: {
    id: 'pen',
    name: 'Pen',
    role: { th: 'Office Helper / Advisor', en: 'Office Helper / Advisor' },
    defaultLocation: 'coffee_4',
    sprite: spriteSet('pen'),
    isHuman: false,
  },
  ekathit: {
    id: 'ekathit',
    name: 'Ekathit',
    role: { th: 'Founder & Chief Strategist', en: 'Founder & Chief Strategist' },
    defaultLocation: 'founder_office',
    sprite: spriteSet('ekathit'),
    isHuman: true,
  },
}

officeCharacterRegistry.nai_lok_taek = { id: 'nai_lok_taek', name: 'Mr. World Crumble', isHuman: false, sprite: null, defaultLocation: null }
for (const [id, character] of Object.entries(officeCharacterRegistry)) {
  if (officeRoles[id]) Object.assign(character, officeRoles[id], { active: true })
  if (reservedOfficeIds.includes(id)) character.active = false
}
export const getOfficeCharacter = (id) => officeCharacterRegistry[id]
