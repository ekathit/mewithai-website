import { SiteFooter as StoreFooter } from './components/landing/SiteFooter'
import { InquiryInbox } from './components/admin/InquiryInbox'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from './auth'
import { BookExperience, BookReader } from './components/book/BookExperience'
import { currentBook as book } from '../shared/book-catalog.mjs'

const Arrow = () => <span aria-hidden="true" className="arrow">↗</span>
const formatMoney = (amount, language) => new Intl.NumberFormat(language === 'th' ? 'th-TH' : 'en-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(amount)
const text = { en: { cart: 'Cart', add: 'Pre-order', checkout: 'Checkout', book: 'Store', contact: 'Contact', price: '379 THB', back: 'Back to Store', empty: 'Your cart is empty.', continue: 'Continue to book', qty: 'Quantity', remove: 'Remove', subtotal: 'Subtotal', shipping: 'Shipping', total: 'Total', shippingNote: 'Shipping will be confirmed before payment.', buy: 'Pre-order book', order: 'Your pre-order is received.', orderNote: 'No payment has been collected. I will confirm shipping and payment details with you next.', admin: 'Admin' }, th: { cart: 'ตะกร้า', add: 'สั่งจอง', checkout: 'ชำระเงิน', book: 'ร้าน', contact: 'ติดต่อ', price: '379 บาท', back: 'กลับไปที่ร้าน', empty: 'ตะกร้าของคุณยังว่างอยู่', continue: 'ดูหนังสือ', qty: 'จำนวน', remove: 'ลบ', subtotal: 'รวมสินค้า', shipping: 'ค่าจัดส่ง', total: 'รวมทั้งหมด', shippingNote: 'ค่าจัดส่งจะยืนยันก่อนชำระเงิน', buy: 'สั่งจองหนังสือ', order: 'รับคำสั่งจองแล้ว', orderNote: 'ยังไม่มีการเรียกเก็บเงิน ผมจะยืนยันข้อมูลจัดส่งและการชำระเงินกับคุณอีกครั้ง', admin: 'หลังบ้าน' } }
const teamCreditPackages = {
  'team-credits-60': { id: 'team-credits-60', type: 'team-credits', price: 99, baseCredits: 50, bonusCredits: 10, totalCredits: 60, en: { title: 'Team Credits', format: '50 Credits + 10 Bonus', total: '60 Credits total', price: 'THB 99' }, th: { title: 'Team Credits', format: '50 Credits + 10 Bonus', total: 'รวม 60 Credits', price: '99 บาท' } },
  'team-credits-140': { id: 'team-credits-140', type: 'team-credits', price: 199, baseCredits: 120, bonusCredits: 20, totalCredits: 140, en: { title: 'Team Credits', format: '120 Credits + 20 Bonus', total: '140 Credits total', price: 'THB 199' }, th: { title: 'Team Credits', format: '120 Credits + 20 Bonus', total: 'รวม 140 Credits', price: '199 บาท' } },
  'team-credits-400': { id: 'team-credits-400', type: 'team-credits', price: 499, baseCredits: 350, bonusCredits: 50, totalCredits: 400, en: { title: 'Team Credits', format: '350 Credits + 50 Bonus', total: '400 Credits total', price: 'THB 499' }, th: { title: 'Team Credits', format: '350 Credits + 50 Bonus', total: 'รวม 400 Credits', price: '499 บาท' } },
  'team-credits-900': { id: 'team-credits-900', type: 'team-credits', price: 999, baseCredits: 750, bonusCredits: 150, totalCredits: 900, en: { title: 'Team Credits', format: '750 Credits + 150 Bonus', total: '900 Credits total', price: 'THB 999' }, th: { title: 'Team Credits', format: '750 Credits + 150 Bonus', total: 'รวม 900 Credits', price: '999 บาท' } },
}
export const cartProducts = {
  ebook: { price: book.price, en: { title: book.title, format: book.format, price: `THB ${book.price}` }, th: { title: book.title, format: book.format, price: `${book.price} บาท` } },
  hardcopy: { price: 379, en: { format: 'Hardcopy · Pre-order', price: '379 THB' }, th: { format: 'หนังสือเล่มจริง · Pre-order', price: '379 บาท' } },
}
export const getCartProduct = (cart) => cart?.product === 'team-credits' ? teamCreditPackages[cart.packageId] || teamCreditPackages['team-credits-60'] : cartProducts[cart?.product === 'ebook' ? 'ebook' : 'hardcopy']
const emptyScreenshots = []
const selectedWorkProjects = [
  {
    id: 'prothai',
    titleTh: 'ProThai International',
    titleEn: 'ProThai International',
    categoryTh: 'Website',
    categoryEn: 'Website',
    externalUrl: 'https://prothaiinter.com',
    briefTh: [
      'โจทย์ค่อนข้างตรงไปตรงมา',
      'ลูกค้าต้องการเว็บไซต์ที่ดูสะอาด เป็นมืออาชีพ และทำให้คนที่เข้ามาเข้าใจบริษัทได้เร็ว โดยไม่ต้องเล่าอะไรเยอะเกินจำเป็น',
      'สิ่งสำคัญอีกอย่างคือ ถ้าสนใจแล้ว ต้องติดต่อได้ง่าย',
    ],
    briefEn: [
      'The brief was fairly straightforward.',
      'The client wanted a clean, professional website that helps visitors understand the company quickly, without saying more than necessary.',
      'And once someone is interested, getting in touch should be easy.',
    ],
    screenshots: [
      { src: '/work/screenshots/prothai-01-home.jpg', alt: 'ProThai International homepage hero screenshot' },
      { src: '/work/screenshots/prothai-02-solutions.jpg', alt: 'ProThai International solutions section screenshot' },
      { src: '/work/screenshots/prothai-03-projects.jpg', alt: 'ProThai International projects page screenshot' },
    ],
  },
  {
    id: 'ioi',
    titleTh: 'IOI Universal',
    titleEn: 'IOI Universal',
    categoryTh: 'Website',
    categoryEn: 'Website',
    externalUrl: 'https://www.ioiuniversal.com/en',
    briefTh: [
      'โจทย์ตอนเริ่มต้นยังไม่ชัดมาก',
      'เราเลยเริ่มจากการคุยกันว่า ถ้ามีคนเข้ามาที่เว็บไซต์ใน 3 วินาทีแรก เราอยากให้เขารับรู้อะไรเกี่ยวกับ IOI',
      'ส่วนเรื่องหน้าตา ลูกค้ามี requirement ที่ชัดมากอยู่ข้อหนึ่ง —',
      '"ชอบสีแดง"',
    ],
    briefEn: [
      "The brief wasn't very clear at the beginning.",
      'So we started with a simpler question: if someone lands on the website, what should they understand about IOI within the first 3 seconds?',
      'As for the visual direction, the client had one very clear requirement —',
      '"I like red."',
    ],
    screenshots: [
      { src: '/work/screenshots/ioi-01-home.jpg', alt: 'IOI Universal homepage screenshot' },
      { src: '/work/screenshots/ioi-02-products.jpg', alt: 'IOI Universal products page screenshot' },
      { src: '/work/screenshots/ioi-03-services.jpg', alt: 'IOI Universal services page screenshot' },
    ],
  },
  {
    id: 'bidding',
    titleTh: 'ระบบค้นหาและติดตามงานประมูลส่วนตัว',
    titleEn: 'Private Bidding System',
    categoryTh: 'Business Workflow',
    categoryEn: 'Business Workflow',
    briefTh: [
      'เพื่อนถามว่า มีระบบอะไรช่วยหางานภาครัฐแบบสะอาดๆได้บ้างไหม เราก็บอกว่า มันก็พอจะทำได้ สุดท้ายก็กลายเป็นระบบนี้ขึ้นมา',
    ],
    briefEn: [
      'A friend asked if there was a clean way to help find government tender opportunities. I said it was probably possible — and eventually it became this system.',
    ],
    screenshots: [
      { src: '/work/screenshots/bidding-01-shortlist-summary.png', alt: 'Private bidding system weekly shortlist summary screenshot' },
      { src: '/work/screenshots/bidding-02-leads-status.png', alt: 'Private bidding system lead status sections screenshot' },
      { src: '/work/screenshots/bidding-03-follow-up-tracker.png', alt: 'Private bidding system follow-up tracker screenshot' },
    ],
  },
  { id: 'accounting', titleTh: 'ระบบบัญชีรับ-จ่ายส่วนตัว', titleEn: 'Personal Accounting System', categoryTh: 'AI Automation', categoryEn: 'AI Automation' },
  { id: 'gmail', titleTh: 'ระบบรับและตอบอีเมล Gmail ส่วนตัว', titleEn: 'Gmail Mail Assistant', categoryTh: 'Business Workflow', categoryEn: 'Business Workflow' },
  {
    id: 'virtual-office',
    titleTh: 'MeWithAI Virtual Office',
    titleEn: 'MeWithAI Virtual Office',
    categoryTh: 'VIRTUAL OFFICE',
    categoryEn: 'VIRTUAL OFFICE',
    actionHref: '/',
    actionLabelTh: 'เข้าออฟฟิศ',
    actionLabelEn: 'Enter the Office',
    previewLabelTh: 'ภาพตัวอย่าง Virtual Office',
    previewLabelEn: 'Virtual Office preview',
    briefTh: [
      'ถ้าจะทำงานกับ AI ผมก็อยากทำงานกับสิ่งที่มีความเป็นตัวเองหน่อย ไม่ใช่ Mr. AI Supportive ที่คอยเห็นด้วยกับผมทุกเรื่อง',
      'ผมเลยลองสร้างทีมที่แต่ละคนมีบุคลิก วิธีคิด และวิธีตอบของตัวเอง แล้วปล่อยให้ทุกคน “เป็นตัวของตัวเองสุด ๆ ไปเลย”',
      'เพราะถ้าทุกคนเออออกับผมหมด ผมก็คงไม่รู้ว่าจะสร้างทีมขึ้นมาทำไม',
      'ดังนั้น ถ้าเข้าไปคุยแล้วโดนบ่นกลับมา... ผมไม่เกี่ยวนะ 😑',
    ],
    briefEn: [
      "If I'm going to work with AI, I'd rather work with something that has a personality of its own.",
      'Not Mr. AI Supportive who agrees with everything I say.',
      'So I started building a team where everyone has their own personality, way of thinking, and way of responding — and then let them be completely themselves.',
      "Because if everyone just agreed with me, I'm not sure why I'd need a team in the first place.",
      "So if you walk in and one of them complains about you... that's not my problem. 😑",
    ],
  },
  {
    id: 'talkdd-interpreter',
    titleTh: 'TalkDD Interpreter',
    titleEn: 'TalkDD Interpreter',
    categoryTh: 'INTERPRETER',
    categoryEn: 'INTERPRETER',
    actionHref: '/talk',
    actionLabelTh: 'ลอง Interpreter',
    actionLabelEn: 'Try Interpreter',
    previewLabelTh: 'ภาพตัวอย่าง TalkDD Interpreter',
    previewLabelEn: 'TalkDD Interpreter preview',
    briefTh: [
      'เวลาทำงานจริง บางครั้งหน้าที่ของเราไม่ได้มีแค่ “ส่งข้อความจาก A ไปหา B”',
      <>แต่ต้องทำตัวเป็น <strong>Buffer</strong></>,
      <>เพราะสิ่งที่คนหนึ่ง <strong>“ต้องการสื่อ”</strong> กับสิ่งที่อีกคน <strong>“ได้ยิน”</strong> มันไม่จำเป็นต้องเป็นเรื่องเดียวกัน</>,
      'บางทีหัวหน้าอาจพูดมาว่า',
      '“นี่คือข้อเสนอสุดท้าย ผมไม่อยากคุยเรื่องนี้อีกแล้ว”',
      'ถ้าเรา Forward ไปตรง ๆ ทุกคำ ความหมายก็ไม่ได้ผิดนะ แต่ดีลอาจพังก่อนที่อีกฝ่ายจะได้คิดด้วยซ้ำ 😑',
      'สิ่งที่เราต้องทำจึงไม่ใช่การโกหกแทนหัวหน้า หรือแต่งเรื่องให้อีกฝ่ายสบายใจ',
      <>แต่คือการรักษา <strong>“เจตนาเดิม”</strong> เอาไว้ แล้วเปลี่ยนวิธีส่งมันออกไป</>,
      'จาก',
      '“ไม่คุยแล้ว นี่คือข้อเสนอสุดท้าย”',
      'อาจกลายเป็น',
      '“ทางเราพิจารณาเรื่องนี้เพิ่มเติมแล้ว และนี่เป็นข้อเสนอที่เราสามารถสนับสนุนได้ เพื่อให้ทั้งสองฝ่ายปิดประเด็นและเดินหน้าต่อ”',
      <><strong>Position เดิม</strong><br /><strong>ข้อเสนอเดิม</strong><br /><strong>แต่แรงกระแทกไม่เท่าเดิม</strong></>,
      'และมันไม่ได้มีแค่เรื่องหัวหน้าหรือลูกค้า',
      'บางครั้งปัญหาอาจเป็น Generation Gap',
      'เด็กพูดแบบหนึ่ง ผู้ใหญ่เข้าใจอีกแบบ ผู้ใหญ่พูดด้วยความหวังดี เด็กกลับรู้สึกว่าโดนสั่ง',
      'หรือบางคนชอบคุยตรง ๆ บางคนต้องมีเหตุผลละเอียด บางคนพร้อมฟังความเห็นต่าง และบางคน... ถ้าไปบอกตรง ๆ ว่าเขาผิด การคุยอาจจบตรงนั้นเลย 😑',
      'สิ่งที่เราต้องแยกให้ออกคือ',
      <><strong>อะไรคืออารมณ์</strong><br /><strong>อะไรคือข้อเท็จจริง</strong><br /><strong>อะไรคือเจตนา</strong><br /><strong>และอะไรคือสิ่งที่อีกฝ่ายจำเป็นต้องได้ยิน</strong></>,
      'ผมเลยคิดว่า ถ้า AI ช่วยทำหน้าที่เป็น Buffer ก่อนที่เราจะกด Send ได้ล่ะ?',
      'ไม่ใช่ให้ AI เปลี่ยนสิ่งที่เราคิด ไม่ใช่ทำให้ทุกประโยคสุภาพจนไม่เหลือความหมาย',
      <>แต่ให้มันรู้ว่าเรากำลังคุยกับ <strong>“ใคร”</strong> แล้วช่วยหาวิธีพูดสิ่งเดิม ให้คนอีกฝั่งรับมันได้ง่ายขึ้น</>,
      'เลยออกมาเป็น TalkDD Interpreter',
      <><strong>ไม่ได้เอาไว้แปลภาษา</strong><br /><strong>เอาไว้แปล “วิธีที่คนสองคนคุยกัน”</strong></>,
    ],
    briefEn: [
      "In real work, sometimes our job isn't simply to pass a message from Person A to Person B.",
      <>Sometimes we have to be the <strong>Buffer</strong>.</>,
      <>Because what one person <strong>intends to say</strong> and what the other person <strong>actually hears</strong> aren't necessarily the same thing.</>,
      'A boss might say:',
      '"This is our final offer. I don\'t want to discuss this anymore."',
      "Forward every word exactly as written and, technically, you haven't changed the meaning.",
      'But the deal might fall apart before the other side even has a chance to think about it. 😑',
      "Being the Buffer doesn't mean lying for the sender or making things up to keep the recipient happy.",
      'It means preserving the original intention while changing how it is delivered.',
      '"This is our final offer. We\'re not discussing this anymore."',
      'might become:',
      '"We\'ve reviewed the matter further, and this is the support we can offer so that both sides can close the issue and move forward."',
      <><strong>Same position.</strong><br /><strong>Same offer.</strong><br /><strong>Different impact.</strong></>,
      "And it isn't only about bosses and customers.",
      'Sometimes the problem is a generation gap.',
      "A younger person says one thing and an older person hears something else. An older person means well, while the younger person feels like they're being ordered around.",
      "Some people prefer direct communication. Some need detailed reasoning. Some are comfortable with disagreement.",
      "And some people... if you tell them directly that they're wrong, the conversation may end right there. 😑",
      'The important part is separating:',
      <><strong>the emotion,</strong><br /><strong>the facts,</strong><br /><strong>the intention,</strong><br /><strong>and what the other person actually needs to hear.</strong></>,
      'That made me wonder:',
      'What if AI could act as the Buffer before we press Send?',
      'Not to change what we think. Not to make every message so polite that it loses its meaning.',
      <>But to understand <strong>who we&apos;re talking to</strong> and help us say the same thing in a way the person on the other side can receive more easily.</>,
      "That's how TalkDD Interpreter came about.",
      <><strong>It isn&apos;t really for translating languages.</strong><br /><strong>It&apos;s for translating the way two people communicate.</strong></>,
    ],
  },
]

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    update()
    media.addEventListener?.('change', update)
    media.addListener?.(update)
    return () => {
      media.removeEventListener?.('change', update)
      media.removeListener?.(update)
    }
  }, [])
  return reduced
}

