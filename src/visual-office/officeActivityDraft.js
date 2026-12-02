import { createActivityPoint, normalizeActivities } from './officeActivities.js'
import { NAV_CELL_TYPES, getCellAtWorldPosition, getCellType, normalizeNavigation } from './officeNavigation.js'

export const ACTIVITY_APPROACH_SEARCH_RADIUS = 12
export const ACTIVITY_DUPLICATE_POSITION_RADIUS = 4
export const WORKSTATION_SEAT_LINK_RADIUS = 12

const objectCenter = (object) => ({
  x: Number(object.x || 0) + (Number(object.width || 0) / 2),
  y: Number(object.y || 0) + (Number(object.height || 0) / 2),
})

const distanceSquared = (a, b) => {
  const dx = Number(a?.x) - Number(b?.x)
  const dy = Number(a?.y) - Number(b?.y)
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return Infinity
  return (dx * dx) + (dy * dy)
}

const normalizeText = (...parts) => parts
  .filter(Boolean)
  .join(' ')
  .toLowerCase()

const titleCase = (value) => String(value || '')
  .replace(/[-_]+/g, ' ')
  .replace(/\b\w/g, (letter) => letter.toUpperCase())

const isChairObject = (object) => normalizeText(object.assetId, object.familyId, object.category, object.kind).includes('chair')

const hasNearbySeat = (object, objects) => {
  const center = objectCenter(object)
  const maxDistanceSquared = WORKSTATION_SEAT_LINK_RADIUS * WORKSTATION_SEAT_LINK_RADIUS
  return objects.some((candidate) => candidate.id !== object.id
    && isChairObject(candidate)
    && distanceSquared(center, objectCenter(candidate)) <= maxDistanceSquared)
}

export const classifyActivityObject = (object, asset, objects = []) => {
  const text = normalizeText(
    object.id,
    object.assetId,
    object.familyId,
    object.category,
    object.kind,
    object.type,
    asset?.id,
    asset?.label,
    asset?.familyId,
    asset?.category,
    asset?.type,
  )
  const category = asset?.category || object.category || ''

  if ((object.slidingEntrance || asset?.type === 'sliding-entrance' || text.includes('main entrance') || text.includes('sliding-glass-entrance')) && !text.includes('room')) {
    return { types: ['ENTER_EXIT'], role: 'main entrance', capacity: 1, confidence: 'high' }
  }
  if (text.includes('coffee-machine') || text.includes('coffee machine')) return { types: ['COFFEE'], role: 'coffee machine', capacity: 1, confidence: 'high' }
  if (text.includes('water-dispenser') || text.includes('water dispenser')) return { types: ['WATER'], role: 'water dispenser', capacity: 1, confidence: 'high' }
  if (text.includes('multifunction-printer') || text.includes('printer')) return { types: ['PRINT'], role: 'printer', capacity: 1, confidence: 'high' }
  if (text.includes('aquarium') || text.includes('fish-tank') || text.includes('fish tank')) return { types: ['OBSERVE'], role: 'aquarium', capacity: 1, confidence: 'high' }
  if (text.includes('office-book') || text.includes('bookshelf-open') || text.includes('bookshelf') || text.includes('book shelf')) {
    return { types: ['READ'], role: 'readable books/bookshelf', capacity: 1, confidence: text.includes('bookshelf') ? 'medium' : 'high' }
  }
  if (text.includes('sofa') || text.includes('lounge')) return { types: ['SIT', 'RELAX', 'TALK'], role: 'sofa/lounge seating', capacity: text.includes('3-seat') ? 3 : text.includes('2-seat') ? 2 : 1, confidence: 'high' }
  if (text.includes('dining-chair') || text.includes('dining chair')) return { types: ['SIT', 'EAT'], role: 'dining chair', capacity: 1, confidence: 'high' }
  if (text.includes('meeting-chair') || text.includes('meeting chair')) return { types: ['SIT', 'MEETING'], role: 'meeting chair', capacity: 1, confidence: 'high' }
  if (text.includes('office-chair') || text.includes('executive-chair') || text.includes('desk-chair') || text.includes('desk chair')) {
    return { types: ['SIT', 'WORK'], role: 'workstation chair', capacity: 1, confidence: 'high' }
  }
  if ((text.includes('desk') || text.includes('workstation')) && !text.includes('desktop') && !text.includes('projector')) {
    if (hasNearbySeat(object, objects)) return { skip: true, reason: 'nearby chair already represents the workstation seat' }
    return { types: ['SIT', 'WORK'], role: 'desk/workstation without obvious separate chair', capacity: 1, confidence: 'medium', needsReview: true }
  }
  if (text.includes('conference-table') || text.includes('meeting-table')) {
    return { types: ['MEETING'], role: 'meeting table', capacity: 1, confidence: 'medium', needsReview: true }
  }
  if (category === 'equipment/office' && (text.includes('whiteboard') || text.includes('notice-board'))) {
    return { types: ['OBSERVE'], role: 'board/display', capacity: 1, confidence: 'medium', needsReview: true }
  }

  return { skip: true, reason: 'no conservative activity mapping' }
}

