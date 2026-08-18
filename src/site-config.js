export const CONTACT_EMAIL = 'ekasan.withai@gmail.com'
export const contactMailto = (subject) => `mailto:${CONTACT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