function RotatingWorkPreview({ project, title, language }) {
  const screenshots = project.screenshots || emptyScreenshots
  const [currentIndex, setCurrentIndex] = useState(0)
  const [activeLayer, setActiveLayer] = useState(0)
  const [layerScreenshots, setLayerScreenshots] = useState([screenshots[0], null])
  const [preloaded, setPreloaded] = useState(false)
  const [paused, setPaused] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [visible, setVisible] = useState(() => document.visibilityState === 'visible')
  const currentIndexRef = useRef(0)
  const activeLayerRef = useRef(0)
  const pausedRef = useRef(false)
  const transitioningRef = useRef(false)
  const fadeTimerRef = useRef(null)
  const frameRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    window.clearTimeout(fadeTimerRef.current)
    window.cancelAnimationFrame(frameRef.current)
    setCurrentIndex(0)
    setActiveLayer(0)
    currentIndexRef.current = 0
    activeLayerRef.current = 0
    pausedRef.current = false
    transitioningRef.current = false
    setLayerScreenshots([screenshots[0], null])
    setPreloaded(false)
    setPaused(false)
    setTransitioning(false)
  }, [project.id, screenshots])

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    transitioningRef.current = transitioning
  }, [transitioning])

  useEffect(() => {
    if (!screenshots.length || reducedMotion) return undefined
    let cancelled = false
    setPreloaded(false)
    Promise.all(screenshots.map((screenshot) => new Promise((resolve) => {
      const image = new Image()
      image.onload = resolve
      image.onerror = resolve
      image.src = screenshot.src
    }))).then(() => {
      if (!cancelled) setPreloaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [reducedMotion, screenshots])

  useEffect(() => {
    const updateVisibility = () => setVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', updateVisibility)
    return () => document.removeEventListener('visibilitychange', updateVisibility)
  }, [])

  useEffect(() => {
    if (reducedMotion || !visible || !preloaded || screenshots.length < 2) return undefined
    const timer = window.setInterval(() => {
      if (pausedRef.current || transitioningRef.current) return
      const nextIndex = (currentIndexRef.current + 1) % screenshots.length
      const nextLayer = activeLayerRef.current === 0 ? 1 : 0
      setLayerScreenshots((layers) => {
        const nextLayers = [...layers]
        nextLayers[nextLayer] = screenshots[nextIndex]
        return nextLayers
      })
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = window.requestAnimationFrame(() => {
          transitioningRef.current = true
          setTransitioning(true)
          activeLayerRef.current = nextLayer
          setActiveLayer(nextLayer)
          fadeTimerRef.current = window.setTimeout(() => {
            currentIndexRef.current = nextIndex
            setCurrentIndex(nextIndex)
            transitioningRef.current = false
            setTransitioning(false)
          }, 600)
        })
      })
    }, 2000)
    return () => window.clearInterval(timer)
  }, [preloaded, reducedMotion, screenshots, screenshots.length, visible])

  useEffect(() => () => {
    window.clearTimeout(fadeTimerRef.current)
    window.cancelAnimationFrame(frameRef.current)
  }, [])

  if (!screenshots.length) return <div className="selected-work-preview" aria-label={`${title} placeholder`}><span>{language === 'th' ? project.previewLabelTh || 'พื้นที่สำหรับภาพตัวอย่าง' : project.previewLabelEn || 'Screenshot placeholder'}</span></div>

  const current = screenshots[currentIndex]
  if (reducedMotion) return <div className="selected-work-preview selected-work-screenshot-preview" aria-label={title}><img className="active" src={current.src} alt={current.alt} /></div>

  return <div className="selected-work-preview selected-work-screenshot-preview" aria-label={title} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>{layerScreenshots.map((screenshot, layer) => screenshot && <img key={`${layer}-${screenshot.src}`} className={layer === activeLayer ? 'active' : ''} src={screenshot.src} alt={layer === activeLayer ? screenshot.alt : ''} aria-hidden={layer !== activeLayer} />)}</div>
}

