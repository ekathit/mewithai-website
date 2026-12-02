export const SPRITE_DIRECTIONS = ['down', 'up', 'left', 'right']

const positive = (n) => Number.isFinite(n) && n > 0
const point = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y)
const rect = (r) => point(r) && positive(r.width) && positive(r.height)

export function validateCharacterSprite(manifest) {
  const errors = []
  if (manifest?.version !== 2) errors.push('Expected sprite version 2')
  if (!positive(manifest?.canvas?.width) || !positive(manifest?.canvas?.height)) errors.push('Invalid canvas')
  if (!point(manifest?.groundAnchor)) errors.push('Invalid groundAnchor')
  if (!rect(manifest?.collisionBox)) errors.push('Invalid collisionBox')
  if (!positive(manifest?.worldUnitsPerPixel)) errors.push('Invalid world scale')
  for (const [id, frame] of Object.entries(manifest?.frames || {})) {
    if (!frame.src?.startsWith('/office/characters/')) errors.push(`${id}: invalid source`)
    if (!positive(frame.sourceSize?.width) || !positive(frame.sourceSize?.height) || !point(frame.sourceGroundAnchor)) errors.push(`${id}: invalid source geometry`)
    for (const key of ['alphaBounds', 'bodyBounds']) {
      const b = frame[key]
      if (!rect(b) || b.x < 0 || b.y < 0 || b.x + b.width > frame.sourceSize?.width || b.y + b.height > frame.sourceSize?.height) errors.push(`${id}: invalid ${key}`)
    }
    if (point(manifest?.groundAnchor) && point(frame.sourceGroundAnchor) && rect(frame.alphaBounds)) {
      const x = manifest.groundAnchor.x - frame.sourceGroundAnchor.x + frame.alphaBounds.x
      const y = manifest.groundAnchor.y - frame.sourceGroundAnchor.y + frame.alphaBounds.y
      if (x < 0 || y < 0 || x + frame.alphaBounds.width > manifest.canvas?.width || y + frame.alphaBounds.height > manifest.canvas?.height) errors.push(`${id}: alpha outside canonical canvas`)
    }
  }
  for (const pose of ['idle', 'walk']) for (const direction of SPRITE_DIRECTIONS) {
    const clip = manifest?.poses?.[pose]?.[direction]
    if (!clip?.frames?.length || clip.frames.some((id) => !manifest.frames?.[id]) || !positive(clip.durationMs) || typeof clip.loop !== 'boolean') errors.push(`${pose}/${direction}: invalid clip`)
  }
  return errors
}

export function resolveCharacterFrame(manifest, pose, direction, elapsedMs = 0) {
  const clip = manifest.poses[pose]?.[direction]
  if (!clip) throw new Error(`Unsupported sprite pose/direction: ${pose}/${direction}`)
  const index = Math.floor(Math.max(0, elapsedMs) / clip.durationMs)
  const frameIndex = clip.loop ? index % clip.frames.length : Math.min(index, clip.frames.length - 1)
  return { ...manifest.frames[clip.frames[frameIndex]], frameId: clip.frames[frameIndex], frameIndex, clip }
}

// One source pixel is one canonical unit. Canvas padding never changes body scale.
export function characterGeometry(manifest, frame, aspectRatio) {
  const unitY = manifest.worldUnitsPerPixel
  const unitX = unitY / aspectRatio
  return {
    unitX, unitY,
    width: manifest.canvas.width * unitX,
    height: manifest.canvas.height * unitY,
    offset: { x: manifest.groundAnchor.x - frame.sourceGroundAnchor.x, y: manifest.groundAnchor.y - frame.sourceGroundAnchor.y },
    collision: {
      x: manifest.collisionBox.x * unitX, y: manifest.collisionBox.y * unitY,
      width: manifest.collisionBox.width * unitX, height: manifest.collisionBox.height * unitY,
    },
  }
}
