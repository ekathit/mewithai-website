import { currentBook } from './book-catalog.mjs'
import { thoughts } from '../src/content/thoughts.js'
import { extraThoughts } from '../src/content/thoughts-extra.js'
import { insightsCopy, publishedInsights, insightPath, insightStructuredData } from './insights.mjs'

export const siteOrigin = 'https://www.mewithai.store'

export const sitePages = {
 '/': { th:['MeWithAI — เว็บไซต์ ระบบธุรกิจ และ AI Automation','ออกแบบและพัฒนาเว็บไซต์ ระบบธุรกิจ และ AI Automation ตามการทำงานจริง พร้อมผลงานเว็บไซต์และทีม AI ภายใต้ทิศทางของมนุษย์'],en:['MeWithAI — Websites, Business Systems & AI Automation','Websites, business systems and AI automation designed around the way you work. Explore actual projects and a specialized AI team under human direction.'] },
 '/solutions':{th:['บริการและโซลูชัน — MeWithAI','บริการพัฒนาเว็บไซต์ ระบบงานอัตโนมัติ CRM และระบบธุรกิจ พร้อมรายละเอียดแนวทางและขอบเขตแต่ละบริการ'],en:['Solutions — MeWithAI','Explore website development, workflow automation, CRM and business systems, with details and scope for each service.']},
 '/works':{th:['ผลงานของเรา — MeWithAI','ชมเว็บไซต์ ProThai และ IOI, Boring Building, MeWithAI App และ SkydivePTT เครื่องมือ Push-to-Talk บน macOS พร้อมวิดีโอ Mackchain และซีรีส์ 2056 โดย QED me'],en:['Portfolio — MeWithAI','Explore ProThai, IOI, Boring Building, MeWithAI App and SkydivePTT for push-to-talk on macOS, plus the Mackchain film and the 2056 series by QED me.']},
 '/about-us':{th:['เกี่ยวกับเรา — MeWithAI','รู้จักแนวทางการพัฒนาเว็บไซต์และระบบธุรกิจร่วมกับทีม AI โดยมนุษย์กำหนดทิศทางและตรวจทานงาน'],en:['About Us — MeWithAI','Meet the approach behind MeWithAI websites and business systems: a specialized AI team with human direction and review.']},
 '/contact':{th:['ติดต่อเรา — MeWithAI','ติดต่อ MeWithAI เพื่อคุยโครงการเว็บไซต์ ระบบธุรกิจ ระบบอัตโนมัติ หรือสอบถามข้อมูลเพิ่มเติม'],en:['Contact — MeWithAI','Contact MeWithAI about a website, business system or automation project, or send a general inquiry.']},
 '/quote':{th:['ปรึกษาโปรเจกต์ของคุณ — MeWithAI','ส่งเป้าหมายและรายละเอียดโครงการเว็บไซต์ ระบบธุรกิจ หรือ AI Automation เพื่อเริ่มคุยขอบเขตงานกับ MeWithAI'],en:['Discuss Your Project — MeWithAI','Share the goals and requirements for your website, business system or AI automation project with MeWithAI.']},
}

// Indexable content is explicit. Customer tools, internal views and duplicate legacy
// destinations remain routable but receive noindex in both raw and rendered heads.
Object.assign(sitePages, {
 '/book': {
  th: [`${currentBook.title} — E-book / PDF | MeWithAI`, 'ฉันและ (สิ่งที่อาจจะเป็น) ตัวฉันอีกคนนึง — หนังสือโดย E-KA San ว่าด้วยชีวิต การทำงานร่วมกับ AI และการตรวจตัดสินใจด้วยตัวเอง พร้อมตัวอย่างบทที่ 1 ให้อ่านฟรี'],
  en: [`${currentBook.title} — E-book / PDF | MeWithAI`, 'Me and (what might be) another me. A Thai-language book by E-KA San about life, working with AI and deciding for yourself. Read Chapter 1 for free.'],
  book: true,
 },
 '/book/preview': {
  th: [`อ่านตัวอย่าง ${currentBook.title} — บทที่ 1 ฟรี | MeWithAI`, 'อ่านตัวอย่างหนังสือ MewithAI ฟรีตั้งแต่ปก สารบัญ คำนำ จนจบบทที่ 1 ก่อนตัดสินใจซื้อฉบับดิจิทัล PDF'],
  en: [`${currentBook.title} book sample — Free Chapter 1 | MeWithAI`, 'Read the cover, contents, preface and complete first chapter of MewithAI for free. The book is in Thai. Explore the sample before buying the PDF.'],
  book: true,
 },
 '/thoughts': { th: ['ความคิดของผม — MeWithAI', 'เรื่องที่เรียนรู้จากงาน เว็บไซต์ ระบบธุรกิจ และการคิดร่วมกับ AI โดย E-KA San'], en: ['My Thoughts — MeWithAI', 'Things E-KA San learned while building websites, business systems and working with AI.'] },
})

