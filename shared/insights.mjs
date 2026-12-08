/** Local editorial catalog. Null dates mean not yet released publicly; never guess them. */
export const insightCategories = {
 'behind-the-build': { th:'เบื้องหลังการสร้าง', en:'Behind the Build' },
 'work-stories': { th:'เรื่องเล่าจากงาน', en:'Work Stories' },
 'things-we-learned': { th:'สิ่งที่ได้เรียนรู้', en:'Things We Learned' },
 'ideas-experiments': { th:'ไอเดียและการทดลอง', en:'Ideas & Experiments' },
 'updates': { th:'อัปเดตจาก MeWithAI', en:'Updates' },
}

// Landing themes are separate from original article categories and SEO metadata.
export const editorialThemes = [
 {id:'work',th:{title:'สิ่งที่เจอระหว่างทำงาน',description:'ประสบการณ์ทำงาน ปัญหาในแต่ละวัน บทเรียน การทดลอง และวิธีแก้ที่ใช้ได้จริง'},en:{title:'Experiences from Work',description:'Real workplace experiences, everyday problems, lessons learned, experiments and practical solutions.'}},
 {id:'updates',th:{title:'เรื่องที่อยากอัปเดต',description:'อัปเดตโปรเจกต์ MeWithAI และเรื่องน่าสนใจจากโลก AI พร้อมแหล่งที่มาและมุมมองของผู้เขียน'},en:{title:'Updates & Discoveries',description:'MeWithAI project updates and interesting AI developments, with sources and a clear separation of reporting and commentary.'}},
 {id:'stories',th:{title:'เรื่องที่อยากเล่า',description:'ฟุตบอล เรื่องที่สังเกต ความเห็น คำถาม และไอเดียที่ยังไม่เสร็จ แค่อยากเล่าก็เล่าได้'},en:{title:'Personal Notes & Ideas',description:'Football, observations, opinions, questions, unfinished ideas and anything else worth sharing. No connection to AI or business required.'}},
]
export const insightsLandingCopy = {
 th:{description:'บางเรื่องเริ่มจากปัญหาเล็ก ๆ บางเรื่องเกิดจากความสงสัย และบางเรื่องก็แค่อยากเล่าให้ฟัง',featured:'เรื่องเด่นเดือนนี้',all:'เรื่องราวทั้งหมด',reset:'ดูเรื่องราวทั้งหมด',empty:'หมวดนี้ยังไม่มีเรื่องที่เผยแพร่',emptyDetail:'ระหว่างนี้ ลองอ่านเรื่องอื่น ๆ ของเราได้',featuredIndex:'เริ่มอ่านจากเรื่องเด่น',filters:'เลือกหมวดเรื่องราว'},
 en:{description:'Some stories begin with small frustrations. Others come from curiosity. And some are simply worth sharing.',featured:'Featured Story',all:'All Stories',reset:'View all stories',empty:'No published stories in this category yet.',emptyDetail:'There are other stories to explore in the meantime.',featuredIndex:'Start with the featured story',filters:'Filter stories'},
}

export const insightsCopy = {
 th: {
  nav:'เรื่องเล่า', headline:'เรื่องเล่าจากการลงมือทำจริง',
  description:'ไอเดียเล็ก ๆ ปัญหาน่ารำคาญ สิ่งที่ลองทำแล้วได้ผล และบางครั้ง... สิ่งที่ลองแล้วไม่เวิร์ก เรื่องราวเบื้องหลังการสร้างระบบและทำงานร่วมกับ AI',
  featured:'เรื่องเด่น', read:'อ่านเรื่องนี้', all:'ทั้งหมด', more:'เรื่องเล่าอื่น ๆ',
  back:'กลับ Insight', previous:'เรื่องก่อนหน้า', next:'เรื่องถัดไป', storyNavigation:'นำทางเรื่องเล่า', home:'หน้าหลัก', filters:'เลือกหมวดเรื่องเล่า',
  empty:'ยังไม่มีเรื่องที่เผยแพร่ในหมวดนี้', missing:'ไม่พบเรื่องที่คุณต้องการ',
  published:'เผยแพร่', updated:'ปรับปรุง', skip:'ข้ามไปเนื้อหา',
  by:'โดย', sources:'แหล่งข่าวต้นฉบับ', sourceDate:'เผยแพร่ต้นฉบับ', facts:'ข้อเท็จจริงจากแหล่งข่าว', commentary:'มุมมองของผู้เขียน',
 },
 en: {
  nav:'Insights', headline:'Stories from Building Things',
  description:"Small ideas, everyday frustrations, experiments that worked, and a few that didn't. Stories from building real systems and working with AI.",
  featured:'Featured story', read:'Read the story', all:'All stories', more:'More stories',
  back:'Back to Insights', previous:'Previous story', next:'Next story', storyNavigation:'Story navigation', home:'Home', filters:'Filter stories by category',
  empty:'No published stories in this category yet.', missing:'This story could not be found',
  published:'Published', updated:'Updated', skip:'Skip to content',
  by:'By', sources:'Original sources', sourceDate:'Originally published', facts:'Reported facts', commentary:"Author’s commentary",
 },
}

