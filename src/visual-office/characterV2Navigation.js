import { isTraversableCellType } from './officeNavigation.js'

const EPSILON = 1e-8
const insideWorld = (p, box) => p.x + box.x >= 0 && p.y + box.y >= 0 && p.x + box.x + box.width <= 100 && p.y + box.y + box.height <= 100

// Sweep the ground point against each cell expanded by the entire footprint.
// This catches thin barriers and diagonal corners even across a long frame.
function segmentEntersRect(from, to, rect) {
  let enter = 0, leave = 1
  for (const axis of ['x', 'y']) {
    const min = rect[axis] + EPSILON
    const max = rect[axis] + rect[axis === 'x' ? 'width' : 'height'] - EPSILON
    const delta = to[axis] - from[axis]
    if (Math.abs(delta) < EPSILON) {
      if (from[axis] <= min || from[axis] >= max) return false
    } else {
      const a = (min - from[axis]) / delta, b = (max - from[axis]) / delta
      enter = Math.max(enter, Math.min(a, b))
      leave = Math.min(leave, Math.max(a, b))
      if (enter > leave) return false
    }
  }
  return enter <= leave
}

export function canMoveCharacterV2(navigation, box, from, to) {
  if (![from.x, from.y, to.x, to.y].every(Number.isFinite) || !insideWorld(from, box) || !insideWorld(to, box)) return false
  const size = navigation.cellSize
  const x0 = Math.floor((Math.min(from.x, to.x) + box.x) / size)
  const x1 = Math.floor((Math.max(from.x, to.x) + box.x + box.width - EPSILON) / size)
  const y0 = Math.floor((Math.min(from.y, to.y) + box.y) / size)
  const y1 = Math.floor((Math.max(from.y, to.y) + box.y + box.height - EPSILON) / size)
  for (let row = y0; row <= y1; row++) for (let column = x0; column <= x1; column++) {
    if (isTraversableCellType(navigation.cells[`${column},${row}`])) continue
    if (segmentEntersRect(from, to, {
      x: column * size - box.x - box.width,
      y: row * size - box.y - box.height,
      width: size + box.width, height: size + box.height,
    })) return false
  }
  return true
}

export function findCharacterV2Spawn(navigation, box, preferred, aspectRatio) {
  const candidates = Object.entries(navigation.cells).filter(([, type]) => isTraversableCellType(type)).map(([key]) => {
    const [column, row] = key.split(',').map(Number)
    return { x: (column + 0.5) * navigation.cellSize, y: (row + 0.5) * navigation.cellSize }
  }).sort((a, b) => Math.hypot((a.x - preferred.x) * aspectRatio, a.y - preferred.y) - Math.hypot((b.x - preferred.x) * aspectRatio, b.y - preferred.y))
  return candidates.find((p) => canMoveCharacterV2(navigation, box, p, p)) || null
}

export function stepCharacterV2(current, input, dt, scene, box) {
  const length = Math.hypot(input.x, input.y)
  if (!length) return { ...current, pose: 'idle', elapsedMs: 0, blocked: false }
  const seconds = Math.min(Math.max(dt, 0), 0.05)
  const to = {
    x: current.x + input.x / length * 8 * seconds / scene.coordinateSpace.aspectRatio,
    y: current.y + input.y / length * 8 * seconds,
  }
  const moved = canMoveCharacterV2(scene.navigation, box, current, to)
  return { ...current, ...(moved ? to : {}), direction: input.direction, pose: moved ? 'walk' : 'idle', elapsedMs: moved ? (current.pose === 'walk' ? current.elapsedMs : 0) + seconds * 1000 : 0, blocked: !moved }
}