const publicContent = {
 '/about-me': ['เกี่ยวกับ E-KA San', 'About E-KA San'],
 '/build': ['สิ่งที่ผมสร้าง', 'What I Build'],
 '/story': ['เรื่องราวของ MeWithAI', 'The MeWithAI Story'],
 '/works/gov-lead': ['ผลงาน Gov Lead', 'Gov Lead Project'],
 '/work': ['ผลงานที่คัดสรร', 'Selected Work'],
 '/store': ['ร้าน MeWithAI', 'MeWithAI Store'],
}
for (const [route, titles] of Object.entries(publicContent)) sitePages[route] = {
 th: [`${titles[0]} — MeWithAI`, `สำรวจ${titles[0]} เว็บไซต์ ระบบงาน และการทำงานร่วมกับ AI ใน MeWithAI`],
 en: [`${titles[1]} — MeWithAI`, `Explore ${titles[1]}, websites, business systems and working with AI at MeWithAI.`],
}
const unindexedPages = {
 '/about': ['กำลังไปหน้าเกี่ยวกับผู้สร้าง', 'Opening About Me'],
 '/talk': ['TalkDD', 'TalkDD'],
 '/talk/interpreter': ['TalkDD Interpreter', 'TalkDD Interpreter'],
 '/store/credits': ['เลือก Team Credits', 'Choose Team Credits'],
 '/cart': ['ตะกร้าของคุณ', 'Your Cart'],
 '/checkout': ['ชำระเงิน', 'Checkout'],
 '/admin': ['ผู้ดูแลระบบ', 'Administration'],
 '/ai-team': ['พื้นที่ทีม AI', 'AI Team Workspace'],
 '/office': ['สำนักงาน AI', 'AI Office'],
 '/office/edit': ['จัดการสำนักงาน AI', 'AI Office Editor'],
 '/legacy-home': ['MeWithAI ฉบับเดิม', 'MeWithAI Legacy Home'],
}
for (const [route, titles] of Object.entries(unindexedPages)) sitePages[route] = {
 th: [`${titles[0]} — MeWithAI`, `${titles[0]}ใน MeWithAI`],
 en: [`${titles[1]} — MeWithAI`, `${titles[1]} at MeWithAI.`],
 indexable: false,
}
for (const [route, canonicalRoute] of Object.entries({
 '/store/ai-digital-partner-2026/ebook': '/book',
 '/store/ai-digital-partner-2026/preview': '/book/preview',
})) sitePages[route] = { ...sitePages[canonicalRoute], canonicalRoute, indexable: false }
for (const thought of [...thoughts, ...extraThoughts]) sitePages[`/thoughts/${thought.slug}`] = {
 th: [`${thought.th.title} — MeWithAI`, thought.th.excerpt],
 en: [`${thought.en.title} — MeWithAI`, thought.en.excerpt],
 type: 'article',
}

sitePages['/insights'] = {
 th:[`${insightsCopy.th.headline} — Insights | MeWithAI`,insightsCopy.th.description],
 en:[`${insightsCopy.en.headline} — Insights | MeWithAI`,insightsCopy.en.description],
}
for (const article of publishedInsights()) sitePages[insightPath(article)] = {
 th:[`${article.th.title} — MeWithAI`,article.th.seo.description],
 en:[`${article.en.title} — MeWithAI`,article.en.seo.description],
 type:'article',
}

