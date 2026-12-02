import { defaultOfficeScene } from './officeLayout'
import { createEmptyActivities, normalizeActivities } from './officeActivities'
import { createEmptyNavigation, normalizeNavigation } from './officeNavigation'

export const officeLayoutStorageKey = 'mewithai-office-layout-v3'
export const projectDefaultOfficeLayoutUrl = '/office/default-layout.json'

const clone = (value) => JSON.parse(JSON.stringify(value))

const stretchableCategories = new Set(['architecture/walls'])

export const isStretchableAsset = (asset) => asset?.type === 'wall'
  || asset?.resizeMode === 'axis-stretch'
  || stretchableCategories.has(asset?.category)
  || asset?.id?.startsWith('wall-')

export const stretchableAxisFromOrientation = (orientation = '') => orientation.includes('vertical') ? 'vertical' : 'horizontal'

export const isStretchableSceneObject = (object) => object?.stretchable === true

export const isModularHorizontalAsset = (asset) => asset?.type === 'modular-horizontal'
  || asset?.resizeMode === 'modular-horizontal'
  || asset?.modular?.type === 'modular-horizontal'

export const isModularHorizontalSceneObject = (object) => object?.modularHorizontal === true
  || object?.type === 'modular-horizontal'
  || object?.resizeMode === 'modular-horizontal'

export const isSlidingEntranceAsset = (asset) => asset?.type === 'sliding-entrance'
  || asset?.resizeMode === 'sliding-entrance'
  || asset?.slidingEntrance?.type === 'sliding-entrance'

export const isSlidingEntranceSceneObject = (object) => object?.slidingEntrance === true
  || object?.type === 'sliding-entrance'
  || object?.resizeMode === 'sliding-entrance'

export const stretchableLengthAxis = (object) => object?.orientation === 'vertical' ? 'height' : 'width'

export const stretchableThicknessAxis = (object) => object?.orientation === 'vertical' ? 'width' : 'height'

const positiveNumber = (value) => {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : undefined
}

const defaultStretchableGeometry = (asset, defaults = {}) => {
  const orientation = stretchableAxisFromOrientation(asset.orientation)
  const length = defaults.length ?? 24
  const thickness = defaults.thickness ?? (orientation === 'vertical' ? 3.2 : 3.2)
  return {
    orientation,
    length,
    thickness,
    width: orientation === 'vertical' ? thickness : length,
    height: orientation === 'vertical' ? length : thickness,
    capSize: defaults.capSize ?? asset.capSize ?? 18,
    sliceSize: defaults.sliceSize ?? asset.sliceSize ?? asset.capSize ?? 18,
  }
}

const defaultModularHorizontalGeometry = (asset, defaults = {}) => {
  const modular = asset.modular || {}
  const parts = modular.parts || {}
  const nativeHeight = positiveNumber(modular.nativeHeight) ?? positiveNumber(asset.height) ?? 188
  const leftWidth = positiveNumber(modular.leftWidth) ?? 0
  const centerWidth = positiveNumber(modular.centerWidth) ?? 1
  const rightWidth = positiveNumber(modular.rightWidth) ?? 0
  const defaultCenterRepeats = positiveNumber(modular.defaultCenterRepeats) ?? 1
  const nativeWidth = positiveNumber(asset.width) ?? (leftWidth + (centerWidth * defaultCenterRepeats) + rightWidth)
  const defaultHeight = positiveNumber(defaults.height) ?? positiveNumber(asset.defaultHeight) ?? 7
  const minNativeWidth = leftWidth + rightWidth + Math.min(centerWidth, 48)
  const minWidth = positiveNumber(asset.minWidth) ?? ((minNativeWidth / nativeHeight) * defaultHeight)
  const defaultWidth = positiveNumber(defaults.width)
    ?? positiveNumber(asset.defaultWidth)
    ?? ((nativeWidth / nativeHeight) * defaultHeight)

  return {
    width: Math.max(defaultWidth, minWidth),
    height: defaultHeight,
    aspectRatio: nativeWidth / nativeHeight,
    familyId: asset.familyId,
    physicalScale: positiveNumber(defaults.physicalScale) ?? 1,
    basePhysicalWidth: positiveNumber(asset.defaultWidth) ?? ((nativeWidth / nativeHeight) * defaultHeight),
    basePhysicalHeight: defaultHeight,
    modularHorizontal: true,
    resizeMode: 'modular-horizontal',
    modularParts: parts,
    modularMetrics: {
      nativeHeight,
      leftWidth,
      centerWidth,
      rightWidth,
      minWidth,
      powerSlot: modular.powerSlot || {},
    },
  }
}

