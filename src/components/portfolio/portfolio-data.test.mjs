import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { projects, publishedProjects, statusLabels } from './portfolio-data.mjs'
test('publication fails closed for unverified, withheld and unknown-status candidates', () => {
  const approved = { ...projects[0], id: 'approved' }
  assert.deepEqual(publishedProjects([approved, { ...approved, id: 'uncertain', status: 'NEEDS_EA_REVIEW' }, { ...approved, id: 'hidden', visibility: 'internal' }, { ...approved, id: 'unverified', verified: false }]).map(p => p.id), ['approved'])
})
test('public catalog has unique identities, bilingual content and valid preview destinations', () => {
  const catalog = publishedProjects()
  assert.equal(new Set(catalog.map(p => p.id)).size, catalog.length)
  for (const p of catalog) {
    for (const locale of ['th', 'en']) {
      assert.ok(p.shortDescription[locale] && p.scope[locale] && p.features[locale].length)
      if (p.image) assert.ok(p.imageAlt[locale] && p.caption[locale])
    }
    for (const url of [p.image, p.detailUrl, p.websiteUrl].filter(Boolean)) {
      const parsed = new URL(url, 'https://mewithai.store')
      assert.equal(parsed.protocol, 'https:')
      assert.ok(['mewithai.store', 'prothaiinter.com', 'www.ioiuniversal.com'].includes(parsed.hostname))
    }
  }
  assert.equal(catalog.find(p => p.id === 'quickquote').status, 'development')
  assert.equal(catalog.find(p => p.id === 'mewithai').status, 'live')
  assert.deepEqual(statusLabels.live, {th:'เปิดใช้งานแล้ว', en:'Live'})
})
test('display ordering does not mutate the source catalog', () => {
  const input = [{ ...projects[0], displayOrder: 8 }, { ...projects[1], displayOrder: 1 }]
  assert.equal(publishedProjects(input)[0].id, projects[1].id)
  assert.equal(input[0].displayOrder, 8)
})
test('SkydivePTT shows a tested macOS utility with an illustration and no download or live destination', () => {
  const ptt = publishedProjects().find(project => project.id === 'skydiveptt')
  assert.ok(ptt)
  assert.equal(ptt.status, 'tested')
  assert.equal(ptt.detailUrl, null)
  assert.equal(ptt.websiteUrl, undefined)
  assert.ok(existsSync(`public${ptt.image}`))
  for (const locale of ['th', 'en']) {
    assert.match(ptt.shortDescription[locale], /Push-to-Talk.*Skydive.*macOS/)
    assert.match(ptt.scope[locale], /1002552/)
    assert.match(ptt.caption[locale], /ภาพประกอบ|illustration/i)
  }
})
test('Boring Things pairs Boiler and Building while keeping the desktop app separate',()=>{
 const catalog=publishedProjects(),group=catalog.filter(p=>p.group==='private-intelligence')
 assert.deepEqual(group.map(p=>p.id),['mewithai-app'])
 assert.deepEqual(catalog.filter(p=>p.group==='boring-things').map(p=>p.id),['boring-building','boring-boiler'])
 const app=group.find(p=>p.id==='mewithai-app')
 assert.equal(app.status,'development');assert.equal(app.previewKind,undefined);assert.match(app.image,/mewithai-app-employee-dock/);assert.match(app.caption.en,/Actual.*screenshot/);assert.match(app.scope.en,/internal/i)
 assert.equal(app.websiteUrl,undefined);assert.equal(app.detailUrl,null)
 assert.ok(catalog.some(p=>p.id==='mewithai'&&p.websiteUrl==='/'))
})

test('Boring Boiler is presented as inactive historical work without a live service destination',()=>{
 const boiler=publishedProjects().find(p=>p.id==='boring-boiler')
 assert.ok(boiler)
 assert.equal(boiler.status,'inactive')
 assert.match(boiler.scope.th,/ปัจจุบันไม่ได้ใช้งาน/)
 assert.match(boiler.scope.en,/no longer active/i)
 assert.equal(boiler.websiteUrl,undefined)
 assert.equal(boiler.detailUrl,null)
 assert.equal(boiler.image,'/portfolio/boring-boiler-projects.jpg')
 assert.match(boiler.caption.en,/Archived.*screenshot/)
})

test('MeWithAI App gallery leads with Employee Dock and provides three distinct actual screens with bilingual labels and captions',()=>{
 const app=publishedProjects().find(p=>p.id==='mewithai-app')
 assert.equal(app.gallery.length,3)
 assert.equal(new Set(app.gallery.map(s=>s.image)).size,3)
 assert.equal(app.gallery[0].image,app.image)
 assert.match(app.gallery[0].label.en,/Employee Dock/)
 for(const screen of app.gallery){assert.match(screen.image,/^\/portfolio\/mewithai-app-/);assert.equal(screen.imageSize[0],1600);assert.ok(screen.imageSize[1]>0);for(const locale of ['th','en']){assert.ok(screen.label[locale]);assert.ok(screen.imageAlt[locale]);assert.ok(screen.caption[locale])}}
})

test('CRM Support groups QuickQuote and Portal Connect as development tools with no assumed live destination',()=>{
 const group=publishedProjects().filter(p=>p.group==='crm-support')
 assert.deepEqual(group.map(p=>p.id),['quickquote','portal-connect'])
 for(const project of group){assert.equal(project.status,'development');assert.equal(project.detailUrl,null);assert.equal(project.websiteUrl,undefined)}
 const portal=group.find(p=>p.id==='portal-connect')
 assert.deepEqual(portal.features.en,['Inquiry Tracking','Quotation Management','Project Tracking','Customer Portal'])
 assert.match(portal.scope.en,/development/i)
})
