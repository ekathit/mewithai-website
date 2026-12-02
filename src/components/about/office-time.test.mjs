import test from 'node:test'
import assert from 'node:assert/strict'
import { officeTheme, millisecondsUntilOfficeChange } from './office-time.mjs'

test('office lighting follows Bangkok rather than the visitor timezone',()=>{
 for(const [instant,expected] of [
  ['2026-12-01T05:59:00+07:00','evening'],['2026-12-01T06:00:00+07:00','morning'],
  ['2026-12-01T12:00:00+07:00','morning'],['2026-12-01T17:59:00+07:00','morning'],
  ['2026-12-01T18:00:00+07:00','evening'],['2026-12-01T23:00:00+07:00','evening'],
  ['2026-11-30T16:00:00-07:00','morning'],['2026-12-01T04:00:00-07:00','evening']
 ])assert.equal(officeTheme(new Date(instant)),expected,instant)
})
test('the next update is scheduled at the exact next Bangkok boundary',()=>{
 for(const [instant,delay] of [
  ['2026-12-01T05:59:00+07:00',60000],['2026-12-01T17:59:00+07:00',60000],
  ['2026-12-01T05:59:59.750+07:00',250],['2026-12-01T17:59:59.999+07:00',1],
  ['2026-12-01T06:00:00+07:00',12*3600000],['2026-12-01T18:00:00+07:00',12*3600000],
  ['2026-12-01T23:00:00+07:00',7*3600000],['2026-12-01T00:00:00+07:00',6*3600000]
 ])assert.equal(millisecondsUntilOfficeChange(new Date(instant)),delay,instant)
})
