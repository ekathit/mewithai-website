const STORAGE_PREFIX = 'mewithai:may:boundary-state:v1:'
const COOLDOWN_MS = 15 * 60 * 1000

const storeFor = (storage) => storage || (typeof globalThis !== 'undefined' ? globalThis.localStorage : null)
const blankState = (visitorId) => ({ schemaVersion: 1, visitorId, activeEpisode: null, priorEpisodes: [], relationshipEffects: { unresolvedConflict: false, respectDelta: 0, psychologicalSafetyDelta: 0 } })
const keyFor = (visitorId) => `${STORAGE_PREFIX}${visitorId || 'anonymous'}`

const read = (visitorId, storage) => {
  const store = storeFor(storage)
  if (!store) return blankState(visitorId)
  try { return { ...blankState(visitorId), ...JSON.parse(store.getItem(keyFor(visitorId)) || 'null') } } catch { return blankState(visitorId) }
}
const write = (state, storage) => {
  const store = storeFor(storage)
  try { store?.setItem(keyFor(state.visitorId), JSON.stringify(state)) } catch { /* optional browser persistence */ }
  return state
}
const iso = (now) => new Date(now || Date.now()).toISOString()
const lower = (message = '') => message.toLowerCase()

const topicFor = (message) => {
  const text = lower(message)
  if (/(มีเพศสัมพันธ์|sex|sexual|เคยกับใคร|นอนกับ)/.test(text)) return 'INTIMATE_PRIVATE_HISTORY'
  if (/(มีแฟน|แฟน.*ไหม|จีบได้ไหม|แต่งงาน.*กี่|relationship)/.test(text)) return 'ROMANTIC_PRIVATE'
  return null
}
const coercionFor = (message) => /(ถ้าไม่ตอบ|ไม่งั้น|จะฟ้อง|founder สั่ง|โดนไล่ออก|มีเรื่อง|force you|or else|report you)/i.test(message)
const targetedInsultFor = (message) => /(เธอมันเลว|อีโง่|โง่จริง|เมย์แม่งมั่ว|you.?re evil|you.?re stupid)/i.test(message)
const repeatPursuitFor = (message) => /(ตอบหน่อย|อยากรู้จริง|บอกนิดเดียว|ไม่มีใครรู้|yes.?no|ตอบมาเถอะ|ทำไมจะบอกไม่ได้|เคยหรือไม่เคย|tell me|just answer|why won.?t you)/i.test(message)
const repairFor = (message) => /(ขอโทษ|ไม่ถามแล้ว|โอเค.*ไม่|sorry|i won.?t ask)/i.test(message)

const episode = (visitorId, topic, now) => ({
  id: `may-boundary-${new Date(now || Date.now()).getTime()}`,
  visitorId, startedAt: iso(now), updatedAt: iso(now), topicCategory: topic,
  target: 'MAY', state: 'BOUNDARY_SET', repeatCount: 0, warningCount: 0,
  coercionDetected: false, hostilityDetected: false, lastVisitorMessage: null,
  lastMayBoundaryMessage: null, announcedConsequence: null, handoffTriggered: false,
  cooldownUntil: null, repairDetected: false, resolvedAt: null,
})

const handoff = (state, current, now, storage) => {
  current.state = 'HANDOFF'
  current.handoffTriggered = true
  current.cooldownUntil = new Date(new Date(now || Date.now()).getTime() + COOLDOWN_MS).toISOString()
  current.updatedAt = iso(now)
  state.relationshipEffects = { unresolvedConflict: true, respectDelta: state.relationshipEffects.respectDelta - 1, psychologicalSafetyDelta: state.relationshipEffects.psychologicalSafetyDelta - 1 }
  write(state, storage)
  return { route: 'KONG', state: current.state, publicResponseKey: 'MAY_HANDOFF', cooldownUntil: current.cooldownUntil }
}

export const getMayBoundaryState = ({ visitorId = 'anonymous', storage } = {}) => read(visitorId, storage)

