import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import { runMeeting } from './simulation/meeting-engine.js'
import { testBriefs } from './simulation/test-briefs.js'

const app = express()
const port = Number(process.env.MEWITHAI_API_PORT || 5174)
const dataPath = path.resolve('data/store.local.json')
const adminPassword = process.env.MEWITHAI_ADMIN_PASSWORD || 'local-draft-change-me'
const sessions = new Map()
app.use(express.json())

app.get('/api/simulation/test-briefs', (_req, res) => res.json(testBriefs))
app.post('/api/simulation/meetings', async (req, res) => {
  const brief = req.body?.brief
  if (!brief || !Object.values(brief).some((value) => String(value || '').trim())) return res.status(400).json({ error: 'Provide at least one brief field.' })
  try { res.json(await runMeeting(brief)) } catch (error) { res.status(500).json({ error: error.message || 'Meeting simulation failed.' }) }
})

const starter = {
  product: { id: 'book-ai-digital-partner-2026', title: 'AI = Digital Partner 2026', price: 379, currency: 'THB', active: true, availability: 'pre_order', stockMode: 'unlimited', stock: null },
  orders: [], inquiries: [], customers: [],
}
const localProducts = {
  hardcopy: (store) => store.product,
  ebook: () => ({ id: 'ebook-ai-digital-partner-2026', title: 'AI = Digital Partner 2026 — E-book', price: 279, currency: 'THB', active: true, availability: 'digital', stockMode: 'unlimited', stock: null }),
}
function readStore() { if (!fs.existsSync(dataPath)) { fs.mkdirSync(path.dirname(dataPath), { recursive: true }); fs.writeFileSync(dataPath, JSON.stringify(starter, null, 2)) }; return JSON.parse(fs.readFileSync(dataPath, 'utf8')) }
function writeStore(store) { fs.writeFileSync(dataPath, JSON.stringify(store, null, 2)) }
function cookies(req) { return Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map((entry) => { const [key, ...value] = entry.trim().split('='); return [key, decodeURIComponent(value.join('='))] })) }
function requireAdmin(req, res, next) { const token = cookies(req).mewithai_admin; if (!token || !sessions.has(token)) return res.status(401).json({ error: 'Admin authentication required.' }); next() }
function orderNumber() { return `MWA-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}` }

app.get('/api/product', (_req, res) => res.json(readStore().product))
app.post('/api/inquiries', (req, res) => {
  const { name, contact, company = '', project, requirement, budget = '', preferredContact = '' } = req.body
  if (!name || !contact || !project || !requirement) return res.status(400).json({ error: 'Please complete the required fields.' })
  const store = readStore(); const inquiry = { id: crypto.randomUUID(), name, contact, company, project, requirement, budget, preferredContact, createdAt: new Date().toISOString() }
  store.inquiries.unshift(inquiry); writeStore(store); res.status(201).json({ inquiry: { id: inquiry.id } })
})
app.post('/api/orders', (req, res) => {
  const { customer = {}, product: productType = 'hardcopy', quantity = 1, shippingAddress = {} } = req.body
  if (!customer.name || !customer.email || !customer.phone || !shippingAddress.address || !shippingAddress.province || !shippingAddress.postcode) return res.status(400).json({ error: 'Please complete the required customer and shipping fields.' })
  const store = readStore(); const product = (localProducts[productType] || localProducts.hardcopy)(store)
  if (!product.active) return res.status(409).json({ error: 'This book is currently unavailable.' })
  const qty = Math.max(1, Math.min(Number(quantity) || 1, 10)); const shippingAmount = 0
  const customerId = crypto.randomUUID(); const customerRecord = { id: customerId, ...customer, shippingAddress, createdAt: new Date().toISOString() }
  const order = { id: crypto.randomUUID(), number: orderNumber(), customerId, items: [{ productId: product.id, title: product.title, unitPrice: product.price, quantity: qty }], quantity: qty, subtotal: product.price * qty, shippingAmount, totalAmount: product.price * qty + shippingAmount, paymentStatus: 'awaiting_payment', orderStatus: 'awaiting_payment', createdAt: new Date().toISOString() }
  store.customers.push(customerRecord); store.orders.unshift(order); writeStore(store)
  res.status(201).json({ order: { number: order.number, totalAmount: order.totalAmount, paymentStatus: order.paymentStatus } })
})
app.post('/api/admin/login', (req, res) => { if (req.body.password !== adminPassword) return res.status(401).json({ error: 'Incorrect password.' }); const token = crypto.randomBytes(32).toString('hex'); sessions.set(token, { createdAt: Date.now() }); res.setHeader('Set-Cookie', `mewithai_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`); res.json({ authenticated: true }) })
app.post('/api/admin/logout', requireAdmin, (req, res) => { sessions.delete(cookies(req).mewithai_admin); res.setHeader('Set-Cookie', 'mewithai_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'); res.status(204).end() })
app.get('/api/admin/session', requireAdmin, (_req, res) => res.json({ authenticated: true }))
app.get('/api/admin/dashboard', requireAdmin, (_req, res) => { const orders = readStore().orders; res.json({ totalOrders: orders.length, awaitingPayment: orders.filter((o) => o.paymentStatus === 'awaiting_payment').length, paid: orders.filter((o) => o.paymentStatus === 'paid').length, preparing: orders.filter((o) => o.orderStatus === 'preparing').length, shipped: orders.filter((o) => o.orderStatus === 'shipped').length }) })
app.get('/api/admin/orders', requireAdmin, (_req, res) => { const store = readStore(); res.json(store.orders.map((order) => ({ ...order, customer: store.customers.find((customer) => customer.id === order.customerId) }))) })
app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => { const store = readStore(); const order = store.orders.find((entry) => entry.id === req.params.id); if (!order) return res.status(404).json({ error: 'Order not found.' }); if (req.body.paymentStatus) order.paymentStatus = req.body.paymentStatus; if (req.body.orderStatus) order.orderStatus = req.body.orderStatus; writeStore(store); res.json(order) })
app.get('/api/admin/product', requireAdmin, (_req, res) => res.json(readStore().product))
app.patch('/api/admin/product', requireAdmin, (req, res) => { const store = readStore(); store.product = { ...store.product, ...req.body, price: Number(req.body.price ?? store.product.price) }; writeStore(store); res.json(store.product) })
app.listen(port, '127.0.0.1', () => console.log(`MeWithAI local API listening on http://127.0.0.1:${port}`))
