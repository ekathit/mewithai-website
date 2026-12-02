import { createElement as h } from 'react'
import { insightsCopy, insightsLandingCopy, editorialThemes, insightCategories, publishedInsights, insightTheme, insightPath, insightDate, insightCardDate, insightContentLabel, insightSources, validInsightDate, safeEditorialUrl } from '../../../shared/insights.mjs'
import { teamPortraitAssets } from '../../content/team-portrait-assets.mjs'

function Arrow({back = false}) {
 return h('svg', {'aria-hidden':true, viewBox:'0 0 24 24', fill:'none', className:`ix-arrow${back ? ' ix-arrow-back' : ''}`}, h('path',{d:'M4 12h16m-6-6 6 6-6 6',stroke:'currentColor',strokeWidth:1.5,strokeLinecap:'round',strokeLinejoin:'round'}))
}
function Cover({article, language}) {
 if (article.cover) return h('img',{className:'ix-cover-image',src:article.cover.src,alt:article.cover.alt[language],width:1200,height:800})
 return h('div',{className:'ix-cover','aria-hidden':true},
  h('span',{className:'ix-cover-label'},`MEWITHAI / ${insightCategories[article.category].en.toUpperCase()}`),
  h('div',{className:'ix-cover-keystrokes'},(article.coverLines || [article[language].title]).map((line,index)=>h('span',{key:index},line))),
  h('div',{className:'ix-cover-bottom'},h('span',null,article.coverLabel || 'Insights'),h('span',null,'→')))
}
function Dates({article, language}) {
 const t=insightsCopy[language]
 return validInsightDate(article.publishedAt) ? h('p',{className:'ix-dates'},`${t.published} `,h('time',{dateTime:article.publishedAt},insightDate(article.publishedAt,language)),
  validInsightDate(article.updatedAt) && article.updatedAt!==article.publishedAt ? h('span',null,` · ${t.updated} `,h('time',{dateTime:article.updatedAt},insightDate(article.updatedAt,language))) : null) : null
}
function ContentLabel({article,language}) {
 const label=insightContentLabel(article,language)
 return label ? h('p',{className:'ix-content-label'},label) : null
}
function Attribution({article,language}) {
 if(!article.author?.name)return null
 return h('p',{className:'ix-attribution'},`${insightsCopy[language].by} `,safeEditorialUrl(article.author.url) ? h('a',{href:safeEditorialUrl(article.author.url)},article.author.name) : article.author.name)
}
function SourceNotes({article,language}) {
 const sources=insightSources(article),t=insightsCopy[language]
 return sources.length ? h('section',{className:'ix-source-notes','aria-label':t.sources},h('h2',null,t.sources),h('ul',null,sources.map((source,index)=>h('li',{key:index},h('a',{href:safeEditorialUrl(source.url),rel:'external noreferrer'},source.title[language]),h('span',{className:'ix-source-domain'},new URL(source.url).hostname),validInsightDate(source.originalPublishedAt) ? h('span',{className:'ix-source-date'},`${t.sourceDate}: `,h('time',{dateTime:source.originalPublishedAt},insightDate(source.originalPublishedAt,language))) : null)))) : null
}
function NewLabel({topic=false,language}) {
 return h('span',{className:'ix-new-label'},h('span',{'aria-hidden':true},topic?'NEW TOPIC':'NEW'),h('span',{className:'mwa-sr-only'},language==='th'?(topic?'มีเรื่องใหม่ในหมวดนี้':'บทความใหม่ที่ยังไม่ได้รับรู้'):(topic?'New articles in this category':'New, unacknowledged article')))
}
function CompactDates({article,language}) {
 const published=validInsightDate(article.publishedAt),updated=validInsightDate(article.updatedAt),t=insightsCopy[language]
 if(!published&&!updated)return null
 return h('p',{className:'ix-card-dates'},published ? h('time',{dateTime:article.publishedAt,'aria-label':`${t.published} ${insightDate(article.publishedAt,language)}`},insightCardDate(article.publishedAt)) : null,
  updated&&article.updatedAt!==article.publishedAt ? h('span',null,`${t.updated} `,h('time',{dateTime:article.updatedAt},insightCardDate(article.updatedAt))) : null)
}
function StoryCard({article, language, featured=false,compact=false,isNew=false,enterIndex=0}) {
 const local=article[language],t=insightsCopy[language]
 if(compact)return h('article',{className:`ix-story ix-category-card${article.cover||article.coverLines?.length?'':' ix-no-thumbnail'}`,style:{'--ix-story-index':Math.min(enterIndex,8)}},h('a',{href:insightPath(article),className:'ix-story-link'},
  article.cover||article.coverLines?.length ? h(Cover,{article,language}) : null,h('div',{className:'ix-story-copy'},
   h('div',{className:'ix-story-meta'},h('p',{className:'ix-category'},insightCategories[article.category][language]),isNew?h(NewLabel,{language}):null,h(ContentLabel,{article,language}),h(CompactDates,{article,language})),
   h('h3',null,local.title),h('p',{className:'ix-summary'},local.summary)),h(Arrow)))
 return h('article',{className:featured ? 'ix-feature' : 'ix-story'},h('a',{href:insightPath(article),className:'ix-story-link'},
  h(Cover,{article,language}),h('div',{className:'ix-story-copy'},
   h('p',{className:'ix-category'},insightCategories[article.category][language]),
   h(ContentLabel,{article,language}),
   h('h2',null,local.title),h('p',{className:'ix-summary'},local.summary),h(Dates,{article,language}),
   h('span',{className:'ix-read'},t.read,h(Arrow)))))
}
export function InsightsLandingContent({language='th',category='work',onCategoryChange,catalog,newIds=[],selectionVersion=0}) {
 const t=insightsCopy[language],local=insightsLandingCopy[language],published=publishedInsights(catalog)
 const selected=published.filter(article=>insightTheme(article)===category)
 const theme=editorialThemes.find(theme=>theme.id===category)||editorialThemes[0]
 const tao=teamPortraitAssets.tao
 return h('main',{id:'insights-main',className:'ix-main ix-landing',tabIndex:-1},
  h('div',{className:'ix-category-layout'},
   h('header',{className:'ix-hero'},h('p',{className:'ix-eyebrow'},'MEWITHAI / INSIGHTS'),h('h1',null,t.headline),h('p',{className:'ix-description'},local.description)),
   h('figure',{className:'ix-tao'},tao ? h('img',{src:tao.image,srcSet:`${tao.imageSmall} 360w, ${tao.image} 720w`,sizes:'(max-width:800px) 84vw, (max-width:1100px) 330px, 420px',width:tao.imageSize[0],height:tao.imageSize[1],alt:language==='th'?'เต๋า — นักวิเคราะห์ข้อมูลวิจัยของ MeWithAI':'Tao — MeWithAI Research Analyst',decoding:'async'}) : null),
   h('nav',{className:'ix-editorial-themes','aria-label':language==='th'?'เลือกเรื่องที่อยากอ่าน':'Choose a story theme'},editorialThemes.map((theme,index)=>h('button',{type:'button',key:theme.id,'aria-pressed':category===theme.id,'aria-controls':'insights-category-panel',onClick:()=>onCategoryChange?.(theme.id)},
     h('span',{className:'ix-theme-number','aria-hidden':true},String(index+1).padStart(2,'0')),
     h('span',{className:'ix-theme-copy'},h('span',{className:'ix-theme-title-line'},h('span',{className:'ix-theme-title'},theme[language].title),published.some(article=>insightTheme(article)===theme.id&&newIds.includes(article.id))?h(NewLabel,{topic:true,language}):null),h('span',{className:'ix-theme-description'},theme[language].description)),h(Arrow)))),
   h('section',{id:'insights-category-panel',className:'ix-category-panel','aria-labelledby':'insights-category-title',tabIndex:-1},
    h('h2',{id:'insights-category-title',className:'mwa-sr-only'},theme[language].title),
    h('div',{key:`${category}-${selectionVersion}`,className:`ix-category-results${selectionVersion?' ix-reveal':''}`,'aria-live':'polite'},selected.length ? selected.map((article,index)=>h(StoryCard,{article,language,compact:true,enterIndex:index,isNew:newIds.includes(article.id),key:article.id||article.slug})) : h('div',{className:'ix-empty'},h('p',null,local.empty),h('p',null,local.emptyDetail))))))
}
export function InsightsArticleContent({article,language='th',catalog}) {
 const t=insightsCopy[language]
 if (!article) return h('main',{id:'insights-main',className:'ix-main ix-not-found',tabIndex:-1},h('p',{className:'ix-eyebrow'},'404 / INSIGHTS'),h('h1',null,t.missing),h('a',{href:'/insights',className:'ix-text-link'},h(Arrow,{back:true}),t.back))
 const local=article[language]
 const published=publishedInsights(catalog)
 const related=article.relatedSlugs ? [...new Set(article.relatedSlugs)].map(slug=>published.find(other=>other.slug===slug)).filter(other=>other && other.slug!==article.slug) : published.filter(other=>other.slug!==article.slug && other.category===article.category).slice(0,2)
 const currentIndex=published.findIndex(other=>other.slug===article.slug)
 const previousArticle=currentIndex>0 ? published[currentIndex-1] : undefined
 const nextArticle=currentIndex>=0 ? published[currentIndex+1] : undefined
 const pageControl=(destination,label,symbol,rel)=>destination
  ? h('a',{className:'ix-page-control',href:insightPath(destination),'aria-label':`${label}: ${destination[language].title}`,rel},h('span',{'aria-hidden':true},symbol))
  : h('button',{className:'ix-page-control',type:'button',disabled:true,'aria-label':label},h('span',{'aria-hidden':true},symbol))
 return h('main',{id:'insights-main',className:'ix-main ix-article-main',tabIndex:-1},
  h('nav',{'aria-label':language==='th'?'เส้นทางหน้า':'Breadcrumb',className:'ix-breadcrumb'},h('a',{href:'/'},t.home),h('span',{'aria-hidden':true},'/'),h('a',{href:'/insights'},'Insights'),h('span',{'aria-hidden':true},'/'),h('span',{'aria-current':'page'},article.coverLabel || local.title)),
  h('article',{className:'ix-article'},
   h('header',{className:'ix-article-header'},h('p',{className:'ix-category'},insightCategories[article.category][language]),h(ContentLabel,{article,language}),h('h1',null,local.title),h('p',{className:'ix-introduction'},local.introduction),h(Attribution,{article,language}),h(Dates,{article,language})),
   h('div',{className:'ix-reading-layout'},h('div',{className:'ix-prose'},
    local.paragraphs.map((text,index)=>h('p',{key:index,className:index===14?'ix-key-thought':undefined},text)),
    local.reportedFacts?.length ? h('section',{className:'ix-editorial-section'},h('h2',null,t.facts),local.reportedFacts.map((text,index)=>h('p',{key:index},text))) : null,
    local.commentary?.length ? h('section',{className:'ix-editorial-section'},h('h2',null,t.commentary),local.commentary.map((text,index)=>h('p',{key:index},text))) : null,
    article.closing ? h('p',{className:'ix-closing',lang:'en'},article.closing) : null,
    local.projectNote ? h('p',{className:'ix-project-note'},local.projectNote) : null,
    h(SourceNotes,{article,language})),
   h('aside',{className:'ix-margin-note','aria-label':article.coverLabel || local.title},h(Cover,{article,language})))),
  related.length ? h('section',{className:'ix-related','aria-label':t.more},h('h2',null,t.more),h('div',{className:'ix-list'},related.map(other=>h(StoryCard,{article:other,language,key:other.slug})))) : null,
  h('footer',{className:'ix-article-footer'},
   h('nav',{className:'ix-article-navigation','aria-label':t.storyNavigation},
    h('a',{href:'/insights',className:'ix-text-link'},h(Arrow,{back:true}),t.back),
    h('div',{className:'ix-story-pagination'},
     pageControl(previousArticle,t.previous,'<<','prev'),
     h('span',{className:'ix-page-number','aria-current':'page'},String(Math.max(0,currentIndex)+1)),
     pageControl(nextArticle,t.next,'>>','next')))))
}
