import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('ai-team')
export const ids = ['may', 'nont', 'prim', 'jane', 'tai', 'oi', 'lin']
export const names = { may: 'May', nont: 'Nont', prim: 'Prim', jane: 'Jane', tai: 'Tai', oi: 'Oi', lin: 'Lin' }

export function bible() {
  return Object.fromEntries(ids.map((id) => [id, fs.readFileSync(path.join(root, 'characters', `${id}.md`), 'utf8')]))
}

export function relationshipBible() { return fs.readFileSync(path.join(root, 'system', 'relationship-matrix.md'), 'utf8') }
export function companyBible() { return fs.readFileSync(path.join(root, 'company', 'company-context.md'), 'utf8') }
