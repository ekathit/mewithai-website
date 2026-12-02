import { useEffect, useMemo, useRef, useState } from 'react'
import { getCellAtWorldPosition, getCellType, isWalkable } from './officeNavigation'
import { getEnabledActivityPoints, getActivitiesNear } from './officeActivities'
import { FACING_ARROW } from './activityTypes'

const directions = { arrowup: [0, -1, 'up'], w: [0, -1, 'up'], arrowdown: [0, 1, 'down'], s: [0, 1, 'down'], arrowleft: [-1, 0, 'left'], a: [-1, 0, 'left'], arrowright: [1, 0, 'right'], d: [1, 0, 'right'] }
const facing = { NORTH: 'up', SOUTH: 'down', EAST: 'right', WEST: 'left' }
export const testActivityFamily = (point, objects) => {
  const object = objects.find((item) => item.id === point.linkedObjectId)
  const text = `${point.name} ${point.tags?.join(' ')} ${object?.assetId || ''}`.toLowerCase()
  if (/phone|โทรศัพท์/.test(text)) return 'PHONE'
  if (/sofa|โซฟา/.test(text)) return 'REST'
  if (point.types.includes('PRINT')) return 'PRINT'
  if (point.types.includes('COFFEE')) return 'COFFEE'
  if (/board|บอร์ด/.test(text)) return 'READ_BOARD'
  if (point.types.includes('RELAX')) return 'REST'
  if (point.types.includes('SIT')) return 'SIT'
  return null
}
const labels = { SIT: 'นั่ง', READ_BOARD: 'อ่านบอร์ด', PRINT: 'ปริ้นเอกสาร', COFFEE: 'ชงกาแฟ', PHONE: 'ใช้โทรศัพท์', REST: 'นั่งพัก' }

// Substeps prevent a held key or slow frame from crossing a blocked cell.
export function testCanMove(navigation, from, to) {
  const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 0.2))
  for (let i = 1; i <= steps; i++) {
    const x = from.x + (to.x - from.x) * i / steps
    const y = from.y + (to.y - from.y) * i / steps
    if (x < 0.35 || y < 0.35 || x > 99.65 || y > 99.65) return false
    if (![[0, 0], [-0.3, 0], [0.3, 0], [0, -0.3], [0, 0.3]].every(([dx, dy]) => isWalkable(navigation, x + dx, y + dy))) return false
  }
  return true
}

export function useManualCharacterTest(scene, baseline, enabled) {
  const [character, setCharacter] = useState(baseline)
  const [activity, setActivity] = useState(null)
  const [family, setFamily] = useState('ALL')
  const characterRef = useRef(character)
  characterRef.current = character
  const keys = useRef(new Set())
  const points = useMemo(() => getEnabledActivityPoints(scene.activities).map((point) => ({ ...point, family: testActivityFamily(point, scene.objects) })).filter((point) => point.family), [scene])
  const selectedPoints = useMemo(() => points.filter((point) => family === 'ALL' || point.family === family), [points, family])
  useEffect(() => {
    if (!enabled) return
    const candidates = Object.entries(scene.navigation?.cells || {}).filter(([, type]) => type === 'walkable').map(([key]) => {
      const [x, y] = key.split(',').map(Number)
      const size = scene.navigation.cellSize
      return { x: (x + 0.5) * size, y: (y + 0.5) * size }
    }).sort((a, b) => Math.hypot(a.x - baseline.x, a.y - baseline.y) - Math.hypot(b.x - baseline.x, b.y - baseline.y))
    const spawn = candidates.find((point) => testCanMove(scene.navigation, point, point))
    setCharacter({ ...baseline, ...(spawn || {}), visible: Boolean(spawn) })
    setActivity(null)
  }, [scene, baseline, enabled])
  useEffect(() => {
    if (!enabled) return
    const clear = () => keys.current.clear()
    const down = (event) => {
      if (event.target.closest('input,select,textarea,button,[contenteditable=true]') || event.ctrlKey || event.metaKey || event.altKey) return
      const key = event.key.toLowerCase()
      if (directions[key]) { event.preventDefault(); keys.current.add(key); setActivity(null) }
      if (key === 'escape') { setActivity(null); clear() }
      if (key === 'e' && !event.repeat) {
        event.preventDefault()
        {
          const current = characterRef.current
          const near = getActivitiesNear({ points: selectedPoints }, current, 2.5).filter((point) => testCanMove(scene.navigation, current, point.approachPoint)).sort((a, b) => Math.hypot(a.approachPoint.x - current.x, a.approachPoint.y - current.y) - Math.hypot(b.approachPoint.x - current.x, b.approachPoint.y - current.y))[0]
          if (!near || current.visible === false) return
          setActivity({ ...near, family: testActivityFamily(near, scene.objects), started: performance.now() })
          clear()
          setCharacter({ ...current, ...near.approachPoint, direction: facing[near.facing], state: 'idle', frame: 0 })
        }
      }
    }
    const up = (event) => keys.current.delete(event.key.toLowerCase())
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear)
    let frame, previous = performance.now()
    const tick = (now) => {
      const dt = Math.min((now - previous) / 1000, 0.05); previous = now
      setCharacter((current) => {
        const inputs = [...keys.current].map((key) => directions[key])
        if (!inputs.length || current.visible === false) return current.state === 'walking' ? { ...current, state: 'idle', frame: 0 } : current
        const dx = Math.sign(inputs.reduce((sum, input) => sum + input[0], 0)), dy = Math.sign(inputs.reduce((sum, input) => sum + input[1], 0))
        const length = Math.hypot(dx, dy) || 1
        const to = { x: current.x + dx / length * 8 / scene.coordinateSpace.aspectRatio * dt, y: current.y + dy / length * 8 * dt }
        const moved = testCanMove(scene.navigation, current, to)
        return { ...current, ...(moved ? to : {}), direction: inputs.at(-1)[2], state: moved && (dx || dy) ? 'walking' : 'idle', frame: Math.floor(now / 140) % 3 }
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); clear(); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear) }
  }, [enabled, scene, selectedPoints])
  useEffect(() => {
    if (activity?.family !== 'PRINT') return
    const timer = setTimeout(() => setActivity(null), 3000)
    return () => clearTimeout(timer)
  }, [activity])
  const nearest = selectedPoints.slice().sort((a, b) => Math.hypot(a.approachPoint.x - character.x, a.approachPoint.y - character.y) - Math.hypot(b.approachPoint.x - character.x, b.approachPoint.y - character.y))[0]
  const nearby = nearest && Math.hypot(nearest.approachPoint.x - character.x, nearest.approachPoint.y - character.y) <= 2.5 && testCanMove(scene.navigation, character, nearest.approachPoint) ? nearest : null
  return { character, activity, points: selectedPoints, nearest, nearby, family, setFamily }
}

