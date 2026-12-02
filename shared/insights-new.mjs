import { editorialThemes, publishedInsights, insightTheme, validInsightDate } from './insights.mjs'

export const insightsAcknowledgmentKey='mewithai-insights-ack-v1'
const week=7*24*60*60*1000
const validId=id=>typeof id==='string' && /^[a-z0-9][a-z0-9_-]{0,127}$/i.test(id)
const pastDate=(value,now)=>validInsightDate(value) && Date.parse(value)<=Date.parse(now)

/** Read a versioned local ledger; corrupt/unavailable storage starts a fresh visit. */
export function readAcknowledgments(raw,now=new Date().toISOString()) {
 const empty={version:1,firstSeenAt:now,categoryAcknowledgedAt:{},articles:{}}
 try {
  const saved=typeof raw==='string' ? JSON.parse(raw) : null
  if(saved?.version!==1 || !pastDate(saved.firstSeenAt,now))return empty
  const themes=new Set(editorialThemes.map(theme=>theme.id))
  const categories=Object.entries(saved.categoryAcknowledgedAt || {}).filter(([id,date])=>themes.has(id)&&pastDate(date,now))
  const articles=Object.entries(saved.articles || {}).filter(([id,date])=>validId(id)&&pastDate(date,now)).slice(-1000)
  return {version:1,firstSeenAt:saved.firstSeenAt,categoryAcknowledgedAt:Object.fromEntries(categories),articles:Object.fromEntries(articles)}
 } catch { return empty }
}

function publicationTime(article,now) {
 if(!validInsightDate(article.publishedAt))return null
 const published=Date.parse(article.publishedAt),republished=Date.parse(article.newPublicationAt)
 // updatedAt is deliberately ignored. Republishing requires an explicit field.
 return Number.isFinite(republished)&&republished>published&&republished<=Date.parse(now) ? republished : published
}
export function newArticleIds(catalog,state,now=new Date().toISOString()) {
 if(!state)return []
 return publishedInsights(catalog).filter(article=>{
  if(!validId(article.id))return false
  const publication=publicationTime(article,now)
  if(publication===null || publication>Date.parse(now))return false
  const acknowledged=Date.parse(state.articles[article.id])
  if(Number.isFinite(acknowledged)&&acknowledged>=publication)return false
  const lastCategoryVisit=state.categoryAcknowledgedAt[insightTheme(article)]
  return lastCategoryVisit ? publication>Date.parse(lastCategoryVisit) : publication>=Date.parse(state.firstSeenAt)-week
 }).map(article=>article.id)
}
export function acknowledgeCategory(state,category,catalog,now=new Date().toISOString()) {
 if(!editorialThemes.some(theme=>theme.id===category))return state
 const articles={...state.articles}
 for(const article of publishedInsights(catalog).filter(article=>insightTheme(article)===category)) {
  const publication=publicationTime(article,now)
  if(validId(article.id)&&publication!==null&&publication<=Date.parse(now))articles[article.id]=new Date(publication).toISOString()
 }
 return {...state,categoryAcknowledgedAt:{...state.categoryAcknowledgedAt,[category]:now},articles}
}
