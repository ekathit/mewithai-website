import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { findInsight } from './insights.mjs'
import { InsightsLandingContent, InsightsArticleContent } from '../src/components/insights/InsightsContent.mjs'
const article=findInsight('why-one-quotation-takes-an-hour')
const render=(component,props)=>renderToStaticMarkup(createElement(component,props))

test('one compact article is rendered once beside three category rows, with approved Tao and no duplicate controls',()=>{
 const landing=render(InsightsLandingContent,{language:'th'})
 assert.equal((landing.match(/class="ix-story ix-category-card"/g)||[]).length,1)
 assert.equal((landing.match(/href="\/insights\/why-one-quotation-takes-an-hour"/g)||[]).length,1)
 assert.match(landing,/\/about\/portraits-v2\/tao-small.webp/)
 assert.match(landing,/สิ่งที่เจอระหว่างทำงาน/)
 assert.match(landing,/เรื่องที่อยากอัปเดต/)
 assert.match(landing,/เรื่องที่อยากเล่า/)
 assert.doesNotMatch(landing,/ix-all-stories|ix-filters|ix-feature-section|NEW TOPIC/)
 assert.match(landing,/>02-12-2026<\/time>/)
 const undated=render(InsightsLandingContent,{catalog:[{...article,publishedAt:null,updatedAt:null}]})
 assert.doesNotMatch(undated,/<time/)
 const page=render(InsightsArticleContent,{article,language:'th'})
 assert.doesNotMatch(page,/ix-related/)
 assert.doesNotMatch(page,/href="\/solutions"/)
 assert.match(page,/href="\/insights"/)
 assert.equal((page.match(/<h1/g)||[]).length,1)
 for(const paragraph of article.th.paragraphs) assert.ok(page.includes(paragraph),paragraph)
})

test('article footer numbers published stories with accessible previous and next links and disabled ends',()=>{
 const current={...article,publishedAt:'2026-12-02T00:00:00Z',relatedSlugs:[]}
 const next={...article,id:'next-story',slug:'next-published-story',publishedAt:'2026-12-01T00:00:00Z',relatedSlugs:[],th:{...article.th,title:'เรื่องถัดไปสำหรับทดสอบ'},en:{...article.en,title:'Next published test story'}}
 const draft={...next,id:'draft-story',slug:'draft-only',status:'draft',publishedAt:'2026-12-01T12:00:00Z'}
 const catalog=[current,draft,next]
 for(const language of ['th','en']) {
  const html=render(InsightsArticleContent,{article:current,language,catalog})
  const footer=html.match(/<footer class="ix-article-footer">[^]*?<\/footer>/)[0]
  assert.match(footer,/href="\/insights"/)
  assert.match(footer,/href="\/insights\/next-published-story"/)
  assert.match(footer,/rel="next"/)
  assert.match(footer,/aria-current="page">1</)
  assert.match(footer,/<button[^>]*disabled/ )
  assert.ok(footer.includes(language==='th'?'เรื่องถัดไป':'Next story'))
  assert.doesNotMatch(footer,/draft-only|\/solutions|Curious about|อยากรู้ว่า/)
  const last=render(InsightsArticleContent,{article:next,language,catalog})
  assert.doesNotMatch(last,/rel="next"/)
  assert.match(last,/rel="prev"/)
  assert.match(last,/aria-current="page">2</)
  const single=render(InsightsArticleContent,{article:current,language,catalog:[current]})
  assert.doesNotMatch(single,/rel="next"|rel="prev"|\/solutions/)
  assert.equal((single.match(/class="ix-page-control"[^>]*disabled/g)||[]).length,2)
 }
})

test('future real stories produce accessible category filters and related links; drafts remain hidden',()=>{
 const second={...article,id:'another-real-story',slug:'another-real-story',featured:false}
 const third={...article,id:'work-story',slug:'work-story',category:'work-stories',featured:false}
 const draft={...article,slug:'hidden-draft',status:'draft'}
 const catalog=[article,second,third,draft]
 const landing=render(InsightsLandingContent,{language:'en',category:'work',catalog})
 assert.match(landing,/aria-pressed="true"/)
 assert.match(landing,/Experiences from Work/)
 assert.match(landing,/href="\/insights\/work-story"/)
 assert.doesNotMatch(landing,/hidden-draft/)
 const page=render(InsightsArticleContent,{article,language:'en',catalog})
 assert.match(page,/ix-related/)
 assert.match(page,/href="\/insights\/another-real-story"/)
 assert.doesNotMatch(page,/href="\/insights\/work-story"|hidden-draft/)
 assert.match(render(InsightsArticleContent,{language:'en'}),/404 \/ INSIGHTS/)
 const empty=render(InsightsLandingContent,{language:'en',category:'updates',catalog})
 assert.match(empty,/No published stories in this category yet/)
 assert.doesNotMatch(empty,/class="ix-story ix-category-card"|ix-filters/)
 const badges=render(InsightsLandingContent,{language:'en',newIds:[article.id]})
 assert.match(badges,/NEW TOPIC/)
 assert.match(badges,/>NEW</)
})
