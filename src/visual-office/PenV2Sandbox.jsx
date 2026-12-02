import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import penManifest from '../../public/office/characters/pen/v2/manifest.json'
import { OfficeScene } from './OfficeScene'
import { CharacterV2Sprite } from './CharacterV2Sprite'
import { characterGeometry, resolveCharacterFrame, validateCharacterSprite } from './characterSpriteSchema.js'
import { canMoveCharacterV2, findCharacterV2Spawn, stepCharacterV2 } from './characterV2Navigation.js'
import { getDefaultOfficeScene, loadOfficeSceneWithFallback } from './officeLayoutPersistence'
import { penV2QaLocations } from './penV2QaLocations.js'
import './character-v2.css'

const inputKeys = { arrowup: [0, -1, 'up'], w: [0, -1, 'up'], arrowdown: [0, 1, 'down'], s: [0, 1, 'down'], arrowleft: [-1, 0, 'left'], a: [-1, 0, 'left'], arrowright: [1, 0, 'right'], d: [1, 0, 'right'] }
const directionLabels = { down: 'Front', up: 'Back', left: 'Left', right: 'Right' }
const preferredSpawn = { x: 70.5, y: 53.5 }
const initial = { ...preferredSpawn, direction: 'down', pose: 'idle', elapsedMs: 0, visible: false, blocked: false }

