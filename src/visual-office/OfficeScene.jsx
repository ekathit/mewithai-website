import { useEffect, useRef, useState } from 'react'
import { FACING_ARROW } from './activityTypes'
import { isModularHorizontalSceneObject, isSlidingEntranceSceneObject, isStretchableSceneObject, stretchableLengthAxis, stretchableThicknessAxis } from './officeLayoutPersistence'
import { normalizeActivities, snapActivityApproachPoint } from './officeActivities'
import { NAV_CELL_SIZE, NAV_CELL_TYPES, getCellAtWorldPosition, normalizeNavigation } from './officeNavigation'
import { SlidingGlassEntrance } from './SlidingGlassEntrance'
import { OfficeCharacterSprite } from './OfficeCharacterSprite'
import { ManualActivityMarkers } from './ManualCharacterTest'
import { getOfficeLightingState, getOfficeLightingVisual, isOfficeLightingExemptObject, resolveOfficeLightingPreview } from './officeLighting'
import { getOfficeDaylightSpillIntensity, getOfficeTimeOfDay } from './timeOfDay'

const gridSize = 1
const snap = (value, enabled) => enabled ? Math.round(value / gridSize) * gridSize : value
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const objectStyle = (object) => ({
  left: `${object.x}%`,
  top: `${object.y}%`,
  width: `${object.width}%`,
  height: `${object.height}%`,
  zIndex: object.zIndex,
  transform: object.flipX ? `scaleX(-1) ${object.rotation ? `rotate(${object.rotation}deg)` : ''}` : object.rotation ? `rotate(${object.rotation}deg)` : undefined,
})

const sceneObjectText = (object) => [
  object?.id,
  object?.assetId,
  object?.asset,
  object?.category,
  object?.kind,
  object?.type,
  object?.timeVariantFamily,
].filter(Boolean).join(' ').toLowerCase()

const isWindowSceneObject = (object) => Boolean(object?.timeVariantAssets) || sceneObjectText(object).includes('window')

const isWallSceneObject = (object) => object?.stretchable === true
  || object?.type === 'wall'
  || object?.category === 'architecture/walls'
  || sceneObjectText(object).includes('wall-office')

const explicitZIndex = (object) => {
  const value = Number(object.zIndex)
  return Number.isFinite(value) ? value : null
}

const defaultWorldZIndex = (object) => {
  if (isWallSceneObject(object)) return 10
  if (isWindowSceneObject(object)) return 20
  return 30
}

const worldObjectStyle = (object) => {
  const baseStyle = objectStyle(object)
  return { ...baseStyle, zIndex: explicitZIndex(object) ?? defaultWorldZIndex(object) }
}

const daylightSpillStyle = (object, intensity) => {
  const baseZIndex = explicitZIndex(object) ?? defaultWorldZIndex(object)
  const spillX = Number(object.x || 0) - (Number(object.width || 0) * 0.08)
  const spillY = Number(object.y || 0) - (Number(object.height || 0) * 0.28)
  const spillWidth = Number(object.width || 0) * 1.16
  const spillHeight = Number(object.height || 0) * 1.64

  return {
    left: `${Math.max(0, spillX)}%`,
    top: `${Math.max(0, spillY)}%`,
    width: `${Math.min(100 - Math.max(0, spillX), spillWidth)}%`,
    height: `${Math.min(100 - Math.max(0, spillY), spillHeight)}%`,
    zIndex: Math.max(0, baseZIndex - 1),
    '--office-daylight-spill-opacity': intensity,
  }
}

const stretchableStyle = (object) => ({
  ...objectStyle(object),
  transform: undefined,
  '--stretchable-cap-size': `${object.capSize ?? 18}px`,
  '--stretchable-slice-size': `${object.sliceSize ?? object.capSize ?? 18}`,
})

const worldStretchableStyle = (object) => ({
  ...stretchableStyle(object),
  zIndex: explicitZIndex(object) ?? defaultWorldZIndex(object),
})

const stretchablePieceStyle = (object) => ({
  '--stretchable-image': `url(${object.asset})`,
})

