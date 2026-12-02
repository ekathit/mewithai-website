export const inquiryConsentVersion = 'inquiry-contact-v1'
export const inquiryRetryWindowMs = 24 * 60 * 60 * 1000
export const inquiryReceiptLimit = 1000
export const inquiryFieldLimits = { name:120, contact:254, company:160, project:160, requirement:10000, budget:120, preferredContact:160 }
export const isInquiryEmail = value => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
export const isInquiryKey = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
