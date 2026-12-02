const assetIdFromPath = (asset) => asset.split('/').pop().replace(/\.png$/, '')

export const officeLayout = {
  coordinateSpace: { width: 100, height: 100, aspectRatio: 1.5 },
  floors: [
    { id: 'floor-open-workspace', room: 'open_workspace', x: 3, y: 4, width: 68, height: 69, material: 'wood' },
    { id: 'floor-may-room', room: 'may_room', x: 3, y: 4, width: 25, height: 28, material: 'wood' },
    { id: 'floor-founder-room', room: 'founder_room', x: 71, y: 4, width: 26, height: 27, material: 'wood' },
    { id: 'floor-pantry', room: 'pantry', x: 71, y: 31, width: 26, height: 20, material: 'light-tile' },
    { id: 'floor-small-meeting', room: 'small_meeting_room', x: 71, y: 51, width: 26, height: 21, material: 'gray-tile' },
    { id: 'floor-main-meeting', room: 'main_meeting_room', x: 28, y: 72, width: 69, height: 24, material: 'blue-gray-tile' },
    { id: 'floor-entrance', room: 'entrance', x: 3, y: 72, width: 25, height: 24, material: 'wood' },
  ],
  architecture: [],
  furniture: [],
  equipment: [],
  decoration: [],
  characters: [],
}

export const defaultOfficeScene = {
  version: 1,
  coordinateSpace: officeLayout.coordinateSpace,
  floors: officeLayout.floors,
  navigation: {
    version: 1,
    cellSize: 2.5,
    cells: {},
  },
  activities: {
    version: 1,
    points: [],
  },
  objects: officeLayout.architecture.map((object) => ({
    ...object,
    assetId: assetIdFromPath(object.asset),
  })),
}