export function StoreNav({ language, setLanguage, cartQuantity = 0 }) {
  const t = text[language]
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  const [menuOpen, setMenuOpen] = useState(false)
  const { isAuthenticated, isLoading, user, login, logout } = useAuth()
  const nav = [['/', 'AI Team Office', path === '/' || path.startsWith('/office')], ['/works', 'Works', path === '/works' || path.startsWith('/works/')], ['/talk', 'TalkDD', path === '/talk' || path === '/talk/interpreter'], ['/store', 'Store', path.startsWith('/store') || path === '/book' || path === '/cart' || path === '/checkout'], ['/about-me', 'About Me', path === '/about-me' || path === '/story']]
  const closeMenu = () => setMenuOpen(false)
  const loginLabel = language === 'th' ? 'เข้าสู่ระบบ' : 'Login'
  const logoutLabel = language === 'th' ? 'ออกจากระบบ' : 'Logout'
  const accountLabel = user?.display_name || user?.email || ''
  const AuthStatus = ({ mobile = false }) => <div className={`auth-status ${mobile ? 'mobile-auth-status' : 'desktop-auth-status'}`}>{isAuthenticated ? <><span className="auth-user" title={user?.email}>{accountLabel}</span><button type="button" className="auth-link" onClick={async () => { if (mobile) closeMenu(); await logout() }}>{logoutLabel}</button></> : <button type="button" className="auth-link" onClick={() => { if (mobile) closeMenu(); login() }} disabled={isLoading}>{loginLabel}</button>}</div>
  return <header className={`nav store-nav ${menuOpen ? 'menu-open' : ''}`}><a className="wordmark" href="/">MeWithAI<span>.store</span></a><nav className="desktop-nav" aria-label="Main navigation">{nav.map(([href,label,active]) => <a key={href} href={href} className={active ? 'nav-active' : ''}>{label}</a>)}</nav><div className="nav-actions"><button className="language-toggle" onClick={() => setLanguage(language === 'en' ? 'th' : 'en')} aria-label={`Switch language to ${language === 'en' ? 'Thai' : 'English'}`}><span className={language === 'en' ? 'active' : ''}>EN</span><b>/</b><span className={language === 'th' ? 'active' : ''}>ไทย</span></button><a className="cart-link" href="/cart">{t.cart} {cartQuantity ? `(${cartQuantity})` : ''}</a><AuthStatus /><button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-menu"><i></i><i></i><span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span></button></div><div className="mobile-menu" id="mobile-menu" aria-hidden={!menuOpen}><nav aria-label="Mobile navigation">{nav.map(([href,label,active]) => <a key={href} href={href} onClick={closeMenu} className={active ? 'nav-active' : ''}>{label}</a>)}</nav><div className="mobile-menu-actions"><a href="/cart" onClick={closeMenu}>{t.cart} {cartQuantity ? `(${cartQuantity})` : ''}</a><AuthStatus mobile /></div></div></header>
}

