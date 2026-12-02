import { useEffect, useState } from 'react'
import { SiteHeader } from '../landing/SiteHeader'
import { SiteFooter } from '../landing/SiteFooter'
import { insightsCopy, findInsight, insights } from '../../../shared/insights.mjs'
import { insightsAcknowledgmentKey, readAcknowledgments, newArticleIds, acknowledgeCategory } from '../../../shared/insights-new.mjs'
import { InsightsLandingContent, InsightsArticleContent } from './InsightsContent.mjs'

export function InsightsPage({language,setLanguage,slug}) {
 const [category,setCategory]=useState('work')
 const [selectionVersion,setSelectionVersion]=useState(0)
 const [acknowledgments,setAcknowledgments]=useState(null)
 const [selection,setSelection]=useState(null)
 useEffect(()=>{
  if(slug!==undefined)return
  let raw=null
  try {raw=localStorage.getItem(insightsAcknowledgmentKey)} catch {}
  const state=readAcknowledgments(raw)
  setAcknowledgments(state)
  try {localStorage.setItem(insightsAcknowledgmentKey,JSON.stringify(state))} catch {}
 },[slug])
 const selectCategory=next=>{
  setCategory(next)
  setSelectionVersion(version=>version+1)
  setSelection({category:next})
  requestAnimationFrame(()=>{
   const panel=document.getElementById('insights-category-panel')
   if(window.matchMedia('(max-width:800px)').matches)panel?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})
   const focusTarget=panel?.querySelector('a')||panel
   focusTarget?.focus({preventScroll:true})
  })
 }
 useEffect(()=>{
  if(!selection||!acknowledgments||selection.category!==category)return
  const panel=document.getElementById('insights-category-panel')
  if(!panel)return
  let completed=false
  const acknowledge=()=>{
   const box=panel.getBoundingClientRect()
   if(completed||document.visibilityState!=='visible'||box.bottom<=0||box.top>=innerHeight)return
   completed=true
   setAcknowledgments(previous=>{
    const next=acknowledgeCategory(previous,category,insights)
    try {localStorage.setItem(insightsAcknowledgmentKey,JSON.stringify(next))} catch {}
    return next
   })
   setSelection(null)
  }
  const observer=new IntersectionObserver(acknowledge)
  observer.observe(panel)
  document.addEventListener('visibilitychange',acknowledge)
  return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',acknowledge)}
 },[selection,acknowledgments,category])
 useEffect(()=>{
  const previous=document.body.dataset.landing
  document.body.dataset.landing='true'
  return ()=>{if(previous===undefined) delete document.body.dataset.landing; else document.body.dataset.landing=previous}
 },[])
 return <div className="mwa-home mwa-insights">
  <a className="mwa-skip" href="#insights-main">{insightsCopy[language].skip}</a>
  <SiteHeader language={language} setLanguage={setLanguage} active="Insights" showProjectCTA={false} />
  {slug===undefined ? <InsightsLandingContent selectionVersion={selectionVersion} language={language} category={category} onCategoryChange={selectCategory} newIds={newArticleIds(insights,acknowledgments)} /> : <InsightsArticleContent language={language} article={findInsight(slug)} />}
  <SiteFooter language={language} />
 </div>
}
