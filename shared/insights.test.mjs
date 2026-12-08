import test from 'node:test'
import assert from 'node:assert/strict'
import * as content from './insights.mjs'
import { siteMetadata, isApplicationRoute, renderMetadata, renderSitemap } from './site-pages.mjs'

const slug = 'why-one-quotation-takes-an-hour'
const route = `/insights/${slug}`

test('published content is bilingual and records the actual local posting day without inventing revisions', () => {
 const articles = content.publishedInsights()
 assert.equal(articles.filter(article=>article.slug===slug).length, 1)
 assert.ok(articles.every(article=>article.th?.title && article.en?.title))
 const article = content.findInsight(slug)
 assert.equal(article.category, 'behind-the-build')
 assert.equal(article.th.title, 'ใบเสนอราคา 1 ใบ ทำไมต้องใช้เวลาเป็นชั่วโมง?')
 assert.equal(article.en.title, 'Why Does One Quotation Take an Hour?')
 assert.equal(article.publishedAt, '2026-12-02')
 assert.equal(article.updatedAt, null)
 assert.ok(article.th.paragraphs.includes('แต่ทำไมมันยังเสียเวลาอยู่ดีวะ?'))
 assert.match(article.en.paragraphs.join(' '), /QuickQuote/)
 assert.match(article.en.projectNote, /MeWithAI.*development/i)
 for (const lang of ['th','en']) assert.ok(article[lang].summary && article[lang].seo.description)
})

test('drafts are excluded from public lookup and filters; categories only include real published content', () => {
 const first = content.findInsight(slug)
 const draft = { ...first, slug: 'private-draft', status:'draft', category:'work-stories' }
 assert.deepEqual(content.publishedInsights([first,draft]), [first])
 assert.equal(content.findInsight('private-draft', [first,draft]), undefined)
 assert.equal(content.findInsight('missing'), undefined)
 assert.equal(content.findInsight('__proto__'), undefined)
 assert.deepEqual(content.availableCategories([first,draft]), ['behind-the-build'])
 const second = { ...draft, status:'published' }
 assert.deepEqual(content.availableCategories([first,second]), ['behind-the-build','work-stories'])
})

test('Insights metadata, sitemap and structured data describe only actual published content', () => {
 assert.equal(isApplicationRoute('/insights'), true)
 assert.equal(isApplicationRoute(route), true)
 assert.equal(isApplicationRoute('/insights/missing'), false)
 assert.match(renderSitemap(), /\/insights<\/loc>/)
 assert.ok(renderSitemap().includes(`${route}</loc>`))
 for (const lang of ['th','en']) {
  const meta = siteMetadata(route,lang)
  assert.equal(meta.type,'article')
  assert.equal(meta.lang,lang)
  assert.equal(meta.canonical,`https://www.mewithai.store${route}`)
  assert.match(meta.title,/Quotation|ใบเสนอราคา/)
  const graph = meta.structuredData['@graph']
  const article = graph.find(node=>node['@type']==='Article')
  assert.equal(article.headline,content.findInsight(slug)[lang].title)
  assert.equal(article.inLanguage,lang)
  assert.equal(article.datePublished,content.findInsight(slug).publishedAt)
  assert.equal(article.author,undefined)
  assert.equal(article.aggregateRating,undefined)
  assert.ok(graph.some(node=>node['@type']==='BreadcrumbList'))
  const html = renderMetadata('<html><head></head><body></body></html>',meta)
  assert.match(html,/application\/ld\+json/)
  assert.match(html,/data-mwa-insights/)
 }
 assert.match(siteMetadata('/insights/missing').robots,/noindex/)
 assert.equal(siteMetadata('/insights/missing').structuredData,undefined)
})

test('compact card dates use fixed DD-MM-YYYY Gregorian dates in Bangkok, never the current day',()=>{
 assert.equal(content.insightCardDate('2026-01-22'),'22-01-2026')
 assert.equal(content.insightCardDate('2026-12-02'),'02-12-2026')
 assert.equal(content.insightCardDate('2026-01-21T18:00:00Z'),'22-01-2026')
 assert.equal(content.insightCardDate(null),'')
 assert.equal(content.insightCardDate('bad-date'),'')
})
