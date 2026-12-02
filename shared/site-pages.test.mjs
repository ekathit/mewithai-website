import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import * as pages from './site-pages.mjs'
import { thoughts } from '../src/content/thoughts.js'
import { extraThoughts } from '../src/content/thoughts-extra.js'

const origin = 'https://www.mewithai.store'
const source = '<!doctype html><html lang="en"><head><title>Old</title><meta name="description" content="old"><link rel="canonical" href="https://old.test/"><meta property="og:title" content="old"></head><body><div id="root"></div></body></html>'

test('principal, book and preview metadata have self canonical www URLs and localized share content', () => {
 for (const language of ['th','en']) {
  for (const route of ['/','/solutions','/works','/about-us','/contact','/quote','/book','/book/preview']) {
   const meta = pages.siteMetadata(route,language)
   assert.ok(meta,route)
   assert.equal(meta.canonical, `${origin}${route}`)
   assert.equal(meta.lang,language)
   assert.equal(new URL(meta.image).origin,origin)
   assert.equal(meta.robots,'index, follow')
  }
  const book = pages.siteMetadata('/book',language), preview = pages.siteMetadata('/book/preview/?page=3',language)
  assert.match(book.title,/MewithAI.*E-book/i)
  assert.notEqual(preview.title,book.title)
  assert.notEqual(book.description,pages.siteMetadata('/',language).description)
  assert.match(book.image,/book\/mewithai-editorial\/cover.webp$/)
  assert.equal(book.imageWidth,640)
  assert.equal(book.imageHeight,907)
  assert.equal(preview.canonical,`${origin}/book/preview`)
 }
})

test('published thoughts and all existing application routes are explicit; unknown, asset and API paths are excluded', () => {
 assert.equal(typeof pages.isApplicationRoute,'function')
 for (const route of ['/about','/about-me','/build','/story','/talk','/talk/interpreter','/store','/store/credits','/work','/works/gov-lead','/store/ai-digital-partner-2026/ebook','/store/ai-digital-partner-2026/preview','/cart','/checkout','/admin','/ai-team','/office','/office/edit','/legacy-home']) assert.equal(pages.isApplicationRoute(route),true,route)
 for (const thought of [...thoughts,...extraThoughts]) {
  const route = `/thoughts/${thought.slug}`
  assert.equal(pages.isApplicationRoute(route),true,route)
  assert.equal(pages.siteMetadata(route,'en').title,`${thought.en.title} — MeWithAI`)
  assert.equal(pages.siteMetadata(route,'en').type,'article')
 }
 for (const route of ['/missing','/thoughts/missing','/api','/api/book/payments/config','/brand/missing.webp','/office/assets','/office/dev/characters/may']) assert.equal(pages.isApplicationRoute(route),false,route)
 assert.equal(pages.isApplicationRoute('/office/assets',{development:true}),true)
 assert.equal(pages.isApplicationRoute('/office/dev/characters/may',{development:true}),true)
})

test('private, transactional, legacy duplicate and unknown pages explicitly prevent indexing', () => {
 for (const route of ['/cart','/checkout','/admin','/ai-team','/office','/office/edit','/office/assets','/office/dev/characters/may','/legacy-home','/store/ai-digital-partner-2026/ebook','/missing']) {
  assert.match(pages.siteMetadata(route,'th').robots,/noindex/,route)
 }
 assert.equal(pages.siteMetadata('/missing').canonical,null)
 assert.equal(pages.siteMetadata('/store/ai-digital-partner-2026/preview').canonical,`${origin}/book/preview`)
})

test('head replacement is escaped, removes stale metadata and canonical from 404 and preserves app body', () => {
 const result=pages.renderMetadata(source,{...pages.siteMetadata('/works','th'),title:'A & B "test" <script>'})
 assert.match(result,/<html lang="th">/)
 assert.match(result,/A &amp; B &quot;test&quot; &lt;script&gt;/)
 assert.equal((result.match(/property="og:title"/g)||[]).length,1)
 assert.match(result,/href="https:\/\/www.mewithai.store\/works"/)
 assert.ok(result.endsWith('<body><div id="root"></div></body></html>'))
 assert.match(result,/name="robots" content="index, follow"/)
 const missing=pages.renderMetadata(result,pages.siteMetadata('/not-found','en'))
 assert.doesNotMatch(missing,/rel="canonical"|property="og:url"/)
 assert.match(missing,/name="robots" content="noindex, nofollow"/)
})

