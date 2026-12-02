import { lazy, Suspense, useEffect, useState } from 'react'
import { OfficeScene } from './OfficeScene'
import { officeCharacterRegistry } from './officeCharacterRegistry'
import { officeSceneCharacterAnchors } from './officeState'
import { getDefaultOfficeScene, loadOfficeSceneWithFallback } from './officeLayoutPersistence'
import { ManualCharacterPanel, useManualCharacterTest } from './ManualCharacterTest'

const maySceneCharacter = {
  ...officeCharacterRegistry.may,
  ...officeSceneCharacterAnchors.may,
  direction: 'down',
  state: 'idle',
  width: 3.2,
  height: 7.3,
}

const PenV2Sandbox = import.meta.env.DEV ? lazy(() => import('./PenV2Sandbox')) : null

export function OfficeMap() {
  const penV2 = import.meta.env.DEV && new URLSearchParams(window.location.search).get('characterV2') === 'pen'
  return penV2 ? <Suspense fallback={null}><PenV2Sandbox /></Suspense> : <LegacyOfficeMap />
}

function LegacyOfficeMap() {
  const [scene, setScene] = useState(() => getDefaultOfficeScene())
  const testEnabled = import.meta.env.DEV && new URLSearchParams(window.location.search).get('characterTest') === '1'
  const [showPoints, setShowPoints] = useState(false)
  const test = useManualCharacterTest(scene, maySceneCharacter, testEnabled)

  useEffect(() => {
    let cancelled = false
    const syncScene = () => {
      loadOfficeSceneWithFallback().then(({ scene: nextScene }) => {
        if (!cancelled) setScene(nextScene)
      })
    }
    syncScene()
    window.addEventListener('storage', syncScene)
    window.addEventListener('mewithai-office-layout-saved', syncScene)
    return () => {
      cancelled = true
      window.removeEventListener('storage', syncScene)
      window.removeEventListener('mewithai-office-layout-saved', syncScene)
    }
  }, [])

  return <>
    {testEnabled && <ManualCharacterPanel test={test} scene={scene} showPoints={showPoints} setShowPoints={setShowPoints} />}
    <OfficeScene scene={scene} characters={testEnabled ? (test.character.visible === false ? [] : [test.character]) : [maySceneCharacter]} manualTest={testEnabled ? test : null} showTestPoints={showPoints} />
  </>
}
