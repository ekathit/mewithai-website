import { useEffect, useState } from 'react'
import './inquiry-inbox.css'

export function InquiryInbox({ request, language }) {
 const th=language==='th'
 const [items,setItems]=useState(null),[error,setError]=useState(false),[loading,setLoading]=useState(false)
 const load=async(signal)=>{setLoading(true);setError(false);try{const data=await request('/api/admin/inquiries',{signal});if(!Array.isArray(data))throw new Error('Invalid response');setItems(data)}catch(e){if(e.name!=='AbortError')setError(true)}finally{if(!signal?.aborted)setLoading(false)}}
 useEffect(()=>{const controller=new AbortController();load(controller.signal);return()=>controller.abort()},[])
 return <section className="admin-inquiries" aria-labelledby="admin-inquiries-title"><header><h2 id="admin-inquiries-title">{th?'คำขอที่รับเรื่องแล้ว':'Received inquiries'}</h2><button type="button" className="text-button" disabled={loading} onClick={()=>load()}>{th?'โหลดใหม่':'Refresh'}</button></header>
 {loading&&<p role="status">{th?'กำลังโหลดคำขอ…':'Loading inquiries…'}</p>}
 {error&&<p role="alert">{th?'โหลดคำขอไม่สำเร็จ กรุณาลองอีกครั้ง':'Could not load inquiries. Please try again.'}</p>}
 {items?.length===0&&<p>{th?'ยังไม่มีคำขอ':'No inquiries yet.'}</p>}
 {items?.map(item=><article key={item.id}><h3>{item.project}</h3><p className="admin-inquiry-reference">{th?'เลขอ้างอิง':'Reference'}: {item.id}</p><dl>{[[th?'ชื่อ':'Name',item.name],[th?'ติดต่อ':'Contact',item.contact],[th?'บริษัท':'Company',item.company],[th?'งบประมาณ':'Budget',item.budget],[th?'ช่องทางที่สะดวก':'Preferred contact',item.preferredContact],[th?'บันทึกเมื่อ':'Recorded',item.createdAt]].filter(([,value])=>value).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="admin-inquiry-message">{item.requirement}</p></article>)}
 </section>
}
