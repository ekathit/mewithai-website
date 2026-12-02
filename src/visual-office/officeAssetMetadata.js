const stripVariantWords = (id) => id
  .replace(/-(front|back|left|right)$/g, '')
  .replace(/-(closed|open-left|open-right|open|double-open|double-closed|double-sliding-open|double-sliding-closed)$/g, '')
  .replace(/-(horizontal|vertical|horizontal-top|horizontal-bottom|vertical-left|vertical-right)$/g, '')

const categoryLabels = {
  'architecture/partitions': 'Architecture / Partitions',
  'architecture/windows': 'Architecture / Windows',
  'architecture/walls': 'Architecture / Walls',
  'furniture/office': 'Office Furniture',
  'furniture/desks': 'Furniture / Desks',
  'furniture/chairs': 'Furniture / Chairs',
  'furniture/tables': 'Furniture / Tables',
  'furniture/partitions': 'Furniture / Partitions',
  'furniture/seating': 'Furniture / Seating',
  'furniture/storage': 'Office Furniture / Storage',
  'equipment/computer': 'Equipment / Computers',
  'equipment/office': 'Equipment / Office',
  'equipment/meeting': 'Equipment / Meeting',
  'equipment/pantry': 'Equipment / Pantry',
  'equipment/utility': 'Equipment / Utility',
  'equipment/special': 'Decoration / Special',
}

export const categoryLabel = (category) => categoryLabels[category] || category

export const decorateOfficeAssets = (assets) => {
  const decorated = assets.map((asset) => ({
    ...asset,
    groupId: asset.familyId ? `${asset.category}:${asset.familyId}` : `${asset.category}:${stripVariantWords(asset.id)}`,
    label: asset.label || asset.id.replaceAll('-', ' '),
  }))
  const groups = decorated.reduce((acc, asset) => {
    acc[asset.groupId] ||= []
    acc[asset.groupId].push(asset)
    return acc
  }, {})
  return decorated.map((asset) => ({
    ...asset,
    variants: groups[asset.groupId],
  }))
}

export const groupAssetsByCategory = (assets) => assets.filter((asset) => !asset.libraryHidden).reduce((groups, asset) => {
  groups[asset.category] ||= []
  groups[asset.category].push(asset)
  return groups
}, {})
