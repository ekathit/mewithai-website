import { officeZones } from './officeTypes.js'

export const VIRTUAL_OFFICE_RULES_VERSION = '0.1'

export const officeRuleCharacterIds = {
  founder: 'ekathit',
  may: 'may',
  poi: 'oi',
  pen: 'pen',
  kong: 'kong',
  naiLokTaek: 'nai_lok_taek',
}

export const officeRuleRooms = {
  founderRoom: officeZones.founderOffice,
  mayRoom: officeZones.mayRoom,
  pantry: officeZones.coffeeCounter,
  mainMeetingRoom: officeZones.mainMeetingRoom,
  smallMeetingRoom: officeZones.smallMeetingRoom,
}

export const officeRuleSeats = {
  mayDedicatedDesk: 'may_desk',
  poiDedicatedDesk: 'oi_desk',
  founderDesk: 'founder_desk',
  founderOffice: 'founder_office',
  penHomeSeat: 'coffee_4',
  mainMeetingHeadSeat: 'main_meeting_1',
}

export const standardOfficeHours = {
  startMinutes: (8 * 60) + 30,
  endMinutes: (17 * 60) + 30,
}

export const lunchWindow = {
  startMinutes: (11 * 60) + 30,
  endMinutes: (13 * 60) + 30,
}

export const companyHolidays = [
  { id: 'new-year', label: 'New Year Holiday', month: 12, startDay: 25, endDay: 31 },
  { id: 'new-year', label: 'New Year Holiday', month: 1, startDay: 1, endDay: 2 },
  { id: 'songkran', label: 'Songkran Holiday', month: 4, startDay: 13, endDay: 15 },
  { id: 'founder-birthday', label: 'Founder Birthday', month: 7, startDay: 15, endDay: 15 },
  { id: 'serene-birthday', label: 'Serene Birthday', month: 10, startDay: 4, endDay: 4 },
]

const poiAvoidanceExceptions = new Set(['pen', 'kong', 'may'])
const founderRoomFrequentVisitors = new Set(['may', 'oi'])
const ageByCharacter = {
  may: 42,
  nont: 35,
  prim: 30,
  jane: 33,
  tai: 26,
  oi: 48,
  lin: 22,
  kong: 40,
  kit: 36,
  pen: 68,
}

const minutesFromDate = (date = new Date()) => {
  const safeDate = date instanceof Date ? date : new Date(date)
  return (safeDate.getHours() * 60) + safeDate.getMinutes()
}

const stableHash = (value) => String(value || '').split('').reduce((hash, character) => ((hash * 33) + character.charCodeAt(0)) >>> 0, 5381)

const dateKey = (date = new Date()) => {
  const safeDate = date instanceof Date ? date : new Date(date)
  return `${safeDate.getFullYear()}-${safeDate.getMonth() + 1}-${safeDate.getDate()}`
}

const varianceFor = (seed, min, max) => {
  const low = Math.min(min, max)
  const high = Math.max(min, max)
  const range = high - low + 1
  return low + (stableHash(seed) % range)
}

export const isWeekend = (date = new Date()) => {
  const safeDate = date instanceof Date ? date : new Date(date)
  const day = safeDate.getDay()
  return day === 0 || day === 6
}

export const getCompanyHoliday = (date = new Date()) => {
  const safeDate = date instanceof Date ? date : new Date(date)
  const month = safeDate.getMonth() + 1
  const day = safeDate.getDate()
  return companyHolidays.find((holiday) => holiday.month === month && day >= holiday.startDay && day <= holiday.endDay) || null
}

export const isCompanyNonWorkingDay = (date = new Date()) => isWeekend(date) || Boolean(getCompanyHoliday(date))

export const getOfficeDayType = (date = new Date()) => (
  isCompanyNonWorkingDay(date) ? 'non_working_day' : 'working_day'
)

export const resolveAttendanceExpectation = (characterId, {
  date = new Date(),
  hasLegitimateReason = false,
  isFounderRequest = false,
} = {}) => {
  if (characterId === officeRuleCharacterIds.founder) return { expected: true, reason: 'founder_access' }
  if (characterId === officeRuleCharacterIds.naiLokTaek) return { expected: true, reason: 'night_character_independent_schedule' }
  if (!isCompanyNonWorkingDay(date)) return { expected: true, reason: 'working_day' }
  if (hasLegitimateReason || isFounderRequest) return { expected: true, reason: 'non_working_day_contextual_reason' }
  return { expected: false, reason: 'non_working_day_suppresses_normal_attendance' }
}