export function BookCover() { return <img className="book-cover-large real-book-cover" src={book.cover} width="640" height="907" alt={`${book.title} book cover`} /> }

export function BookPage(props) { return <BookExperience {...props} /> }
export function EbookPage(props) { return <BookExperience {...props} /> }

export function StorePage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  useEffect(() => { document.title = isThai ? 'ร้าน — MeWithAI' : 'Store — MeWithAI' }, [isThai])
  const offers = [
    { type: 'book', label: isThai ? '01 / หนังสือ' : '01 / BOOK', journey: 'LEARN', title: book.title, description: isThai ? book.subtitle : 'Me and (what might be) another me.' },
    {
      type: 'credits',
      label: '02 / TEAM CREDITS',
      journey: 'USE',
      title: 'MeWithAI Team Credits',
      subtitle: isThai ? 'คุย. คิด. สร้างไปกับทีม.' : 'Talk. Think. Build with the team.',
      description: isThai
        ? 'ใช้ credits เพื่อคุยกับทีม AI ของ MeWithAI โดยตรง จะถามผู้เชี่ยวชาญเฉพาะด้าน ขอ feedback ระดมไอเดีย หรือดึงหลายบทบาทเข้ามาช่วยคิดในบทสนทนาเดียวก็ได้'
        : 'Use credits to talk directly with the MeWithAI AI team. Ask individual specialists, review ideas, brainstorm, or bring multiple team members into a discussion.',
      note: isThai
        ? 'Credits จะถูกใช้ตามประเภทและความซับซ้อนของ interaction'
        : 'Credits are consumed based on the type and complexity of the interaction.',
      concepts: isThai
        ? ['คุยกับสมาชิกทีมเป็นรายคน', 'ขอ analysis หรือ feedback', 'ดึงหลาย specialist เข้ามาช่วยคิด', 'ใช้ credits กับงาน AI ที่ซับซ้อนขึ้นในอนาคต']
        : ['Talk to individual team members', 'Ask for analysis or feedback', 'Bring multiple specialists into a discussion', 'Use credits for more complex AI tasks as capabilities are added'],
      info: isThai
        ? [['DAILY', '+2 Bonus Credits เมื่อเช็คอินทุกวัน'], ['BOOK', 'อ่านตัวอย่างหนังสือ MewithAI ได้ที่หน้าหนังสือ'], ['SERVICES', 'ลูกค้า Website / Automation อาจได้รับ Team Credits ตาม package ของโปรเจกต์']]
        : [['DAILY', '+2 Bonus Credits when you check in each day'], ['BOOK', 'Read a sample of MewithAI on the book page'], ['SERVICES', 'Website / Automation customers may receive Team Credits depending on the project package.']],
      packages: [],
      primary: isThai ? 'เติม Team Credits' : 'Add Team Credits',
      secondary: isThai ? 'รู้จักทีม' : 'Meet the Team'
    },
    { type: 'build', label: isThai ? '03 / สร้าง' : '03 / BUILD', journey: 'BUILD', title: 'Web & Automation', meta: isThai ? 'ตาม requirement' : 'Based on requirements', action: isThai ? 'ขอใบเสนอราคา' : 'Request a Quote', href: '/quote' }
  ]
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main className="offer-store"><section className="offer-store-intro editorial-hero"><h1 className="editorial-hero-title">MeWithAI.store</h1><p className="editorial-hero-description">{isThai ? 'ที่ที่คุณจะได้อะไรสักอย่างจาก AI กลับไปแน่ ๆ' : "A place where you'll definitely take something back from AI."}</p></section><section className="offer-grid" aria-label={isThai ? 'สิ่งที่มีในร้าน' : 'Store offerings'}>{offers.map((offer) => <article key={offer.title} id={offer.type === 'credits' ? 'team-credits' : undefined}><p className="offer-label"><span>{offer.label}</span><em>{offer.journey}</em></p>{offer.type === 'book' ? <><img src={book.cover} alt={`${book.title} book cover`} /><h2>{offer.title}</h2><div className="book-format-primary"><p className="offer-meta">E-book</p><p className="ebook-store-description">{offer.description}</p><a className="store-preview-link" href={book.previewUrl}>{isThai ? 'อ่านตัวอย่าง' : 'Preview'} <Arrow /></a><div className="ebook-actions"><a className="store-button" href="/book">{isThai ? `ดู E-book · ${book.price} บาท` : `View E-book · THB ${book.price}`} <Arrow /></a></div></div></> : offer.type === 'credits' ? <><h2>{offer.title}</h2><p className="offer-meta">{offer.subtitle}</p><p className="offer-description">{offer.description}</p><p className="team-credit-note">{offer.note}</p><ul className="team-credit-concepts">{offer.concepts.map((item) => <li key={item}>{item}</li>)}</ul><div className="team-credit-info">{offer.info.map(([label, copy]) => <p key={label}><strong>{label}</strong><span>{copy}</span></p>)}</div><div className="team-credit-actions"><a className="store-button" href="/store/credits">{offer.primary} <Arrow /></a><a className="hardcopy-button" href="/about-us">{offer.secondary} <Arrow /></a></div></> : <><h2>{offer.title}</h2><p className="offer-meta">{offer.meta}</p><p className="offer-description">{isThai ? 'เว็บไซต์, Workflow Automation และ AI Integration ที่ออกแบบตาม requirement และ workflow จริงของแต่ละงาน' : 'Websites, workflow automation, and AI integrations designed around your actual requirements and workflow.'}</p><div className="store-offer-actions"><a className="store-button" href={offer.href}>{offer.action} <Arrow /></a><a className="hardcopy-button" href="/work">{isThai ? 'ดูตัวอย่างงาน' : 'View selected work'} <Arrow /></a></div></>}</article>)}</section></main><StoreFooter language={language} /></>
}