/**
 * @typedef {{title:string,summary:string,introduction:string,paragraphs:string[],projectNote?:string,reportedFacts?:string[],commentary?:string[],seo:{description:string}}} InsightTranslation
 * @typedef {{title:{th:string,en:string},url:string,originalPublishedAt?:string|null}} InsightSource
 * @typedef {{id:string,slug:string,category:string,status:'draft'|'published',publishedAt:string|null,updatedAt:string|null,newPublicationAt?:string|null,featured?:boolean,contentType?:'project-update'|'ai-news-commentary'|'personal-note',author?:{name:string,url?:string},personalNoteLabel?:{th:string,en:string},sourceLinks?:InsightSource[],relatedSlugs?:string[],showServicesCTA?:boolean,cover:null|{src:string,alt:{th:string,en:string}},coverLabel?:string,coverLines?:string[],closing?:string,th:InsightTranslation,en:InsightTranslation}} Insight
 */
/** @type {Insight[]} */
export const insights = [{
 id:'quickquote-origin', slug:'why-one-quotation-takes-an-hour', category:'behind-the-build', status:'published', featured:true,
 publishedAt:'2026-12-02', updatedAt:null, cover:null,
 coverLabel:'QuickQuote', coverLines:['Ctrl+C','Ctrl+V'], closing:'QuickQuote — From a small annoyance to a better workflow.',
 th:{
  title:'ใบเสนอราคา 1 ใบ ทำไมต้องใช้เวลาเป็นชั่วโมง?',
  summary:'จากรุ่นพี่ที่ไม่อยากทำใบเสนอราคา สู่คำถามว่า ทำไมคนต้องเสียเวลากับการย้ายข้อมูลเดิมซ้ำ ๆ และจุดเริ่มต้นของ QuickQuote',
  introduction:'บางโปรเจกต์ไม่ได้เริ่มจากไอเดียใหญ่โต แค่มีคนบ่นเรื่องงานที่น่ารำคาญให้ฟัง แล้วเราก็สงสัยว่า... มันทำให้ง่ายกว่านี้ได้ไหม?',
  paragraphs:[
   'การออกใบเสนอราคาสักใบ ฟังดูไม่น่าจะเป็นเรื่องยากอะไร',
   'ใช่ครับ สมัยนี้ส่วนใหญ่ก็ Ctrl+C → Ctrl+V กันทั้งนั้นแหละ',
   'เปิดไฟล์ซัพพลายเออร์ คัดลอกรายละเอียด ใส่ราคาขาย เช็กตัวเลข แล้วก็จัดหน้ากระดาษให้เรียบร้อย',
   'ฟังดูง่ายใช่ไหม?',
   'แต่ทำไมมันยังเสียเวลาอยู่ดีวะ?',
   'เรื่องมันเริ่มจากรุ่นพี่คนหนึ่งบ่นให้ฟังว่า ไม่ค่อยอยากทำใบเสนอราคา เพราะแต่ละใบใช้เวลาร่วม ๆ หนึ่งชั่วโมง',
   'แถมต้องนั่งอยู่หน้าคอมอีกต่างหาก',
   'ถ้าวันไหนออกไปพบลูกค้า อยู่ระหว่างเดินทาง หรือไม่มีคอมพิวเตอร์อยู่ตรงหน้า งานก็ต้องรอกลับมาทำ',
   'ถามว่ามันยากไหม? ก็ไม่เชิง',
   'แต่ถามว่าน่ารำคาญไหม?',
   'เออ... นิดหนึ่ง',
   'แล้วผมก็เริ่มสงสัยว่า...',
   'ในเมื่อข้อมูลส่วนใหญ่ก็มีอยู่แล้ว ทำไมเราต้องมานั่งคัดลอกมันใหม่ทุกครั้ง?',
   'ทำไมระบบถึงไม่ช่วยดึงข้อมูล จัดรายการ คำนวณต้นทุน แล้วเตรียมใบเสนอราคาให้เราตรวจแทน?',
   'คนควรเสียเวลากับการตัดสินใจเรื่องราคา ไม่ใช่การย้ายตัวหนังสือจากไฟล์หนึ่งไปอีกไฟล์หนึ่ง',
   'และนั่นก็เป็นจุดเริ่มต้นของ QuickQuote',
   'ไม่ใช่เพราะอยากสร้าง AI ที่ฉลาดที่สุดในโลก',
   'แต่เพราะอยากให้การทำใบเสนอราคาหนึ่งใบ... มันเลิกน่ารำคาญสักที',
  ],
  projectNote:'QuickQuote เป็นโครงการพัฒนาซอฟต์แวร์ของ MeWithAI ปัจจุบันอยู่ระหว่างพัฒนา เรื่องนี้เล่าถึงจุดเริ่มต้นของโครงการ',
  seo:{description:'เรื่องเบื้องหลัง QuickQuote โครงการพัฒนาซอฟต์แวร์ของ MeWithAI ที่เริ่มจากความน่ารำคาญในการคัดลอกข้อมูลเพื่อทำใบเสนอราคา'},
 },
 en:{
  title:'Why Does One Quotation Take an Hour?',
  summary:'A colleague who dreaded preparing quotations. The same information copied over and over. And the small annoyance that started QuickQuote.',
  introduction:"Some projects don't start with a grand idea. Someone complains about an annoying bit of work, and you find yourself wondering: couldn't this be easier?",
  paragraphs:[
   "Putting together a quotation doesn't sound particularly difficult.",
   "And let's be honest. Most of us are doing a fair amount of Ctrl+C → Ctrl+V anyway.",
   'Open the supplier file. Copy the details. Add the selling price. Check the numbers. Make the page look presentable.',
   'Sounds simple, right?',
   'So why the hell does it still take so long?',
   'It started when a colleague told me he dreaded preparing quotations. Each one took him close to an hour.',
   'And he had to be sitting at his computer to do it.',
   "Out visiting a customer? On the road? No computer nearby? The quotation would have to wait until he got back.",
   'Was the work difficult? Not exactly.',
   'Was it annoying, though?',
   'Yeah. A little.',
   'That got me wondering...',
   "If most of the information already exists, why are we copying it all over again every single time?",
   "Why couldn't a system pull the information together, organize the items, calculate costs and prepare a quotation for us to check?",
   'People should spend their time deciding on prices, not moving text from one file to another.',
   'And that was the beginning of QuickQuote.',
   "Not because I wanted to build the smartest AI in the world.",
   "I just wanted preparing one quotation to stop being so damn annoying.",
  ],
  projectNote:'QuickQuote is a MeWithAI software development project, currently in development. This story is about how the project began.',
  seo:{description:'The story behind QuickQuote, a MeWithAI software development project that started with the everyday frustration of copying information into quotations.'},
 },
},
{
  "id": "ai-news-code-driven-illustrations-20261128",
  "slug": "ai-illustrations-you-can-edit",
  "category": "updates",
  "contentType": "ai-news-commentary",
  "status": "published",
  "publishedAt": "2026-12-08T20:25:17+07:00",
  "updatedAt": null,
  "cover": null,
  "coverLabel": "AI & Design",
  "coverLines": [
    "AI → SVG",
    "Edit one detail"
  ],
  "sourceLinks": [
    {
      "title": {
        "th": "การทดลองสร้างภาพด้วยโค้ดของ Simon Willison",
        "en": "Simon Willison’s code-driven illustration experiment"
      },
      "url": "https://simonwillison.net/2026/Nov/28/code-driven-ai-illustrations/",
      "originalPublishedAt": "2026-11-28"
    }
  ],
  "th": {
    "title": "ให้ AI วาดภาพเป็นโค้ด แก้งานทีหลังง่ายขึ้น",
    "summary": "อีกวิธีทำโปสเตอร์ด้วย AI ที่ยังเปิดแก้ข้อความและรูปทรงเป็นจุด ๆ ได้ พร้อมข้อจำกัดจากตัวอย่างจริง",
    "introduction": "สั่ง AI ทำโปสเตอร์แล้วอยากเปลี่ยนแค่คำเดียว? ลองให้มันสร้างภาพเป็นโค้ดที่แก้ต่อได้ แทนการรับเพียงรูปสำเร็จ",
    "paragraphs": [],
    "reportedFacts": [
      "เมื่อ 28 พฤศจิกายน Simon Willison เผยการทดลองทำโปสเตอร์ด้วย AI เป็นไฟล์ SVG ซึ่งเปิดแก้ข้อความและรูปทรงต่อในโปรแกรมวาดภาพได้",
      "เขายังต้องสั่งแก้หลายรอบ เช่น ข้อความล้นกรอบ นี่จึงเป็นตัวอย่างการใช้งาน ไม่ใช่หลักฐานว่า AI ออกแบบถูกต้องเสมอ"
    ],
    "commentary": [
      "สำหรับงานสไลด์หรือภาพอธิบาย จุดน่าลองคือแก้เฉพาะส่วนได้โดยไม่ต้องเริ่มใหม่ทั้งภาพ เริ่มจากงานเรียบง่าย แล้วตรวจตัวสะกด ตำแหน่ง และข้อมูลก่อนใช้จริง ส่วนภาพถ่ายสมจริงยังเหมาะกับเครื่องมือสร้างภาพเฉพาะทาง วิธีนี้ไม่ใช่ข้อสรุปว่าเครื่องมือสร้างภาพอื่นควบคุมเลย์เอาต์ไม่ได้ จุดที่ต่างคือเราได้รับไฟล์ที่แก้รายละเอียดต่อได้โดยตรง"
    ],
    "seo": {
      "description": "สรุปการทดลองให้ AI สร้างภาพเป็น SVG ที่แก้ข้อความและรูปทรงต่อได้ พร้อมข้อควรตรวจสอบก่อนใช้จริง"
    }
  },
  "en": {
    "title": "AI illustrations you can edit afterward",
    "summary": "An editable poster experiment, with practical limitations.",
    "introduction": "Need to change one word on an AI poster? Try a code-based image.",
    "paragraphs": [],
    "reportedFacts": [
      "On 28 November, Simon Willison shared an AI-generated SVG poster. Its text and shapes remain editable in drawing software. He still needed several corrections, including overflowing text."
    ],
    "commentary": [
      "For slides and diagrams, consider this approach when individual edits matter. Start simply and check wording, layout and facts. Dedicated image models still suit photorealistic work. This example is not a universal performance benchmark. Other image tools can also offer layout controls; the distinction here is receiving an artifact whose individual elements remain directly editable."
    ],
    "seo": {
      "description": "An editable AI poster experiment and its limitations."
    }
  }
}
]

