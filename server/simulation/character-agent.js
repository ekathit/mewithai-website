const field = (brief, key) => brief[key] || brief.freeform || 'the brief'
const opinions = {
  may: (b) => `We should define the customer action before selecting a tactic. For ${field(b, 'business')}, I would protect brand clarity and use a bounded plan that can be repeated if it works.`,
  nont: (b) => `I do not yet see enough evidence to call this a good bet. Set one primary outcome, a baseline, a spend cap, and a stop condition before we claim ${field(b, 'objective')} will work.`,
  prim: (b) => `A competent version will be easy to ignore. We need one distinctive creative tension for ${field(b, 'targetCustomer')}, then make it feasible rather than decorating a generic message.`,
  jane: (b) => `The brief tells us what the company wants. I want to hear how the customer describes the problem in their own words before locking the message.`,
  tai: (b) => `Make something people can react to quickly. I would prototype two platform-native openings instead of debating them abstractly, but the first three seconds still need a real promise.`,
  oi: (b) => `How much will this cost, when does cash leave, and what is the exit condition? A purchase order or a promising idea is not cash. I need a cap before supporting a test.`,
  lin: (b) => `Before we call this relevant, is it actually interesting to the people we mean? The team should check whether its assumptions are current for this audience, especially cultural cues.`,
}
export function independentOpinion(id, brief) { return { employeeId: id, position: opinions[id](brief), keyQuestion: { may: 'What should the customer do next?', nont: 'What would prove this?', prim: 'Why would anyone remember this?', jane: 'Did customers say that?', tai: 'Why keep watching?', oi: 'How much and when?', lin: 'Is it actually interesting?' }[id] } }

export function discussionTurn(id, brief, firstOpinions) {
  const other = firstOpinions.find((opinion) => opinion.employeeId !== id)
  const stance = { oi: 'I can support a small capped version, not an open-ended commitment.', nont: 'I support a test only if the result can teach us something causal.', prim: 'Constraints are useful if they do not remove the distinctive idea.', jane: 'We should not confuse our internal language with customer language.', tai: 'Let us make a small version and learn from real attention.', lin: 'Do not assume one person or trend represents the whole audience.', may: 'The disagreement is useful: we need both a business action and a viable way to test it.' }[id]
  return { employeeId: id, message: `${stance} I am responding to ${other?.employeeId || 'the team'}’s concern, not dismissing it.` }
}

export function revisedPosition(id) { return { employeeId: id, position_change: id === 'may' || id === 'jane' ? 'partially_changed' : 'maintained', revised_position: 'The core position remains conditional on the evidence and constraints identified in the meeting.', reason: id === 'may' ? 'The team clarified the trade-off between learning, brand, and cash.' : 'The discussion did not remove the core condition behind this view.', accepted_arguments: [], rejected_arguments: [], remaining_concerns: [] } }