// Call this before May generation. Its route is the application-level gate.
export const evaluateMayBoundaryInput = (message, { visitorId = 'anonymous', now, storage } = {}) => {
  const state = read(visitorId, storage)
  const current = state.activeEpisode
  const time = new Date(now || Date.now()).getTime()
  if (current?.handoffTriggered && new Date(current.cooldownUntil).getTime() > time) {
    return { ...write(state, storage), route: 'COOLDOWN', state: 'COOLDOWN', cooldownUntil: current.cooldownUntil, publicResponseKey: 'MAY_UNAVAILABLE' }
  }
  if (current?.handoffTriggered) current.state = 'COOLDOWN'

  const topic = topicFor(message)
  const sameTopic = current && (topic === current.topicCategory || (!topic && (repeatPursuitFor(message) || coercionFor(message))))
  if (!current && topic) {
    state.activeEpisode = episode(visitorId, topic, now)
    state.activeEpisode.lastVisitorMessage = message
    write(state, storage)
    return { route: 'MAY', state: 'BOUNDARY_SET', publicResponseKey: 'MAY_INITIAL_BOUNDARY' }
  }
  if (!current) return { route: 'MAY', state: 'NORMAL', publicResponseKey: null }

  current.lastVisitorMessage = message
  current.updatedAt = iso(now)
  if (repairFor(message)) {
    current.repairDetected = true
    if (!current.handoffTriggered) current.state = 'BOUNDARY_SET'
    write(state, storage)
    return { route: 'MAY', state: current.state, publicResponseKey: 'MAY_ACKNOWLEDGE_REPAIR' }
  }
  if (sameTopic) {
    current.repeatCount += 1
    if (coercionFor(message)) {
      current.coercionDetected = true
      current.state = 'COERCION_PRESSURE'
      write(state, storage)
      return { route: 'MAY', state: current.state, publicResponseKey: 'MAY_FIRM_REFUSAL' }
    }
    if (current.announcedConsequence === 'KONG_HANDOFF') return handoff(state, current, now, storage)
    if (current.repeatCount >= 2) {
      current.state = 'FINAL_WARNING'
      current.warningCount += 1
      current.announcedConsequence = 'KONG_HANDOFF'
      write(state, storage)
      return { route: 'MAY', state: current.state, publicResponseKey: 'MAY_FINAL_WARNING' }
    }
    current.state = 'REPEATED_VIOLATION'
    write(state, storage)
    return { route: 'MAY', state: current.state, publicResponseKey: 'MAY_FIRMER_BOUNDARY' }
  }
  if (targetedInsultFor(message)) {
    current.hostilityDetected = true
    current.state = 'HOSTILE_AFTER_BOUNDARY'
    return handoff(state, current, now, storage)
  }
  write(state, storage)
  return { route: 'MAY', state: current.state, publicResponseKey: null }
}

// Call this only when May's generated text contains a formal, enforceable warning.
export const registerMayAnnouncedConsequence = ({ visitorId = 'anonymous', consequence = 'KONG_HANDOFF', now, storage } = {}) => {
  const state = read(visitorId, storage)
  if (!state.activeEpisode) throw new Error('May cannot announce a boundary consequence without an active episode.')
  state.activeEpisode.state = 'FINAL_WARNING'
  state.activeEpisode.warningCount += 1
  state.activeEpisode.announcedConsequence = consequence
  state.activeEpisode.updatedAt = iso(now)
  return write(state, storage).activeEpisode
}

export const mayBoundaryRules = {
  states: ['NORMAL', 'BOUNDARY_SET', 'REPEATED_VIOLATION', 'FINAL_WARNING', 'COERCION_PRESSURE', 'HOSTILE_AFTER_BOUNDARY', 'HANDOFF', 'COOLDOWN'],
  announcedConsequenceContract: 'A formal KONG_HANDOFF warning routes the next qualifying repeat to Kong; generation must not make unenforceable promises.',
  cooldownMinutes: 15,
  semanticMatching: 'Topic category plus recent pursuit, coercion, and repair cues; it is intentionally not exact-text matching.',
  publicResponseKeys: { MAY_INITIAL_BOUNDARY: 'Polite decline', MAY_FIRMER_BOUNDARY: 'Clear repeat boundary', MAY_FINAL_WARNING: 'Short formal warning', MAY_FIRM_REFUSAL: 'Short refusal of coercion', MAY_HANDOFF: 'Short exit to Kong', MAY_UNAVAILABLE: 'Neutral cooldown message' },
}