const defaultSlidingEntranceGeometry = (asset, defaults = {}) => ({
  ...defaultNormalAssetGeometry(asset, defaults),
  slidingEntrance: true,
  resizeMode: 'sliding-entrance',
  entranceRole: asset.entranceRole || 'main',
  slidingEntranceParts: asset.slidingEntrance?.parts || {},
  slidingEntranceMetrics: asset.slidingEntrance?.metrics || {},
})

export const defaultNormalAssetGeometry = (asset, defaults = {}) => {
  const sourceWidth = Number(asset.width || defaults.sourceWidth || 90)
  const sourceHeight = Number(asset.height || defaults.sourceHeight || 70)
  const aspectRatio = sourceHeight ? sourceWidth / sourceHeight : 1
  const basePhysicalHeight = positiveNumber(asset.basePhysicalHeight)
  const basePhysicalWidth = positiveNumber(asset.basePhysicalWidth)
  const fallbackScale = Math.min(0.1, 18 / sourceWidth, 14 / sourceHeight)
  const baseWidth = basePhysicalWidth ?? (basePhysicalHeight ? basePhysicalHeight * aspectRatio : sourceWidth * fallbackScale)
  const baseHeight = basePhysicalHeight ?? (basePhysicalWidth ? basePhysicalWidth / aspectRatio : sourceHeight * fallbackScale)
  const physicalScale = positiveNumber(defaults.physicalScale)
    ?? (positiveNumber(defaults.width) ? Number(defaults.width) / baseWidth : undefined)
    ?? (positiveNumber(defaults.height) ? Number(defaults.height) / baseHeight : undefined)
    ?? 1

  return {
    width: baseWidth * physicalScale,
    height: baseHeight * physicalScale,
    aspectRatio,
    familyId: asset.familyId,
    physicalScale,
    basePhysicalWidth: baseWidth,
    basePhysicalHeight: baseHeight,
  }
}

export const deriveNormalPhysicalScale = (object, asset) => {
  if (!object || isStretchableSceneObject(object)) return 1
  const assetGeometry = asset ? defaultNormalAssetGeometry(asset) : null
  const baseWidth = positiveNumber(object.basePhysicalWidth) ?? positiveNumber(assetGeometry?.basePhysicalWidth)
  const baseHeight = positiveNumber(object.basePhysicalHeight) ?? positiveNumber(assetGeometry?.basePhysicalHeight)
  const existingScale = positiveNumber(object.physicalScale)
  if (existingScale) return existingScale
  if (baseHeight && positiveNumber(object.height)) return Number(object.height) / baseHeight
  if (baseWidth && positiveNumber(object.width)) return Number(object.width) / baseWidth
  return 1
}

export const normalizeNormalSceneObject = (object, asset) => {
  if (!asset || isStretchableSceneObject(object) || isStretchableAsset(asset)) return object
  if (isModularHorizontalAsset(asset)) {
    const geometry = defaultModularHorizontalGeometry(asset, {
      width: object.width,
      height: object.height,
      physicalScale: object.physicalScale,
    })
    return {
      ...object,
      ...geometry,
    }
  }
  if (isSlidingEntranceAsset(asset)) {
    const geometry = defaultSlidingEntranceGeometry(asset, {
      width: object.width,
      height: object.height,
      physicalScale: object.physicalScale,
    })
    return {
      ...object,
      ...geometry,
    }
  }
  const physicalScale = deriveNormalPhysicalScale(object, asset)
  return {
    ...object,
    timeVariantFamily: asset.timeVariantFamily,
    timeVariant: asset.timeVariant,
    timeVariantAssets: asset.timeVariantAssets,
    ...defaultNormalAssetGeometry(asset, { physicalScale }),
  }
}

