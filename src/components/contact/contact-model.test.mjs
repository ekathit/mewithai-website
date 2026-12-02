import test from 'node:test'
import assert from 'node:assert/strict'
import { contactView, safeBookCart, validateInquiry } from './contact-model.mjs'
const base={name:'Synthetic Tester',email:'test@example.invalid',message:'Synthetic project',category:'Automation',subject:'Synthetic',privacy:true}
test('contact routes allow only approved views and preserve existing quote entry',()=>{
 assert.equal(contactView('/quote',''),'quote');assert.equal(contactView('/contact','?view=books'),'books');assert.equal(contactView('/contact','?view=admin'),'overview')
})
test('quotation validates required fields, email, service membership and acknowledgment',()=>{
 assert.deepEqual(validateInquiry('quote',base),{})
 for(const key of ['name','email','category','message'])assert.ok(validateInquiry('quote',{...base,[key]:' '})[key])
 assert.equal(validateInquiry('quote',{...base,email:'bad@'}).email,'email');assert.equal(validateInquiry('quote',{...base,category:'admin'}).category,'category');assert.equal(validateInquiry('quote',{...base,privacy:false}).privacy,'privacy')
})
test('general inquiry, size and honeypot validation reject invalid fixtures',()=>{
 assert.deepEqual(validateInquiry('general',base),{})
 assert.equal(validateInquiry('general',{...base,subject:''}).subject,'required');assert.equal(validateInquiry('general',{...base,message:'x'.repeat(3001)}).message,'length');assert.equal(validateInquiry('general',{...base,website:'spam'}).website,'spam')
})
test('mock checkout requires address only for physical format and rejects invalid book carts',()=>{
 assert.equal(validateInquiry('checkout',{...base,format:'hardcopy'}).address,'required');assert.deepEqual(validateInquiry('checkout',{...base,format:'ebook'}),{})
 for(const cart of [{product:'team-credits',quantity:1},{product:'ebook',quantity:-1},{product:'hardcopy',quantity:99},{product:'ebook',quantity:1.5},{product:'ebook',quantity:'1'}])assert.equal(safeBookCart(cart),null)
 assert.deepEqual(safeBookCart({product:'ebook',quantity:2}),{product:'ebook',quantity:2})
})

test('real inquiry bounds match API fields while retaining the checkout limits',()=>{
 for(const [key,limit] of Object.entries({name:120,email:254,company:160,phone:160,subject:160,budget:120,timeline:200})) {
  const atLimit=key==='email' ? `a@${'b'.repeat(limit-6)}.com` : 'x'.repeat(limit)
  assert.notEqual(validateInquiry('general',{...base,[key]:atLimit})[key],'length')
  assert.equal(validateInquiry('general',{...base,[key]:atLimit+'x'})[key],'length')
 }
 assert.deepEqual(validateInquiry('quote',{...base,email:' test@example.invalid '}),{})
 assert.notEqual(validateInquiry('checkout',{...base,name:'x'.repeat(200) }).name,'length')
})

test('inquiry consent must be explicitly true rather than a truthy string',()=>{
 assert.equal(validateInquiry('general',{...base,privacy:'true'}).privacy,'privacy')
 assert.equal(validateInquiry('quote',{...base,privacy:1}).privacy,'privacy')
})
