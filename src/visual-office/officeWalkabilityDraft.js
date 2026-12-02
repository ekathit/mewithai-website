import { NAV_CELL_SIZE, NAV_CELL_TYPES, createEmptyNavigation, getNavigationCellKey, normalizeNavigation } from './officeNavigation.js'

export const NAV_CHARACTER_RADIUS = 1.4

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const rectIntersects = (a, b) => (
  a.x < b.x + b.width
  && a.x + a.width > b.x
  && a.y < b.y + b.height
  && a.y + a.height > b.y
)

const expandRect = (rect, amount) => ({
  x: clamp(rect.x - amount, 0, 100),
  y: clamp(rect.y - amount, 0, 100),
  width: clamp(rect.width + (amount * 2), 0, 100),
  height: clamp(rect.height + (amount * 2), 0, 100),
})

const objectRect = (object) => ({
  x: Number(object.x) || 0,
  y: Number(object.y) || 0,
  width: Math.max(0, Number(object.width) || 0),
  height: Math.max(0, Number(object.height) || 0),
})

const floorRegions = (scene) => (
  Array.isArray(scene?.floors) && scene.floors.length
    ? scene.floors.map(objectRect)
    : [{ x: 0, y: 0, width: 100, height: 100 }]
)

const isPassageLike = (object) => {
  const text = `${object.assetId || ''} ${object.type || ''} ${object.category || ''} ${object.entranceRole || ''}`.toLowerCase()
  if (text.includes('window')) return false
  return text.includes('door') || text.includes('entrance')
}

const isObstacleLike = (object) => {
  if (isPassageLike(object)) return false
  const text = `${object.assetId || ''} ${object.type || ''} ${object.category || ''} ${object.kind || ''}`.toLowerCase()
  if (text.includes('window')) return false
  return [
    'wall',
    'partition',
    'furniture',
    'equipment',
    'decoration',
    'cabinet',
    'counter',
    'desk',
    'table',
    'bookshelf',
    'shelf',
    'sofa',
    'chair',
    'stool',
    'plant',
    'sink',
    'printer',
    'aquarium',
    'tank',
    'board',
    'projector',
  ].some((keyword) => text.includes(keyword))
}

export const inferObjectFootprint = (object, clearance = NAV_CHARACTER_RADIUS) => {
  const rect = objectRect(object)
  const text = `${object.assetId || ''} ${object.type || ''} ${object.category || ''}`.toLowerCase()

  if (isPassageLike(object)) {
    return {
      ...rect,
      role: 'passage',
      sourceObjectId: object.id,
    }
  }

  if (!isObstacleLike(object)) return null

  if (object.stretchable || text.includes('wall') || text.includes('partition')) {
    return {
      ...expandRect(rect, Math.min(clearance, 0.8)),
      role: 'obstacle',
      sourceObjectId: object.id,
    }
  }

  let widthFactor = 0.78
  let heightFactor = 0.48
  let yBias = 0.46

  if (text.includes('chair') || text.includes('stool')) {
    widthFactor = 0.58
    heightFactor = 0.42
    yBias = 0.48
  } else if (text.includes('plant')) {
    widthFactor = 0.46
    heightFactor = 0.36
    yBias = 0.58
  } else if (text.includes('cabinet') || text.includes('bookshelf') || text.includes('storage')) {
    widthFactor = 0.82
    heightFactor = 0.32
    yBias = 0.66
  } else if (text.includes('counter') || text.includes('desk') || text.includes('table') || object.modularHorizontal) {
    widthFactor = 0.86
    heightFactor = 0.5
    yBias = 0.44
  }

  const footprint = {
    x: rect.x + ((rect.width * (1 - widthFactor)) / 2),
    y: rect.y + (rect.height * yBias),
    width: rect.width * widthFactor,
    height: rect.height * heightFactor,
  }

  return {
    ...expandRect(footprint, clearance),
    role: 'obstacle',
    sourceObjectId: object.id,
  }
}

const cellRect = (column, row, cellSize) => ({
  x: column * cellSize,
  y: row * cellSize,
  width: cellSize,
  height: cellSize,
})

const isInsideInterior = (cell, floors) => floors.some((floor) => rectIntersects(cell, floor))

export const generateDraftWalkability = (scene, options = {}) => {
  const clearance = Number.isFinite(Number(options.characterRadius)) ? Number(options.characterRadius) : NAV_CHARACTER_RADIUS
  const cellSize = normalizeNavigation(scene?.navigation || createEmptyNavigation()).cellSize || NAV_CELL_SIZE
  const columns = Math.ceil((scene?.coordinateSpace?.width || 100) / cellSize)
  const rows = Math.ceil((scene?.coordinateSpace?.height || 100) / cellSize)
  const floors = floorRegions(scene)
  const footprints = (scene?.objects || [])
    .map((object) => inferObjectFootprint(object, clearance))
    .filter(Boolean)
  const obstacles = footprints.filter((footprint) => footprint.role === 'obstacle')
  const passages = footprints.filter((footprint) => footprint.role === 'passage')
  const cells = {}

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const currentCellRect = cellRect(column, row, cellSize)
      if (!isInsideInterior(currentCellRect, floors)) continue
      const key = getNavigationCellKey({ row, column })
      cells[key] = NAV_CELL_TYPES.WALKABLE
      if (obstacles.some((footprint) => rectIntersects(currentCellRect, footprint))) {
        cells[key] = NAV_CELL_TYPES.BLOCKED
      }
      if (passages.some((footprint) => rectIntersects(currentCellRect, footprint))) {
        cells[key] = NAV_CELL_TYPES.PASSAGE
      }
    }
  }

  return {
    navigation: {
      version: 1,
      cellSize,
      cells,
    },
    footprints,
    characterRadius: clearance,
  }
}
