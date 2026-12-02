import { useEffect, useState } from 'react'
import { officeTheme, millisecondsUntilOfficeChange } from './office-time.mjs'

function useOfficeTheme() {
 const [mode,setMode]=useState(()=>officeTheme())
 useEffect(()=>{
  let timer
  const sync=()=>{
   clearTimeout(timer)
   if(document.hidden)return
   const now=new Date()
   setMode(officeTheme(now))
   timer=setTimeout(sync,millisecondsUntilOfficeChange(now))
  }
  sync()
  document.addEventListener('visibilitychange',sync)
  window.addEventListener('pageshow',sync)
  return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',sync);window.removeEventListener('pageshow',sync)}
 },[])
 return mode
}

export function OfficeBackground() {
 const mode=useOfficeTheme()
 const [mounted,setMounted]=useState([mode])
 const [loaded,setLoaded]=useState({})
 const [active,setActive]=useState(mode)
 useEffect(()=>{
  setMounted(current=>current.includes(mode)?current:[...current,mode])
  if(loaded[mode])setActive(mode)
 },[mode,loaded])
 return <div className="ab-office-background" aria-hidden="true" data-office-mode={mode} data-visible-mode={active}>
  {mounted.map(theme=><img key={theme} className="ab-office-scene" data-active={active===theme} srcSet={`/about/backgrounds/about-office-${theme}-small.webp 840w, /about/backgrounds/about-office-${theme}.webp 1672w`} sizes="(max-width:600px) 90vw, (max-width:1000px) 650px, 760px" src={`/about/backgrounds/about-office-${theme}.webp`} width="1672" height="941" alt="" decoding="async" onLoad={event=>{
   // Commit the hidden layer's style before activation, including cached images.
   event.currentTarget.getBoundingClientRect()
   setLoaded(current=>({...current,[theme]:true}))
  }}/>)}
 </div>
}
