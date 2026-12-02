import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { sitePages, siteMetadata, renderMetadata, renderSitemap, renderRobots, sitePageFile } from '../shared/site-pages.mjs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { findInsight } from '../shared/insights.mjs'
import { InsightsLandingContent, InsightsArticleContent } from '../src/components/insights/InsightsContent.mjs'

const directory = path.resolve('dist'), source = fs.readFileSync(path.join(directory, 'index.html'), 'utf8')
for (const route of Object.keys(sitePages)) {
 const target = path.join(directory, sitePageFile(route))
 fs.mkdirSync(path.dirname(target), { recursive: true })
 let html = renderMetadata(source, siteMetadata(route, 'th'))
 if (route === '/insights' || route.startsWith('/insights/')) {
  const article = findInsight(route.slice('/insights/'.length))
  const content = route === '/insights' ? createElement(InsightsLandingContent,{language:'th'}) : createElement(InsightsArticleContent,{article,language:'th'})
  html = html.replace('<div id="root"></div>', `<div id="root"><div class="mwa-home mwa-insights">${renderToStaticMarkup(content)}</div></div>`)
 }
 fs.writeFileSync(target, html)
}
fs.writeFileSync(path.join(directory, 'sitemap.xml'), renderSitemap())
fs.writeFileSync(path.join(directory, 'robots.txt'), renderRobots())
fs.copyFileSync(fileURLToPath(new URL('../public/404.html', import.meta.url)), path.join(directory, '404.html'))
console.log(`Generated share metadata for ${Object.keys(sitePages).length} application pages, sitemap, robots and 404.`)