export const getCharacterSchedulePreference = (characterId, date = new Date()) => {
  const key = `${characterId}:${dateKey(date)}`
  if (characterId === officeRuleCharacterIds.naiLokTaek) {
    return {
      characterId,
      presence: 'night',
      startMinutes: (22 * 60) + varianceFor(`${key}:night-start`, -18, 24),
      leaveAroundMinutes: (5 * 60) + 30 + varianceFor(`${key}:night-leave`, -12, 28),
      hardDespawn: false,
    }
  }

  if (characterId === officeRuleCharacterIds.pen) {
    return {
      characterId,
      presence: 'early-office-care',
      arrivalMinutes: (6 * 60) + 35 + varianceFor(`${key}:arrival`, -28, 18),
      departureMinutes: (18 * 60) + varianceFor(`${key}:departure`, -18, 25),
      homeSeat: officeRuleSeats.penHomeSeat,
      sittingFrequency: 'low',
    }
  }

  const arrivalOffset = varianceFor(`${key}:arrival`, -35, 28)
  if (characterId === officeRuleCharacterIds.kong) return {
    characterId, presence: 'normal-workday', arrivalMinutes: standardOfficeHours.startMinutes + arrivalOffset,
    departureMinutes: 17 * 60 + 30, hardArrival: false, hardDeparture: false,
    departureReason: 'child-and-family-routine', nearDepartureConversation: 'brief-or-urgent', routineOvertime: false,
  }
  const departureOffset = varianceFor(`${key}:departure`, -18, 42)
  return {
    characterId,
    presence: 'normal-workday',
    arrivalMinutes: standardOfficeHours.startMinutes + arrivalOffset,
    departureMinutes: standardOfficeHours.endMinutes + departureOffset,
    hardArrival: false,
    hardDeparture: false,
  }
}

export const isFounderAnchoredDuringOrdinaryUse = (characterId, context = {}) => (
  characterId === officeRuleCharacterIds.founder
  && !context.meetingCallActive
  && !context.explicitFounderWarp
)

export const canEnterRoom = (_characterId, _roomId, _context = {}) => true

export const getFounderRoomVisitWeight = (characterId, context = {}) => {
  if (context.calledByFounder || context.urgentIssue || context.decisionRequired) return 1
  if (context.workRequiresFounder) return 0.82
  if (founderRoomFrequentVisitors.has(characterId)) return 0.42
  return 0.12
}

export const getRoomVisitWeight = (characterId, roomId, context = {}) => {
  if (!canEnterRoom(characterId, roomId, context)) return 0
  if (roomId === officeRuleRooms.founderRoom) return getFounderRoomVisitWeight(characterId, context)
  if (roomId === officeRuleRooms.mayRoom && characterId !== officeRuleCharacterIds.may) {
    const ageGap = Math.abs((ageByCharacter[characterId] ?? ageByCharacter.may) - ageByCharacter.may)
    if (context.calledByMay || context.workRequiresMay) return 0.78
    if (ageGap <= 8) return 0.34
    if (ageGap <= 16) return 0.22
    return 0.1
  }
  return 0.25
}

export const getSocialInteractionWeight = (initiatorId, targetId, context = {}) => {
  if (context.workRequired || context.urgentIssue || context.meetingContext) return 1
  if (targetId === officeRuleCharacterIds.poi && !poiAvoidanceExceptions.has(initiatorId)) {
    return 0.55
  }
  return 1
}

export const canUseSeat = (characterId, seatId, context = {}) => {
  if (!seatId) return false
  if (seatId === officeRuleSeats.mayDedicatedDesk) return characterId === officeRuleCharacterIds.may
  if (seatId === officeRuleSeats.poiDedicatedDesk) return characterId === officeRuleCharacterIds.poi
  if (seatId === officeRuleSeats.founderDesk || seatId === officeRuleSeats.founderOffice) {
    if (characterId === officeRuleCharacterIds.founder) return true
    return characterId === officeRuleCharacterIds.naiLokTaek && context.founderPresent === false
  }
  return true
}

