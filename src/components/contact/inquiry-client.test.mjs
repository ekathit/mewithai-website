import test from 'node:test'
import assert from 'node:assert/strict'
import { buildInquiryPayload, submitInquiry } from './inquiry-client.mjs'

const values = { name: ' Synthetic Tester ', email: ' test@example.invalid ', company: ' Example ', category: 'Automation', subject: ' Synthetic question ', message: ' Synthetic project ', phone: ' 0000000000 ', budget: ' Synthetic budget ', timeline: ' Next month ', privacy: true, website: '' }
const id = '6aed081f-cf91-46e7-b3b2-60397b7375e9'

test('quote maps API fields with explicit consent and honeypot', () => {
 assert.deepEqual(buildInquiryPayload('quote', values), { name: 'Synthetic Tester', contact: 'test@example.invalid', company: 'Example', project: 'Automation', requirement: 'Synthetic project\n\nExpected timeline: Next month', budget: 'Synthetic budget', preferredContact: '0000000000', privacy: true, website: '' })
})
test('general inquiry maps subject without quote-only fields and rejects checkout', () => {
 assert.deepEqual(buildInquiryPayload('general', values), { name: 'Synthetic Tester', contact: 'test@example.invalid', company: '', project: 'Synthetic question', requirement: 'Synthetic project', budget: '', preferredContact: '', privacy: true, website: '' })
 assert.throws(() => buildInquiryPayload('checkout', values))
})
test('successful submission posts to same-origin endpoint and requires a created receipt', async () => {
 const receipt = await submitInquiry('quote', values, async (url, options) => {
  assert.equal(url, '/api/inquiries')
  assert.equal(options.method, 'POST')
  assert.equal(options.credentials, 'same-origin')
  assert.equal(options.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(options.body), buildInquiryPayload('quote', values))
  return { ok: true, status: 201, json: async () => ({ inquiry: { id } }) }
 })
 assert.equal(receipt, id)
})
test('network errors and non-201 responses never yield a receipt and allow a fresh retry', async () => {
 await assert.rejects(submitInquiry('general', values, async () => { throw new TypeError('network unavailable') }))
 for (const status of [200, 202, 400, 422, 500]) {
  await assert.rejects(submitInquiry('general', values, async () => ({ ok: status < 400, status, json: async () => ({ inquiry: { id } }) })))
 }
 await assert.rejects(submitInquiry('general', values, async () => ({ ok: false, status: 201, json: async () => ({ inquiry: { id } }) })))
 assert.equal(await submitInquiry('general', values, async () => ({ ok: true, status: 201, json: async () => ({ inquiry: { id } }) })), id)
})
test('malformed JSON, missing references and invalid references never signal success', async () => {
 await assert.rejects(submitInquiry('quote', values, async () => ({ ok: true, status: 201, json: async () => { throw new SyntaxError('invalid JSON') } })))
 for (const body of [null, {}, { inquiry: {} }, { inquiry: { id: '' } }, { inquiry: { id: 123 } }, { inquiry: { id: 'not-a-receipt' } }]) {
  await assert.rejects(submitInquiry('quote', values, async () => ({ ok: true, status: 201, json: async () => body })))
 }
})

test('retry after a lost response keeps the key across reload; edited payload gets a new key; only hashes are retained', async t => {
 const saved = new Map(), original = Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)}})
 t.after(()=>{if(original)Object.defineProperty(globalThis,'sessionStorage',original);else delete globalThis.sessionStorage})
 const keys=[]
 const request=async (_url,options)=>{keys.push(options.headers['Idempotency-Key']);if(keys.length===1)throw new TypeError('lost response');return {ok:true,status:201,json:async()=>({inquiry:{id}})}}
 await assert.rejects(submitInquiry('general',{...values,subject:'Reload retry synthetic'},request))
 const reloaded=await import('./inquiry-client.mjs?synthetic-reload')
 assert.equal(await reloaded.submitInquiry('general',{...values,subject:'Reload retry synthetic'},request),id)
 assert.match(keys[0],/^[0-9a-f-]{36}$/i);assert.equal(keys[1],keys[0])
 await reloaded.submitInquiry('general',{...values,subject:'Edited synthetic draft'},request)
 assert.notEqual(keys[2],keys[1])
 const state=JSON.stringify([...saved]);assert.equal(state.includes(values.email.trim()),false);assert.equal(state.includes('Reload retry synthetic'),false)
})
test('blocked session storage still retains a stable in-memory retry key and does not invent consent', async t => {
 const original=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,get(){throw Error('blocked storage')}})
 t.after(()=>{if(original)Object.defineProperty(globalThis,'sessionStorage',original);else delete globalThis.sessionStorage})
 const keys=[]
 const fail=async (_url,options)=>{keys.push(options.headers['Idempotency-Key']);throw new TypeError('lost response')}
 await assert.rejects(submitInquiry('quote',values,fail));await assert.rejects(submitInquiry('quote',values,fail))
 assert.match(keys[0],/^[0-9a-f-]{36}$/i);assert.equal(keys[0],keys[1])
 assert.equal(buildInquiryPayload('general',{...values,privacy:'true'}).privacy,false)
 assert.equal(buildInquiryPayload('general',{...values,website:'synthetic-spam'}).website,'synthetic-spam')
})
