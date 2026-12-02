const STORAGE_PREFIX = 'mewithai:may:daily-state:v1:'

const dailyFields = [
  'officeStatus', 'arrivalTime', 'commuteMode', 'commuteContext', 'sleepQuality',
  'energy', 'mood', 'coffeeStatus', 'breakfastStatus', 'lunchStatus', 'hungerLevel',
  'currentActivity', 'recentActivity', 'weatherExperience', 'umbrellaStatus',
  'phoneStatus', 'meetingLoad', 'workload', 'expectedDeparture', 'breakStatus',
]

const allowedValues = {
  officeStatus: ['IN_OFFICE', 'REMOTE', 'OFF'],
  arrivalTime: ['08:42', '08:55', '09:08', '09:18'],
  commuteMode: ['CAR', 'CAR', 'RAIL_TRANSIT'],
  commuteContext: ['traffic was ordinary', 'left later than intended', 'the route was clear'],
  sleepQuality: ['RESTED', 'ORDINARY', 'LIGHT_SLEEP'],
  energy: ['STEADY', 'MODERATE', 'LOWER_THAN_USUAL'],
  mood: ['FOCUSED', 'CALM', 'A_LITTLE_PREOCCUPIED'],
  coffeeStatus: ['NO_COFFEE_YET', 'LATTE', 'LATTE'],
  breakfastStatus: ['UNKNOWN_TODAY', 'LIGHT_BREAKFAST', 'NO_BREAKFAST_RECORDED'],
  lunchStatus: ['NOT_YET_RESOLVED', 'SIMPLE_THAI_MEAL', 'LUNCH_NOT_RECORDED'],
  hungerLevel: ['NOT_HUNGRY', 'NEUTRAL', 'HUNGRY'],
  currentActivity: ['WORKING_AT_DESK', 'REVIEWING_PROJECT_BOARD', 'IN_A_MEETING'],
  recentActivity: ['WORKING', 'SHORT_BREAK', 'REVIEWING_NOTES'],
  weatherExperience: ['NO_RECORDED_WEATHER_EXPERIENCE', 'WARM_OUTSIDE', 'RAIN_AFFECTED_COMMUTE'],
  umbrellaStatus: ['NOT_RECORDED', 'CARRIED', 'NOT_NEEDED'],
  phoneStatus: ['NOT_CHECKING_PHONE', 'BRIEF_CHECK', 'PHONE_AWAY'],
  meetingLoad: ['LIGHT', 'MODERATE', 'HEAVY'],
  workload: ['STEADY', 'FULL_BUT_MANAGEABLE', 'HIGH_FOCUS'],
  expectedDeparture: ['18:00', '18:30', '19:00'],
  breakStatus: ['NO_BREAK_RECORDED', 'SHORT_COFFEE_BREAK', 'SHORT_WALK'],
}

const storageFor = (storage) => storage || (typeof globalThis !== 'undefined' ? globalThis.localStorage : null)
const localDate = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const value = Object.fromEntries(parts.filter(({ type }) => type !== 'literal').map(({ type, value: part }) => [type, part]))
  return `${value.year}-${value.month}-${value.day}`
}
const hash = (text) => [...text].reduce((value, character) => ((value * 31) + character.charCodeAt(0)) >>> 0, 7)

const createState = (date) => ({
  schemaVersion: 1,
  characterId: 'may',
  date,
  resolvedAt: null,
  updatedAt: null,
  facts: Object.fromEntries(dailyFields.map((field) => [field, { status: 'UNRESOLVED', source: 'UNRESOLVED', value: null }])),
  minorEvents: [],
})

const readState = ({ date, storage }) => {
  const store = storageFor(storage)
  if (!store) return createState(date)
  try {
    const saved = store.getItem(`${STORAGE_PREFIX}${date}`)
    return saved ? { ...createState(date), ...JSON.parse(saved) } : createState(date)
  } catch {
    return createState(date)
  }
}

const persist = (state, storage) => {
  const store = storageFor(storage)
  if (!store) return state
  try { store.setItem(`${STORAGE_PREFIX}${state.date}`, JSON.stringify(state)) } catch { /* browser storage is optional */ }
  return state
}

export const getMayDailyState = ({ now, storage } = {}) => readState({ date: localDate(now), storage })

export const resolveMayDailyFact = (field, { now, storage, worldState } = {}) => {
  if (!dailyFields.includes(field)) throw new Error(`Unsupported May daily field: ${field}`)
  const state = getMayDailyState({ now, storage })
  const existing = state.facts[field]
  const visualOverride = field === 'currentActivity' && worldState?.activity
    ? { value: worldState.activity, source: 'VISUAL_STATE', status: 'RESOLVED' }
    : null
  if (existing?.source === 'RECORDED_EVENT') return existing
  if (existing?.status === 'RESOLVED' && !visualOverride) return existing
  const options = allowedValues[field]
  const value = visualOverride?.value || options[hash(`may:${state.date}:${field}`) % options.length]
  const fact = visualOverride || { value, source: 'LAZY_DAILY_GENERATION', status: 'RESOLVED' }
  state.facts[field] = fact
  state.resolvedAt ||= new Date(now || Date.now()).toISOString()
  state.updatedAt = new Date(now || Date.now()).toISOString()
  persist(state, storage)
  return fact
}

export const recordMayDailyEvent = (event, { now, storage } = {}) => {
  if (!event?.field || !dailyFields.includes(event.field)) throw new Error('A supported daily field is required.')
  if (event.category && event.category !== 'MUNDANE') throw new Error('Only mundane daily events may be recorded.')
  const state = getMayDailyState({ now, storage })
  const record = { field: event.field, value: event.value, source: 'RECORDED_EVENT', status: 'RESOLVED', note: event.note || null, at: new Date(now || Date.now()).toISOString() }
  state.facts[event.field] = record
  state.minorEvents.push(record)
  state.updatedAt = record.at
  persist(state, storage)
  return record
}

export const mayDailyStateRules = {
  priority: ['RECORDED_EVENT', 'VISUAL_STATE', 'RESOLVED_DAILY_STATE', 'LAZY_DAILY_GENERATION', 'PERSONALITY_INFERENCE'],
  protectedBiographyCategories: ['family', 'romance', 'marriage', 'children', 'sexuality', 'religion', 'politics', 'medical', 'financial', 'legal', 'travel_history', 'education', 'employment_history', 'trauma', 'major_life_events'],
  persistence: 'Browser localStorage, one record per Bangkok calendar date. A new date creates a new record; old records remain as an archive.',
}
