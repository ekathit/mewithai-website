import { siteMetadata, metadataTagValues } from '../shared/site-pages.mjs'

export function updateSiteMetadata(pathname, language) {
 const meta = siteMetadata(pathname, language)
 document.title = meta.title
 document.documentElement.lang = meta.lang
 for (const [attribute, key, content] of metadataTagValues(meta)) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (content == null) { element?.remove(); continue }
  if (!element) {
   element = document.createElement('meta')
   element.setAttribute(attribute, key)
   document.head.append(element)
  }
  element.content = content
 }
 let structuredData = document.head.querySelector('script[data-mwa-insights]')
 if (!meta.structuredData) structuredData?.remove()
 else {
 if (!structuredData) {
  structuredData = document.createElement('script')
  structuredData.type = 'application/ld+json'
  structuredData.dataset.mwaInsights = ''
  document.head.append(structuredData)
 }
 structuredData.textContent = JSON.stringify(meta.structuredData)
 }
 let canonical = document.head.querySelector('link[rel="canonical"]')
 if (!meta.canonical) { canonical?.remove(); return }
 if (!canonical) {
  canonical = document.createElement('link')
  canonical.rel = 'canonical'
  document.head.append(canonical)
 }
 canonical.href = meta.canonical
}
