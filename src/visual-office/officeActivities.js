import { ACTIVITY_TYPE_SET, FACING_DIRECTIONS } from './activityTypes.js'
import { NAV_CELL_TYPES, getCellAtWorldPosition, getCellType, isTraversableCellType, normalizeNavigation, snapPointToNavigationCellCenter } from './officeNavigation.js'

const clone = (value) => JSON.parse(JSON.stringify(value))

const validFacing = new Set(FACING_DIRECTIONS)

const clampPercent = (value, fallback = 50) => {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(0, Math.min(100, number))
}

const positiveInteger = (value, fallback = 1) => {
  const number = Math.floor(Number(value))
  return Number.isFinite(number) && number > 0 ? number : fallback
}

export const createEmptyActivities = () => ({
  version: 1,
  points: [],
})

export const createActivityPoint = (defaults = {}) => {
  const x = clampPercent(defaults.x ?? defaults.position?.x ?? 50)
  const y = clampPercent(defaults.y ?? defaults.position?.y ?? 50)
  const approachPoint = defaults.approachPoint || defaults.position || { x, y }
  const hasExplicitTypes = Object.prototype.hasOwnProperty.call(defaults, 'types')
  const types = Array.isArray(defaults.types)
    ? defaults.types.filter((type) => ACTIVITY_TYPE_SET.has(type))
    : []
  return {
    id: defaults.id || `activity-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name: defaults.name || '',
    types: hasExplicitTypes ? types : ['USE'],
    position: {
      x,
      y,
    },
    approachPoint: {
      x: clampPercent(approachPoint.x, x),
      y: clampPercent(approachPoint.y, y),
    },
    facing: validFacing.has(defaults.facing) ? defaults.facing : 'SOUTH',
    capacity: positiveInteger(defaults.capacity, 1),
    linkedObjectId: defaults.linkedObjectId || null,
    enabled: defaults.enabled !== false,
    tags: Array.isArray(defaults.tags) ? defaults.tags.map(String).filter(Boolean) : [],
    metadata: defaults.metadata && typeof defaults.metadata === 'object' && !Array.isArray(defaults.metadata)
      ? clone(defaults.metadata)
      : {},
  }
}

export const normalizeActivities = (activities) => {
  const points = Array.isArray(activities?.points) ? activities.points : []
  return {
    version: 1,
    points: points.map(createActivityPoint),
  }
}

export const duplicateActivityPoint = (point) => createActivityPoint({
  ...point,
  id: undefined,
  name: point.name ? `${point.name} Copy` : '',
  position: {
    x: clampPercent(point.position?.x + 2),
    y: clampPercent(point.position?.y + 2),
  },
  approachPoint: {
    x: clampPercent(point.approachPoint?.x + 2),
    y: clampPercent(point.approachPoint?.y + 2),
  },
})

export const getActivityPoint = (activities, id) => normalizeActivities(activities).points.find((point) => point.id === id) || null

export const getEnabledActivityPoints = (activities) => normalizeActivities(activities).points.filter((point) => point.enabled)

export const getActivityPointsByType = (activities, type) => (
  normalizeActivities(activities).points.filter((point) => point.enabled && point.types.includes(type))
)

export const getActivityPointsForObject = (activities, objectId) => (
  normalizeActivities(activities).points.filter((point) => point.linkedObjectId === objectId)
)

export const getActivitiesNear = (activities, worldPosition, radius = 5) => {
  const radiusSquared = Number(radius) * Number(radius)
  return getEnabledActivityPoints(activities).filter((point) => {
    const dx = Number(point.approachPoint?.x) - Number(worldPosition?.x)
    const dy = Number(point.approachPoint?.y) - Number(worldPosition?.y)
    return Number.isFinite(dx) && Number.isFinite(dy) && ((dx * dx) + (dy * dy)) <= radiusSquared
  })
}

export const getActivityApproachValidation = (activity, navigation) => {
  if (!activity?.approachPoint) return { status: 'warning', cellType: NAV_CELL_TYPES.UNSET, message: 'Approach point is missing.' }
  const normalizedNavigation = normalizeNavigation(navigation)
  const cell = getCellAtWorldPosition(activity.approachPoint.x, activity.approachPoint.y, normalizedNavigation)
  const cellType = getCellType(normalizedNavigation, cell.row, cell.column)
  if (cellType === NAV_CELL_TYPES.WALKABLE) return { status: 'valid', cell, cellType, message: 'Approach point is walkable.' }
  if (cellType === NAV_CELL_TYPES.PASSAGE) return { status: 'warning', cell, cellType, message: 'Approach point is on a passage.' }
  if (cellType === NAV_CELL_TYPES.BLOCKED) return { status: 'warning', cell, cellType, message: 'Approach point is blocked.' }
  return { status: 'warning', cell, cellType, message: 'Approach point is outside walkable navigation.' }
}

export const isActivityApproachWalkable = (activity, navigation) => (
  isTraversableCellType(getActivityApproachValidation(activity, navigation).cellType)
)

export const snapActivityApproachPoint = (point, navigation) => snapPointToNavigationCellCenter(point, navigation)

export const validateActivities = (activities, navigation, objects = []) => {
  const objectIds = new Set(objects.map((object) => object.id))
  const points = normalizeActivities(activities).points
  const warnings = []
  points.forEach((point) => {
    if (!point.types.length) warnings.push({ id: point.id, reason: 'no activity types' })
    if (point.capacity < 1) warnings.push({ id: point.id, reason: 'capacity < 1' })
    if (point.linkedObjectId && !objectIds.has(point.linkedObjectId)) warnings.push({ id: point.id, reason: 'linked object missing' })
    const approach = getActivityApproachValidation(point, navigation)
    if (approach.status !== 'valid') warnings.push({ id: point.id, reason: approach.message })
  })
  return {
    total: points.length,
    warnings: warnings.length,
    valid: Math.max(0, points.length - new Set(warnings.map((warning) => warning.id)).size),
    details: warnings,
  }
}