test('sitemap and robots checked artifacts follow the explicit public route registry', () => {
 assert.equal(typeof pages.renderSitemap,'function')
 const sitemap=pages.renderSitemap()
 assert.equal(fs.readFileSync(new URL('../public/sitemap.xml',import.meta.url),'utf8'),sitemap)
 assert.equal(fs.readFileSync(new URL('../public/robots.txt',import.meta.url),'utf8'),pages.renderRobots())
 for (const [route,entry] of Object.entries(pages.sitePages)) assert.equal(sitemap.includes(`<loc>${origin}${route}</loc>`),entry.indexable!==false,route)
 for(const route of ['/solutions','/works','/about-us','/contact','/book/preview','/quote','/thoughts']) assert.ok(sitemap.includes(`<loc>${origin}${route}</loc>`),route)
 assert.doesNotMatch(sitemap,/mewithai.store\/(?:cart|checkout|admin|office|legacy-home)</)
})

test('static generator emits route heads and dedicated 404; Vercel has no catch-all rewrites', () => {
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'mewithai-seo-'))
 try {
  fs.mkdirSync(path.join(directory,'dist'))
  fs.writeFileSync(path.join(directory,'dist/index.html'),source)
  const result=spawnSync(process.execPath,[new URL('../tools/generate-site-pages.mjs',import.meta.url).pathname],{cwd:directory,encoding:'utf8'})
  assert.equal(result.status,0,result.stderr)
  assert.ok(fs.existsSync(path.join(directory,'dist/book/preview/index.html')))
  assert.match(fs.readFileSync(path.join(directory,'dist/book/index.html'),'utf8'),/https:\/\/www.mewithai.store\/book"/)
  assert.match(fs.readFileSync(path.join(directory,'dist/checkout/index.html'),'utf8'),/name="robots" content="noindex, nofollow"/)
  const missing=fs.readFileSync(path.join(directory,'dist/404.html'),'utf8')
  assert.match(missing,/<h1[^>]*>.*404/)
  assert.match(missing,/noindex, nofollow/)
  assert.doesNotMatch(missing,/src="\/src\/main.jsx"|id="root"/)
  assert.equal(fs.readFileSync(path.join(directory,'dist/sitemap.xml'),'utf8'),pages.renderSitemap())
  const insight = fs.readFileSync(path.join(directory,'dist/insights/why-one-quotation-takes-an-hour/index.html'),'utf8')
  assert.match(insight,/<h1>ใบเสนอราคา 1 ใบ ทำไมต้องใช้เวลาเป็นชั่วโมง\?<\/h1>/)
  assert.match(insight,/แต่ทำไมมันยังเสียเวลาอยู่ดีวะ\?/)
  assert.match(insight,/QuickQuote เป็นโครงการพัฒนาซอฟต์แวร์ของ MeWithAI/)
  assert.match(insight,/application\/ld\+json/)
  assert.match(insight,/"datePublished":"2026-12-02"/)
  assert.doesNotMatch(insight,/dateModified|aggregateRating/)
  assert.match(fs.readFileSync(path.join(directory,'dist/insights/index.html'),'utf8'),/เรื่องเล่าจากการลงมือทำจริง/)
  const config=JSON.parse(fs.readFileSync(new URL('../vercel.json',import.meta.url),'utf8'))
  const apiRewrites=config.rewrites.filter(rewrite=>rewrite.source.startsWith('/api/'))
  assert.deepEqual(apiRewrites,[{source:'/api/:path*',destination:'/api/gateway?route=:path*'}])
  const pageRewrites=config.rewrites.filter(rewrite=>!rewrite.source.startsWith('/api/'))
  assert.equal(pageRewrites.length,Object.keys(pages.sitePages).length-1)
  for (const rewrite of pageRewrites) {
   assert.ok(pages.sitePages[rewrite.source],rewrite.source)
   assert.equal(rewrite.destination,`${rewrite.source}/index.html`)
  }
 } finally {fs.rmSync(directory,{recursive:true,force:true})}
})
