import { useEffect, useRef, useState } from 'react'
import { nextSlidingEntranceState, slidingEntranceStates, slidingEntranceTiming } from './slidingEntrance'

const defaultMetrics = {
  nativeWidth: 1161,
  nativeHeight: 463,
  panelTop: 66,
  panelWidth: 325,
  panelHeight: 371,
  leftPanelClosedX: 251,
  rightPanelClosedX: 577,
  leftPanelOpenTranslatePercent: -55,
  rightPanelOpenTranslatePercent: 58,
}

const percent = (value, base) => `${(Number(value || 0) / Number(base || 1)) * 100}%`

export function SlidingGlassEntrance({ object, editable = false, preview = false, previewState = 'closed' }) {
  const parts = object.slidingEntranceParts || {}
  const metrics = { ...defaultMetrics, ...(object.slidingEntranceMetrics || {}) }
  const [state, setState] = useState(slidingEntranceStates.CLOSED)
  const activeUsersRef = useRef(new Set())
  const closeTimerRef = useRef(null)
  const transitionTimerRef = useRef(null)
  const runtimeEnabled = !editable && !preview

  const clearTimers = () => {
    window.clearTimeout(closeTimerRef.current)
    window.clearTimeout(transitionTimerRef.current)
    closeTimerRef.current = null
    transitionTimerRef.current = null
  }

  const requestOpen = (id = 'anonymous') => {
    if (!runtimeEnabled) return
    activeUsersRef.current.add(id)
    clearTimers()
    setState((current) => nextSlidingEntranceState(current, 'approach'))
    transitionTimerRef.current = window.setTimeout(() => {
      setState(slidingEntranceStates.OPEN)
    }, slidingEntranceTiming.openingMs)
  }

  const releaseOpen = (id = 'anonymous') => {
    if (!runtimeEnabled) return
    activeUsersRef.current.delete(id)
    if (activeUsersRef.current.size > 0) return
    window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => {
      if (activeUsersRef.current.size > 0) return
      setState((current) => nextSlidingEntranceState(current, 'clear'))
      transitionTimerRef.current = window.setTimeout(() => {
        if (activeUsersRef.current.size === 0) setState(slidingEntranceStates.CLOSED)
      }, slidingEntranceTiming.closingMs)
    }, slidingEntranceTiming.holdOpenMs)
  }

  useEffect(() => {
    if (!runtimeEnabled) {
      clearTimers()
      setState(slidingEntranceStates.CLOSED)
      activeUsersRef.current.clear()
      return undefined
    }

    const handleEntranceActivity = (event) => {
      const id = event.detail?.id || event.detail?.characterId || 'external'
      const active = event.detail?.active ?? event.detail?.usingEntrance ?? event.detail?.approaching ?? false
      if (active) requestOpen(id)
      else releaseOpen(id)
    }

    window.addEventListener('mewithai-office-entrance-activity', handleEntranceActivity)
    return () => {
      window.removeEventListener('mewithai-office-entrance-activity', handleEntranceActivity)
      clearTimers()
      activeUsersRef.current.clear()
    }
  }, [runtimeEnabled])

  if (!parts.frame || !parts.leftPanel || !parts.rightPanel) {
    return <img className={`office-scene-object office-${object.kind}`} src={object.asset} alt="" draggable="false" />
  }

  const visualState = runtimeEnabled ? state : previewState
  const isOpen = visualState === slidingEntranceStates.OPEN || visualState === slidingEntranceStates.OPENING

  return <div
    className={`sliding-glass-entrance is-${visualState}`}
    style={{
      '--entrance-panel-top': percent(metrics.panelTop, metrics.nativeHeight),
      '--entrance-panel-width': percent(metrics.panelWidth, metrics.nativeWidth),
      '--entrance-panel-height': percent(metrics.panelHeight, metrics.nativeHeight),
      '--entrance-left-panel-x': percent(metrics.leftPanelClosedX, metrics.nativeWidth),
      '--entrance-right-panel-x': percent(metrics.rightPanelClosedX, metrics.nativeWidth),
      '--entrance-left-open-x': `${metrics.leftPanelOpenTranslatePercent}%`,
      '--entrance-right-open-x': `${metrics.rightPanelOpenTranslatePercent}%`,
      '--entrance-duration': `${slidingEntranceTiming.openingMs}ms`,
    }}
    aria-hidden="true"
  >
    <span
      className="sliding-entrance-trigger trigger-outside"
      data-entrance-zone="outside-approach"
      onPointerEnter={() => requestOpen('pointer-outside')}
      onPointerLeave={() => releaseOpen('pointer-outside')}
    />
    <span
      className="sliding-entrance-trigger trigger-inside"
      data-entrance-zone="inside-approach"
      onPointerEnter={() => requestOpen('pointer-inside')}
      onPointerLeave={() => releaseOpen('pointer-inside')}
    />
    <img
      className="sliding-entrance-panel sliding-entrance-panel-left"
      src={parts.leftPanel}
      alt=""
      draggable="false"
      data-open={isOpen ? 'true' : 'false'}
    />
    <img
      className="sliding-entrance-panel sliding-entrance-panel-right"
      src={parts.rightPanel}
      alt=""
      draggable="false"
      data-open={isOpen ? 'true' : 'false'}
    />
    <img className="sliding-entrance-frame" src={parts.frame} alt="" draggable="false" />
  </div>
}