export default function PenV2Sandbox() {
  const [scene, setScene] = useState(() => getDefaultOfficeScene())
  const [source, setSource] = useState('loading')
  const [scale, setScale] = useState(penManifest.worldUnitsPerPixel)
  const [debug, setDebug] = useState(true)
  const [sideMode, setSideMode] = useState('steps')
  const [upFootLift, setUpFootLift] = useState(1.6)
  const [frameDuration, setFrameDuration] = useState(penManifest.poses.walk.down.durationMs)
  const [paused, setPaused] = useState(false)
  const [inspectionFrame, setInspectionFrame] = useState(0)
  const [metrics, setMetrics] = useState(null)
  const [worldAspect, setWorldAspect] = useState(null)
  const [qaLocation, setQaLocation] = useState('pantry')
  const locations = useMemo(() => penV2QaLocations(scene), [scene])
  const [character, setCharacter] = useState(initial)
  const keys = useRef(new Set())
  const stage = useRef(null)
  const manifest = useMemo(() => ({ ...penManifest, worldUnitsPerPixel: scale, poses: {
    ...penManifest.poses, walk: { ...penManifest.poses.walk, down: { ...penManifest.poses.walk.down, durationMs: frameDuration } },
  } }), [scale, frameDuration])
  const errors = useMemo(() => validateCharacterSprite(manifest), [manifest])
  const physicsScene = useMemo(() => ({ ...scene, coordinateSpace: { ...scene.coordinateSpace, aspectRatio: worldAspect || scene.coordinateSpace.aspectRatio } }), [scene, worldAspect])
  const box = useMemo(() => characterGeometry(manifest, manifest.frames.front, physicsScene.coordinateSpace.aspectRatio).collision, [manifest, physicsScene.coordinateSpace.aspectRatio])
  const reset = useCallback(() => {
    keys.current.clear()
    const spawn = findCharacterV2Spawn(scene.navigation, box, preferredSpawn, scene.coordinateSpace.aspectRatio)
    setCharacter({ ...initial, ...(spawn || {}), visible: Boolean(spawn) })
  }, [scene, box])
  useEffect(() => {
    let cancelled = false
    const sync = () => loadOfficeSceneWithFallback().then((result) => {
      if (!cancelled) { setScene(result.scene); setSource(result.source || 'existing office') }
    }).catch(() => { if (!cancelled) setSource('fallback; layout load failed') })
    sync()
    window.addEventListener('storage', sync)
    window.addEventListener('mewithai-office-layout-saved', sync)
    return () => { cancelled = true; window.removeEventListener('storage', sync); window.removeEventListener('mewithai-office-layout-saved', sync) }
  }, [])
  useEffect(() => {
    const world = stage.current.querySelector('.office-world-layer')
    const measure = () => {
      const bounds = world.getBoundingClientRect()
      setWorldAspect(bounds.width / bounds.height)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(world)
    measure()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    keys.current.clear()
    setCharacter((current) => {
      if (current.visible && canMoveCharacterV2(scene.navigation, box, current, current)) return current
      const spawn = findCharacterV2Spawn(scene.navigation, box, preferredSpawn, physicsScene.coordinateSpace.aspectRatio)
      return { ...initial, ...(spawn || {}), visible: Boolean(spawn) }
    })
  }, [scene, box, physicsScene.coordinateSpace.aspectRatio])
  useEffect(() => {
    const clear = () => keys.current.clear()
    window.addEventListener('blur', clear)
    const hidden = () => { if (document.hidden) clear() }
    document.addEventListener('visibilitychange', hidden)
    let animation, previous = performance.now()
    const tick = (now) => {
      const dt = (now - previous) / 1000; previous = now
      if (paused) { animation = requestAnimationFrame(tick); return }
      const inputs = [...keys.current].map((key) => inputKeys[key])
      const input = { x: Math.sign(inputs.reduce((n, v) => n + v[0], 0)), y: Math.sign(inputs.reduce((n, v) => n + v[1], 0)), direction: inputs.at(-1)?.[2] || 'down' }
      setCharacter((current) => {
        if (!current.visible || (!inputs.length && current.pose === 'idle' && !current.blocked)) return current
        return stepCharacterV2(current, input, dt, physicsScene, box)
      })
      animation = requestAnimationFrame(tick)
    }
    animation = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(animation); clear(); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', hidden) }
  }, [physicsScene, box, paused])
  const displayedCharacter = paused ? { ...character, pose: 'walk', elapsedMs: inspectionFrame * frameDuration } : character
  const frame = resolveCharacterFrame(manifest, displayedCharacter.pose, displayedCharacter.direction, displayedCharacter.elapsedMs)
  const centerOnPen = useCallback(() => {
    const scroll = stage.current.querySelector('.office-shell-scroll')
    const world = stage.current.querySelector('.office-world-layer').getBoundingClientRect()
    scroll.scrollLeft += world.left - scroll.getBoundingClientRect().left + world.width * character.x / 100 - scroll.clientWidth / 2
  }, [character.x])
  const centered = useRef(false)
  useEffect(() => {
    if (character.visible && !centered.current) { centerOnPen(); centered.current = true }
  }, [character.visible, centerOnPen])
  const goToLocation = (id) => {
    const preferred = locations.find((location) => location.id === id)?.preferred
    if (!preferred) return
    const spawn = findCharacterV2Spawn(scene.navigation, box, preferred, physicsScene.coordinateSpace.aspectRatio)
    keys.current.clear()
    centered.current = false
    setQaLocation(id)
    setCharacter({ ...initial, ...(spawn || {}), visible: Boolean(spawn) })
  }
  const onKey = (event, down) => {
    if (event.target.closest('input,select,button,textarea') || event.ctrlKey || event.metaKey || event.altKey) return
    const key = event.key.toLowerCase()
    if (down && ['5', '6', '7', '8'].includes(key)) {
      event.preventDefault()
      setUpFootLift({ '5': 1.6, '6': 3, '7': 5, '8': 7 }[key])
      return
    }
    if (down && ['1', '2', '3'].includes(key)) {
      event.preventDefault()
      setSideMode({ '1': 'static', '2': 'sway', '3': 'steps' }[key])
      return
    }
    if (inputKeys[key]) { event.preventDefault(); if (down) keys.current.add(key); else keys.current.delete(key) }
  }
  const spriteProps = { manifest, character: displayedCharacter, frame, aspectRatio: physicsScene.coordinateSpace.aspectRatio, sideMode, cycleMs: frameDuration * 4, upFootLift }
  return <section className="pen-v2-sandbox" aria-label="Pen V2 sandbox">
    <div className="pen-v2-toolbar">
      <strong>Pen V2 / Side Lab</strong>
      <label>Side walk <select aria-label="Side walk experiment" value={sideMode} onChange={(e) => setSideMode(e.target.value)}>
        <option value="static">Canonical slide</option><option value="sway">A: Gentle sway</option><option value="steps">B: Layered steps</option>
      </select></label>
      <span>EXPERIMENTAL / Up: short steps / Down: existing frame prototype</span>
      <label>Frame ms <input aria-label="Walk down frame duration" type="number" min="60" max="1000" step="10" value={frameDuration} onChange={(e) => { const n = Number(e.target.value); if (n >= 60 && n <= 1000) setFrameDuration(n) }} /></label>
      <span>Cycle {frameDuration * 4} ms</span>
      <fieldset className="pen-up-lift"><legend>Up foot lift</legend>
        {[1.6, 3, 5, 7].map((value, i) => <label key={value} title={`Up foot lift ${value} canonical px (key ${i + 5})`}>
          <input type="radio" name="up-foot-lift" aria-label={`Up foot lift ${value}`} checked={upFootLift === value} onChange={() => setUpFootLift(value)} />
          {value} px / ~{metrics ? (value * metrics.scale).toFixed(2) : '--'} CSS px
        </label>)}
      </fieldset>
      <label><input aria-label="Pause walk inspection" type="checkbox" checked={paused} onChange={(e) => { keys.current.clear(); setPaused(e.target.checked); setInspectionFrame(0); setCharacter((c) => ({ ...c, pose: 'idle', elapsedMs: 0 })) }} /> Pause</label>
      <button type="button" aria-label="Step walk frame" title="Step walk frame" disabled={!paused} onClick={() => setInspectionFrame((n) => (n + 1) % 4)}>&#9654;|</button>
      <label><input type="checkbox" checked={debug} onChange={(e) => setDebug(e.target.checked)} /> Overlay</label>
      <label>Facing <select aria-label="Pen facing" value={character.direction} onChange={(e) => { keys.current.clear(); setCharacter((c) => ({ ...c, direction: e.target.value, pose: 'idle', elapsedMs: 0 })) }}>{Object.entries(directionLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
      <label>World units / px <input aria-label="Pen world scale" type="number" min="0.015" max="0.07" step="0.0001" value={scale} onChange={(e) => { const n = Number(e.target.value); if (n >= 0.015 && n <= 0.07) setScale(n) }} /></label>
      <label>QA position <select aria-label="Pen QA position" value={qaLocation} onChange={(e) => goToLocation(e.target.value)}>{locations.map((location) => <option key={location.id} value={location.id} disabled={!location.preferred}>{location.label}</option>)}</select></label>
      <button type="button" title="Reset Pen position" aria-label="Reset Pen position" onClick={reset}>&#8634;</button>
      <button type="button" title="Center on Pen" aria-label="Center on Pen" onClick={centerOnPen}>&#8857;</button>
      <div className="pen-v2-pad" role="group" aria-label="Move Pen">
        {['up', 'left', 'down', 'right'].map((direction, i) => <button type="button" key={direction} title={`Walk ${direction}`} aria-label={`Walk ${direction}`} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); keys.current.add(`arrow${direction}`) }} onPointerUp={() => keys.current.delete(`arrow${direction}`)} onPointerCancel={() => keys.current.clear()} onLostPointerCapture={() => keys.current.clear()}>{['\u2191', '\u2190', '\u2193', '\u2192'][i]}</button>)}
      </div>
    </div>
    {debug && <div className="pen-v2-metrics" aria-label="Pen geometry measurements">
      <span>World {character.x.toFixed(3)}, {character.y.toFixed(3)}</span><span>{displayedCharacter.direction} / {displayedCharacter.pose} / frame {frame.frameIndex}: {frame.frameId}</span>
      <span>{frameDuration} ms / {(1000 / frameDuration).toFixed(2)} FPS</span>
      <span>Ground {manifest.groundAnchor.x}, {manifest.groundAnchor.y} / World scale {scale}</span>
      <span>Side experiment: {sideMode} / bounds below: canonical reference, not animated envelope</span>
      <span>Alpha {JSON.stringify(frame.alphaBounds)} / Body {JSON.stringify(frame.bodyBounds)}</span>
      <span>Canvas {manifest.canvas.width} x {manifest.canvas.height}</span><span>Source {frame.sourceSize.width} x {frame.sourceSize.height}</span>
      <span>Body bounds {metrics ? `${metrics.body.width.toFixed(2)} x ${metrics.body.height.toFixed(2)} CSS px` : '--'}</span>
      <span>Alpha bounds {metrics ? `${metrics.alpha.width.toFixed(2)} x ${metrics.alpha.height.toFixed(2)} CSS px` : '--'}</span>
      <span>Scale {metrics?.scale.toFixed(4) || '--'} CSS px/source px</span><span>Footprint {box.width.toFixed(3)} x {box.height.toFixed(3)} world</span>
      <span>Layout: {source}</span><span>{character.blocked ? 'BLOCKED' : 'CLEAR'}</span>
      <span className="pen-v2-legend">Canvas: cyan / Alpha: yellow / Footprint: red / Ground: green</span>
    </div>}
    {errors.length > 0 || !character.visible ? <p role="status">{errors.length ? errors.join('; ') : 'No safe footprint-sized spawn in this navigation map.'}</p> : null}
    <div ref={stage} className="pen-v2-stage" tabIndex={0} aria-label="Pen movement canvas" onKeyDown={(e) => onKey(e, true)} onKeyUp={(e) => onKey(e, false)} onBlur={() => keys.current.clear()} onPointerDown={() => stage.current.focus({ preventScroll: true })}>
      <OfficeScene scene={scene}
        renderWorldOverlay={character.visible && !errors.length ? (getZIndex) => <CharacterV2Sprite {...spriteProps} zIndex={getZIndex({ ...character, width: frame.bodyBounds.width * scale / physicsScene.coordinateSpace.aspectRatio })} onMetrics={setMetrics} /> : null}
        uiOverlay={character.visible && debug && !errors.length ? <CharacterV2Sprite {...spriteProps} debug /> : null} />
    </div>
  </section>
}
