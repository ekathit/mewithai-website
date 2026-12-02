export const NAV_CELL_SIZE = 2.5

export const NAV_CELL_TYPES = {
  UNSET: 'unset',
  WALKABLE: 'walkable',
  BLOCKED: 'blocked',
  PASSAGE: 'passage',
}

const validStoredCellTypes = new Set([
  NAV_CELL_TYPES.WALKABLE,
  NAV_CELL_TYPES.BLOCKED,
  NAV_CELL_TYPES.PASSAGE,
])

const positiveNumber = (value, fallback) => {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : fallback
}

export const createEmptyNavigation = (cellSize = NAV_CELL_SIZE) => ({
  version: 1,
  cellSize,
  cells: {},
})

export const normalizeNavigation = (navigation) => {
  const cellSize = positiveNumber(navigation?.cellSize, NAV_CELL_SIZE)
  const rawCells = navigation?.cells && typeof navigation.cells === 'object' ? navigation.cells : {}
  const cells = Object.fromEntries(
    Object.entries(rawCells).filter(([, value]) => validStoredCellTypes.has(value)),
  )

  return {
    version: 1,
    cellSize,
    cells,
  }
}

export const getNavigationCellKey = ({ row, column }) => `${column},${row}`

export const getCellAtWorldPosition = (worldX, worldY, navigation = createEmptyNavigation()) => {
  const cellSize = positiveNumber(navigation?.cellSize, NAV_CELL_SIZE)
  return {
    column: Math.floor(Math.max(0, Math.min(99.999, Number(worldX))) / cellSize),
    row: Math.floor(Math.max(0, Math.min(99.999, Number(worldY))) / cellSize),
  }
}

export const getCellType = (navigation, row, column) => {
  const normalized = normalizeNavigation(navigation)
  return normalized.cells[getNavigationCellKey({ row, column })] || NAV_CELL_TYPES.UNSET
}

export const snapPointToNavigationCellCenter = (point, navigation = createEmptyNavigation()) => {
  const normalized = normalizeNavigation(navigation)
  const cell = getCellAtWorldPosition(point?.x, point?.y, normalized)
  return {
    x: Math.max(0, Math.min(100, (cell.column * normalized.cellSize) + (normalized.cellSize / 2))),
    y: Math.max(0, Math.min(100, (cell.row * normalized.cellSize) + (normalized.cellSize / 2))),
  }
}

export const isTraversableCellType = (cellType) => (
  cellType === NAV_CELL_TYPES.WALKABLE || cellType === NAV_CELL_TYPES.PASSAGE
)

export const isWalkable = (navigation, worldX, worldY) => {
  const cell = getCellAtWorldPosition(worldX, worldY, navigation)
  return isTraversableCellType(getCellType(navigation, cell.row, cell.column))
}

export const getNeighbors = (navigation, cell, coordinateSpace = { width: 100, height: 100 }) => {
  const normalized = normalizeNavigation(navigation)
  const columns = Math.ceil((coordinateSpace.width || 100) / normalized.cellSize)
  const rows = Math.ceil((coordinateSpace.height || 100) / normalized.cellSize)
  return [
    { row: cell.row - 1, column: cell.column },
    { row: cell.row, column: cell.column + 1 },
    { row: cell.row + 1, column: cell.column },
    { row: cell.row, column: cell.column - 1 },
  ]
    .filter((neighbor) => neighbor.row >= 0 && neighbor.column >= 0 && neighbor.row < rows && neighbor.column < columns)
    .map((neighbor) => {
      const type = getCellType(normalized, neighbor.row, neighbor.column)
      return {
        ...neighbor,
        type,
        traversable: isTraversableCellType(type),
      }
    })
}
