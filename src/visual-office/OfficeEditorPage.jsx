import { useEffect, useMemo, useRef, useState } from 'react'
import { StoreNav } from '../store'
import { OfficeScene } from './OfficeScene'
import { ACTIVITY_TYPES, FACING_DIRECTIONS } from './activityTypes'
import { categoryLabel, decorateOfficeAssets, groupAssetsByCategory } from './officeAssetMetadata'
import { createActivityPoint, duplicateActivityPoint, getActivityApproachValidation, normalizeActivities, snapActivityApproachPoint, validateActivities } from './officeActivities'
import { generateActivityDraft } from './officeActivityDraft'
import { createSceneObjectFromAsset, defaultNormalAssetGeometry, deriveNormalPhysicalScale, getDefaultOfficeScene, isModularHorizontalSceneObject, isSlidingEntranceSceneObject, isStretchableAsset, isStretchableSceneObject, loadOfficeSceneWithFallback, normalizeOfficeSceneForAssets, normalizePersistedOfficeScene, readSavedLocalOfficeScene, saveOfficeScene, serializeOfficeScene, stretchableAxisFromOrientation, stretchableLengthAxis, stretchableThicknessAxis } from './officeLayoutPersistence'
import { officeLightingPreviewOptions } from './officeLighting'
import { NAV_CELL_TYPES, getCellType, getNavigationCellKey, normalizeNavigation } from './officeNavigation'
import { NAV_CHARACTER_RADIUS, generateDraftWalkability } from './officeWalkabilityDraft'
import './visual-office.css'

const clone = (value) => JSON.parse(JSON.stringify(value))
const formatNumber = (value) => Number(value || 0).toFixed(1).replace(/\.0$/, '')
const snapPercent = (value, enabled) => enabled ? Math.round(Number(value || 0)) : Number(value || 0)
const destructiveSaveReductionRatio = 0.25
const destructiveSaveMinimumDrops = {
  objects: 10,
  floors: 0,
  navigationCells: 20,
  activityPoints: 2,
}

const layoutSourceLabel = {
  local: 'Loaded from browser saved layout',
  'project-default': 'Loaded from project default JSON',
  'project-default-empty': 'Project default JSON loaded, but it has no placed objects yet',
  'empty-fallback': 'No saved/default layout found — temporary empty canvas',
  imported: 'Imported layout — not saved yet',
  loading: 'Loading layout…',
}

