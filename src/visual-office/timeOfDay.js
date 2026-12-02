export const timeOfDayStates = {
  morning: {
    id: 'morning',
    label: { th: 'เช้า', en: 'Morning' },
    hours: '05:00-10:59',
  },
  day: {
    id: 'day',
    label: { th: 'กลางวัน', en: 'Day' },
    hours: '11:00-15:59',
  },
  sunset: {
    id: 'sunset',
    label: { th: 'เย็น', en: 'Late afternoon' },
    hours: '16:00-17:59',
  },
  evening: {
    id: 'evening',
    label: { th: 'หัวค่ำ', en: 'Evening' },
    hours: '18:00-20:59',
  },
  night: {
    id: 'night',
    label: { th: 'กลางคืน', en: 'Night' },
    hours: '21:00-04:59',
  },
}

export function resolveTimeOfDay(date = new Date()) {
  const safeDate = date instanceof Date ? date : new Date(date)
  const hours = Number.isFinite(safeDate.getHours()) ? safeDate.getHours() : 12
  const minutes = Number.isFinite(safeDate.getMinutes()) ? safeDate.getMinutes() : 0
  const totalMinutes = (hours * 60) + minutes

  if (totalMinutes >= 300 && totalMinutes < 660) return timeOfDayStates.morning
  if (totalMinutes >= 660 && totalMinutes < 960) return timeOfDayStates.day
  if (totalMinutes >= 960 && totalMinutes < 1080) return timeOfDayStates.sunset
  if (totalMinutes >= 1080 && totalMinutes < 1260) return timeOfDayStates.evening
  return timeOfDayStates.night
}

export function getOfficeTimeOfDay(date = new Date()) {
  const safeDate = date instanceof Date ? date : new Date(date)
  const hours = Number.isFinite(safeDate.getHours()) ? safeDate.getHours() : 12
  const minutes = Number.isFinite(safeDate.getMinutes()) ? safeDate.getMinutes() : 0
  const totalMinutes = (hours * 60) + minutes

  if (totalMinutes >= 390 && totalMinutes < 1050) return 'day'
  if (totalMinutes >= 1050 && totalMinutes < 1110) return 'dusk'
  return 'night'
}

export function getOfficeDaylightSpillIntensity(date = new Date(), previewTimeOfDay = 'auto') {
  if (previewTimeOfDay === 'day') return 0.22
  if (previewTimeOfDay === 'dusk') return 0.08
  if (previewTimeOfDay === 'night') return 0

  const safeDate = date instanceof Date ? date : new Date(date)
  const hours = Number.isFinite(safeDate.getHours()) ? safeDate.getHours() : 12
  const minutes = Number.isFinite(safeDate.getMinutes()) ? safeDate.getMinutes() : 0
  const totalMinutes = (hours * 60) + minutes

  const interpolate = (start, end, startValue, endValue) => {
    const progress = Math.max(0, Math.min(1, (totalMinutes - start) / (end - start)))
    return startValue + ((endValue - startValue) * progress)
  }

  if (totalMinutes >= 330 && totalMinutes < 390) return interpolate(330, 390, 0.04, 0.14)
  if (totalMinutes >= 390 && totalMinutes < 600) return interpolate(390, 600, 0.14, 0.22)
  if (totalMinutes >= 600 && totalMinutes < 930) return 0.22
  if (totalMinutes >= 930 && totalMinutes < 1050) return interpolate(930, 1050, 0.22, 0.16)
  if (totalMinutes >= 1050 && totalMinutes < 1110) return interpolate(1050, 1110, 0.16, 0.06)
  return 0
}

export function formatOfficeClock(date = new Date()) {
  const safeDate = date instanceof Date ? date : new Date(date)
  const hours = Number.isFinite(safeDate.getHours()) ? safeDate.getHours() : 12
  const minutes = Number.isFinite(safeDate.getMinutes()) ? safeDate.getMinutes() : 0
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}
