const gear=Array.from({length:32},(_,i)=>{
 const angle=i*Math.PI/16,radius=i%4===0||i%4===3?10:8
 return `${12+Math.cos(angle)*radius},${12+Math.sin(angle)*radius}`
}).join(' ')

export function ServiceMotionArt({id}) {
 if(id==='book')return null
 return <span className={`sol-context-fx sol-context-${id}`} aria-hidden="true">
  {id==='automation' && <><svg className="sol-fx-motion sol-cog" viewBox="0 0 24 24"><polygon points={gear} fill="#0c5668" stroke="#8ae9ed" strokeWidth=".7" /><circle cx="12" cy="12" r="3.6" fill="#0b2b3d" stroke="#8ae9ed" strokeWidth=".7" /></svg><i className="sol-fx-motion sol-data-dot sol-data-dot-a" /><i className="sol-fx-motion sol-data-dot sol-data-dot-b" /></>}
  {id==='website' && <><i className="sol-fx-motion sol-browser-echo sol-browser-echo-back" /><i className="sol-fx-motion sol-browser-echo sol-browser-echo-front" /></>}
  {id==='crm' && <><span className="sol-chart-bars">{[8,13,17,21].map((height,i)=><i className="sol-fx-motion" key={height} style={{height,animationDelay:`-${i*1.3}s`}} />)}</span><i className="sol-fx-motion sol-data-dot sol-chart-data" /></>}
 </span>
}