const sideFromOrientation = (object, asset) => {
  const orientation = normalizeText(object.orientation, asset?.orientation)
  if (orientation.includes('back')) return { side: 'north', ambiguous: false }
  if (orientation.includes('left')) return { side: 'west', ambiguous: false }
  if (orientation.includes('right')) return { side: 'east', ambiguous: false }
  if (orientation.includes('front')) return { side: 'south', ambiguous: false }
  return { side: 'south', ambiguous: true }
}

const candidateForSide = (object, side, navigation) => {
  const cellSize = normalizeNavigation(navigation).cellSize
  const padding = Math.max(cellSize, 2)
  const center = objectCenter(object)
  const x = Number(object.x || 0)
  const y = Number(object.y || 0)
  const width = Number(object.width || 0)
  const height = Number(object.height || 0)
  const candidates = {
    north: { x: center.x, y: y - padding },
    south: { x: center.x, y: y + height + padding },
    west: { x: x - padding, y: center.y },
    east: { x: x + width + padding, y: center.y },
  }
  const point = candidates[side] || candidates.south
  return {
    x: Math.max(0, Math.min(100, point.x)),
    y: Math.max(0, Math.min(100, point.y)),
  }
}

const cellCenter = (cell, navigation) => {
  const normalized = normalizeNavigation(navigation)
  return {
    x: Math.max(0, Math.min(100, (cell.column * normalized.cellSize) + (normalized.cellSize / 2))),
    y: Math.max(0, Math.min(100, (cell.row * normalized.cellSize) + (normalized.cellSize / 2))),
  }
}

const findNearestTraversableCell = (target, navigation, preferredType) => {
  const normalized = normalizeNavigation(navigation)
  const maxCellDistance = Math.ceil(ACTIVITY_APPROACH_SEARCH_RADIUS / normalized.cellSize)
  const maxColumn = Math.ceil(100 / normalized.cellSize) - 1
  const maxRow = Math.ceil(100 / normalized.cellSize) - 1
  const origin = getCellAtWorldPosition(target.x, target.y, normalized)
  const candidates = []

  for (let row = origin.row - maxCellDistance; row <= origin.row + maxCellDistance; row += 1) {
    for (let column = origin.column - maxCellDistance; column <= origin.column + maxCellDistance; column += 1) {
      if (row < 0 || column < 0 || row > maxRow || column > maxColumn) continue
      const type = getCellType(normalized, row, column)
      if (type !== preferredType) continue
      const center = cellCenter({ row, column }, normalized)
      if (distanceSquared(center, target) > ACTIVITY_APPROACH_SEARCH_RADIUS * ACTIVITY_APPROACH_SEARCH_RADIUS) continue
      candidates.push({ point: center, distance: distanceSquared(center, target) })
    }
  }

  candidates.sort((a, b) => a.distance - b.distance)
  return candidates[0]?.point || null
}

