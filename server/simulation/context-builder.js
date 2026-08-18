import { bible, companyBible, names, relationshipBible } from './character-data.js'

// One character record is intentionally retained in full: it preserves causal detail
// without sending the seven-character Bible to every call.
const relevant = (text) => text.slice(0, 8000)

export function buildCharacterContext(id, brief, participants) {
  const characters = bible()
  return {
    employee: { id, name: names[id], canonicalContext: relevant(characters[id]) },
    companyContext: companyBible().slice(0, 2500),
    relationshipContext: relationshipBible().split('\n').filter((line) => line.includes(`${names[id]} →`) || line.includes(`→ ${names[id]}`)).join('\n'),
    meetingContext: { brief, participants },
  }
}
