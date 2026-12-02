export function penV2QaLocations(scene) {
  const cabinet = scene.objects.find((object) => object.assetId === 'office-cabinet-tall-front')
  const beside = (assetId, side = 'right') => {
    const o = scene.objects.find((object) => object.assetId === assetId)
    return o ? { x: side === 'left' ? o.x - 2 : o.x + o.width + 2, y: o.y + o.height + 1 } : null
  }
  return [
    { id: 'pantry', label: 'Pantry counter', preferred: { x: 71.25, y: 53.75 } },
    { id: 'workstation', label: 'Workstation', preferred: beside('office-desk-plain-front-wide', 'left') },
    { id: 'chair', label: 'Office chair', preferred: beside('office-chair-back') },
    { id: 'sofa', label: 'Sofa', preferred: beside('office-sofa-pastel-front') },
    { id: 'aquarium', label: 'Aquarium', preferred: beside('aquarium-with-cabinet') },
    { id: 'cabinet', label: 'Cabinets / shelves', preferred: cabinet ? { x: cabinet.x + cabinet.width / 2, y: cabinet.y + cabinet.height + 4 } : null },
    { id: 'open', label: 'Open walking space', preferred: { x: 51.25, y: 63.75 } },
  ]
}