const creditPackages = [
  teamCreditPackages['team-credits-60'],
  teamCreditPackages['team-credits-140'],
  teamCreditPackages['team-credits-400'],
  teamCreditPackages['team-credits-900'],
]

export function CreditsPage({ language, setLanguage, cartQuantity, addToCart }) {
  const isThai = language === 'th'
  useEffect(() => { document.title = isThai ? 'เติม Team Credits — MeWithAI' : 'Team Credits — MeWithAI'; document.documentElement.lang = language }, [isThai, language])
  const chooseLabel = isThai ? 'เลือกแพ็กนี้' : 'Choose this package'
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main className="credits-page"><a className="back-link" href="/store">← {isThai ? 'กลับไปที่ร้าน' : 'Back to store'}</a><section className="credits-intro"><p className="eyebrow">TEAM CREDITS</p><h1>{isThai ? 'เลือกจำนวนเครดิตที่ต้องการเติม' : 'Choose how many credits to add'}</h1><p>{isThai ? 'Credits ใช้กับ TalkDD และบริการ AI อื่น ๆ ใน MeWithAI' : 'Credits are used with TalkDD and other AI services in MeWithAI.'}</p></section><section className="credit-package-grid" aria-label={isThai ? 'แพ็กเกจ Team Credits' : 'Team Credits packages'}>{creditPackages.map((pack) => <article className="credit-package-card" key={pack.id}><div><p className="credit-package-price">{pack[language].price}</p><p className="credit-package-breakdown">{pack[language].format}</p><p className="credit-package-total">{pack[language].total}</p></div><button className="store-button" type="button" onClick={() => addToCart(pack.id)}>{chooseLabel} <Arrow /></button></article>)}</section><p className="credits-placeholder-note">{isThai ? 'การเลือกแพ็กจะเพิ่มรายการเข้าไปในตะกร้าก่อน ยังไม่มีการเติม Credits เข้าบัญชีจนกว่าจะมีการยืนยันคำสั่งซื้อในระบบชำระเงินจริง' : 'Choosing a package adds it to your cart first. Credits are not added to your account until a future paid order is confirmed.'}</p></main><StoreFooter language={language} /></>
}

