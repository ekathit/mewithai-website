export function proposeRelationshipEvents(participants, brief) {
  const text = Object.values(brief).join(' ').toLowerCase(); const hasBudget = /budget|cash|cost|spend|roi|thb|฿/.test(text)
  const proposals = []
  if (participants.some((p) => p.id === 'oi') && participants.some((p) => p.id === 'prim')) proposals.push({ direction: 'Oi → Prim', potential: 'professional_trust +2; unresolved_conflict -1', reason: 'Prim could increase trust by supplying a realistic production budget and exit condition.' })
  if (hasBudget && participants.some((p) => p.id === 'oi')) proposals.push({ direction: 'May → Oi', potential: 'professional_trust +1; respect +1', reason: 'Oi’s cash-risk framing may sharpen the recommendation.' })
  if (participants.some((p) => p.id === 'lin') && participants.some((p) => p.id === 'oi')) proposals.push({ direction: 'Oi → Lin', potential: 'chinese_culture trust +1 only if validated', reason: 'Cultural insight should affect its own domain, not financial or discipline trust.' })
  return proposals
}
