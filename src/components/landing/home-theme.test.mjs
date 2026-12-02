import test from 'node:test'
import assert from 'node:assert/strict'
import { localTheme } from './home-theme.mjs'
test('visitor local time switches only at 06:00 and 18:00', () => {
  for (const [hour, minute, expected] of [[0,0,'night'],[5,59,'night'],[6,0,'day'],[17,59,'day'],[18,0,'night'],[23,59,'night']]) {
    assert.equal(localTheme(new Date(2026,10,23,hour,minute)), expected)
  }
})