export function SelectedWorkPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'
  useEffect(() => { document.title = isThai ? 'Selected Work — MeWithAI' : 'Selected Work — MeWithAI'; document.documentElement.lang = language }, [isThai, language])
  const visitLabel = isThai ? 'เยี่ยมชมเว็บไซต์' : 'Visit website'
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main className="selected-work-page"><section className="selected-work-intro"><h1>Selected Work</h1><p>{isThai ? 'งานบางส่วนที่ผมทำด้วย AI' : "A selection of things I've built with AI."}</p></section><section className="selected-work-list" aria-label={isThai ? 'ตัวอย่างงาน Web & Automation' : 'Selected Web & Automation work'}>{selectedWorkProjects.map((project, index) => { const title = isThai ? project.titleTh : project.titleEn, category = isThai ? project.categoryTh : project.categoryEn, brief = isThai ? project.briefTh : project.briefEn, actionLabel = isThai ? project.actionLabelTh : project.actionLabelEn; return <article className="selected-work-item" key={project.id}><div className="selected-work-meta"><span>{String(index + 1).padStart(2, '0')}</span><p>{category}</p></div><div className="selected-work-copy"><h2>{title}</h2>{brief && <div className="selected-work-brief">{brief.map((paragraph, paragraphIndex) => <p key={`${project.id}-${paragraphIndex}`}>{paragraph}</p>)}</div>}{project.externalUrl ? <a className="store-button" href={project.externalUrl} target="_blank" rel="noreferrer">{visitLabel} <Arrow /></a> : project.actionHref ? <a className="store-button" href={project.actionHref}>{actionLabel} <Arrow /></a> : !project.screenshots?.length && <p className="selected-work-private">{isThai ? 'ตัวอย่างภาพจะเพิ่มภายหลัง' : 'Screenshot coming later'}</p>}</div><RotatingWorkPreview project={project} title={title} language={language} /></article> })}</section><section className="selected-work-cta"><p>{isThai ? 'มีเรื่องที่อยากทำประมาณนี้?' : 'Have something like this in mind?'}</p><a className="quiet-link" href="/contact">{isThai ? 'คุยกับเรา' : 'Talk to us'} <Arrow /></a></section></main><StoreFooter language={language} /></>
}

export function BookPreviewPage(props) { return <BookReader {...props} /> }