const wallResizeAxis = (object, edge) => {
  const orientation = object.orientation === 'vertical' ? 'vertical' : 'horizontal'
  const lengthAxis = stretchableLengthAxis(object)
  const thicknessAxis = stretchableThicknessAxis(object)
  const horizontalLength = orientation === 'horizontal' && ['left', 'right'].includes(edge)
  const verticalLength = orientation === 'vertical' && ['top', 'bottom'].includes(edge)
  const isLength = horizontalLength || verticalLength
  return {
    dimensionKey: isLength ? 'length' : 'thickness',
    sizeAxis: isLength ? lengthAxis : thicknessAxis,
    positionAxis: ['left', 'right'].includes(edge) ? 'x' : 'y',
    isStartEdge: ['left', 'top'].includes(edge),
  }
}

function StretchableObject({ object }) {
  const orientation = object.orientation === 'vertical' ? 'vertical' : 'horizontal'
  return <div className={`office-stretchable-object stretchable-${orientation}`} style={stretchablePieceStyle(object)} aria-hidden="true" />
}

function ModularHorizontalObject({ object }) {
  const parts = object.modularParts || {}
  const metrics = object.modularMetrics || {}
  const slot = metrics.powerSlot || {}
  const nativeHeight = metrics.nativeHeight || object.height || 1
  const slotTop = Number.isFinite(Number(slot.top)) ? (Number(slot.top) / nativeHeight) * 100 : 28
  const slotHeight = Number.isFinite(Number(slot.height)) ? (Number(slot.height) / nativeHeight) * 100 : 11

  if (!parts.left || !parts.center || !parts.right || !parts.powerSlot) {
    return <img className={`office-scene-object office-${object.kind}`} src={object.asset} alt="" draggable="false" />
  }

  return <div
    className="office-modular-horizontal-object"
    style={{
      '--modular-center-image': `url(${parts.center})`,
      '--modular-slot-top': `${slotTop}%`,
      '--modular-slot-height': `${slotHeight}%`,
    }}
    aria-hidden="true"
  >
    <img className="office-modular-end office-modular-left" src={parts.left} alt="" draggable="false" />
    <div className="office-modular-center" />
    <img className="office-modular-end office-modular-right" src={parts.right} alt="" draggable="false" />
    <img className="office-modular-power-slot" src={parts.powerSlot} alt="" draggable="false" />
  </div>
}

function SceneObjectVisual({ object, asset, editable, preview, slidingDoorPreview }) {
  const stretchable = isStretchableSceneObject(object)
  const modularHorizontal = isModularHorizontalSceneObject(object)
  const slidingEntrance = isSlidingEntranceSceneObject(object)

  if (stretchable) return <StretchableObject object={object} />
  if (modularHorizontal) return <ModularHorizontalObject object={{ ...object, asset }} />
  if (slidingEntrance) return <SlidingGlassEntrance object={object} editable={editable} preview={preview} previewState={slidingDoorPreview} />
  return <img className={`office-scene-object office-${object.kind}`} src={asset} alt="" draggable="false" />
}

const navigationCellColor = {
  [NAV_CELL_TYPES.WALKABLE]: 'rgba(66, 156, 92, .38)',
  [NAV_CELL_TYPES.BLOCKED]: 'rgba(210, 72, 45, .42)',
  [NAV_CELL_TYPES.PASSAGE]: 'rgba(50, 112, 214, .42)',
}

