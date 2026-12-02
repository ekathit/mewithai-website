import test from 'node:test'
import assert from 'node:assert/strict'
import { spotlightProfiles } from './team-spotlight-content.mjs'
import { publicProfiles } from './about-content.mjs'
test('all ten spotlight identities preserve approved duties and have bilingual stories and roles',()=>{
 assert.equal(spotlightProfiles.length,10)
 assert.deepEqual(spotlightProfiles.filter(p=>p.mirrored).map(p=>p.id),['kai','yuna','tao','wilai'])
 for(const p of spotlightProfiles){
 const original=publicProfiles().find(x=>x.id===p.id)
 assert.deepEqual(p.responsibilities,original.responsibilities)
 assert.equal(p.image,original.image)
 for(const lang of ['th','en']){assert.ok(p.story[lang].length>60);assert.ok(p.position[lang]);assert.equal(p.responsibilities[lang].length,3)}
 }
})