const developmentRoutes = new Set(['/office/assets', '/office/dev/characters/may'])
export function normalizeSitePath(pathname) {
 return String(pathname).split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/'
}
export function isApplicationRoute(pathname, { development = false } = {}) {
 const route = normalizeSitePath(pathname)
 return Object.hasOwn(sitePages, route) || (development && developmentRoutes.has(route))
}
// Relative paths beneath dist, also used by the standalone production runtime.
export function sitePageFile(pathname) {
 const route = normalizeSitePath(pathname)
 return Object.hasOwn(sitePages, route) ? (route === '/' ? 'index.html' : `${route.slice(1)}/index.html`) : null
}
export function siteMetadata(pathname, language = 'th') {
 const route = normalizeSitePath(pathname), lang = language === 'en' ? 'en' : 'th'
 const entry = Object.hasOwn(sitePages, route) ? sitePages[route] : null
 const book = entry?.book
 const missing = !entry
 return {
  title: entry?.[lang][0] ?? (lang === 'th' ? '404 — ไม่พบหน้านี้ | MeWithAI' : '404 — Page Not Found | MeWithAI'),
  description: entry?.[lang][1] ?? (lang === 'th' ? 'ไม่พบหน้าที่คุณต้องการ กลับไปหน้าแรกหรือติดต่อ MeWithAI' : 'The page could not be found. Return home or contact MeWithAI.'),
  lang, locale: lang === 'th' ? 'th_TH' : 'en_US', type: entry?.type || 'website',
  canonical: missing ? null : `${siteOrigin}${entry.canonicalRoute || route}`,
  robots: !missing && entry.indexable !== false ? 'index, follow' : 'noindex, nofollow',
  image: `${siteOrigin}${book ? currentBook.cover : '/brand/share-home-20261201.webp'}`,
  imageWidth: book ? 640 : 1200, imageHeight: book ? 907 : 630,
  imageAlt: book ? `${currentBook.title} — ${currentBook.subtitle}` : (lang === 'th' ? 'MeWithAI พร้อมรพีและโลกดิจิทัล' : 'MeWithAI with Rapee and a digital globe'),
  ...(insightStructuredData(route,lang,siteOrigin) ? {structuredData:insightStructuredData(route,lang,siteOrigin)} : {}),
 }
}
export function metadataTagValues(meta) {
 return [
  ['name', 'description', meta.description], ['name', 'robots', meta.robots], ['name', 'theme-color', '#030d20'],
  ['property', 'og:type', meta.type], ['property', 'og:site_name', 'MeWithAI'], ['property', 'og:title', meta.title],
  ['property', 'og:description', meta.description], ['property', 'og:url', meta.canonical], ['property', 'og:locale', meta.locale],
  ['property', 'og:image', meta.image], ['property', 'og:image:width', meta.imageWidth], ['property', 'og:image:height', meta.imageHeight], ['property', 'og:image:alt', meta.imageAlt],
  ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', meta.title], ['name', 'twitter:description', meta.description], ['name', 'twitter:image', meta.image], ['name', 'twitter:image:alt', meta.imageAlt],
 ]
}
export function renderMetadata(html, meta) {
 const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
 html = html.replace(/<html\b[^>]*>/i, tag => tag.replace(/\slang=["'][^"']*["']/i, '').replace('<html', `<html lang="${meta.lang}"`))
 const tags = [
  [meta.title ? `<title>${escape(meta.title)}</title>` : '', /<title>[^]*?<\/title>/gi],
  [meta.canonical ? `<link rel="canonical" href="${escape(meta.canonical)}">` : '', /<link\b[^>]*rel=["']canonical["'][^>]*>/gi],
 ]
 for (const [attribute, key, value] of metadataTagValues(meta)) tags.push([
  value == null ? '' : `<meta ${attribute}="${key}" content="${escape(value)}">`,
  new RegExp(`<meta\\b[^>]*${attribute}=["']${key}["'][^>]*>`, 'gi'),
 ])
 for (const [tag, pattern] of tags) {
  html = html.replace(pattern, '')
  if (tag) html = html.replace('</head>', `${tag}\n</head>`)
 }
 html = html.replace(/<script\b[^>]*data-mwa-insights[^>]*>[^]*?<\/script>/gi, '')
 if (meta.structuredData) html = html.replace('</head>', `<script type="application/ld+json" data-mwa-insights>${JSON.stringify(meta.structuredData).replaceAll('<','\\u003c')}</script>\n</head>`)
 return html
}
export function renderSitemap() {
 const urls = Object.entries(sitePages).filter(([, entry]) => entry.indexable !== false).map(([route]) => `  <url><loc>${siteOrigin}${route}</loc></url>`)
 return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}
export function renderRobots() {
 // Crawlers must be able to fetch the noindex response; robots is not access control.
 return `User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin}/sitemap.xml\n`
}
