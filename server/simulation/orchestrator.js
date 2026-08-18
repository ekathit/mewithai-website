import { names } from './character-data.js'

const reason = {
  may: 'Strategic direction, brand/business trade-offs, and final synthesis are material.',
  nont: 'The brief needs a testable outcome, evidence plan, or return-on-spend scrutiny.',
  prim: 'The brief calls for a distinctive campaign or creative direction.',
  jane: 'Customer language, audience insight, or messaging needs examination.',
  tai: 'Platform-native content, hooks, or rapid production are relevant.',
  oi: 'Budget, cash flow, financial risk, or operational commitment is material.',
  lin: 'China, Chinese language/culture, Asian youth culture, or Gen-Z context is relevant.',
}

export function selectParticipants(brief) {
  const text = Object.values(brief).join(' ').toLowerCase()
  const selected = new Set(['may'])
  if (/budget|cost|cash|spend|roi|price|thb|฿|debt|runway/.test(text)) selected.add('oi')
  if (/roi|metric|conversion|lead|test|performance|b2b|industrial|budget/.test(text)) selected.add('nont')
  if (/campaign|creative|brand|idea|launch|concept/.test(text)) selected.add('prim')
  if (/customer|audience|message|b2b|gen.?z|consumer|content/.test(text)) selected.add('jane')
  if (/social|tiktok|reel|short|content|gen.?z|consumer/.test(text)) selected.add('tai')
  if (/china|chinese|จีน|mandarin|asia/.test(text)) selected.add('lin')
  if (selected.size < 3) ['jane', 'nont'].forEach((id) => selected.add(id))
  return [...selected].map((id) => ({ id, name: names[id], reason: reason[id] }))
}
