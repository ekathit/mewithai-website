import test from 'node:test'
import assert from 'node:assert/strict'
import * as indicator from './insights-new.mjs'
import {findInsight} from './insights.mjs'
const now='2026-12-02T06:00:00.000Z'
const article={...findInsight('why-one-quotation-takes-an-hour'),id:'test-story',publishedAt:'2026-11-30T06:00:00.000Z'}

test('first visit uses seven days, stable IDs and published timestamps only',()=>{
 const state=indicator.readAcknowledgments(null,now)
 const catalog=[article,{...article,id:'old',publishedAt:'2026-11-01T00:00:00Z'},{...article,id:'draft',status:'draft'},{...article,id:'future',publishedAt:'2026-12-03T00:00:00Z'},{...article,id:'missing-date',publishedAt:null}]
 assert.deepEqual(indicator.newArticleIds(catalog,state,now),['test-story'])
 assert.deepEqual(indicator.newArticleIds([{...article,id:undefined}],state,now),[])
})
test('only viewing the selected category acknowledges its articles; returning visits retain other topics',()=>{
 const state=indicator.readAcknowledgments(null,now)
 const other={...article,id:'personal',contentType:'personal-note'}
 const ack=indicator.acknowledgeCategory(state,'work',[article,other],now)
 assert.deepEqual(indicator.newArticleIds([article,other],ack,now),['personal'])
 const returning=indicator.readAcknowledgments(JSON.stringify(ack),'2026-12-15T00:00:00Z')
 const newer={...article,id:'later',publishedAt:'2026-12-05T00:00:00Z'}
 assert.deepEqual(indicator.newArticleIds([article,other,newer],returning,'2026-12-15T00:00:00Z'),['later','personal'])
 assert.deepEqual(indicator.newArticleIds([article],indicator.acknowledgeCategory(state,'updates',[],now),now),['test-story'])
})
test('edits do not renew a badge; explicit later republication does',()=>{
 const ack=indicator.acknowledgeCategory(indicator.readAcknowledgments(null,now),'work',[article],now)
 assert.deepEqual(indicator.newArticleIds([{...article,updatedAt:'2026-12-04T00:00:00Z'}],ack,'2026-12-05T00:00:00Z'),[])
 assert.deepEqual(indicator.newArticleIds([{...article,newPublicationAt:'2026-12-04T00:00:00Z'}],ack,'2026-12-05T00:00:00Z'),['test-story'])
})
test('invalid storage fails safely and acknowledgments round-trip',()=>{
 for(const raw of ['no-json','null','[]','{"version":999}','{"version":1,"firstSeenAt":"bad"}']) {
  const state=indicator.readAcknowledgments(raw,now)
  assert.deepEqual(indicator.newArticleIds([article],state,now),['test-story'])
 }
 const state=indicator.acknowledgeCategory(indicator.readAcknowledgments(null,now),'work',[article],now)
 assert.deepEqual(indicator.readAcknowledgments(JSON.stringify(state),now),state)
})