const normalizeStretchableObject = (object) => {
  if (!isStretchableSceneObject(object)) return object
  const orientation = object.orientation || (object.height > object.width ? 'vertical' : 'horizontal')
  const lengthAxis = orientation === 'vertical' ? 'height' : 'width'
  const thicknessAxis = orientation === 'vertical' ? 'width' : 'height'
  const length = Number(object.length ?? object[lengthAxis] ?? 12)
  const thickness = Number(object.thickness ?? object[thicknessAxis] ?? 4)
  return {
    ...object,
    orientation,
    length,
    thickness,
    width: orientation === 'vertical' ? thickness : length,
    height: orientation === 'vertical' ? length : thickness,
  }
}

export const getDefaultOfficeScene = () => clone(defaultOfficeScene)

export const serializeOfficeScene = (scene) => ({
  version: 1,
  coordinateSpace: scene.coordinateSpace,
  floors: scene.floors,
  navigation: normalizeNavigation(scene.navigation),
  activities: normalizeActivities(scene.activities),
  objects: scene.objects,
})

export const normalizePersistedOfficeScene = (parsed) => {
  if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.objects)) return null
  try {
    return {
      ...getDefaultOfficeScene(),
      ...parsed,
      coordinateSpace: parsed.coordinateSpace || defaultOfficeScene.coordinateSpace,
      floors: Array.isArray(parsed.floors) ? parsed.floors : defaultOfficeScene.floors,
      navigation: normalizeNavigation(parsed.navigation || createEmptyNavigation()),
      activities: normalizeActivities(parsed.activities || createEmptyActivities()),
      objects: parsed.objects.map(normalizeStretchableObject),
    }
  } catch {
    return null
  }
}

export const readSavedLocalOfficeScene = () => {
  if (typeof window === 'undefined') return null
  try {
    const stored = window.localStorage.getItem(officeLayoutStorageKey)
    if (!stored) return null
    return normalizePersistedOfficeScene(JSON.parse(stored))
  } catch {
    return null
  }
}

export const loadProjectDefaultOfficeScene = async () => {
  if (typeof fetch === 'undefined') return null
  try {
    const response = await fetch(projectDefaultOfficeLayoutUrl, { cache: 'no-cache' })
    if (!response.ok) return null
    return normalizePersistedOfficeScene(await response.json())
  } catch {
    return null
  }
}

export const loadOfficeSceneWithFallback = async () => {
  const localScene = readSavedLocalOfficeScene()
  if (localScene) return { scene: localScene, source: 'local' }

  const projectDefaultScene = await loadProjectDefaultOfficeScene()
  if (projectDefaultScene) return { scene: projectDefaultScene, source: 'project-default' }

  return { scene: getDefaultOfficeScene(), source: 'empty-fallback' }
}

export const loadOfficeScene = () => readSavedLocalOfficeScene() ?? getDefaultOfficeScene()

export const saveOfficeScene = (scene) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(officeLayoutStorageKey, JSON.stringify(serializeOfficeScene(scene)))
}

export const normalizeOfficeSceneForAssets = (scene, assets = []) => {
  const assetsById = Object.fromEntries(assets.map((asset) => [asset.id, asset]))
  return {
    ...scene,
    activities: normalizeActivities(scene.activities || createEmptyActivities()),
    objects: scene.objects.map((object) => normalizeNormalSceneObject(object, assetsById[object.assetId])),
  }
}

export const createSceneObjectFromAsset = (asset, defaults = {}) => ({
  ...normalizeStretchableObject({
    id: `${asset.id}-instance-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    kind: asset.category?.split('/')[1] || 'object',
    type: asset.type,
    category: asset.category,
    assetId: asset.id,
    asset: asset.file,
    timeVariantFamily: asset.timeVariantFamily,
    timeVariant: asset.timeVariant,
    timeVariantAssets: asset.timeVariantAssets,
    x: defaults.x ?? 46,
    y: defaults.y ?? 42,
    ...(isStretchableAsset(asset)
      ? defaultStretchableGeometry(asset, defaults)
      : isModularHorizontalAsset(asset)
        ? defaultModularHorizontalGeometry(asset, defaults)
      : isSlidingEntranceAsset(asset)
        ? defaultSlidingEntranceGeometry(asset, defaults)
      : defaultNormalAssetGeometry(asset, defaults)),
    zIndex: defaults.zIndex ?? 40,
    rotation: 0,
    stretchable: isStretchableAsset(asset),
  }),
})
