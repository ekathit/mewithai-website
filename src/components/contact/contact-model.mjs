export const serviceCategories = ['Automation', 'Website & SEO', 'CRM / Business Systems', 'Other']
export const contactViews = ['overview','books','book','cart','checkout','confirmation','quote','general']
export function contactView(path, search) {
 if (path === '/quote') return 'quote'
 const view = new URLSearchParams(search).get('view')
 return contactViews.includes(view) ? view : 'overview'
}
export function inquiryFieldLimit(kind, name) {
 if (kind === 'checkout') return ['message', 'address'].includes(name) ? 3000 : 200
 return { name: 120, email: 254, company: 160, phone: 160, category: 160, subject: 160, message: 3000, budget: 120, timeline: 200 }[name] || 200
}
export function validateInquiry(kind, values) {
 const errors = {}
 const required = kind === 'quote' ? ['name','email','category','message'] : kind === 'checkout' ? ['name','email'] : ['name','email','subject','message']
 if (kind === 'checkout' && values.format === 'hardcopy') required.push('address')
 for (const key of required) if (!String(values[key] || '').trim()) errors[key] = 'required'
 if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kind === 'checkout' ? values.email : String(values.email).trim())) errors.email = 'email'
 if (kind === 'quote' && values.category && !serviceCategories.includes(values.category)) errors.category = 'category'
 for (const [key,value] of Object.entries(values)) if (typeof value === 'string' && value.length > inquiryFieldLimit(kind, key)) errors[key] = 'length'
 if (values.privacy !== true) errors.privacy = 'privacy'
 if (values.website) errors.website = 'spam'
 return errors
}
export function safeBookCart(cart) {
 return ['ebook','hardcopy'].includes(cart?.product) && Number.isInteger(cart.quantity) && cart.quantity >= 1 && cart.quantity <= 5 ? cart : null
}