export function ManualCharacterPanel({ test, scene, showPoints, setShowPoints }) {
  const [collapsed, setCollapsed] = useState(false)
  const { character: c, activity, nearest, nearby } = test
  const cell = getCellAtWorldPosition(c.x, c.y, scene.navigation)
  return <aside className="manual-character-panel">
    <button type="button" onClick={() => setCollapsed(!collapsed)} aria-expanded={!collapsed}>Character Test {collapsed ? '+' : '-'}</button>
    {!collapsed && <>
      <div>May · {c.x.toFixed(2)} / {c.y.toFixed(2)}</div>
      <div>Facing: {c.direction.toUpperCase()} · {c.state.toUpperCase()}</div>
      <div>Cell: {cell.column},{cell.row} · {getCellType(scene.navigation, cell.row, cell.column)}</div>
      <div>Activity: {activity?.family || 'NONE'}</div>
      <div>Nearest: {nearest?.name || nearest?.id || 'NONE'}</div>
      <div>Approach: {nearest ? `${nearest.approachPoint.x.toFixed(2)}, ${nearest.approachPoint.y.toFixed(2)}` : 'NONE'}</div>
      <div>Arrow / WASD · E · Esc</div>
      <label>Test Activity <select value={test.family} onChange={(event) => { test.setFamily(event.target.value); setShowPoints(true); event.target.blur() }}>
        <option value="ALL">All</option>
        {Object.keys(labels).map((family) => <option key={family} value={family}>{family}</option>)}
      </select></label>
      {!test.points.length && <div>No matching activity in saved data.</div>}
      <label><input type="checkbox" checked={showPoints} onChange={(event) => setShowPoints(event.target.checked)} /> Show Activity Points</label>
      {c.visible === false && <div>No safe WALKABLE spawn in saved data.</div>}
    </>}
    {nearby && !activity && <div>E — {labels[nearby.family]}</div>}
  </aside>
}

export function ManualActivityMarkers({ points }) {
  return points.map((point) => <div key={point.id}>
    <span className="manual-activity-marker" style={{ left: `${point.position.x}%`, top: `${point.position.y}%` }} title={point.name || point.id}>{FACING_ARROW[point.facing]}</span>
    <span className="manual-approach-marker" style={{ left: `${point.approachPoint.x}%`, top: `${point.approachPoint.y}%` }} title={`Approach: ${point.name || point.id}`} />
  </div>)
}