const downloadLayoutJson = (scene, filename) => {
  const payload = {
    ...serializeOfficeScene(scene),
    exportedAt: new Date().toISOString(),
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

const sceneMetrics = (scene) => ({
  objects: Array.isArray(scene?.objects) ? scene.objects.length : 0,
  floors: Array.isArray(scene?.floors) ? scene.floors.length : 0,
  navigationCells: scene?.navigation?.cells ? Object.keys(scene.navigation.cells).length : 0,
  activityPoints: Array.isArray(scene?.activities?.points) ? scene.activities.points.length : 0,
})

const destructiveSaveLabels = {
  objects: 'Office objects',
  floors: 'floor regions',
  navigationCells: 'navigation cells',
  activityPoints: 'activity points',
}

const getDestructiveSaveWarning = (previousScene, nextScene) => {
  const previous = sceneMetrics(previousScene)
  const next = sceneMetrics(nextScene)
  const reductions = Object.entries(previous).flatMap(([key, previousCount]) => {
    const nextCount = next[key] ?? 0
    const removed = previousCount - nextCount
    if (removed <= 0 || previousCount <= 0) return []
    const ratio = removed / previousCount
    const minimumDrop = destructiveSaveMinimumDrops[key] ?? 1
    if (ratio <= destructiveSaveReductionRatio || removed <= minimumDrop) return []
    return [{
      key,
      label: destructiveSaveLabels[key] || key,
      previous: previousCount,
      next: nextCount,
      removed,
    }]
  })

  return reductions.length ? { previous, next, reductions } : null
}

const selectedAssetGroup = (assets, object) => {
  const asset = assets.find((candidate) => candidate.id === object?.assetId)
  if (asset?.timeVariantFamily) return []
  return asset?.variants || []
}

export function OfficeEditorPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  const [scene, setScene] = useState(() => getDefaultOfficeScene())
  const [savedScene, setSavedScene] = useState(() => getDefaultOfficeScene())
  const [assets, setAssets] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [selectedActivityId, setSelectedActivityId] = useState(null)
  const [editorMode, setEditorMode] = useState('layout')
  const [activeNavigationTool, setActiveNavigationTool] = useState(NAV_CELL_TYPES.WALKABLE)
  const [activityMode, setActivityMode] = useState('idle')
  const [activityFilter, setActivityFilter] = useState('all')
  const [activityDraftSummary, setActivityDraftSummary] = useState(null)
  const [newActivityTypes, setNewActivityTypes] = useState([])
  const [showFootprints, setShowFootprints] = useState(false)
  const [draftFootprints, setDraftFootprints] = useState([])
  const [libraryOpen, setLibraryOpen] = useState(true)
  const [gridVisible, setGridVisible] = useState(true)
  const [snapEnabled, setSnapEnabled] = useState(true)
  const [preview, setPreview] = useState(false)
  const [windowTimePreview, setWindowTimePreview] = useState('auto')
  const [lightingPreview, setLightingPreview] = useState('auto')
  const [slidingDoorPreview, setSlidingDoorPreview] = useState('closed')
  const [zoom, setZoom] = useState(1)
  const [saveStatus, setSaveStatus] = useState('saved')
  const [layoutSource, setLayoutSource] = useState('loading')
  const [pendingSaveWarning, setPendingSaveWarning] = useState(null)
  const [undoStack, setUndoStack] = useState([])
  const [redoStack, setRedoStack] = useState([])
  const pendingDragHistory = useRef(false)
  const assetsRef = useRef([])
  const importInputRef = useRef(null)

  const selectedObject = scene.objects.find((object) => object.id === selectedId)
  const activities = normalizeActivities(scene.activities)
  const selectedActivity = activities.points.find((point) => point.id === selectedActivityId)
  const assetsById = useMemo(() => Object.fromEntries(assets.map((asset) => [asset.id, asset])), [assets])
  const groupedAssets = useMemo(() => groupAssetsByCategory(assets), [assets])
  const visibleCategories = useMemo(() => Object.keys(groupedAssets).sort(), [groupedAssets])
  const variants = useMemo(() => selectedAssetGroup(assets, selectedObject), [assets, selectedObject])
  const selectedObjectStretchable = isStretchableSceneObject(selectedObject)
  const selectedObjectModularHorizontal = isModularHorizontalSceneObject(selectedObject)
  const selectedObjectSlidingEntrance = isSlidingEntranceSceneObject(selectedObject)
  const navigation = normalizeNavigation(scene.navigation)
  const activityValidation = useMemo(() => validateActivities(activities, navigation, scene.objects), [activities, navigation, scene.objects])
  const selectedActivityApproachValidation = selectedActivity ? getActivityApproachValidation(selectedActivity, navigation) : null
  const navigationCellCounts = useMemo(() => Object.values(navigation.cells).reduce((counts, type) => ({
    ...counts,
    [type]: (counts[type] || 0) + 1,
  }), {}), [navigation.cells])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = isThai ? 'Office Edit Mode — MeWithAI' : 'Office Edit Mode — MeWithAI'
  }, [language, isThai])

  useEffect(() => {
    fetch('/office-assets/manifest.json')
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load asset manifest')))
      .then((manifest) => {
        const decoratedAssets = decorateOfficeAssets(manifest.assets || [])
        assetsRef.current = decoratedAssets
        setAssets(decoratedAssets)
        setScene((current) => normalizeOfficeSceneForAssets(current, decoratedAssets))
        setSavedScene((current) => normalizeOfficeSceneForAssets(current, decoratedAssets))
      })
      .catch(() => setAssets([]))
  }, [])

  useEffect(() => {
    let cancelled = false
    loadOfficeSceneWithFallback().then(({ scene: loadedScene, source }) => {
      if (cancelled) return
      const normalizedScene = normalizeOfficeSceneForAssets(loadedScene, assetsRef.current)
      setScene(normalizedScene)
      setSavedScene(clone(normalizedScene))
      setSelectedId(null)
      setSelectedActivityId(null)
      setActivityMode('idle')
      setUndoStack([])
      setRedoStack([])
      setSaveStatus('saved')
      setLayoutSource(source === 'project-default' && normalizedScene.objects.length === 0 ? 'project-default-empty' : source)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const pushUndo = () => {
    setUndoStack((stack) => [...stack.slice(-49), clone(scene)])
    setRedoStack([])
  }

  const updateScene = (updater, { history = true, continuous = false } = {}) => {
    if (history && (!continuous || !pendingDragHistory.current)) {
      pushUndo()
      if (continuous) pendingDragHistory.current = true
    }
    setScene((current) => typeof updater === 'function' ? updater(current) : updater)
    setSaveStatus('unsaved')
  }

  const updateObject = (objectId, patch, options) => {
    updateScene((current) => ({
      ...current,
      objects: current.objects.map((object) => object.id === objectId ? { ...object, ...patch } : object),
    }), options)
  }

  const updateActivityPoint = (activityId, patch, options) => {
    updateScene((current) => {
      const currentActivities = normalizeActivities(current.activities)
      return {
        ...current,
        activities: {
          ...currentActivities,
          points: currentActivities.points.map((point) => point.id === activityId ? createActivityPoint({
            ...point,
            ...patch,
            position: patch.position || point.position,
            approachPoint: patch.approachPoint || point.approachPoint,
          }) : point),
        },
      }
    }, options)
  }

  const commitContinuousEdit = () => {
    pendingDragHistory.current = false
  }

  const paintNavigationCell = ({ row, column }) => {
    const nextType = activeNavigationTool === 'erase' ? NAV_CELL_TYPES.UNSET : activeNavigationTool
    if (getCellType(scene.navigation, row, column) === nextType) return
    updateScene((current) => {
      const currentNavigation = normalizeNavigation(current.navigation)
      const key = getNavigationCellKey({ row, column })
      const currentType = currentNavigation.cells[key] || NAV_CELL_TYPES.UNSET
      if (currentType === nextType) return current
      const nextCells = { ...currentNavigation.cells }
      if (nextType === NAV_CELL_TYPES.UNSET) {
        delete nextCells[key]
      } else {
        nextCells[key] = nextType
      }
      return {
        ...current,
        navigation: {
          ...currentNavigation,
          cells: nextCells,
        },
      }
    }, { continuous: true })
  }

  const clearNavigation = () => {
    if (!Object.keys(navigation.cells).length) return
    if (!window.confirm('Clear all manually painted walkability/navigation cells? Office objects will not be changed.')) return
    updateScene((current) => ({
      ...current,
      navigation: {
        ...normalizeNavigation(current.navigation),
        cells: {},
      },
    }))
  }

  const generateNavigationDraft = () => {
    if (Object.keys(navigation.cells).length) {
      const confirmed = window.confirm('Generate a new Walkability draft?\nThis will replace the current navigation map.')
      if (!confirmed) return
    }
    const draft = generateDraftWalkability(scene)
    updateScene((current) => ({
      ...current,
      navigation: draft.navigation,
    }))
    setDraftFootprints(draft.footprints)
    setShowFootprints(true)
  }

  const createActivityAtPoint = (point) => {
    const activityPosition = {
      x: snapPercent(point.x, snapEnabled),
      y: snapPercent(point.y, snapEnabled),
    }
    const next = createActivityPoint({
      types: newActivityTypes,
      position: activityPosition,
      approachPoint: snapActivityApproachPoint(point, navigation),
      metadata: { source: 'manual' },
    })
    updateScene((current) => {
      const currentActivities = normalizeActivities(current.activities)
      return {
        ...current,
        activities: {
          ...currentActivities,
          points: [...currentActivities.points, next],
        },
      }
    })
    setSelectedActivityId(next.id)
    setActivityMode('idle')
  }

  const handleActivityCanvasPoint = (mode, point) => {
    if (mode === 'placing') {
      createActivityAtPoint(point)
      return
    }
    if (!selectedActivity) return
    if (mode === 'set-position') {
      updateActivityPoint(selectedActivity.id, {
        position: {
          x: snapPercent(point.x, snapEnabled),
          y: snapPercent(point.y, snapEnabled),
        },
      })
    } else if (mode === 'set-approach') {
      updateActivityPoint(selectedActivity.id, { approachPoint: snapActivityApproachPoint(point, navigation) })
    }
    setActivityMode('idle')
  }

  const duplicateSelectedActivity = () => {
    if (!selectedActivity || editorMode !== 'activities') return
    const duplicate = duplicateActivityPoint(selectedActivity)
    updateScene((current) => {
      const currentActivities = normalizeActivities(current.activities)
      return {
        ...current,
        activities: {
          ...currentActivities,
          points: [...currentActivities.points, duplicate],
        },
      }
    })
    setSelectedActivityId(duplicate.id)
    setActivityMode('idle')
  }

  const generateActivitiesDraft = () => {
    const draft = generateActivityDraft(scene, assetsRef.current)
    if (!draft.created.length) {
      setActivityDraftSummary(draft)
      return
    }
    updateScene((current) => ({
      ...current,
      activities: draft.activities,
    }))
    setActivityDraftSummary(draft)
    setSelectedActivityId(draft.created[0]?.id || null)
    setActivityMode('idle')
  }

  const deleteSelectedActivity = () => {
    if (!selectedActivity || editorMode !== 'activities') return
    updateScene((current) => {
      const currentActivities = normalizeActivities(current.activities)
      return {
        ...current,
        activities: {
          ...currentActivities,
          points: currentActivities.points.filter((point) => point.id !== selectedActivity.id),
        },
      }
    })
    setSelectedActivityId(null)
    setActivityMode('idle')
  }

  const renameSelectedActivityId = (nextId) => {
    if (!selectedActivity) return
    const cleanId = nextId.trim()
    if (!cleanId || activities.points.some((point) => point.id === cleanId && point.id !== selectedActivity.id)) return
    updateActivityPoint(selectedActivity.id, { id: cleanId })
    setSelectedActivityId(cleanId)
  }

  const toggleActivityType = (type) => {
    if (!selectedActivity) return
    const nextTypes = selectedActivity.types.includes(type)
      ? selectedActivity.types.filter((candidate) => candidate !== type)
      : [...selectedActivity.types, type]
    updateActivityPoint(selectedActivity.id, { types: nextTypes })
  }

  const toggleNewActivityType = (type) => {
    setNewActivityTypes((types) => types.includes(type)
      ? types.filter((candidate) => candidate !== type)
      : [...types, type])
  }

  const switchEditorMode = (mode) => {
    setEditorMode(mode)
    setActivityMode('idle')
    if (mode === 'layout') {
      setSelectedActivityId(null)
      return
    }
    setSelectedId(null)
  }

  const addAssetInstance = (assetId, point) => {
    if (editorMode !== 'layout') return
    const asset = assetsById[assetId]
    if (!asset) return
    const maxZ = Math.max(40, ...scene.objects.map((object) => object.zIndex || 0))
    const next = createSceneObjectFromAsset(asset, { ...point, zIndex: maxZ + 1 })
    updateScene((current) => ({ ...current, objects: [...current.objects, next] }))
    setSelectedId(next.id)
    setSelectedActivityId(null)
  }

  const duplicateSelected = () => {
    if (!selectedObject || editorMode !== 'layout') return
    const duplicate = {
      ...selectedObject,
      id: `${selectedObject.assetId || selectedObject.kind}-copy-${Date.now().toString(36)}`,
      x: Math.min(98, selectedObject.x + 2),
      y: Math.min(98, selectedObject.y + 2),
      zIndex: (selectedObject.zIndex || 0) + 1,
    }
    updateScene((current) => ({ ...current, objects: [...current.objects, duplicate] }))
    setSelectedId(duplicate.id)
  }

  const deleteSelected = () => {
    if (!selectedObject || editorMode !== 'layout') return
    updateScene((current) => ({ ...current, objects: current.objects.filter((object) => object.id !== selectedId) }))
    setSelectedId(null)
  }

  const setVariant = (asset) => {
    if (!selectedObject || editorMode !== 'layout') return
    const stretchable = isStretchableAsset(asset)
    const orientation = stretchable ? stretchableAxisFromOrientation(asset.orientation) : undefined
    const length = orientation === 'vertical' ? selectedObject.height : selectedObject.width
    const thickness = orientation === 'vertical' ? selectedObject.width : selectedObject.height
    const currentAsset = assetsById[selectedObject.assetId]
    const normalGeometry = stretchable ? {} : defaultNormalAssetGeometry(asset, {
      physicalScale: deriveNormalPhysicalScale(selectedObject, currentAsset),
    })
    updateObject(selectedObject.id, {
      assetId: asset.id,
      asset: asset.file,
      kind: asset.category?.split('/')[1] || selectedObject.kind,
      category: asset.category,
      ...normalGeometry,
      stretchable,
      orientation,
      length: stretchable ? length : undefined,
      thickness: stretchable ? thickness : undefined,
      flipX: stretchable ? false : selectedObject.flipX,
      rotation: stretchable ? 0 : selectedObject.rotation,
    })
  }

  const layerChange = (mode) => {
    if (!selectedObject || editorMode !== 'layout') return
    const zValues = scene.objects.map((object) => object.zIndex || 0)
    const minZ = Math.min(...zValues)
    const maxZ = Math.max(...zValues)
    const nextZ = {
      forward: (selectedObject.zIndex || 0) + 1,
      backward: (selectedObject.zIndex || 0) - 1,
      front: maxZ + 1,
      back: minZ - 1,
    }[mode]
    updateObject(selectedObject.id, { zIndex: nextZ })
  }

  const undo = () => {
    setUndoStack((stack) => {
      if (!stack.length) return stack
      const previous = stack[stack.length - 1]
      setRedoStack((redo) => [...redo, clone(scene)])
      setScene(previous)
      setSelectedId(null)
      setSelectedActivityId(null)
      setSaveStatus('unsaved')
      return stack.slice(0, -1)
    })
  }

  const redo = () => {
    setRedoStack((stack) => {
      if (!stack.length) return stack
      const next = stack[stack.length - 1]
      setUndoStack((undoHistory) => [...undoHistory, clone(scene)])
      setScene(next)
      setSelectedId(null)
      setSaveStatus('unsaved')
      return stack.slice(0, -1)
    })
  }

  const performSaveLayout = () => {
    setSaveStatus('saving')
    saveOfficeScene(scene)
    setSavedScene(clone(scene))
    setLayoutSource('local')
    setPendingSaveWarning(null)
    window.dispatchEvent(new CustomEvent('mewithai-office-layout-saved'))
    setTimeout(() => setSaveStatus('saved'), 220)
  }

  const saveLayout = () => {
    const persistedScene = readSavedLocalOfficeScene() || savedScene
    const warning = getDestructiveSaveWarning(persistedScene, scene)
    if (warning) {
      setPendingSaveWarning(warning)
      return
    }
    performSaveLayout()
  }

  const exportLayout = () => {
    downloadLayoutJson(scene, `mewithai-office-layout-${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
  }

  const exportProjectDefaultLayout = () => {
    downloadLayoutJson(scene, 'default-layout.json')
  }

  const importLayout = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const importedScene = normalizePersistedOfficeScene(JSON.parse(await file.text()))
      if (!importedScene) throw new Error('Invalid office layout JSON')
      const normalizedScene = normalizeOfficeSceneForAssets(importedScene, assetsRef.current)
      setScene(normalizedScene)
      setSavedScene(clone(normalizedScene))
      setSelectedId(null)
      setUndoStack([])
      setRedoStack([])
      setLayoutSource('imported')
      setSaveStatus('unsaved')
    } catch (error) {
      window.alert(`Could not import layout: ${error.message}`)
    } finally {
      event.target.value = ''
    }
  }

  const resetUnsaved = () => {
    setScene(clone(savedScene))
    setSelectedId(null)
    setSelectedActivityId(null)
    setSaveStatus('saved')
  }

  const clearScene = () => {
    if (!window.confirm('Clear all placed office objects? Source assets will not be deleted.')) return
    updateScene((current) => ({ ...current, objects: [] }))
    setSelectedId(null)
  }

  useEffect(() => {
    const handleKeys = (event) => {
      const command = event.metaKey || event.ctrlKey
      if (command && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
        return
      }
      if (command && event.key.toLowerCase() === 'd') {
        event.preventDefault()
        if (editorMode === 'layout') duplicateSelected()
        if (editorMode === 'activities') duplicateSelectedActivity()
        return
      }
      if (editorMode === 'activities') {
        if (selectedActivity && (event.key === 'Delete' || event.key === 'Backspace') && !event.target.closest?.('input, textarea')) {
          event.preventDefault()
          deleteSelectedActivity()
        }
        return
      }
      if (editorMode !== 'layout' || !selectedObject || event.target.closest?.('input, textarea')) return
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        deleteSelected()
        return
      }
      const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
      const delta = arrows[event.key]
      if (!delta) return
      event.preventDefault()
      const step = event.shiftKey ? 2 : 0.4
      updateObject(selectedObject.id, {
        x: Math.max(0, Math.min(100, selectedObject.x + delta[0] * step)),
        y: Math.max(0, Math.min(100, selectedObject.y + delta[1] * step)),
      })
    }
    window.addEventListener('keydown', handleKeys)
    return () => window.removeEventListener('keydown', handleKeys)
  }, [selectedObject, selectedActivity, scene, editorMode])

  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className={`office-editor-page ${preview ? 'is-previewing' : ''}`}>
      {!preview ? <header className="office-editor-toolbar">
        <div>
          <a href="/office">← /office</a>
          <h1>Office Edit Mode</h1>
          <span className={`office-save-status status-${saveStatus}`}>{saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving…' : 'Unsaved changes'}</span>
          <span className={`office-layout-source source-${layoutSource}`}>{layoutSourceLabel[layoutSource] || layoutSource}</span>
        </div>
        <nav>
          <button type="button" onClick={() => setLibraryOpen((open) => !open)}>{libraryOpen ? 'Hide Library' : 'Show Library'}</button>
          <div className="office-mode-toggle" role="group" aria-label="Editor mode">
            <button type="button" className={editorMode === 'layout' ? 'selected' : ''} onClick={() => switchEditorMode('layout')}>Layout</button>
            <button type="button" className={editorMode === 'walkability' ? 'selected' : ''} onClick={() => {
              switchEditorMode('walkability')
            }}>Walkability</button>
            <button type="button" className={editorMode === 'activities' ? 'selected' : ''} onClick={() => switchEditorMode('activities')}>Activities</button>
          </div>
          <button type="button" onClick={() => setGridVisible((enabled) => !enabled)}>Grid: {gridVisible ? 'On' : 'Off'}</button>
          <button type="button" onClick={() => setSnapEnabled((enabled) => !enabled)}>Snap: {snapEnabled ? 'On' : 'Off'}</button>
          <button type="button" onClick={() => setZoom((value) => Math.max(0.4, Number((value - 0.1).toFixed(2))))}>Zoom Out</button>
          <button type="button" onClick={() => setZoom((value) => Math.min(2, Number((value + 0.1).toFixed(2))))}>Zoom In</button>
          <button type="button" onClick={() => setZoom(1)}>Fit</button>
	          <label className="office-toolbar-select">Window Time <select value={windowTimePreview} onChange={(event) => setWindowTimePreview(event.target.value)}>
	            <option value="auto">AUTO</option>
	            <option value="day">DAY</option>
	            <option value="dusk">DUSK</option>
	            <option value="night">NIGHT</option>
	          </select></label>
	          <label className="office-toolbar-select">Lighting <select value={lightingPreview} onChange={(event) => setLightingPreview(event.target.value)}>
	            {officeLightingPreviewOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
	          </select></label>
	          <button type="button" onClick={undo} disabled={!undoStack.length}>Undo</button>
          <button type="button" onClick={redo} disabled={!redoStack.length}>Redo</button>
          <button type="button" onClick={() => setPreview(true)}>Preview</button>
          <button type="button" onClick={exportLayout}>Export Layout</button>
          <button type="button" onClick={() => importInputRef.current?.click()}>Import Layout</button>
          <button type="button" onClick={exportProjectDefaultLayout}>Export as Default Layout</button>
          <button type="button" className="primary" onClick={saveLayout}>Save Layout</button>
          <input ref={importInputRef} type="file" accept="application/json" hidden onChange={importLayout} />
        </nav>
      </header> : <button type="button" className="office-exit-preview" onClick={() => setPreview(false)}>Exit Preview</button>}

      <div className="office-editor-workspace">
        {!preview && libraryOpen && editorMode === 'layout' ? <aside className="office-asset-library-panel">
          <h2>Asset Library</h2>
          <p>Drag an asset into the canvas.</p>
          {visibleCategories.map((category) => <details key={category} open={category.startsWith('architecture/')}>
            <summary>{categoryLabel(category)}</summary>
            <div className="editor-asset-grid">
              {groupedAssets[category].map((asset) => <button
                type="button"
                key={asset.id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('application/x-office-asset-id', asset.id)
                  event.dataTransfer.effectAllowed = 'copy'
                }}
                onClick={() => addAssetInstance(asset.id, { x: 46, y: 42 })}
              >
                <img src={asset.file} alt="" />
                <span>{asset.label}</span>
              </button>)}
            </div>
          </details>)}
        </aside> : null}

        <OfficeScene
          scene={scene}
          editable
          preview={preview}
          editorMode={editorMode}
          selectedId={selectedId}
          onSelectObject={setSelectedId}
          onObjectChange={(id, patch) => updateObject(id, patch, { continuous: true })}
          onObjectCommit={commitContinuousEdit}
          onCanvasDrop={addAssetInstance}
          activeNavigationTool={activeNavigationTool}
          onNavigationPaint={paintNavigationCell}
          onNavigationCommit={commitContinuousEdit}
          navigationFootprints={draftFootprints}
          showNavigationFootprints={showFootprints}
          gridVisible={gridVisible}
          snapEnabled={snapEnabled}
	          zoom={zoom}
	          windowTimePreview={windowTimePreview}
	          lightingPreview={lightingPreview}
	          slidingDoorPreview={slidingDoorPreview}
          activities={activities}
          selectedActivityId={selectedActivityId}
          activityMode={activityMode}
          activityFilter={activityFilter}
          linkedObjectIdToHighlight={selectedActivity?.linkedObjectId}
          onActivitySelect={setSelectedActivityId}
          onActivityPointChange={updateActivityPoint}
          onActivityCommit={commitContinuousEdit}
          onActivityCanvasPoint={handleActivityCanvasPoint}
          onPickLinkedObject={(objectId) => {
            if (!selectedActivity) return
            updateActivityPoint(selectedActivity.id, { linkedObjectId: objectId })
            setActivityMode('idle')
          }}
        />

        {!preview ? <aside className="office-inspector-panel">
          <h2>{editorMode === 'walkability' ? 'Walkability' : editorMode === 'activities' ? 'Activities' : 'Inspector'}</h2>
          {editorMode === 'walkability' ? <div className="walkability-panel">
            <p>Paint navigation cells manually. Assets stay visible but locked in this mode.</p>
            <div className="walkability-tool-grid" role="group" aria-label="Walkability tool">
              {[
                [NAV_CELL_TYPES.WALKABLE, 'Walkable'],
                [NAV_CELL_TYPES.BLOCKED, 'Blocked'],
                [NAV_CELL_TYPES.PASSAGE, 'Passage'],
                ['erase', 'Erase'],
              ].map(([value, label]) => <button
                key={value}
                type="button"
                className={activeNavigationTool === value ? 'selected' : ''}
                onClick={() => setActiveNavigationTool(value)}
              >
                {label}
              </button>)}
            </div>
            <dl className="walkability-stats">
              <div><dt>Cell size</dt><dd>{navigation.cellSize}</dd></div>
              <div><dt>Clearance radius</dt><dd>{NAV_CHARACTER_RADIUS}</dd></div>
              <div><dt>Walkable</dt><dd>{navigationCellCounts[NAV_CELL_TYPES.WALKABLE] || 0}</dd></div>
              <div><dt>Blocked</dt><dd>{navigationCellCounts[NAV_CELL_TYPES.BLOCKED] || 0}</dd></div>
              <div><dt>Passage</dt><dd>{navigationCellCounts[NAV_CELL_TYPES.PASSAGE] || 0}</dd></div>
            </dl>
            <div className="walkability-legend" aria-label="Walkability color legend">
              <span><i className="legend-walkable" /> Walkable</span>
              <span><i className="legend-blocked" /> Blocked</span>
              <span><i className="legend-passage" /> Passage</span>
            </div>
            <button type="button" className="primary" onClick={generateNavigationDraft}>Generate Draft</button>
            <button type="button" onClick={() => setShowFootprints((visible) => !visible)}>Show Footprints: {showFootprints ? 'On' : 'Off'}</button>
            <button type="button" className="danger" onClick={clearNavigation}>Clear Navigation</button>
          </div> : editorMode === 'activities' ? <div className="activity-panel">
            <p>Create quick, approximate semantic markers. Place the activity roughly on the object; place the approach point where the character should stand.</p>
            <div className="activity-tool-grid">
              <button type="button" className={activityMode === 'placing' ? 'selected' : ''} onClick={() => setActivityMode(activityMode === 'placing' ? 'idle' : 'placing')}>Add Point</button>
              <button type="button" className={activityMode === 'set-position' ? 'selected' : ''} disabled={!selectedActivity} onClick={() => setActivityMode('set-position')}>Set Activity Position</button>
              <button type="button" className={activityMode === 'set-approach' ? 'selected' : ''} disabled={!selectedActivity} onClick={() => setActivityMode('set-approach')}>Set Approach Point</button>
              <button type="button" className={activityMode === 'pick-linked' ? 'selected' : ''} disabled={!selectedActivity} onClick={() => setActivityMode('pick-linked')}>Pick Linked Object</button>
            </div>
            <label>Filter <select value={activityFilter} onChange={(event) => setActivityFilter(event.target.value)}>
              <option value="all">Show All</option>
              <option value="manual">Manual</option>
              <option value="generated">Generated</option>
              <option value="needs-review">Needs Review</option>
              {ACTIVITY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </select></label>
            <div className="activity-authoring-hint">
              <b>Activity Position</b> can be approximate. <b>Approach</b> snaps to navigation cells.
            </div>
            <button type="button" className="primary" onClick={generateActivitiesDraft}>Generate Activity Draft</button>
            {activityDraftSummary ? <div className="activity-draft-summary">
              <b>Activity Draft Generated</b>
              <span>Created: {activityDraftSummary.created.length}</span>
              <span>Skipped existing: {activityDraftSummary.skippedExisting}</span>
              <span>Skipped uncertain: {activityDraftSummary.skippedUncertain}</span>
              <span>Needs review: {activityDraftSummary.needsReview}</span>
              <span>No valid approach: {activityDraftSummary.noValidApproach}</span>
            </div> : null}
            <div className="activity-type-list activity-new-type-list">
              <p>New Point Types</p>
              {ACTIVITY_TYPES.map((type) => <label key={type}>
                <input type="checkbox" checked={newActivityTypes.includes(type)} onChange={() => toggleNewActivityType(type)} />
                {type}
              </label>)}
              {!newActivityTypes.length ? <span className="activity-type-note">No type selected yet. New points will be saved without auto-adding USE.</span> : null}
            </div>
            <dl className="activity-stats">
              <div><dt>Total</dt><dd>{activityValidation.total}</dd></div>
              <div><dt>Valid</dt><dd>{activityValidation.valid}</dd></div>
              <div><dt>Warnings</dt><dd>{activityValidation.warnings}</dd></div>
            </dl>
            {selectedActivity ? <>
              <p className="inspector-asset-name">{selectedActivity.id}</p>
              <label>ID <input type="text" value={selectedActivity.id} onChange={(event) => renameSelectedActivityId(event.target.value)} /></label>
              <label>Name <input type="text" value={selectedActivity.name} onChange={(event) => updateActivityPoint(selectedActivity.id, { name: event.target.value })} /></label>
              <div className="activity-type-list">
                <p>Types</p>
                {ACTIVITY_TYPES.map((type) => <label key={type}>
                  <input type="checkbox" checked={selectedActivity.types.includes(type)} onChange={() => toggleActivityType(type)} />
                  {type}
                </label>)}
              </div>
              <label>Facing <select value={selectedActivity.facing} onChange={(event) => updateActivityPoint(selectedActivity.id, { facing: event.target.value })}>
                {FACING_DIRECTIONS.map((direction) => <option key={direction} value={direction}>{direction}</option>)}
              </select></label>
              <label>Capacity <input type="number" min="1" value={selectedActivity.capacity} onChange={(event) => updateActivityPoint(selectedActivity.id, { capacity: Number(event.target.value) })} /></label>
              <label>Enabled <select value={selectedActivity.enabled ? 'true' : 'false'} onChange={(event) => updateActivityPoint(selectedActivity.id, { enabled: event.target.value === 'true' })}>
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select></label>
              <label>Linked Object <select value={selectedActivity.linkedObjectId || ''} onChange={(event) => updateActivityPoint(selectedActivity.id, { linkedObjectId: event.target.value || null })}>
                <option value="">None</option>
                {scene.objects.map((object) => <option key={object.id} value={object.id}>{object.assetId || object.id}</option>)}
              </select></label>
              <label>Tags <input type="text" value={selectedActivity.tags.join(', ')} onChange={(event) => updateActivityPoint(selectedActivity.id, { tags: event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) })} /></label>
              <div className={`activity-approach-status status-${selectedActivityApproachValidation?.status}`}>
                <b>Approach:</b> {selectedActivityApproachValidation?.message} Character will stand here.
              </div>
              <label>Activity X <input type="number" value={formatNumber(selectedActivity.position.x)} onChange={(event) => updateActivityPoint(selectedActivity.id, { position: { ...selectedActivity.position, x: Number(event.target.value) } })} /></label>
              <label>Activity Y <input type="number" value={formatNumber(selectedActivity.position.y)} onChange={(event) => updateActivityPoint(selectedActivity.id, { position: { ...selectedActivity.position, y: Number(event.target.value) } })} /></label>
              <label>Approach X <input type="number" value={formatNumber(selectedActivity.approachPoint.x)} onChange={(event) => updateActivityPoint(selectedActivity.id, { approachPoint: snapActivityApproachPoint({ ...selectedActivity.approachPoint, x: Number(event.target.value) }, navigation) })} /></label>
              <label>Approach Y <input type="number" value={formatNumber(selectedActivity.approachPoint.y)} onChange={(event) => updateActivityPoint(selectedActivity.id, { approachPoint: snapActivityApproachPoint({ ...selectedActivity.approachPoint, y: Number(event.target.value) }, navigation) })} /></label>
              <button type="button" onClick={duplicateSelectedActivity}>Duplicate Activity</button>
              <button type="button" className="danger" onClick={deleteSelectedActivity}>Delete Activity</button>
            </> : <p>Select an activity marker or click Add Point.</p>}
          </div> : selectedObject ? <>
            <p className="inspector-asset-name">{selectedObject.assetId}</p>
            <label>X <input type="number" value={formatNumber(selectedObject.x)} onChange={(event) => updateObject(selectedObject.id, { x: Number(event.target.value) })} /></label>
            <label>Y <input type="number" value={formatNumber(selectedObject.y)} onChange={(event) => updateObject(selectedObject.id, { y: Number(event.target.value) })} /></label>
            {selectedObjectStretchable ? <>
              <label>Type <input type="text" value={selectedObject.type || 'wall'} readOnly /></label>
              <label>Orientation <input type="text" value={selectedObject.orientation || 'horizontal'} readOnly /></label>
              <label>Length <input type="number" value={formatNumber(selectedObject.length ?? selectedObject[stretchableLengthAxis(selectedObject)])} onChange={(event) => {
                const length = Math.max(1, Math.min(100, Number(event.target.value)))
                updateObject(selectedObject.id, {
                  length,
                  [stretchableLengthAxis(selectedObject)]: length,
                })
              }} /></label>
              <label>Thickness <input type="number" value={formatNumber(selectedObject.thickness ?? selectedObject[stretchableThicknessAxis(selectedObject)])} onChange={(event) => {
                const thickness = Math.max(1, Math.min(100, Number(event.target.value)))
                updateObject(selectedObject.id, {
                  thickness,
                  [stretchableThicknessAxis(selectedObject)]: thickness,
                })
              }} /></label>
            </> : <label>Width <input type="number" value={formatNumber(selectedObject.width)} onChange={(event) => {
              const width = Math.max(selectedObject.modularMetrics?.minWidth ?? 1, Number(event.target.value))
              if (selectedObjectModularHorizontal) {
                updateObject(selectedObject.id, { width })
                return
              }
              const ratio = selectedObject.aspectRatio || (selectedObject.height ? selectedObject.width / selectedObject.height : 1)
              const physicalScale = selectedObject.basePhysicalWidth ? width / selectedObject.basePhysicalWidth : selectedObject.physicalScale
              updateObject(selectedObject.id, { width, height: width / ratio, physicalScale })
            }} /></label>}
            <label>Z-index <input type="number" value={selectedObject.zIndex || 0} onChange={(event) => updateObject(selectedObject.id, { zIndex: Number(event.target.value) })} /></label>
            {selectedObjectSlidingEntrance ? <label>Door Preview <select value={slidingDoorPreview} onChange={(event) => setSlidingDoorPreview(event.target.value)}>
              <option value="closed">CLOSED</option>
              <option value="open">OPEN</option>
            </select></label> : null}
            {variants.length > 1 ? <div className="variant-picker">
              <p>Variants</p>
              {variants.map((asset) => <button key={asset.id} type="button" className={asset.id === selectedObject.assetId ? 'selected' : ''} onClick={() => setVariant(asset)}>
                {asset.orientation || asset.id.replaceAll('-', ' ')}
              </button>)}
            </div> : null}
            {!selectedObjectStretchable ? <button type="button" onClick={() => updateObject(selectedObject.id, { flipX: !selectedObject.flipX })}>Flip Horizontal</button> : null}
            <div className="inspector-button-grid">
              <button type="button" onClick={() => layerChange('forward')}>Forward ↑</button>
              <button type="button" onClick={() => layerChange('backward')}>Backward ↓</button>
              <button type="button" onClick={() => layerChange('front')}>Front</button>
              <button type="button" onClick={() => layerChange('back')}>Back</button>
            </div>
            <button type="button" onClick={duplicateSelected}>Duplicate</button>
            <button type="button" className="danger" onClick={deleteSelected}>Delete</button>
          </> : <p>Select an object on the canvas.</p>}
          <hr />
          <button type="button" onClick={resetUnsaved}>Reset Unsaved Changes</button>
          {editorMode === 'layout' ? <button type="button" className="danger" onClick={clearScene}>Clear Scene</button> : null}
        </aside> : null}
      </div>
      {pendingSaveWarning ? <div className="office-save-warning-backdrop" role="presentation">
        <div className="office-save-warning-dialog" role="alertdialog" aria-modal="true" aria-labelledby="office-save-warning-title" aria-describedby="office-save-warning-description">
          <h2 id="office-save-warning-title">Destructive layout save warning</h2>
          <p id="office-save-warning-description">This save will remove meaningful parts of the currently persisted Office layout.</p>
          <ul>
            {pendingSaveWarning.reductions.map((reduction) => <li key={reduction.key}>
              <strong>{reduction.removed}</strong> {reduction.label} removed <span>({reduction.previous} → {reduction.next})</span>
            </li>)}
          </ul>
          <p>The currently saved Office may be more complete than this version.</p>
          <div className="office-save-warning-actions">
            <button type="button" autoFocus onClick={() => setPendingSaveWarning(null)}>Cancel</button>
            <button type="button" className="danger" onClick={performSaveLayout}>Save Anyway</button>
          </div>
        </div>
      </div> : null}
    </main>
  </>
}