export const insightClosing = 'QuickQuote — From a small annoyance to a better workflow.'
export function publishedInsights(catalog = insights) {
 const timestamp=value=>value && Number.isFinite(Date.parse(value)) ? Date.parse(value) : -Infinity
 return catalog.filter(article=>article.status === 'published').sort((a,b)=>timestamp(b.publishedAt)-timestamp(a.publishedAt) || 0)
}
export function featuredInsight(catalog = insights) { return publishedInsights(catalog).find(article=>article.featured === true) }
export function insightTheme(article) {
 if (['project-update','ai-news-commentary'].includes(article.contentType)) return 'updates'
 if (article.contentType==='personal-note') return 'stories'
 return ({'behind-the-build':'work','work-stories':'work','things-we-learned':'work','ideas-experiments':'stories',updates:'updates'})[article.category] || 'stories'
}
export const insightContentTypes = {
 'project-update':{th:'อัปเดตโปรเจกต์',en:'Project Update'},
 'ai-news-commentary':{th:'ข่าว AI และมุมมอง',en:'AI News & Commentary'},
 'personal-note':{th:'บันทึกส่วนตัว',en:'Personal Note'},
}
export function insightContentLabel(article,language) { return article.personalNoteLabel?.[language] || insightContentTypes[article.contentType]?.[language] }
export function safeEditorialUrl(value) {
 if(typeof value!=='string'||value.includes('\\')||[...value].some(character=>character.charCodeAt(0)<=32))return undefined
 if(value.startsWith('/')&&!value.startsWith('//'))return value
 try { const url=new URL(value);return ['https:','http:'].includes(url.protocol) ? url.href : undefined } catch { return undefined }
}
export function insightSources(article) { return (article.sourceLinks || []).filter(source=>/^https?:\/\//.test(source.url)&&safeEditorialUrl(source.url)) }
export function validInsightDate(value) { return typeof value==='string' && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value) && Number.isFinite(Date.parse(value)) }
export function findInsight(slug, catalog = insights) { return publishedInsights(catalog).find(article=>article.slug === slug) }
export function availableCategories(catalog = insights) { return [...new Set(publishedInsights(catalog).map(article=>article.category))] }
export function insightPath(article) { return `/insights/${article.slug}` }
export function insightDate(value, language, month='long') {
 return new Intl.DateTimeFormat(language === 'th' ? 'th-TH' : 'en-GB', {day:'numeric',month,year:'numeric',timeZone:'Asia/Bangkok'}).format(new Date(value))
}
export function insightCardDate(value) {
 if(!validInsightDate(value))return ''
 const parts=new Intl.DateTimeFormat('en-GB',{calendar:'gregory',day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Asia/Bangkok'}).formatToParts(new Date(value))
 return ['day','month','year'].map(type=>parts.find(part=>part.type===type).value).join('-')
}

export function insightStructuredData(path, language, origin, catalog=insights) {
 const lang = language === 'en' ? 'en' : 'th'
 const article = path.startsWith('/insights/') ? findInsight(path.slice('/insights/'.length),catalog) : null
 if (path !== '/insights' && !article) return undefined
 const crumbs = [{name:insightsCopy[lang].home,item:`${origin}/`},{name:'Insights',item:`${origin}/insights`}]
 if (article) crumbs.push({name:article[lang].title,item:`${origin}${insightPath(article)}`})
 const graph = [{ '@type':'BreadcrumbList', itemListElement:crumbs.map((crumb,index)=>({'@type':'ListItem',position:index+1,...crumb})) }]
 if (article) graph.push({
  '@type':'Article', headline:article[lang].title, description:article[lang].summary,
  inLanguage:lang, articleSection:insightCategories[article.category][lang],
  mainEntityOfPage:`${origin}${insightPath(article)}`, isPartOf:{'@type':'WebSite',name:'MeWithAI',url:origin},
  ...(validInsightDate(article.publishedAt) ? {datePublished:article.publishedAt} : {}),
  ...(validInsightDate(article.updatedAt) ? {dateModified:article.updatedAt} : {}),
  ...(article.cover ? {image:`${origin}${article.cover.src}`} : {}),
  ...(article.author?.name ? {author:{'@type':'Person',name:article.author.name,...(safeEditorialUrl(article.author.url) ? {url:new URL(article.author.url,origin).href} : {})}} : {}),
  ...(insightContentLabel(article,lang) ? {genre:insightContentLabel(article,lang)} : {}),
  ...(insightSources(article).length ? {citation:insightSources(article).map(source=>({'@type':'CreativeWork',name:source.title[lang],url:source.url,...(validInsightDate(source.originalPublishedAt)?{datePublished:source.originalPublishedAt}:{})}))} : {}),
 })
 return {'@context':'https://schema.org','@graph':graph}
}