export const findActivityApproachPoint = (object, asset, navigation) => {
  const { side, ambiguous } = sideFromOrientation(object, asset)
  const target = candidateForSide(object, side, navigation)
  const walkable = findNearestTraversableCell(target, navigation, NAV_CELL_TYPES.WALKABLE)
  if (walkable) return { approachPoint: walkable, cellType: NAV_CELL_TYPES.WALKABLE, needsReview: ambiguous, noValidApproach: false }
  const passage = findNearestTraversableCell(target, navigation, NAV_CELL_TYPES.PASSAGE)
  if (passage) return { approachPoint: passage, cellType: NAV_CELL_TYPES.PASSAGE, needsReview: true, noValidApproach: false }
  return { approachPoint: null, cellType: NAV_CELL_TYPES.UNSET, needsReview: true, noValidApproach: true }
}

export const facingToward = (from, to) => {
  const dx = Number(to?.x) - Number(from?.x)
  const dy = Number(to?.y) - Number(from?.y)
  if (Math.abs(dx) > Math.abs(dy)) return dx >= 0 ? 'EAST' : 'WEST'
  return dy >= 0 ? 'SOUTH' : 'NORTH'
}

const overlapsTypes = (a = [], b = []) => a.some((type) => b.includes(type))

export const hasEquivalentActivityPoint = (candidate, activities) => {
  const points = normalizeActivities(activities).points
  const maxDistanceSquared = ACTIVITY_DUPLICATE_POSITION_RADIUS * ACTIVITY_DUPLICATE_POSITION_RADIUS
  return points.some((point) => {
    const linkedObjectMatches = candidate.linkedObjectId && point.linkedObjectId === candidate.linkedObjectId
    const typeOverlap = overlapsTypes(candidate.types, point.types)
    const nearby = distanceSquared(candidate.position, point.position) <= maxDistanceSquared
    return typeOverlap && (linkedObjectMatches || nearby)
  })
}

export const generateActivityDraft = (scene, assets = []) => {
  const assetsById = Object.fromEntries(assets.map((asset) => [asset.id, asset]))
  const currentActivities = normalizeActivities(scene?.activities)
  const created = []
  const skipped = []
  const recognized = new Set()
  const intentionallySkipped = new Set()

  ;(scene?.objects || []).forEach((object) => {
    const asset = assetsById[object.assetId]
    const classification = classifyActivityObject(object, asset, scene.objects || [])
    if (classification.skip) {
      intentionallySkipped.add(classification.reason)
      skipped.push({ objectId: object.id, assetId: object.assetId, reason: classification.reason })
      return
    }

    recognized.add(classification.role)
    const position = objectCenter(object)
    const approach = findActivityApproachPoint(object, asset, scene.navigation)
    const approachPoint = approach.approachPoint || position
    const needsReview = Boolean(classification.needsReview || approach.needsReview)
    const candidate = createActivityPoint({
      id: `activity-draft-${object.id}`,
      name: titleCase(classification.role),
      types: classification.types,
      position,
      approachPoint,
      facing: facingToward(approachPoint, position),
      capacity: classification.capacity,
      linkedObjectId: object.id,
      metadata: {
        source: 'generated-draft',
        needsReview,
        noValidApproach: approach.noValidApproach,
        generatedFromAssetId: object.assetId,
        generatedRole: classification.role,
        confidence: classification.confidence,
      },
    })

    if (hasEquivalentActivityPoint(candidate, { points: [...currentActivities.points, ...created] })) {
      skipped.push({ objectId: object.id, assetId: object.assetId, reason: 'equivalent activity already exists' })
      return
    }

    created.push(candidate)
  })

  return {
    activities: {
      ...currentActivities,
      points: [...currentActivities.points, ...created],
    },
    created,
    skipped,
    skippedExisting: skipped.filter((item) => item.reason === 'equivalent activity already exists').length,
    skippedUncertain: skipped.filter((item) => item.reason !== 'equivalent activity already exists').length,
    needsReview: created.filter((point) => point.metadata?.needsReview).length,
    noValidApproach: created.filter((point) => point.metadata?.noValidApproach).length,
    recognized: [...recognized],
    intentionallySkipped: [...intentionallySkipped],
  }
}
