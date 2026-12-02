import { useEffect, useMemo, useState } from 'react'
import './office-assets.css'

const groupAssets = (assets) => assets.reduce((groups, asset) => {
  groups[asset.category] ||= []
  groups[asset.category].push(asset)
  return groups
}, {})

const categoryLabel = {
  'architecture/windows': 'Architecture / Windows',
  'equipment/computer': 'Equipment / Computer',
  'equipment/office': 'Equipment / Office',
  'equipment/meeting': 'Equipment / Meeting & Presentation',
  'equipment/pantry': 'Equipment / Pantry',
  'equipment/utility': 'Equipment / Utility',
  'equipment/special': 'Equipment / Special',
  'architecture/partitions': 'Architecture / Partitions',
  'architecture/walls': 'Architecture / Walls',
  'furniture/office': 'Office Furniture',
  'furniture/storage': 'Office Furniture / Storage',
}

export function OfficeAssetGallery() {
  const [manifest, setManifest] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    document.title = 'Office Assets — MeWithAI'
    fetch('/office-assets/manifest.json')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load office asset manifest.')
        return response.json()
      })
      .then(setManifest)
      .catch((caught) => setError(caught.message))
  }, [])

  const groups = useMemo(() => groupAssets((manifest?.assets || []).filter((asset) => !asset.libraryHidden)), [manifest])
  const categories = Object.keys(groups).sort()

  return <main className="office-asset-gallery">
    <header className="office-asset-gallery-header">
      <a href="/office">← Office</a>
      <p>MeWithAI Office Construction Kit</p>
      <h1>Asset Gallery</h1>
      <span>{manifest ? `${manifest.assets.length} assets` : 'Loading manifest'}</span>
    </header>

    {error && <p className="office-asset-error">{error}</p>}

    {categories.map((category) => <section key={category} className="office-asset-category">
      <h2>{categoryLabel[category] || category}</h2>
      <div className="office-asset-grid">
        {groups[category].map((asset) => <article key={asset.id} className={asset.flags?.length ? 'needs-review' : ''}>
          <div className="office-asset-preview">
            <img src={asset.file} alt="" loading="lazy" />
          </div>
          <div className="office-asset-meta">
            <strong>{asset.id}</strong>
            <span>{asset.width} × {asset.height}</span>
            {asset.orientation && <em>{asset.orientation}</em>}
            {asset.mounting && <em>mounting: {asset.mounting}</em>}
            <code>{asset.filename}</code>
            {asset.flags?.length ? <p>{asset.flags.join(', ')}</p> : null}
          </div>
        </article>)}
      </div>
    </section>)}
  </main>
}
