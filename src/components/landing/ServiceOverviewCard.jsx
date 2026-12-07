import { useEffect, useRef } from 'react'
import { connectServiceCardTilt } from './service-card-tilt.mjs'

export function ServiceOverviewCard({service,language}) {
 const ref=useRef(null)
 useEffect(()=>connectServiceCardTilt(ref.current.firstElementChild,ref.current),[])
 return <div ref={ref} className="mwa-offering-tilt-frame"><a className={`mwa-offering mwa-offering-${service.id} mwa-offering-with-character`} href={service.href} aria-labelledby={`mwa-offering-${service.id}`}>
  <div className="mwa-offering-copy"><h3 id={`mwa-offering-${service.id}`}>{service.title[language]}</h3><p>{service.description[language]}</p></div>
  <div className="mwa-offering-character" aria-hidden="true"><img src={service.character.src} data-character={service.character.id} data-mirrored={service.character.mirrored} width="360" height="394" loading="lazy" decoding="async" alt="" /></div>
 </a></div>
}
