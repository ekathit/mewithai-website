import { useEffect, useRef } from 'react'
import { characterGeometry } from './characterSpriteSchema.js'
import { PenSideExperiment } from './PenSideExperiment'

export function CharacterV2Sprite({ manifest, character, frame, aspectRatio, debug = false, zIndex, onMetrics, sideMode = 'static', cycleMs = 720, upFootLift = 1.6 }) {
  const ref = useRef(null)
  const g = characterGeometry(manifest, frame, aspectRatio)
  const { canvas, groundAnchor, collisionBox } = manifest
  const position = (box) => ({ left: `${box.x / canvas.width * 100}%`, top: `${box.y / canvas.height * 100}%`, width: `${box.width / canvas.width * 100}%`, height: `${box.height / canvas.height * 100}%` })
  useEffect(() => {
    if (debug || !onMetrics) return
    const measure = () => {
      const bounds = ref.current.getBoundingClientRect()
      const scale = bounds.height / canvas.height
      onMetrics({ scale, source: frame.sourceSize, body: { width: frame.bodyBounds.width * scale, height: frame.bodyBounds.height * scale }, alpha: { width: frame.alphaBounds.width * scale, height: frame.alphaBounds.height * scale }, canvas: { width: bounds.width, height: bounds.height } })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(ref.current)
    measure()
    return () => observer.disconnect()
  }, [debug, onMetrics, canvas.height, frame.sourceSize, frame.bodyBounds, frame.alphaBounds])
  return <div ref={ref} className={`character-v2-canvas ${debug ? 'is-debug' : 'is-art'}`}
    data-character-v2={debug ? 'overlay' : manifest.id}
    data-direction={character.direction} data-pose={character.pose} data-frame={frame.frameIndex}
    data-world-x={character.x} data-world-y={character.y}
    style={{ left: `${character.x}%`, top: `${character.y}%`, width: `${g.width}%`, height: `${g.height}%`, transform: `translate(${-groundAnchor.x / canvas.width * 100}%, ${-groundAnchor.y / canvas.height * 100}%)`, zIndex }}>
    {debug ? <>
      <span className="character-v2-alpha" style={position({ ...frame.alphaBounds, x: g.offset.x + frame.alphaBounds.x, y: g.offset.y + frame.alphaBounds.y })} />
      <span className="character-v2-collision" style={position({ ...collisionBox, x: groundAnchor.x + collisionBox.x, y: groundAnchor.y + collisionBox.y })} />
      <span className="character-v2-ground" style={{ left: `${groundAnchor.x / canvas.width * 100}%`, top: `${groundAnchor.y / canvas.height * 100}%` }} />
    </> : <div className="office-scene-visual-lighting character-v2-lighting" data-lighting-treatment="ambient">
      {sideMode !== 'static' && character.pose === 'walk' && ['left', 'right', 'up'].includes(character.direction)
        ? <PenSideExperiment src={frame.src} elapsedMs={character.elapsedMs} cycleMs={cycleMs} mode={sideMode} upFootLift={upFootLift} />
        : <img src={frame.src} alt="Pen" draggable="false" style={position({ ...g.offset, ...frame.sourceSize })} />}
    </div>}
  </div>
}
