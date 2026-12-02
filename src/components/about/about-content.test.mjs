import test from 'node:test'
import assert from 'node:assert/strict'
import { aboutView, companyCopy, publicProfiles } from './about-content.mjs'
test('About URL state has only the two approved views', () => {
 assert.equal(aboutView('?view=team'), 'team')
 for (const query of ['', '?view=admin', '?view=TEAM', '?other=team']) assert.equal(aboutView(query), 'overview')
})
test('Profiles fail closed when membership or responsibilities are unverified', () => {
 const p = publicProfiles()[0]
 assert.equal(publicProfiles([{...p,verified:false},{...p,visibility:'pending'},{...p,responsibilities:{th:[],en:[]}}]).length,0)
})
test('Published profiles keep distinct canonical roles, bounded bilingual duties, and company draft status', () => {
 const profiles=publicProfiles();assert.equal(new Set(profiles.map(p=>p.id)).size,profiles.length)
 const role=id=>profiles.find(p=>p.id===id).role
 assert.equal(role('rei'),'QA/QC');assert.equal(role('sirichok'),'Business Analyst');assert.match(role('sasin'),/Critical Analyst/);assert.match(role('roza'),/Editorial/)
 for(const p of profiles)for(const lang of ['th','en'])assert.ok(p.responsibilities[lang].length>=2&&p.responsibilities[lang].length<=4)
 assert.equal(companyCopy.reviewStatus,'DRAFT_PENDING_EA_APPROVAL')
})
