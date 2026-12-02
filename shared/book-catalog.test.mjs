import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { currentBook, currentEbookProduct } from './book-catalog.mjs'

test('the approved current edition uses the219 to199 offer in order products',()=>{
  assert.equal(currentBook.title,'MewithAI')
  assert.equal(currentBook.listPrice,219)
  assert.equal(currentBook.price,199)
  const orderProduct=currentEbookProduct()
  assert.equal(orderProduct.price,currentBook.price)
  assert.equal(orderProduct.listPrice,currentBook.listPrice)
  assert.equal(orderProduct.availability,'digital')
  assert.notEqual(orderProduct.id,'ebook-ai-digital-partner-2026')
  orderProduct.price=1
  assert.equal(currentEbookProduct().price,199)
})
test('free sample includes the complete first chapter and stops before Chapter2',()=>{
  assert.equal(currentBook.samplePages.length,11)
  assert.deepEqual(currentBook.samplePages.map(p=>p.sourcePage),[1,7,8,9,10,11,12,13,14,15,16])
  assert.equal(currentBook.samplePages.at(-1).sourcePage,16)
  assert.ok(currentBook.samplePages.every(p=>p.sourcePage<17), 'Chapter2 starts on source page17 and must stay outside the free sample')
  assert.equal(currentBook.samplePages.filter(p=>p.section==='contents').length,2)
  assert.equal(currentBook.samplePages.filter(p=>p.section==='chapter1').length,7)
  for(const page of currentBook.samplePages){
    assert.ok(page.src.endsWith('.webp'))
    assert.ok(existsSync(new URL(`../public${page.src}`,import.meta.url)))
  }
})
