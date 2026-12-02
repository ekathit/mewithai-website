import test from 'node:test'
import assert from 'node:assert/strict'
import {createElement as h} from 'react'
import {renderToStaticMarkup as render} from 'react-dom/server'
import {editorialThemes,findInsight,insightTheme,publishedInsights,insightStructuredData,safeEditorialUrl} from './insights.mjs'
import {InsightsArticleContent,InsightsLandingContent} from '../src/components/insights/InsightsContent.mjs'
const original=findInsight('why-one-quotation-takes-an-hour')

test('three editorial themes use the approved English names without restricting personal subjects',()=>{
 assert.deepEqual(editorialThemes.map(theme=>theme.en.title),['Experiences from Work','Updates & Discoveries','Personal Notes & Ideas'])
 assert.match(editorialThemes[2].th.description,/ฟุตบอล/)
 for(const contentType of ['project-update','ai-news-commentary'])assert.equal(insightTheme({...original,contentType}),'updates')
 assert.equal(insightTheme({...original,contentType:'personal-note'}),'stories')
})

test('external news has separate facts, commentary, source date and author; source date never becomes our publication date',()=>{
 const article={...original,publishedAt:null,slug:'test-only-news-fixture',featured:false,category:'updates',contentType:'ai-news-commentary',author:{name:'Test Fixture Writer',url:'https://example.invalid/writer'},
 sourceLinks:[{title:{th:'แหล่งข่าวสำหรับทดสอบ',en:'Test fixture source'},url:'https://example.invalid/original',originalPublishedAt:'2025-01-02'},{title:{th:'ไม่ปลอดภัย',en:'Unsafe'},url:'javascript:alert(1)'}],
 th:{...original.th,reportedFacts:['ข้อความรายงานสำหรับทดสอบ'],commentary:['ความเห็นสำหรับทดสอบ']},en:{...original.en,reportedFacts:['Reported test fact.'],commentary:['Test opinion.']}}
 for(const language of ['th','en']) {
  const html=render(h(InsightsArticleContent,{article,language,catalog:[article]}))
  assert.match(html,/ix-editorial-section/)
  assert.match(html,/ix-source-notes/)
  assert.match(html,/rel="external noreferrer"/)
  assert.match(html,/datetime="2025-01-02"/i)
  assert.match(html,/Test Fixture Writer/)
  assert.doesNotMatch(html,/javascript:|href="\/solutions"/)
  const data=insightStructuredData('/insights/'+article.slug,language,'https://www.mewithai.store',[article])['@graph'].find(node=>node['@type']==='Article')
  assert.equal(data.datePublished,undefined)
  assert.equal(data.author.name,'Test Fixture Writer')
  assert.equal(data.citation.length,1)
  assert.equal(data.citation[0].datePublished,'2025-01-02')
 }
 const draft={...article,status:'draft'}
 assert.deepEqual(publishedInsights([draft]),[])
 assert.equal(insightStructuredData('/insights/'+draft.slug,'en','https://www.mewithai.store',[draft]),undefined)
 assert.doesNotMatch(render(h(InsightsLandingContent,{catalog:[draft]})),/test-only-news-fixture/)
})

test('personal notes can omit project copy and sales CTA and explicitly connect to earlier published ideas',()=>{
 const article={...original,slug:'test-only-football-note',featured:false,contentType:'personal-note',personalNoteLabel:{th:'บันทึกข้างสนาม',en:'From the Touchline'},relatedSlugs:[original.slug,'hidden-idea'],closing:undefined,
 th:{...original.th,title:'บันทึกเรื่องฟุตบอล',projectNote:undefined},en:{...original.en,title:'A football note',projectNote:undefined}}
 const hidden={...original,slug:'hidden-idea',status:'draft'}
 const html=render(h(InsightsArticleContent,{article,language:'en',catalog:[original,article,hidden]}))
 assert.match(html,/From the Touchline/)
 assert.match(html,new RegExp(`href="/insights/${original.slug}"`))
 assert.doesNotMatch(html,/href="\/solutions"|ix-project-note|hidden-idea/)
 assert.doesNotMatch(render(h(InsightsArticleContent,{article:original,language:'en'})),/href="\/solutions"/)
 for(const unsafe of ['javascript:alert(1)','//example.invalid','/\\example.invalid','https://example.invalid/\npath'])assert.equal(safeEditorialUrl(unsafe),undefined)
})
