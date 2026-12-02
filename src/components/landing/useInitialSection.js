import { useEffect } from 'react'

// Direct mobile routes start at their selected section while keeping earlier
// content in the same document. Wait for a lazy section before positioning it.
export function useInitialSection(selector, enabled) {
 useEffect(() => {
  if (!enabled) return
  let frame, finished=false, cancelled=false
  const position=()=>{
   const section=document.querySelector(selector)
   if (!section || finished) return
   finished=true
   observer.disconnect()
   Promise.resolve(document.fonts?.ready).then(()=>{
    if (!cancelled) frame=requestAnimationFrame(()=>section.scrollIntoView({block:'start',behavior:'instant'}))
   })
  }
  const observer=new MutationObserver(position)
  observer.observe(document.body,{childList:true,subtree:true})
  position()
  return ()=>{cancelled=true;observer.disconnect();cancelAnimationFrame(frame)}
 },[selector,enabled])
}