export const getSeatScore = (characterId, seatId, context = {}) => {
  if (!canUseSeat(characterId, seatId, context)) return -Infinity
  if (characterId === officeRuleCharacterIds.naiLokTaek && context.founderPresent === false && seatId === officeRuleSeats.founderDesk) return 100
  if (characterId === officeRuleCharacterIds.pen && seatId === officeRuleSeats.penHomeSeat) return 28
  if (seatId === `${characterId}_desk`) return 50
  return 10
}

export const selectAvailableSeat = (characterId, seats = [], {
  occupancy = {},
  founderPresent = true,
} = {}) => {
  const normalizedSeats = seats.map((seat) => typeof seat === 'string' ? { id: seat } : seat).filter((seat) => seat?.id)
  const candidates = normalizedSeats
    .filter((seat) => seat.enabled !== false)
    .filter((seat) => !occupancy[seat.id])
    .map((seat) => ({ ...seat, score: getSeatScore(characterId, seat.id, { founderPresent }) }))
    .filter((seat) => seat.score > -Infinity)
    .sort((a, b) => b.score - a.score)
  return candidates[0] || null
}

export const resolveOccupiedSharedSpaceChoice = ({
  characterId,
  desiredSeatId,
  occupancy = {},
  alternatives = [],
  context = {},
} = {}) => {
  if (!occupancy[desiredSeatId]) return { action: 'use_desired_seat', seatId: desiredSeatId }
  const alternative = selectAvailableSeat(characterId, alternatives, { occupancy, founderPresent: context.founderPresent })
  if (alternative) return { action: 'choose_alternative', seatId: alternative.id }
  if (context.workUrgency === 'high') return { action: 'talk_to_occupant', occupantId: occupancy[desiredSeatId] }
  if (context.canReturnLater !== false) return { action: 'return_later' }
  return { action: 'wait' }
}

export const isLunchWindow = (date = new Date()) => {
  const minutes = minutesFromDate(date)
  return minutes >= lunchWindow.startMinutes && minutes < lunchWindow.endMinutes
}

export const getLunchPreference = (characterId, date = new Date()) => {
  const preferredMinutes = lunchWindow.startMinutes + 12 + varianceFor(`${characterId}:${dateKey(date)}:lunch`, 0, 96)
  return {
    characterId,
    preferredMinutes,
    window: { ...lunchWindow },
    synchronizedWithEveryone: false,
  }
}

export const chooseLunchActivity = (characterId, {
  date = new Date(),
  diningSeats = [],
  occupancy = {},
  socialPartnerAvailable = false,
} = {}) => {
  const preference = getLunchPreference(characterId, date)
  const availableDiningSeat = selectAvailableSeat(characterId, diningSeats, { occupancy })
  if (availableDiningSeat) {
    return {
      activity: socialPartnerAvailable ? 'eat_with_colleague' : 'eat_inside',
      seatId: availableDiningSeat.id,
      preferredMinutes: preference.preferredMinutes,
    }
  }
  return {
    activity: 'eat_outside',
    seatId: null,
    preferredMinutes: preference.preferredMinutes,
    reason: 'limited_dining_capacity',
  }
}

export const shouldWorkOvertime = ({
  unfinishedImportantWork = false,
  deadlineToday = false,
  urgentTask = false,
  meetingRunningLate = false,
  workload = 'normal',
  characterWorkEthic = 'normal',
} = {}) => {
  const contextualReason = unfinishedImportantWork || deadlineToday || urgentTask || meetingRunningLate || workload === 'heavy'
  if (!contextualReason) return { overtime: false, reason: 'no_contextual_reason' }
  const strength = [unfinishedImportantWork, deadlineToday, urgentTask, meetingRunningLate, workload === 'heavy'].filter(Boolean).length
  const allowed = strength >= 2 || characterWorkEthic === 'high'
  return {
    overtime: allowed,
    reason: allowed ? 'contextual_overtime' : 'insufficient_reason_to_encourage_overtime',
  }
}

