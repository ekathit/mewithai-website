import { isCompanyNonWorkingDay } from './officeRules.js'

export const OFFICE_LIGHTING_STATES = {
  NORMAL: 'normal',
  DIM: 'dim',
  LATE_OFFICE: 'late_office',
  CLOSED: 'closed',
}

export const officeLightingPreviewOptions = [
  { value: 'auto', label: 'AUTO' },
  { value: OFFICE_LIGHTING_STATES.NORMAL, label: 'NORMAL' },
  { value: OFFICE_LIGHTING_STATES.DIM, label: 'DIM' },
  { value: OFFICE_LIGHTING_STATES.LATE_OFFICE, label: 'LATE' },
  { value: OFFICE_LIGHTING_STATES.CLOSED, label: 'CLOSED' },
]

export const officeLightingVisuals = {
  [OFFICE_LIGHTING_STATES.NORMAL]: {
    overlayColor: 'rgba(8, 10, 14, .78)',
    overlayOpacity: 0,
    foregroundBrightness: 1,
    transitionDuration: '3s',
  },
  [OFFICE_LIGHTING_STATES.DIM]: {
    overlayColor: 'rgba(16, 20, 25, .72)',
    overlayOpacity: 0.24,
    foregroundBrightness: 0.827,
    transitionDuration: '3s',
  },
  [OFFICE_LIGHTING_STATES.LATE_OFFICE]: {
    overlayColor: 'rgba(6, 12, 25, .82)',
    overlayOpacity: 0.42,
    foregroundBrightness: 0.656,
    transitionDuration: '3s',
  },
  [OFFICE_LIGHTING_STATES.CLOSED]: {
    overlayColor: 'rgba(2, 7, 16, .9)',
    overlayOpacity: 0.62,
    foregroundBrightness: 0.442,
    transitionDuration: '3s',
  },
}

export const officeLightingVisualVariants = {
  nonWorkingDaytimeClosed: {
    overlayColor: officeLightingVisuals[OFFICE_LIGHTING_STATES.CLOSED].overlayColor,
    overlayOpacity: 0.52,
    foregroundBrightness: 0.532,
    transitionDuration: officeLightingVisuals[OFFICE_LIGHTING_STATES.CLOSED].transitionDuration,
  },
}

officeLightingVisualVariants.weekendDayClosed = officeLightingVisualVariants.nonWorkingDaytimeClosed

const fallbackOfficeLightingZones = [
  { id: 'lighting-open-workspace', room: 'open_workspace', x: 3, y: 4, width: 68, height: 69 },
  { id: 'lighting-may-room', room: 'may_room', x: 3, y: 4, width: 25, height: 28 },
  { id: 'lighting-founder-room', room: 'founder_room', x: 71, y: 4, width: 26, height: 27 },
  { id: 'lighting-pantry', room: 'pantry', x: 71, y: 31, width: 26, height: 20 },
  { id: 'lighting-small-meeting', room: 'small_meeting_room', x: 71, y: 51, width: 26, height: 21 },
  { id: 'lighting-main-meeting', room: 'main_meeting_room', x: 28, y: 72, width: 69, height: 24 },
  { id: 'lighting-entrance', room: 'entrance', x: 3, y: 72, width: 25, height: 24 },
]

export const getOfficeLightingState = (date = new Date()) => {
  if (isCompanyNonWorkingDay(date)) return OFFICE_LIGHTING_STATES.CLOSED

  const totalMinutes = date.getHours() * 60 + date.getMinutes()

  if (totalMinutes >= 510 && totalMinutes < 1110) return OFFICE_LIGHTING_STATES.NORMAL
  if (totalMinutes >= 390 && totalMinutes < 510) return OFFICE_LIGHTING_STATES.DIM
  if (totalMinutes >= 1110 && totalMinutes < 1350) return OFFICE_LIGHTING_STATES.LATE_OFFICE
  return OFFICE_LIGHTING_STATES.CLOSED
}

export const resolveOfficeLightingPreview = (preview) => {
  if (preview === 'auto') return null
  return Object.values(OFFICE_LIGHTING_STATES).includes(preview) ? preview : OFFICE_LIGHTING_STATES.NORMAL
}

export const isWeekendDate = (date = new Date()) => {
  const safeDate = date instanceof Date ? date : new Date(date)
  const day = safeDate.getDay()
  return day === 0 || day === 6
}

export const isNonWorkingDaytimeClosedLighting = ({
  date = new Date(),
  lightingState,
  windowTimeOfDay,
  lightingPreviewActive = false,
} = {}) => !lightingPreviewActive
  && lightingState === OFFICE_LIGHTING_STATES.CLOSED
  && windowTimeOfDay === 'day'
  && isCompanyNonWorkingDay(date)

export const isWeekendDaytimeClosedLighting = isNonWorkingDaytimeClosedLighting

export const getOfficeLightingVisual = (lightingState, context = {}) => {
  if (isNonWorkingDaytimeClosedLighting({ lightingState, ...context })) {
    return officeLightingVisualVariants.nonWorkingDaytimeClosed
  }

  return officeLightingVisuals[lightingState] || officeLightingVisuals[OFFICE_LIGHTING_STATES.NORMAL]
}

export const getOfficeLightingZones = (floors = []) => {
  const floorZones = floors
    .filter((floor) => Number.isFinite(Number(floor.x))
      && Number.isFinite(Number(floor.y))
      && Number.isFinite(Number(floor.width))
      && Number.isFinite(Number(floor.height)))
    .map((floor) => ({
      id: `lighting-${floor.id || floor.room}`,
      room: floor.room || floor.id || 'office_zone',
      x: Number(floor.x),
      y: Number(floor.y),
      width: Number(floor.width),
      height: Number(floor.height),
    }))

  return floorZones.length ? floorZones : fallbackOfficeLightingZones
}

export const isOfficeLightingExemptObject = (object) => {
  const searchable = [
    object?.id,
    object?.assetId,
    object?.asset,
    object?.category,
    object?.kind,
    object?.timeVariantFamily,
  ].filter(Boolean).join(' ').toLowerCase()

  return searchable.includes('fire-exit')
    || searchable.includes('fire exit')
}