export function QuotePage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th', [status, setStatus] = useState('idle')
  useEffect(() => { document.title = isThai ? 'ขอใบเสนอราคา — MeWithAI' : 'Get a Quote — MeWithAI' }, [isThai])
  const submit = async (event) => { event.preventDefault(); setStatus('sending'); const values = Object.fromEntries(new FormData(event.currentTarget)); const response = await fetch('/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) }); setStatus(response.ok ? 'sent' : 'error') }
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} /><main className="quote-page"><a className="back-link" href="/store">← {isThai ? 'กลับไปที่ร้าน' : 'Back to store'}</a><section><p className="eyebrow">{isThai ? 'Web & Automation' : 'Web & Automation'}</p><h1>{isThai ? 'เล่าให้ผมฟัง<br />ว่าคุณอยากสร้างอะไร' : 'Tell me what<br />you want to build.'}</h1><p>{isThai ? 'ส่งรายละเอียดคร่าว ๆ มาได้เลย ผมจะอ่านและติดต่อกลับเพื่อคุยเรื่อง requirement ที่เหมาะกับงานจริง' : 'Send a rough outline. I’ll read it and get back to discuss requirements that suit the actual work.'}</p>{status === 'sent' ? <p className="quote-success">{isThai ? 'ได้รับรายละเอียดแล้ว ขอบคุณครับ' : 'Got it. Thank you.'}</p> : <form onSubmit={submit}><div className="form-grid"><label>{isThai ? 'ชื่อ' : 'Name'}<input required name="name" /></label><label>{isThai ? 'อีเมล / ช่องทางติดต่อ' : 'Email / Contact'}<input required name="contact" /></label><label>{isThai ? 'บริษัท (ไม่บังคับ)' : 'Company (optional)'}<input name="company" /></label><label>{isThai ? 'ช่องทางที่สะดวก' : 'Preferred contact method'}<input name="preferredContact" /></label><label className="wide">{isThai ? 'อยากสร้างอะไร?' : 'What do you want to build?'}<textarea required name="project" /></label><label className="wide">{isThai ? 'ปัญหา / requirement ปัจจุบัน' : 'Current problem / requirement'}<textarea required name="requirement" /></label><label>{isThai ? 'งบประมาณ (ไม่บังคับ)' : 'Budget range (optional)'}<input name="budget" /></label></div>{status === 'error' && <p className="form-status">{isThai ? 'ส่งไม่สำเร็จ กรุณาลองใหม่อีกครั้ง' : 'Could not send. Please try again.'}</p>}<button className="store-button" disabled={status === 'sending'}>{status === 'sending' ? (isThai ? 'กำลังส่ง…' : 'Sending…') : (isThai ? 'ส่งรายละเอียด' : 'Send inquiry')} <Arrow /></button></form>}</section></main><StoreFooter language={language} /></>
}

export function CartPage({ language, setLanguage, cart, setCart }) {
  const t = text[language], quantity = cart.quantity || 0, product = getCartProduct(cart), subtotal = product.price * quantity
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={quantity} /><main className="store-page"><a className="back-link" href="/store">← {t.back}</a><h1>{t.cart}</h1>{quantity ? <><div className="cart-row"><div><h2>{product[language].title || 'AI = Digital Partner 2026'}</h2><p>{product[language].format} · {product[language].price}</p>{product.type === 'team-credits' && <p className="cart-item-note">{product[language].total}</p>}</div><label>{t.qty}<select value={quantity} onChange={(event) => setCart({ ...cart, quantity: Number(event.target.value) })}>{[1,2,3,4,5].map((n) => <option key={n}>{n}</option>)}</select></label><button className="text-button" onClick={() => setCart({ quantity: 0 })}>{t.remove}</button></div><CartSummary language={language} subtotal={subtotal} /><a className="store-button" href="/checkout">{t.checkout} <Arrow /></a></> : <div className="empty-cart"><p>{t.empty}</p></div>}</main><StoreFooter language={language} /></>
}

export function CartSummary({ language, subtotal }) { const t = text[language]; return <div className="cart-summary"><p><span>{t.subtotal}</span><strong>{formatMoney(subtotal, language)}</strong></p><p><span>{t.shipping}</span><strong>{formatMoney(0, language)}</strong></p><p className="cart-total"><span>{t.total}</span><strong>{formatMoney(subtotal, language)}</strong></p><small>{t.shippingNote}</small></div> }

export function CheckoutPage({ language, setLanguage, cart, setCart }) {
  const t = text[language], [form, setForm] = useState({ name: '', email: '', phone: '', address: '', province: '', postcode: '' }), [status, setStatus] = useState('idle'), [result, setResult] = useState(null)
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  const product = getCartProduct(cart)
  const buyLabel = cart.product === 'team-credits' ? (language === 'th' ? 'สั่งซื้อ Team Credits' : 'Order Team Credits') : cart.product === 'ebook' ? (language === 'th' ? 'ชำระเงิน E-book' : 'Pay for E-book') : t.buy
  const submit = async (event) => { event.preventDefault(); setStatus('submitting'); try { const response = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ product: cart.product === 'team-credits' ? 'team-credits' : cart.product === 'ebook' ? 'ebook' : 'hardcopy', packageId: cart.packageId, customer: { name: form.name, email: form.email, phone: form.phone }, shippingAddress: { address: form.address, province: form.province, postcode: form.postcode }, quantity: cart.quantity }) }); const body = await response.json().catch(() => null); if (!response.ok) return setStatus(body?.error || (language === 'th' ? 'ระบบชำระเงินยังไม่พร้อมใช้งาน กรุณาติดต่อผมโดยตรงก่อน' : 'Checkout is not ready yet. Please contact me directly for now.')); setResult(body.order); setCart({ quantity: 0 }); setStatus('done') } catch { setStatus(language === 'th' ? 'ระบบชำระเงินยังไม่พร้อมใช้งาน กรุณาติดต่อผมโดยตรงก่อน' : 'Checkout is not ready yet. Please contact me directly for now.') } }
  if (!cart.quantity && status !== 'done') return <CartPage language={language} setLanguage={setLanguage} cart={cart} setCart={setCart} />
  return <><StoreNav language={language} setLanguage={setLanguage} cartQuantity={cart.quantity} /><main className="checkout-page">{status === 'done' ? <section className="order-success"><p className="eyebrow">{t.order}</p><h1>{result.number}</h1><p>{t.orderNote}</p><p>{formatMoney(result.totalAmount, language)}</p><a className="quiet-link" href="/">MeWithAI.store <Arrow /></a></section> : <><a className="back-link" href="/cart">← {t.cart}</a><div className="checkout-grid"><form onSubmit={submit}><p className="eyebrow">{language === 'th' ? 'รายละเอียดการจัดส่ง' : 'Shipping details'}</p><h1>{t.checkout}</h1><div className="form-grid"><label>{language === 'th' ? 'ชื่อ-นามสกุล' : 'Name'}<input required name="name" value={form.name} onChange={change} /></label><label>Email<input required type="email" name="email" value={form.email} onChange={change} /></label><label>{language === 'th' ? 'เบอร์โทรศัพท์' : 'Phone'}<input required name="phone" value={form.phone} onChange={change} /></label><label className="wide">{language === 'th' ? 'ที่อยู่' : 'Address'}<textarea required name="address" value={form.address} onChange={change} /></label><label>{language === 'th' ? 'จังหวัด' : 'Province'}<input required name="province" value={form.province} onChange={change} /></label><label>{language === 'th' ? 'รหัสไปรษณีย์' : 'Postcode'}<input required name="postcode" value={form.postcode} onChange={change} /></label></div>{status !== 'idle' && <p className="form-status">{status === 'submitting' ? (language === 'th' ? 'กำลังบันทึกคำสั่งซื้อ…' : 'Saving order…') : status}</p>}<button className="store-button" disabled={status === 'submitting'}>{buyLabel} <Arrow /></button></form><aside><CartSummary language={language} subtotal={product.price * cart.quantity} /></aside></div></>}</main><StoreFooter language={language} /></>
}