function NavigationOverlay({ navigation, coordinateSpace, activeTool, onPaintCell, onCommit }) {
  const overlayRef = useRef(null)
  const paintingRef = useRef(false)
  const paintedKeysRef = useRef(new Set())
  const normalizedNavigation = normalizeNavigation(navigation)
  const cellSize = normalizedNavigation.cellSize || NAV_CELL_SIZE
  const columns = Math.ceil((coordinateSpace?.width || 100) / cellSize)
  const rows = Math.ceil((coordinateSpace?.height || 100) / cellSize)
  const paintedCells = Object.entries(normalizedNavigation.cells)

  const eventToCell = (event) => {
    const rect = overlayRef.current.getBoundingClientRect()
    const worldX = ((event.clientX - rect.left) / rect.width) * (coordinateSpace?.width || 100)
    const worldY = ((event.clientY - rect.top) / rect.height) * (coordinateSpace?.height || 100)
    return getCellAtWorldPosition(worldX, worldY, normalizedNavigation)
  }

  const paintFromEvent = (event) => {
    const cell = eventToCell(event)
    if (cell.row < 0 || cell.column < 0 || cell.row >= rows || cell.column >= columns) return
    const key = `${cell.column},${cell.row}`
    if (paintedKeysRef.current.has(key)) return
    paintedKeysRef.current.add(key)
    onPaintCell?.(cell)
  }

  const beginPaint = (event) => {
    event.preventDefault()
    event.stopPropagation()
    paintingRef.current = true
    paintedKeysRef.current = new Set()
    paintFromEvent(event)
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const continuePaint = (event) => {
    if (!paintingRef.current) return
    event.preventDefault()
    event.stopPropagation()
    paintFromEvent(event)
  }

  const endPaint = (event) => {
    if (!paintingRef.current) return
    event.preventDefault()
    event.stopPropagation()
    paintingRef.current = false
    paintedKeysRef.current = new Set()
    onCommit?.()
  }

  return <div
    ref={overlayRef}
    className="office-navigation-overlay"
    style={{
      '--nav-cell-size-x': `${100 / columns}%`,
      '--nav-cell-size-y': `${100 / rows}%`,
    }}
    data-navigation-tool={activeTool}
    onPointerDown={beginPaint}
    onPointerMove={continuePaint}
    onPointerUp={endPaint}
    onPointerCancel={endPaint}
  >
    {paintedCells.map(([key, type]) => {
      const [column, row] = key.split(',').map(Number)
      if (!Number.isFinite(column) || !Number.isFinite(row)) return null
      return <div
        key={key}
        className={`office-navigation-cell cell-${type}`}
        style={{
          left: `${column * cellSize}%`,
          top: `${row * cellSize}%`,
          width: `${cellSize}%`,
          height: `${cellSize}%`,
          backgroundColor: navigationCellColor[type],
        }}
        aria-hidden="true"
      />
    })}
  </div>
}

function NavigationReferenceOverlay({ navigation, coordinateSpace }) {
  const normalizedNavigation = normalizeNavigation(navigation)
  const cellSize = normalizedNavigation.cellSize || NAV_CELL_SIZE
  const columns = Math.ceil((coordinateSpace?.width || 100) / cellSize)
  const rows = Math.ceil((coordinateSpace?.height || 100) / cellSize)

  return <div
    className="office-navigation-overlay is-reference"
    style={{
      '--nav-cell-size-x': `${100 / columns}%`,
      '--nav-cell-size-y': `${100 / rows}%`,
    }}
    aria-hidden="true"
  >
    {Object.entries(normalizedNavigation.cells).map(([key, type]) => {
      const [column, row] = key.split(',').map(Number)
      if (!Number.isFinite(column) || !Number.isFinite(row)) return null
      return <div
        key={key}
        className={`office-navigation-cell cell-${type}`}
        style={{
          left: `${column * cellSize}%`,
          top: `${row * cellSize}%`,
          width: `${cellSize}%`,
          height: `${cellSize}%`,
          backgroundColor: navigationCellColor[type],
        }}
      />
    })}
  </div>
}

function ActivityOverlay({
  activities,
  navigation,
  selectedActivityId,
  activityFilter,
  snapEnabled,
  onActivitySelect,
  onActivityPointChange,
  onActivityCommit,
}) {
  const overlayRef = useRef(null)
  const dragRef = useRef(null)
  const normalizedActivities = normalizeActivities(activities)
  const points = normalizedActivities.points.filter((point) => (
    activityFilter === 'all'
      || point.id === selectedActivityId
      || (activityFilter === 'manual' && point.metadata?.source !== 'generated-draft')
      || (activityFilter === 'generated' && point.metadata?.source === 'generated-draft')
      || (activityFilter === 'needs-review' && point.metadata?.needsReview)
      || point.types.includes(activityFilter)
  ))

  const eventToPoint = (event) => {
    const rect = overlayRef.current.getBoundingClientRect()
    return {
      x: clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100),
      y: clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100),
    }
  }

  const beginActivityDrag = (event, point, dragType) => {
    event.preventDefault()
    event.stopPropagation()
    onActivitySelect?.(point.id)
    dragRef.current = { id: point.id, dragType }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag) return
    event.preventDefault()
    event.stopPropagation()
    const rawPoint = eventToPoint(event)
    const nextPoint = drag.dragType === 'approach'
      ? snapActivityApproachPoint(rawPoint, navigation)
      : {
        x: clamp(snap(rawPoint.x, snapEnabled), 0, 100),
        y: clamp(snap(rawPoint.y, snapEnabled), 0, 100),
      }
    onActivityPointChange?.(drag.id, {
      [drag.dragType === 'approach' ? 'approachPoint' : 'position']: nextPoint,
    }, { continuous: true })
  }

  const endActivityDrag = (event) => {
    if (!dragRef.current) return
    event.preventDefault()
    event.stopPropagation()
    dragRef.current = null
    onActivityCommit?.()
  }

  return <div
    ref={overlayRef}
    className="office-activity-overlay"
    onPointerMove={handlePointerMove}
    onPointerUp={endActivityDrag}
    onPointerCancel={endActivityDrag}
  >
    <svg className="office-activity-connectors" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {points.map((point) => <line
        key={`line-${point.id}`}
        x1={point.position.x}
        y1={point.position.y}
        x2={point.approachPoint.x}
        y2={point.approachPoint.y}
        className={point.id === selectedActivityId ? 'is-selected' : ''}
      />)}
    </svg>
    {points.map((point) => {
      const selected = point.id === selectedActivityId
      const label = point.name || point.types[0] || 'Activity'
      return <div key={point.id} className={`office-activity-group ${selected ? 'is-selected' : ''}`}>
        <button
          type="button"
          className="office-activity-marker"
          style={{ left: `${point.position.x}%`, top: `${point.position.y}%` }}
          aria-label={`Activity point ${label}`}
          onPointerDown={(event) => beginActivityDrag(event, point, 'position')}
          onClick={(event) => {
            event.stopPropagation()
            onActivitySelect?.(point.id)
          }}
        >
          <span>{FACING_ARROW[point.facing] || '↓'}</span>
          <b>{label}</b>
          {point.types.length > 1 ? <em>+{point.types.length - 1}</em> : null}
          {point.metadata?.source === 'generated-draft' ? <em>Draft</em> : null}
        </button>
        <button
          type="button"
          className="office-activity-approach"
          style={{ left: `${point.approachPoint.x}%`, top: `${point.approachPoint.y}%` }}
          aria-label={`Approach point for ${label}; character will stand here`}
          title="Approach: character will stand here"
          onPointerDown={(event) => beginActivityDrag(event, point, 'approach')}
          onClick={(event) => {
            event.stopPropagation()
            onActivitySelect?.(point.id)
          }}
        />
      </div>
    })}
  </div>
}

