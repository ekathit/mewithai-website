import { inquiryRetryWindowMs, isInquiryKey } from '../../../shared/inquiry-contract.mjs'

const trim = value => typeof value === 'string' ? value.trim() : ''

export function buildInquiryPayload(kind, values) {
 if (!['quote', 'general'].includes(kind)) throw new Error('Unsupported inquiry kind')
 const quote = kind === 'quote'
 const timeline = quote ? trim(values.timeline) : ''
 return {
  name: trim(values.name),
  contact: trim(values.email),
  company: quote ? trim(values.company) : '',
  project: trim(quote ? values.category : values.subject),
  requirement: `${trim(values.message)}${timeline ? `\n\nExpected timeline: ${timeline}` : ''}`,
  budget: quote ? trim(values.budget) : '',
  preferredContact: quote ? trim(values.phone) : '',
  privacy: values.privacy === true,
  website: typeof values.website === 'string' ? values.website : '',
 }
}

const attempts = new Map()
async function submissionKey(kind, payload) {
 const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(payload)))
 const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('')
 const storageKey = `mewithai.inquiry-attempt.${kind}`
 let previous = attempts.get(kind)
 try { const saved = globalThis.sessionStorage?.getItem(storageKey); if (saved) previous = JSON.parse(saved) } catch { /* Private browsing may block storage. Keep retry state in memory. */ }
 const time = Date.now()
 const attempt = previous?.hash === hash && isInquiryKey(previous?.key) && Number.isFinite(previous?.createdAt) && time >= previous.createdAt && time - previous.createdAt < inquiryRetryWindowMs
  ? previous : { hash, key: globalThis.crypto.randomUUID(), createdAt: time }
 attempts.set(kind, attempt)
 // Retain only a hash and retry key, never contact details or the draft itself.
 try { globalThis.sessionStorage?.setItem(storageKey, JSON.stringify(attempt)) } catch { /* Memory fallback above still protects retries in this page. */ }
 return attempt.key
}

export async function submitInquiry(kind, values, fetchRequest = globalThis.fetch) {
 const payload = buildInquiryPayload(kind, values)
 const key = await submissionKey(kind, payload)
 const controller = new AbortController()
 const timeout = setTimeout(() => controller.abort(), 20000)
 try {
  const response = await fetchRequest('/api/inquiries', {
   method: 'POST',
   credentials: 'same-origin',
   headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'Idempotency-Key': key },
   body: JSON.stringify(payload),
   signal: controller.signal,
  })
  if (!response.ok || response.status !== 201) throw new Error('Inquiry was not confirmed')
  const body = await response.json()
  const id = body?.inquiry?.id
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Missing inquiry receipt')
  return id
 } finally {
  clearTimeout(timeout)
 }
}