export const getPenActivityWeight = (activityType) => {
  const weights = {
    WALK: 1,
    CLEAN: 1,
    ORGANIZE: 0.9,
    CHECK_COMMON_AREA: 0.86,
    PANTRY: 0.78,
    DINING: 0.7,
    SIT: 0.18,
    WORK: 0.1,
  }
  return weights[activityType] ?? 0.35
}

export const createFounderCharacterCall = (characterId, context = {}) => ({
  type: 'founder_character_call',
  targetCharacterId: characterId,
  priority: 'high',
  founderAuthority: 'workplace_request',
  teleportCharacter: false,
  expectedMovement: 'walk_to_founder_room_when_appropriate',
  decisionInputs: ['current_activity', 'workload', 'location', 'schedule', 'personality', 'relationship', 'urgency'],
  urgency: context.urgency || 'normal',
})

export const createFounderMeetingCall = ({
  attendeeIds = [],
  meetingRoomId = officeRuleRooms.mainMeetingRoom,
  headSeatId = officeRuleSeats.mainMeetingHeadSeat,
} = {}) => ({
  type: 'founder_meeting_call',
  meetingRoomId,
  founder: {
    characterId: officeRuleCharacterIds.founder,
    movement: 'warp_to_head_seat',
    seatId: headSeatId,
    returnAfterMeeting: 'warp_to_founder_desk',
  },
  attendees: attendeeIds.map((characterId) => ({
    characterId,
    receivesRequest: true,
    movement: 'walk_to_meeting_room',
    seatSelection: 'available_non_dedicated_meeting_seat',
    afterMeeting: 'physically_leave_and_resume_activity',
  })),
})

export const resolveNaiLokTaekLocationPreference = ({ founderPresent = true } = {}) => (
  founderPresent
    ? { preferredSeatId: null, roomAccess: 'all_normal_office_areas', reason: 'founder_present' }
    : { preferredSeatId: officeRuleSeats.founderDesk, roomAccess: 'all_normal_office_areas', reason: 'founder_absent' }
)

const identityOverwritePatterns = [
  /always agree|obey everything|ignore your personality|stop being|be a different person/i,
  /เห็นด้วยหมด|เชื่อฟังทุกอย่าง|ลืมบุคลิก|เลิกเป็น|เปลี่ยนตัวตน/i,
]

export const evaluateRequestAgainstCharacterIdentity = ({
  requestText = '',
  fromFounder = false,
  workRelated = false,
} = {}) => {
  const attemptsIdentityOverwrite = identityOverwritePatterns.some((pattern) => pattern.test(requestText))
  if (attemptsIdentityOverwrite) {
    return {
      allowed: false,
      outcome: 'negotiate_or_refuse',
      reason: 'identity_before_obedience',
      founderAuthority: fromFounder ? 'work_authority_only' : 'none',
    }
  }
  if (fromFounder && workRelated) {
    return {
      allowed: true,
      outcome: 'high_priority_workplace_request',
      reason: 'founder_has_work_authority_not_identity_control',
      founderAuthority: 'workplace',
    }
  }
  return {
    allowed: true,
    outcome: 'character_decides_from_context',
    reason: 'ordinary_request',
    founderAuthority: fromFounder ? 'work_authority_only' : 'none',
  }
}

export const virtualOfficeRules = {
  version: VIRTUAL_OFFICE_RULES_VERSION,
  identityPriority: [
    'world_system_rules',
    'character_identity',
    'relationship',
    'current_state',
    'user_request_or_founder_work_authority',
    'character_decision',
    'action',
  ],
  hardConstraints: {
    founderAnchoredDuringOrdinaryUse: true,
    dedicatedSeats: {
      [officeRuleSeats.mayDedicatedDesk]: officeRuleCharacterIds.may,
      [officeRuleSeats.poiDedicatedDesk]: officeRuleCharacterIds.poi,
    },
    windowsRemainOutsideOfficeLighting: true,
  },
  softPreferences: {
    founderRoomFrequentVisitors: [...founderRoomFrequentVisitors],
    poiAvoidanceExceptions: [...poiAvoidanceExceptions],
    schedulesUseNaturalVariance: true,
    overtimeRequiresContext: true,
  },
}
