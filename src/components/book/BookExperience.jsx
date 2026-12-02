import { useEffect, useRef, useState } from 'react'
import { currentBook as book } from '../../../shared/book-catalog.mjs'
import { Arrow } from '../landing/SiteHeader'
import { BookPageLayout } from './BookPageLayout'
import { updateSiteMetadata } from '../../site-meta.mjs'

const sectionLabels = {
  th: { cover:'ปก', contents:'สารบัญ', preface:'คำนำ', chapter1:'บทที่ 1' },
  en: { cover:'Cover', contents:'Contents', preface:'Preface', chapter1:'Chapter 1' },
}
export function BookPrice({ language }) {
  return <p className="book-price bk-offer-price"><s>{book.listPrice}</s><strong>{book.price}</strong><span>{language === 'th' ? 'บาท' : 'THB'}</span></p>
}

export function BookExperience({ language, setLanguage, addToCart, cartQuantity }) {
  const th=language === 'th'
  const [added,setAdded]=useState(false)
  useEffect(()=>{updateSiteMetadata(location.pathname,language)},[language])
  const topics=th ? ['วิธีคุยกับ AI และให้บริบทที่ชัดเจน','Workflow ในชีวิตและงานจริง','Hallucination และการตรวจคำตอบ','Personal AI และความรับผิดชอบของมนุษย์'] : ['Clear communication and context for AI','Workflows in everyday life and work','Hallucination and checking AI responses','Personal AI and human responsibility']
  return <BookPageLayout language={language} setLanguage={setLanguage} cartQuantity={cartQuantity}>
    <main id="book-main" className="book-page">
      <section className="book-product" aria-labelledby="bk-title">
        <img className="book-cover-large real-book-cover" src={book.cover} srcSet={`${book.coverSmall} 320w, ${book.cover} 640w`} sizes="(max-width:600px) 180px, 300px" width="640" height="907" alt={`${book.title} — ${book.subtitle}`} fetchPriority="high" />
        <div className="book-product-copy"><p className="eyebrow">BOOKS & KNOWLEDGE · E-BOOK / PDF</p><h1 id="bk-title" className="book-product-title">{book.title}</h1>
          <p className="book-product-lead">{th ? book.subtitle : 'Me and (what might be) another me.'}</p>
          <p className="bk-author">{th ? 'โดย' : 'By'} {book.author}</p>
          <p className="ebook-label">{book.format} · {book.pages} {th ? 'หน้า · ภาษาไทย' : 'pages · Thai language'}</p>
          <BookPrice language={language} />
          <div className="bk-purchase-actions"><button className="store-button" onClick={()=>{addToCart();setAdded(true)}}>{added ? (th ? '✓ เพิ่มลงตะกร้าแล้ว' : '✓ Added to cart') : (th ? 'เพิ่ม E-book ลงตะกร้า' : 'Add E-book to cart')}{!added&&<Arrow />}</button><a className="bk-preview-link" href={book.previewUrl}>{th ? 'อ่านฟรีจนจบบทที่ 1' : 'Read Chapter 1 for free'}<Arrow /></a></div>
          {added&&<a className="quiet-link bk-cart-link" href="/cart">{th ? 'ไปที่ตะกร้า' : 'View cart'}<Arrow /></a>}
          <p className="ebook-note">{th ? 'ฉบับดิจิทัล PDF ไม่มีการจัดส่งหนังสือเล่ม' : 'Digital PDF edition. No physical copy is shipped.'}</p>
        </div>
      </section>
      <section className="book-about" aria-labelledby="bk-about-title"><p className="eyebrow">INSIDE THE BOOK</p><h2 id="bk-about-title">{th ? <>เรื่องเล่าของคนทำงาน<br/>ที่กลับไปคุยกับ AI ทุกวัน</> : <>A working life.<br/>An ongoing conversation with AI.</>}</h2><div><p>{th ? 'จากความทรงจำเรื่องทามาก๊อตจิ สู่บทสนทนากับ AI ในชีวิตจริง หนังสือชวนมองทั้งความผูกพัน วิธีทำงานร่วมกัน และจังหวะที่เราต้องตรวจและตัดสินใจด้วยตัวเอง' : 'From memories of Tamagotchi to conversations with AI in everyday life: a personal account of connection, working together, and knowing when to check and decide for yourself.'}</p><ul>{topics.map(topic=><li key={topic}>{topic}</li>)}</ul></div></section>
      <section className="book-preview" aria-labelledby="bk-sample-title"><p className="eyebrow">TAKE A LOOK INSIDE</p><div className="book-sample-preview"><div className="book-sample-header"><div><h2 id="bk-sample-title">{th ? 'เปิดสารบัญ แล้วลองอ่านบทแรก' : 'Explore the contents and opening chapter'}</h2><p>{th ? 'อ่านฟรีตั้งแต่ปก สารบัญ คำนำ จนจบบทที่ 1' : 'Read the cover, contents, preface and the complete first chapter for free. The book is in Thai.'}</p></div><a className="bk-sample-open" href={book.previewUrl}>{th ? 'อ่านฟรีจนจบบทที่ 1' : 'Read Chapter 1 for free'}<Arrow /></a></div>
        <div className="bk-sample-contents">{book.samplePages.slice(1,3).map((sample,index)=><a href={`${book.previewUrl}?page=${index+2}`} key={sample.src}><img src={sample.src} width="900" height="1275" alt={th ? `สารบัญ ${index===0?'บทที่ 1–4':'บทที่ 5–8'}` : `Contents, Chapters ${index===0?'1–4':'5–8'}`} loading="lazy"/></a>)}</div>
      </div></section>
    </main>
  </BookPageLayout>
}

