// Experimental local-space motion. Never changes world geometry or physics.
export function penSideMotion(elapsedMs, cycleMs = 720, amount = 1) {
  const phase = Math.max(0, elapsedMs) / Math.max(240, cycleMs) * Math.PI * 2
  const swing = Math.sin(phase)
  const strength = Math.max(0, Math.min(1, amount))
  return {
    nearX: 3 * swing * strength,
    farX: -3 * swing * strength,
    nearY: -1.8 * Math.max(0, swing) * strength,
    farY: -1.8 * Math.max(0, -swing) * strength,
    bob: -0.7 * Math.sin(phase * 2) ** 2 * strength,
    lean: 0.35 * swing * strength,
  }
}

export function drawPenUp(ctx, image, elapsedMs, cycleMs = 720, footLift = 1.6) {
  const phase = Math.max(0, elapsedMs) / Math.max(240, cycleMs) * Math.PI * 2
  const swing = Math.sin(phase)
  ctx.clearRect(0, 0, 256, 256)
  ctx.imageSmoothingEnabled = false
  // Back view exposes both feet: retain their actual pixels, no duplicated limb.
  // Only the lower strip moves; the unchanged apron covers the two-pixel join.
  const cut = 218
  for (const [x, lift] of [[0, Math.max(0, swing)], [128, Math.max(0, -swing)]]) {
    ctx.drawImage(image, x, cut, 128, 256-cut, x, cut-footLift*lift, 128, 256-cut)
  }
  ctx.drawImage(image, 0, 0, 256, cut+2, 0, 0, 256, cut+2)
}

export function drawPenSide(ctx, image, mode, motion) {
  ctx.clearRect(0, 0, 256, 256)
  ctx.imageSmoothingEnabled = false
  if (mode === 'sway') {
    ctx.save()
    ctx.translate(128, 240)
    ctx.rotate(motion.lean * Math.PI / 180)
    ctx.drawImage(image, -128, -240)
    ctx.restore()
    return
  }
  // Side PNGs expose one overlapping lower-leg silhouette. Reuse its pixels
  // as two occluded lower-limb layers; this is a prototype, not anatomical art.
  // Two pixels of overlap keep the join hidden under the unchanged apron.
  const cut = 218
  for (const [x, y] of [[motion.farX, motion.farY], [motion.nearX, motion.nearY]]) {
    ctx.drawImage(image, 0, cut, 256, 256 - cut, x, cut + y, 256, 256 - cut)
  }
  ctx.drawImage(image, 0, 0, 256, cut + 2, 0, motion.bob, 256, cut + 2)
}
