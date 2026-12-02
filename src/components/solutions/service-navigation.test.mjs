import test from 'node:test'
import assert from 'node:assert/strict'
import { serviceFragment, serviceIndexFromHash } from './service-navigation.mjs'
import { services } from './services.mjs'

test('every card links to its own existing service detail', () => {
 services.forEach((service,index) => {
  assert.equal(serviceFragment(service.id), `#service-${service.id}`)
  assert.equal(serviceIndexFromHash(serviceFragment(service.id)), index)
 })
})
test('unrecognized or malformed fragments leave the service overview available', () => {
 for (const hash of ['', '#', '#service-', '#service-unknown', '#service-book-extra', '#service-BOOK', '#service-%62ook', null, undefined]) assert.equal(serviceIndexFromHash(hash), -1)
 assert.equal(serviceFragment('unknown'), null)
})