export function OfficeScene({
  scene,
  characters = [],
  renderWorldOverlay = null,
  uiOverlay = null,
  manualTest = null,
  showTestPoints = false,
  editable = false,
  preview = false,
  editorMode = 'layout',
  selectedId,
  onSelectObject,
  onObjectChange,
  onObjectCommit,
  onCanvasDrop,
  activeNavigationTool = NAV_CELL_TYPES.WALKABLE,
  onNavigationPaint,
  onNavigationCommit,
  navigationFootprints = [],
  showNavigationFootprints = false,
  activities,
  selectedActivityId,
  activityMode = 'idle',
  activityFilter = 'all',
  linkedObjectIdToHighlight,
  onActivitySelect,
  onActivityPointChange,
  onActivityCommit,
  onActivityCanvasPoint,
  onPickLinkedObject,
  gridVisible = false,
  snapEnabled = false,
  zoom = 1,
  windowTimePreview = 'auto',
  lightingPreview = 'auto',
  slidingDoorPreview = 'closed',
}) {
  const stageRef = useRef(null)
  const dragRef = useRef(null)
  const [officeTimeSample, setOfficeTimeSample] = useState(() => new Date())
  const [officeWindowTimeOfDay, setOfficeWindowTimeOfDay] = useState(() => getOfficeTimeOfDay())
  const [officeDaylightSpillIntensity, setOfficeDaylightSpillIntensity] = useState(() => getOfficeDaylightSpillIntensity())
  const [officeLightingState, setOfficeLightingState] = useState(() => getOfficeLightingState())

  useEffect(() => {
    if (windowTimePreview !== 'auto') return undefined
    const updateTimeOfDay = () => {
      const now = new Date()
      setOfficeTimeSample(now)
      setOfficeWindowTimeOfDay(getOfficeTimeOfDay(now))
      setOfficeDaylightSpillIntensity(getOfficeDaylightSpillIntensity(now))
    }
    updateTimeOfDay()
    const interval = window.setInterval(updateTimeOfDay, 60000)
    return () => window.clearInterval(interval)
  }, [windowTimePreview])

  const resolvedWindowTimeOfDay = windowTimePreview === 'auto' ? officeWindowTimeOfDay : windowTimePreview
  const daylightSpillIntensity = windowTimePreview === 'auto'
    ? officeDaylightSpillIntensity
    : getOfficeDaylightSpillIntensity(new Date(), windowTimePreview)
  const resolvedLightingPreview = resolveOfficeLightingPreview(lightingPreview)

  useEffect(() => {
    if (resolvedLightingPreview) return undefined
    const updateLightingState = () => {
      const now = new Date()
      setOfficeTimeSample(now)
      setOfficeLightingState(getOfficeLightingState(now))
    }
    const handleVisibilityChange = () => {
      if (!document.hidden) updateLightingState()
    }
    updateLightingState()
    const interval = window.setInterval(updateLightingState, 60000)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', updateLightingState)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', updateLightingState)
    }
  }, [resolvedLightingPreview])

  const resolvedLightingState = resolvedLightingPreview || officeLightingState
  const lightingVisual = getOfficeLightingVisual(resolvedLightingState, {
    date: officeTimeSample,
    windowTimeOfDay: resolvedWindowTimeOfDay,
    lightingPreviewActive: Boolean(resolvedLightingPreview),
  })
  const stageStyle = {
    aspectRatio: scene.coordinateSpace.aspectRatio,
    transform: `scale(${zoom})`,
    transformOrigin: 'top left',
    '--office-lighting-overlay-color': lightingVisual.overlayColor,
    '--office-lighting-overlay-opacity': lightingVisual.overlayOpacity,
    '--office-foreground-ambient-brightness': lightingVisual.foregroundBrightness ?? 1,
    '--office-lighting-transition-duration': lightingVisual.transitionDuration,
  }

  useEffect(() => {
    const sceneStage = stageRef.current
    const homeStage = sceneStage?.closest('.office-home-stage')
    const homePage = homeStage?.closest('.office-home-page')
    if (!homeStage) return undefined
    homeStage.dataset.lightingState = resolvedLightingState
    if (homePage) homePage.dataset.lightingState = resolvedLightingState
    return () => {
      delete homeStage.dataset.lightingState
      if (homePage) delete homePage.dataset.lightingState
    }
  }, [resolvedLightingState])

  const resolveObjectAsset = (object) => object.timeVariantAssets?.[resolvedWindowTimeOfDay] || object.asset
  const layoutEditingEnabled = editable && !preview && editorMode === 'layout'
  const walkabilityEditingEnabled = editable && !preview && editorMode === 'walkability'
  const activitiesEditingEnabled = editable && !preview && editorMode === 'activities'
  const pickingLinkedObject = activitiesEditingEnabled && activityMode === 'pick-linked'

  const clientToPercent = (event) => {
    const rect = stageRef.current.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      rect,
    }
  }

  const beginMove = (event, object) => {
    if (pickingLinkedObject) {
      event.preventDefault()
      event.stopPropagation()
      onPickLinkedObject?.(object.id)
      return
    }
    if (!layoutEditingEnabled) return
    event.stopPropagation()
    onSelectObject?.(object.id)
    const point = clientToPercent(event)
    dragRef.current = {
      mode: 'move',
      id: object.id,
      startPointer: point,
      startObject: { ...object },
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const beginResize = (event, object, endpoint = 'corner') => {
    if (!layoutEditingEnabled) return
    event.stopPropagation()
    onSelectObject?.(object.id)
    const point = clientToPercent(event)
    dragRef.current = {
      mode: 'resize',
      id: object.id,
      endpoint,
      startPointer: point,
      startObject: { ...object },
      aspect: object.aspectRatio || (object.height ? object.width / object.height : 1),
      modularHorizontal: isModularHorizontalSceneObject(object),
      minWidth: object.modularMetrics?.minWidth ?? object.minWidth ?? 1,
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag || !layoutEditingEnabled) return
    const point = clientToPercent(event)
    const dx = point.x - drag.startPointer.x
    const dy = point.y - drag.startPointer.y
    if (drag.mode === 'move') {
      onObjectChange?.(drag.id, {
        x: clamp(snap(drag.startObject.x + dx, snapEnabled), 0, 100),
        y: clamp(snap(drag.startObject.y + dy, snapEnabled), 0, 100),
      })
    } else if (drag.mode === 'stretch') {
      const start = drag.startObject
      const { dimensionKey, sizeAxis, positionAxis, isStartEdge } = wallResizeAxis(start, drag.edge)
      const delta = positionAxis === 'x' ? dx : dy
      const startSize = start[dimensionKey] ?? start[sizeAxis]
      const startEnd = start[positionAxis] + startSize
      if (isStartEdge) {
        const nextStart = clamp(snap(start[positionAxis] + delta, snapEnabled), 0, startEnd - 1)
        const nextSize = startEnd - nextStart
        onObjectChange?.(drag.id, {
          [positionAxis]: nextStart,
          [sizeAxis]: nextSize,
          [dimensionKey]: nextSize,
        })
      } else {
        const maxLength = 100 - start[positionAxis]
        const nextSize = clamp(snap(startSize + delta, snapEnabled), 1, maxLength)
        onObjectChange?.(drag.id, {
          [sizeAxis]: nextSize,
          [dimensionKey]: nextSize,
        })
      }
    } else {
      if (drag.modularHorizontal) {
        const nextWidth = clamp(snap(drag.startObject.width + dx, snapEnabled), drag.minWidth, 100)
        onObjectChange?.(drag.id, { width: nextWidth })
        return
      }
      const nextWidth = clamp(snap(drag.startObject.width + dx, snapEnabled), 1, 100)
      const nextHeight = clamp(nextWidth / drag.aspect, 1, 100)
      const physicalScale = drag.startObject.basePhysicalWidth ? nextWidth / drag.startObject.basePhysicalWidth : drag.startObject.physicalScale
      onObjectChange?.(drag.id, { width: nextWidth, height: nextHeight, physicalScale })
    }
  }

  const beginStretch = (event, object, edge) => {
    if (!layoutEditingEnabled) return
    event.stopPropagation()
    onSelectObject?.(object.id)
    const point = clientToPercent(event)
    dragRef.current = {
      mode: 'stretch',
      edge,
      id: object.id,
      startPointer: point,
      startObject: { ...object },
    }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const endPointerAction = () => {
    if (!dragRef.current) return
    onObjectCommit?.()
    dragRef.current = null
  }

  const handleDrop = (event) => {
    if (!layoutEditingEnabled) return
    const assetId = event.dataTransfer.getData('application/x-office-asset-id')
    if (!assetId) return
    event.preventDefault()
    const point = clientToPercent(event)
    onCanvasDrop?.(assetId, {
      x: snap(point.x, snapEnabled),
      y: snap(point.y, snapEnabled),
    })
  }

  const handleStagePointerDown = (event) => {
    if (layoutEditingEnabled) {
      onSelectObject?.(null)
      return
    }
    if (!activitiesEditingEnabled) return
    if (['placing', 'set-position', 'set-approach'].includes(activityMode)) {
      onActivityCanvasPoint?.(activityMode, clientToPercent(event))
      return
    }
    onActivitySelect?.(null)
  }

  const sceneObjects = Array.isArray(scene.objects) ? scene.objects : []
  const windowObjects = sceneObjects.filter(isWindowSceneObject)

  const renderSceneObject = (object, { lightingTreatment } = {}) => {
    const stretchable = isStretchableSceneObject(object)
    const modularHorizontal = isModularHorizontalSceneObject(object)
    const slidingEntrance = isSlidingEntranceSceneObject(object)

    return <div
      key={object.id}
      className={`office-object-frame ${stretchable ? 'is-stretchable' : ''} ${modularHorizontal ? 'is-modular-horizontal' : ''} ${slidingEntrance ? 'is-sliding-entrance' : ''} ${selectedId === object.id ? 'is-selected' : ''} ${linkedObjectIdToHighlight === object.id ? 'is-linked-to-selected-activity' : ''}`}
      data-scene-object-id={object.id}
      data-scene-kind={object.kind}
      data-stretch-orientation={stretchable ? object.orientation : undefined}
      style={stretchable ? worldStretchableStyle(object) : worldObjectStyle(object)}
      onPointerDown={(event) => beginMove(event, object)}
    >
      <div className="office-scene-visual-lighting" data-lighting-treatment={lightingTreatment}>
        <SceneObjectVisual
          object={object}
          asset={resolveObjectAsset(object)}
          editable={editable}
          preview={preview}
          slidingDoorPreview={slidingDoorPreview}
        />
      </div>
      {layoutEditingEnabled && selectedId === object.id && stretchable ? <>
        <button
          type="button"
          className="office-wall-edge-handle handle-top"
          aria-label="Resize selected wall from top edge"
          onPointerDown={(event) => beginStretch(event, object, 'top')}
        />
        <button
          type="button"
          className="office-wall-edge-handle handle-right"
          aria-label="Resize selected wall from right edge"
          onPointerDown={(event) => beginStretch(event, object, 'right')}
        />
        <button
          type="button"
          className="office-wall-edge-handle handle-bottom"
          aria-label="Resize selected wall from bottom edge"
          onPointerDown={(event) => beginStretch(event, object, 'bottom')}
        />
        <button
          type="button"
          className="office-wall-edge-handle handle-left"
          aria-label="Resize selected wall from left edge"
          onPointerDown={(event) => beginStretch(event, object, 'left')}
        />
      </> : null}
      {layoutEditingEnabled && selectedId === object.id && !stretchable ? <button
        type="button"
        className="office-resize-handle"
        aria-label="Resize selected object"
        onPointerDown={(event) => beginResize(event, object)}
      /> : null}
    </div>
  }

  return <section className={`office-shell-scene ${editable ? 'is-editable' : ''} ${preview ? 'is-previewing' : ''}`} aria-label="MeWithAI office scene">
    <div className="office-shell-scroll">
      <div
	        ref={stageRef}
	        className={`office-shell-stage ${gridVisible && !preview ? 'show-grid' : ''} ${walkabilityEditingEnabled ? 'is-walkability-mode' : ''} ${activitiesEditingEnabled ? 'is-activities-mode' : ''} ${pickingLinkedObject ? 'is-picking-linked-object' : ''}`}
	        style={stageStyle}
	        data-window-time={resolvedWindowTimeOfDay}
	        data-lighting-state={resolvedLightingState}
	        onPointerMove={handlePointerMove}
        onPointerUp={endPointerAction}
        onPointerCancel={endPointerAction}
        onDragOver={(event) => layoutEditingEnabled && event.preventDefault()}
        onDrop={handleDrop}
        onPointerDown={handleStagePointerDown}
      >
        <div className="office-world-layer">
          <div className="office-floor-layer" aria-hidden="true">
            {scene.floors.map((floor) => <div
              key={floor.id}
              className={`office-floor-region material-${floor.material}`}
              data-room={floor.room}
              style={objectStyle({ ...floor, zIndex: 1 })}
            />)}
          </div>
          <div className="office-architecture-layer">
            <div className="office-floor-lighting-layer" aria-hidden="true">
              <div className="office-lighting-ambient" />
            </div>
            <div className="office-scene-object-layer">
              {daylightSpillIntensity > 0 ? windowObjects.map((object) => (
                <div
                  key={`${object.id}-daylight-spill`}
                  className="office-window-daylight-spill"
                  data-for-window={object.id}
                  style={daylightSpillStyle(object, daylightSpillIntensity)}
                  aria-hidden="true"
                />
              )) : null}
              {sceneObjects.map((object) => renderSceneObject(object, {
                lightingTreatment: isOfficeLightingExemptObject(object)
                  ? 'emergency'
                  : isWindowSceneObject(object)
                    ? undefined
                    : 'ambient',
              }))}
            {renderWorldOverlay?.((character) => {
              const nearby = sceneObjects.filter((object) => character.x >= object.x - character.width / 2 && character.x <= object.x + object.width + character.width / 2)
                .sort((a, b) => Math.abs(a.y + a.height - character.y) - Math.abs(b.y + b.height - character.y))[0]
              return nearby ? (explicitZIndex(nearby) ?? defaultWorldZIndex(nearby)) + (character.y >= nearby.y + nearby.height ? 1 : -1) : defaultWorldZIndex({})
            })}
            {characters.map((character) => <div
              key={character.id}
              className={`office-scene-character character-${character.id}`}
              style={{
                left: `${character.x}%`,
                top: `${character.y}%`,
                width: `${character.width}%`,
                height: `${character.height}%`,
                // Use the nearby object's existing stack level and its ground edge.
                zIndex: (() => {
                  const nearby = sceneObjects.filter((object) => character.x >= object.x - character.width / 2 && character.x <= object.x + object.width + character.width / 2)
                    .sort((a, b) => Math.abs(a.y + a.height - character.y) - Math.abs(b.y + b.height - character.y))[0]
                  return nearby ? (explicitZIndex(nearby) ?? defaultWorldZIndex(nearby)) + (character.y >= nearby.y + nearby.height ? 1 : -1) : defaultWorldZIndex({})
                })(),
              }}
              role="img"
              aria-label={`${character.name} in the virtual office`}
            >
              <div className="office-scene-visual-lighting" data-lighting-treatment="ambient">
                <OfficeCharacterSprite
                  character={character}
                  state={character.state || 'idle'}
                  direction={character.direction || 'down'}
                  frame={character.frame || 0}
                />
              </div>
              {manualTest?.activity && <span className="manual-character-status">{manualTest.activity.family}</span>}
            </div>)}
            </div>
          </div>
          <div className="office-furniture-layer" aria-hidden="true" />
          <div className="office-equipment-layer" aria-hidden="true" />
          <div className="office-decoration-layer" aria-hidden="true" />
          <div className="office-character-layer" aria-hidden="true">
          </div>
        </div>
        <div className="office-ui-layer">
          {uiOverlay}
          {manualTest && showTestPoints && <ManualActivityMarkers points={manualTest.points} />}
          {walkabilityEditingEnabled ? <NavigationOverlay
            navigation={scene.navigation}
            coordinateSpace={scene.coordinateSpace}
            activeTool={activeNavigationTool}
            onPaintCell={onNavigationPaint}
            onCommit={onNavigationCommit}
          /> : null}
          {walkabilityEditingEnabled && showNavigationFootprints ? <div className="office-footprint-debug-layer" aria-hidden="true">
            {navigationFootprints.map((footprint, index) => <div
              key={`${footprint.sourceObjectId || footprint.role}-${index}`}
              className={`office-footprint-box footprint-${footprint.role}`}
              style={{
                left: `${footprint.x}%`,
                top: `${footprint.y}%`,
                width: `${footprint.width}%`,
                height: `${footprint.height}%`,
              }}
            />)}
          </div> : null}
          {activitiesEditingEnabled ? <>
            <NavigationReferenceOverlay navigation={scene.navigation} coordinateSpace={scene.coordinateSpace} />
            <ActivityOverlay
              activities={activities || scene.activities}
              navigation={scene.navigation}
              selectedActivityId={selectedActivityId}
              activityFilter={activityFilter}
              snapEnabled={snapEnabled}
              onActivitySelect={onActivitySelect}
              onActivityPointChange={onActivityPointChange}
              onActivityCommit={onActivityCommit}
            />
          </> : null}
        </div>
      </div>
    </div>
  </section>
}
