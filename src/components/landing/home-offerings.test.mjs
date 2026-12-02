import test from 'node:test'
import assert from 'node:assert/strict'
import { homeOfferings, homeServiceCards } from './home-offerings.mjs'
import { services } from '../solutions/services.mjs'
test('homepage promotes three existing business services through the existing Solutions section',()=>{
 assert.deepEqual(homeOfferings.map(s=>s.id),['website','automation','crm'])
 for(const item of homeOfferings){assert.ok(services.some(s=>s.id===item.id&&s.icon===item.icon));assert.equal(item.href,'/solutions#solutions-main');for(const language of ['th','en']){assert.ok(item.description[language].length>20);assert.ok(item.title[language])}assert.match(item.title.th,/[ก-๙]/);assert.match(item.title.en,/[A-Za-z]/)}
})
test('compact cards preserve service identity and destinations without reordering Hero labels',()=>{
 assert.deepEqual(homeServiceCards.map(s=>s.id),['automation','crm','website'])
 assert.deepEqual(homeOfferings.map(s=>s.id),['website','automation','crm'])
 for(const card of homeServiceCards){
  const original=homeOfferings.find(service=>service.id===card.id)
  assert.equal(card.href,original.href);assert.equal(card.icon,original.icon)
  for(const language of ['th','en'])assert.ok(card.title[language]&&card.description[language])
 }
 assert.equal(homeOfferings.find(s=>s.id==='crm').title.th,'CRM และระบบธุรกิจ')
 assert.equal(homeServiceCards.find(s=>s.id==='crm').title.th,'CRM และระบบบริหารธุรกิจ')
})
