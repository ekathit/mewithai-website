import { useEffect, useRef, useState } from 'react'
import { drawPenSide, drawPenUp, penSideMotion } from './penSideMotion.js'

export function PenSideExperiment({ src, elapsedMs, cycleMs, mode, upFootLift = 1.6 }) {
  const canvas = useRef(null)
  const [image, setImage] = useState(null)
  useEffect(() => {
    let cancelled = false
    const next = new Image()
    next.onload = () => { if (!cancelled) setImage(next) }
    next.src = src
    return () => { cancelled = true }
  }, [src])
  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    if (!image || !image.src.endsWith(src)) { ctx.clearRect(0, 0, 256, 256); return }
    const motion = penSideMotion(elapsedMs, cycleMs)
    const facing = src.endsWith('/left.png') ? -1 : 1
    motion.nearX *= facing
    motion.farX *= facing
    if (src.endsWith('/back.png')) drawPenUp(ctx, image, elapsedMs, cycleMs, upFootLift)
    else drawPenSide(ctx, image, mode, motion)
    const rgba = ctx.getImageData(0, 0, 256, 256).data
    let x0 = 256, y0 = 256, x1 = 0, y1 = 0
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) if (rgba[(y * 256 + x) * 4 + 3]) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1)
    }
    canvas.current.dataset.visibleBounds = JSON.stringify({ x: x0, y: y0, width: x1-x0, height: y1-y0 })
  }, [image, src, elapsedMs, cycleMs, mode, upFootLift])
  return <>
    {(!image || !image.src.endsWith(src)) && <img src={src} alt="Pen" style={{ width: '100%', height: '100%' }} />}
    <canvas ref={canvas} width={256} height={256} className="pen-side-experiment" aria-label="Pen experimental locomotion" data-mode={mode} data-source={src} />
  </>
}