export function AdminPage({ language, setLanguage }) {
  const [password, setPassword] = useState(''), [authenticated, setAuthenticated] = useState(null), [dashboard, setDashboard] = useState(null), [orders, setOrders] = useState([]), [tab, setTab] = useState('inquiries')
  const request = async (url, options) => { const response = await fetch(url, options); if (!response.ok) throw new Error((await response.json()).error); return response.status === 204 ? null : response.json() }
  const load = async () => { try { await request('/api/admin/session'); const [summary, items] = await Promise.all([request('/api/admin/dashboard'), request('/api/admin/orders')]); setDashboard(summary); setOrders(items); setAuthenticated(true) } catch { setAuthenticated(false) } }
  useEffect(() => { load() }, [])
  const login = async (event) => { event.preventDefault(); try { await request('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }); await load() } catch { setPassword('') } }
  if (authenticated === null) return <main className="admin-shell"><p>Loading admin…</p></main>
  if (!authenticated) return <main className="admin-shell"><section className="admin-login"><a className="wordmark" href="/">MeWithAI<span>.store</span></a><p className="eyebrow">Admin</p><h1>Admin</h1><form onSubmit={login}><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus /></label><button className="store-button">Sign in <Arrow /></button></form><small>{language === 'th' ? 'ใช้รหัสผ่านส่วนตัวสำหรับผู้ดูแลระบบ' : 'Use your private administrator password.'}</small></section></main>
  return <main className="admin-shell"><header className="admin-header"><a className="wordmark" href="/">MeWithAI<span>.store</span></a><span>Admin / protected</span><button className="text-button" onClick={async () => { await request('/api/admin/logout', { method: 'POST' }); setAuthenticated(false) }}>Sign out</button></header><section className="admin-content"><div className="admin-title"><div><p className="eyebrow">Admin V1</p><h1>Store</h1></div><nav><button className={tab === 'orders' ? 'selected' : ''} onClick={() => setTab('orders')}>Orders</button><button className={tab === 'book' ? 'selected' : ''} onClick={() => setTab('book')}>Book</button><button disabled>My Thoughts</button><button className={tab === 'inquiries' ? 'selected' : ''} onClick={() => setTab('inquiries')}>{language === 'th' ? 'คำขอที่รับเรื่องแล้ว' : 'Inquiries'}</button></nav></div><div className="admin-stats">{[['Total orders', dashboard.totalOrders], ['Awaiting payment', dashboard.awaitingPayment], ['Paid', dashboard.paid], ['Preparing', dashboard.preparing], ['Shipped', dashboard.shipped]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>{tab === 'inquiries' ? <InquiryInbox request={request} language={language} /> : tab === 'orders' ? <section className="orders-table"><h2>Orders</h2>{orders.length ? orders.map((order) => <article key={order.id}><div><strong>{order.number}</strong><span>{order.customer.name} · {order.customer.email}</span>{order.transferSlip&&<div className="admin-slip-actions"><span>{order.paymentStatus}</span><a className="text-button" href={`/api/book/payments/${order.id}/transfer-slip`}>{language==='th'?'ดูสลิปที่แนบ':'Download transfer slip'}</a>{order.paymentStatus==='awaiting_verification'&&<button className="text-button" type="button" onClick={async()=>{await request(`/api/admin/orders/${order.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({paymentStatus:'paid',orderStatus:'awaiting_delivery'})});load()}}>{language==='th'?'ยืนยันว่าได้รับเงินแล้ว':'Confirm payment received'}</button>}</div>}</div><span>{order.quantity} × {order.items?.[0]?.title || 'item'}</span><span>{formatMoney(order.totalAmount, language)}</span><label><select value={order.orderStatus} onChange={async (event) => { await request(`/api/admin/orders/${order.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderStatus: event.target.value }) }); load() }}>{['new','awaiting_payment','paid','awaiting_delivery','preparing','shipped','completed','cancelled'].map((status) => <option key={status}>{status}</option>)}</select></label></article>) : <p>No orders yet.</p>}</section> : <AdminBook request={request} />}</section></main>
}

function AdminBook({ request }) { const [product, setProduct] = useState(null); useEffect(() => { request('/api/admin/product').then(setProduct) }, []); if (!product) return <p>Loading book…</p>; return <section className="admin-product"><h2>Book</h2><label>Title<input value={product.title} onChange={(event) => setProduct({ ...product, title: event.target.value })} /></label><label>Price<input type="number" value={product.price} onChange={(event) => setProduct({ ...product, price: event.target.value })} /></label><label>Availability<select value={product.availability} onChange={(event) => setProduct({ ...product, availability: event.target.value })}><option value="in_stock">In stock</option><option value="out_of_stock">Out of stock</option></select></label><label><input type="checkbox" checked={product.active} onChange={(event) => setProduct({ ...product, active: event.target.checked })} /> Active</label><button className="store-button" onClick={() => request('/api/admin/product', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(product) })}>Save</button></section> }