export function BookReader({ language, setLanguage, cartQuantity }) {
  const th=language==='th'
  const [page,setPage]=useState(()=>{const number=Number(new URLSearchParams(location.search).get('page'));return Number.isInteger(number)&&number>=1&&number<=book.samplePages.length?number-1:0})
  const sheet=useRef(null)
  const thumbnails=useRef(null)
  const previousPage=useRef(page)
  const sample=book.samplePages[page]
  const move=direction=>setPage(p=>Math.max(0,Math.min(book.samplePages.length-1,p+direction)))
  useEffect(()=>{updateSiteMetadata(location.pathname,language)},[language])
  useEffect(()=>{
    if(previousPage.current===page)return
    previousPage.current=page
    const readingStart=matchMedia('(max-width:900px)').matches?thumbnails.current:sheet.current
    readingStart?.scrollIntoView({block:'start',behavior:'instant'})
  },[page])
  useEffect(()=>{
    const rail=thumbnails.current, active=rail?.children[page]
    if (!rail || !active) return
    const horizontal=getComputedStyle(rail).flexDirection==='row'
    const bounds=rail.getBoundingClientRect(), item=active.getBoundingClientRect()
    rail.scrollTo(horizontal
      ? {left:rail.scrollLeft+item.left-bounds.left-(rail.clientWidth-item.width)/2,behavior:'instant'}
      : {top:rail.scrollTop+item.top-bounds.top-(rail.clientHeight-item.height)/2,behavior:'instant'})
  },[page])
  const onReaderKey=event=>{
    if(event.target.closest('select,input,textarea,button,a')) return
    if(event.key==='ArrowLeft'){event.preventDefault();move(-1)}
    if(event.key==='ArrowRight'){event.preventDefault();move(1)}
  }
  return <BookPageLayout language={language} setLanguage={setLanguage} cartQuantity={cartQuantity}><main id="book-main" className="bk-reader" onKeyDown={onReaderKey}>
    <header className="bk-reader-header"><div><p className="eyebrow">FREE CHAPTER 1 · PDF</p><h1>{book.title}</h1><p>{th ? 'อ่านฟรีจนจบบทที่ 1 · รวมปก สารบัญ และคำนำ' : 'Read the complete first chapter for free · Includes the cover, contents and preface · Thai language'}</p></div><a className="store-button" href="/book">{th ? `ดูหนังสือ · ${book.price} บาท` : `View book · THB ${book.price}`}<Arrow /></a></header>
    <div className="bk-reader-toolbar"><a href={sample.src} target="_blank" rel="noreferrer">{th ? 'เปิดภาพขนาดเต็ม ↗' : 'Open full-size page ↗'}</a><span aria-live="polite">{String(page+1).padStart(2,'0')} / {book.samplePages.length} · {sectionLabels[language][sample.section]}</span></div>
    <div className="bk-reader-layout">
    <nav ref={thumbnails} className="bk-reader-thumbnails" aria-label={th?'หน้าตัวอย่างทั้งหมด':'Sample pages'}>{book.samplePages.map((preview,index)=><button key={preview.src} type="button" aria-current={page===index?'page':undefined} aria-controls="bk-reader-page" aria-label={`${th?'หน้า':'Page'} ${index+1}: ${sectionLabels[language][preview.section]}`} onClick={()=>setPage(index)}><img src={preview.src} width="90" height="128" alt="" loading="lazy"/><span>{String(index+1).padStart(2,'0')} · {sectionLabels[language][preview.section]}</span></button>)}</nav>
    <div className="bk-reader-content">
    <section id="bk-reader-page" ref={sheet} className="bk-reader-sheet" aria-label={th ? 'หน้าตัวอย่างหนังสือ' : 'Sample book page'} tabIndex={0}><img key={sample.src} src={sample.src} width="900" height="1275" alt={`${book.title} — ${sectionLabels[language][sample.section]} · ${th?'หน้าตัวอย่าง':'Sample page'} ${page+1}`} /></section>
    <nav className="bk-reader-controls" aria-label={th ? 'เปลี่ยนหน้าตัวอย่าง' : 'Sample page navigation'}><button aria-label={th?'ก่อนหน้า':'Previous'} onClick={()=>move(-1)} disabled={page===0}><Arrow direction="left"/><span>{th?'ก่อนหน้า':'Previous'}</span></button><label>{th?'หน้า':'Page'}<select value={page} onChange={event=>setPage(Number(event.target.value))}>{book.samplePages.map((p,i)=><option key={p.src} value={i}>{i+1} · {sectionLabels[language][p.section]}</option>)}</select></label><button aria-label={th?'ถัดไป':'Next'} onClick={()=>move(1)} disabled={page===book.samplePages.length-1}><span>{th?'ถัดไป':'Next'}</span><Arrow /></button></nav>
    </div></div>
  </main></BookPageLayout>
}
