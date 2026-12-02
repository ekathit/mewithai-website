import test from 'node:test'
import assert from 'node:assert/strict'
import * as content from './insights.mjs'

test('editorial themes preserve original categories and explicitly select the published featured story',()=>{
 const article=content.findInsight('why-one-quotation-takes-an-hour')
 assert.equal(article.category,'behind-the-build')
 assert.equal(content.insightTheme(article),'work')
 assert.equal(content.insightTheme({...article,category:'things-we-learned'}),'work')
 assert.equal(content.insightTheme({...article,category:'ideas-experiments'}),'stories')
 assert.equal(content.insightTheme({...article,category:'updates'}),'updates')
 assert.equal(content.featuredInsight()?.slug,article.slug)
 assert.equal(content.featuredInsight([{...article,status:'draft'}]),undefined)
 assert.equal(content.featuredInsight([{...article,featured:false}]),undefined)
})
test('published listing sorts verified dates newest first and unknown dates last, without exposing drafts',()=>{
 const article={...content.findInsight('why-one-quotation-takes-an-hour'),publishedAt:null}
 const older={...article,slug:'older',publishedAt:'2025-01-01'}
 const newer={...article,slug:'newer',publishedAt:'2025-12-01'}
 const draft={...newer,slug:'draft',status:'draft'}
 assert.deepEqual(content.publishedInsights([article,older,draft,newer]).map(x=>x.slug),['newer','older',article.slug])
})
