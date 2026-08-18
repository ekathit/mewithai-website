import assert from 'node:assert/strict'
import test from 'node:test'
import { runMeeting } from './meeting-engine.js'

test('China brief selects Lin, stops at approval, and persists nothing', async () => {
  const result = await runMeeting({ business: 'Thai brand', objective: 'Test China-market interest', targetCustomer: 'Chinese urban consumers', budget: 'THB 100,000' })
  assert.ok(result.participants.some((person) => person.id === 'lin'))
  assert.ok(result.participants.some((person) => person.id === 'may'))
  assert.equal(result.approvalRequired, true)
  assert.equal(result.persistence, 'none')
  assert.equal(result.independentOpinions.length, result.participants.length)
  assert.equal(result.calls, result.participants.length * 3 + 1)
  assert.equal(result.usage.callsByStage.independent_opinion, result.participants.length)
  assert.equal(result.usage.callsByStage.discussion, result.participants.length)
  assert.equal(result.usage.callsByStage.revised_position, result.participants.length)
  assert.equal(result.usage.callsByStage.may_synthesis, 1)
  assert.equal(result.usage.totalTokens, 0)
})
