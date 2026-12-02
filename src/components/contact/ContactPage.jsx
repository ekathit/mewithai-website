import { ContactIcon, ContactOverview } from './ContactOverview'
import { SiteFooter } from '../landing/SiteFooter'
import { useEffect, useRef, useState } from 'react'
import { Arrow, SiteHeader } from '../landing/SiteHeader'
import { BookCover, cartProducts, getCartProduct } from '../../store'
import { CONTACT_EMAIL, contactMailto } from '../../site-config'
import { contactView, inquiryFieldLimit, safeBookCart, serviceCategories, validateInquiry } from './contact-model.mjs'
import { submitInquiry } from './inquiry-client.mjs'
import { currentBook } from '../../../shared/book-catalog.mjs'
import './contact.css'

const title = 'AI = Digital Partner 2026'
const money = amount => new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(amount)
function MockNotice({ language, checkout = false }) {
 const th=language==='th'
 return <p className="ct-mock"><span>LOCAL MOCK</span>{checkout ? (th?'ทดสอบขั้นตอนเท่านั้น · ไม่สร้างคำสั่งซื้อจริงและไม่เรียกเก็บเงิน':'Test flow only · no real order or payment') : (th?'ตรวจแบบฟอร์มในเครื่องเท่านั้น · ยังไม่ส่งข้อมูลหรืออีเมล':'Local form validation only · no information or email is sent')}</p>
}
function InquiryForm({ kind, language, values, setValues, reviewed, setReviewed, submission = {}, setSubmission }) {
 const th = language === 'th', checkout = kind === 'checkout'
 const [errors, setErrors] = useState({})
 const pending = Boolean(submission.pending), failed = Boolean(submission.failed), receipt = submission.receipt || ''
 const updateSubmission = update => setSubmission?.(previous => ({...previous, ...update}))
 const form = useRef(null), inFlight = useRef(false), receiptPanel = useRef(null)
 useEffect(() => { if (receipt) receiptPanel.current?.focus() }, [receipt])
 const label = {name:th?'ชื่อผู้ติดต่อ':'Contact name',company:th?'ชื่อบริษัท (ไม่บังคับ)':'Company (optional)',email:'Email',phone:th?'เบอร์โทร (ไม่บังคับ)':'Phone (optional)',category:th?'ประเภทบริการ':'Service category',subject:th?'หัวข้อ':'Subject',message:kind==='quote'?(th?'รายละเอียดโครงการ':'Project description'):(th?'ข้อความ':'Message'),budget:th?'งบประมาณโดยประมาณ (ไม่บังคับ)':'Estimated budget (optional)',timeline:th?'ช่วงเวลาที่คาดหวัง (ไม่บังคับ)':'Expected timeline (optional)',address:th?'ที่อยู่จัดส่ง':'Shipping address'}
 const fields = kind==='quote'?['name','company','email','phone','category','message','budget','timeline']:checkout?['name','email','phone',...(values.format==='hardcopy'?['address']:[])]:['name','email','subject','message']
 const required = kind==='quote'?['name','email','category','message']:checkout?['name','email',...(values.format==='hardcopy'?['address']:[])]:['name','email','subject','message']
 const messages = {required:th?'กรุณากรอกช่องนี้':'Complete this field',email:th?'กรุณาระบุอีเมลให้ถูกต้อง':'Enter a valid email address',privacy:checkout?(th?'กรุณารับทราบเงื่อนไขการทดสอบ':'Acknowledge the local test conditions'):(th?'กรุณายินยอมให้ใช้ข้อมูลเพื่อติดต่อเกี่ยวกับคำขอนี้':'Please consent to using your details to discuss this request'),category:th?'เลือกประเภทบริการจากรายการ':'Choose a listed service',length:th?'ข้อความยาวเกินกำหนด':'Text is too long',spam:th?'ไม่สามารถตรวจแบบฟอร์มนี้ได้':'This form could not be validated'}
 const submit = async event => {
  event.preventDefault()
  if (inFlight.current || pending || receipt || (checkout && reviewed)) return
  const next = validateInquiry(kind, values)
  setErrors(next)
  updateSubmission({failed:false})
  if (Object.keys(next).length) {
   form.current?.elements.namedItem(Object.keys(next)[0])?.focus()
   return
  }
  if (checkout) { setReviewed(true); return }
  inFlight.current = true
  updateSubmission({pending:true})
  try { updateSubmission({receipt:await submitInquiry(kind, values)}) }
  catch { updateSubmission({failed:true}) }
  finally { inFlight.current = false; updateSubmission({pending:false}) }
 }
 const change = (name, value) => setValues(previous => ({...previous, [name]: value}))
 return <form ref={form} className="ct-form" onSubmit={submit} noValidate aria-busy={pending}>
  {checkout && <MockNotice language={language} checkout/>}
  {Object.keys(errors).length>0 && <p className="ct-error-summary" role="alert">{th?'กรุณาตรวจช่องที่ระบุด้านล่าง':'Please check the fields below.'}</p>}
  {failed && <div className="ct-error-summary" role="alert"><strong>{th?'ยังยืนยันการรับคำขอไม่ได้':'We could not confirm your request'}</strong><p>{th?'ข้อมูลยังอยู่ในฟอร์ม ลองส่งอีกครั้ง หรือติดต่อทางอีเมลด้านล่าง':'Your details are still in the form. Try again or use the email address below.'}</p></div>}
  <fieldset disabled={pending || Boolean(receipt) || (checkout && reviewed)}>
   <div className="ct-fields">{fields.map(name => {
    const props = {id:`ct-${kind}-${name}`,name,value:values[name]||'',required:required.includes(name),onChange:e=>change(name,e.target.value),'aria-invalid':Boolean(errors[name]),'aria-describedby':errors[name]?`error-${kind}-${name}`:undefined}
    return <label key={name} className={['message','address'].includes(name)?'ct-wide':''} htmlFor={props.id}>{label[name]}{required.includes(name)&&<span className="ct-required"> *</span>}
     {name==='category'?<select {...props}><option value="">{th?'เลือกบริการ':'Select a service'}</option>{serviceCategories.map(c=><option key={c} value={c}>{th?({'Automation':'ระบบงานอัตโนมัติ','Website & SEO':'เว็บไซต์และ SEO','CRM / Business Systems':'CRM และระบบธุรกิจ','Other':'อื่น ๆ'}[c]):c}</option>)}</select>:['message','address'].includes(name)?<textarea {...props} maxLength={inquiryFieldLimit(kind,name)} rows={5}/>:<input {...props} type={name==='email'?'email':name==='phone'?'tel':'text'} autoComplete={{name:'name',email:'email',phone:'tel',company:'organization',address:'street-address'}[name]||'off'} maxLength={inquiryFieldLimit(kind,name)}/>}
     {errors[name]&&<span id={`error-${kind}-${name}`} className="ct-field-error">{messages[errors[name]]}</span>}
    </label>
   })}</div>
   <label className="ct-honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off" value={values.website||''} onChange={e=>change('website',e.target.value)}/></label>
   {!checkout && <p className="ct-file-note">{th?'หากต้องการแนบไฟล์ กรุณาส่งทางอีเมลด้านล่าง':'For attachments, please use the email address below.'}</p>}
   <label className="ct-privacy"><input type="checkbox" name="privacy" checked={Boolean(values.privacy)} onChange={e=>change('privacy',e.target.checked)} aria-invalid={Boolean(errors.privacy)} aria-describedby={errors.privacy?`error-${kind}-privacy`:undefined}/><span>{checkout?(th?'รับทราบว่านี่เป็นการทดสอบภายใน กรุณาใช้ข้อมูลจำลอง ข้อมูลในฟอร์มไม่ถูกส่งและจะหายเมื่อโหลดหน้าใหม่':'I understand this is a local test. Use synthetic information; form data is not sent and is cleared on reload.'):(th?'ยินยอมให้ MeWithAI บันทึกข้อมูลที่กรอกและใช้ติดต่อเกี่ยวกับคำขอนี้ กรุณาไม่ส่งรหัสผ่านหรือข้อมูลอ่อนไหว':'I consent to MeWithAI recording these details and using them to contact me about this request. Please do not include passwords or sensitive information.')}</span></label>
   {errors.privacy&&<p className="ct-field-error" id={`error-${kind}-privacy`}>{messages.privacy}</p>}
  </fieldset>
  {checkout && reviewed?<div className="ct-review-result" role="status"><strong>{th?'ตรวจแบบฟอร์มผ่านในเครื่อง':'Local validation complete'}</strong><p>{th?'ยังไม่ได้สร้างคำสั่งซื้อหรือชำระเงิน ไม่มีเลขอ้างอิงจากระบบสั่งซื้อจริง':'No order or payment was created. There is no real order reference.'}</p><button type="button" className="ct-text-button" onClick={()=>setReviewed(false)}>{th?'กลับไปแก้ข้อมูล':'Edit draft'}</button></div>:receipt?<div ref={receiptPanel} tabIndex="-1" className="ct-review-result ct-receipt" role="status"><strong>{th?'บันทึกคำขอแล้ว':'Your request has been recorded'}</strong><p>{th?'เลขอ้างอิงคำขอ':'Request reference'}: <span className="ct-receipt-id">{receipt}</span></p><p>{th?'โปรดเก็บเลขอ้างอิงนี้ไว้ หากต้องการเพิ่มรายละเอียด สามารถติดต่อทางอีเมลด้านล่าง':'Keep this reference. To add details, contact us using the email address below.'}</p></div>:<button type="submit" className="mwa-contact ct-submit" disabled={pending} aria-live={checkout?undefined:"polite"}>{checkout?(th?'จำลองตรวจคำสั่งซื้อ':'Simulate order review'):pending?(th?'กำลังส่งคำขอ…':'Sending request…'):failed?(th?'ลองส่งคำขออีกครั้ง':'Try sending again'):(th?'ส่งคำขอ':'Send request')}<Arrow/></button>}
  {!checkout && <div className="ct-direct-contact"><p className="ct-direct-title">{th?'ติดต่อโดยตรง':'Contact us directly'}</p><dl className="ct-direct-channels"><div><dt>Email</dt><dd><a href={contactMailto()}>{CONTACT_EMAIL}</a></dd></div><div><dt>LINE no.</dt><dd><a href="https://line.me/ti/p/Avg5LH3dO-" target="_blank" rel="noopener noreferrer">080-292-8791</a></dd></div><div><dt>WhatsApp no.</dt><dd><a href="https://wa.me/66802928791" target="_blank" rel="noopener noreferrer">+66(0)80-292-8791</a></dd></div></dl></div>}
 </form>
}
export function ContactPage({ language, setLanguage, cart, setCart }) {
 const th=language==='th', [view,setView]=useState(()=>contactView(location.pathname,location.search)), [format,setFormat]=useState(()=>new URLSearchParams(location.search).get('format')==='ebook'?'ebook':'hardcopy')
 const [quote,setQuote]=useState({}),[general,setGeneral]=useState({}),[customer,setCustomer]=useState({}),[reviewed,setReviewed]=useState({}),[submissions,setSubmissions]=useState({}),heading=useRef(null),navigated=useRef(false)
 const validCart=safeBookCart(cart),product=validCart?getCartProduct(validCart):null
 useEffect(()=>{const oldTitle=document.title,oldLanding=document.body.dataset.landing;document.body.dataset.landing='true';const sync=()=>{navigated.current=true;setView(contactView(location.pathname,location.search));setFormat(new URLSearchParams(location.search).get('format')==='ebook'?'ebook':'hardcopy')};window.addEventListener('popstate',sync);return()=>{window.removeEventListener('popstate',sync);document.title=oldTitle;if(oldLanding===undefined)delete document.body.dataset.landing;else document.body.dataset.landing=oldLanding}},[])
 useEffect(()=>{document.title=`${view==='quote'?(th?'ขอใบเสนอราคา':'Request a Quotation'):view==='general'?(th?'สอบถามข้อมูล':'General Inquiry'):view==='overview'?(th?'ติดต่อเรา':'Contact Us'):(th?'ร้านหนังสือ':'Book Store')} — MeWithAI`},[view,language])
 useEffect(()=>{if(navigated.current){heading.current?.focus({preventScroll:true});scrollTo({top:0,behavior:'instant'})}},[view])
 const href=(next,selected)=>next==='overview'?'/contact':`/contact?view=${next}${selected?`&format=${selected}`:''}`
 const move=(next,selected)=>{history.pushState({},'',href(next,selected));navigated.current=true;if(selected)setFormat(selected);setView(next);if(next==='overview'&&matchMedia('(max-width:600px)').matches)window.dispatchEvent(new PopStateEvent('popstate'))}
 const link=(event,next,selected)=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();move(next,selected)}
 const action=(next,label,selected,cls='mwa-contact')=><a className={cls} href={href(next,selected)} onClick={e=>link(e,next,selected)}>{label}<Arrow/></a>
 const add=()=>{setCart({product:format,quantity:cart.product===format?Math.min(5,(cart.quantity||0)+1):1});setReviewed(r=>({...r,checkout:false}));move('cart')}
 const subheading=view==='books'?(th?'ร้านหนังสือ':'Book Store'):view==='book'?title:view==='cart'?(th?'ตะกร้า':'Cart'):view==='checkout'?(th?'ตรวจคำสั่งซื้อจำลอง':'Mock checkout'):view==='confirmation'?(th?'ผลทดสอบคำสั่งซื้อ':'Order test result'):view==='quote'?(th?'ขอใบเสนอราคา':'Request a Quotation'):(th?'สอบถามข้อมูล':'General Inquiry')
 return <div className="mwa-home mwa-contact-page"><a className="mwa-skip" href="#contact-main">{th?'ข้ามไปยังเนื้อหา':'Skip to content'}</a><SiteHeader language={language} setLanguage={setLanguage} active="Contact" showProjectCTA={false}/>
 <main id="contact-main" tabIndex="-1" className={`ct-main ct-view-${view}`}>
 {view==='overview'?<><ContactOverview language={language} heading={heading} href={href} link={link}/></>:<>
 <a className="ct-back" href="/contact" onClick={e=>link(e,'overview')}><Arrow direction="left"/>{th?'กลับไป Contact':'Back to Contact'}</a><div className="ct-view-heading"><p className="ct-eyebrow">{['quote','general'].includes(view)?(th?'เริ่มต้นคุยกับเรา':'Let’s start a conversation'):(th?'ร้านหนังสือ / ตัวอย่าง':'Book store / local preview')}</p><h1 ref={heading} tabIndex="-1">{subheading}</h1></div>
 {['quote','general'].includes(view)?<section className="ct-form-panel"><p className="ct-form-intro">{view==='quote'?(th?'เล่าเป้าหมายและสิ่งที่ต้องการ เราจะเริ่มจากการทำความเข้าใจขอบเขตงาน':'Start with your goals and what you need to build.'):(th?'ระบุเรื่องที่ต้องการสอบถามและข้อความถึงทีม':'Tell us what you would like to discuss.')}</p><InquiryForm key={view} kind={view} language={language} values={view==='quote'?quote:general} setValues={view==='quote'?setQuote:setGeneral} submission={submissions[view]} setSubmission={update=>setSubmissions(previous=>({...previous,[view]:update(previous[view]||{})}))} reviewed={Boolean(reviewed[view])} setReviewed={value=>setReviewed(r=>({...r,[view]:value}))}/></section>:<>
 {!['checkout','books'].includes(view)&&<MockNotice language={language} checkout/>}
 {view==='books'&&<div className="ct-book-list"><img className="book-cover-large" src={currentBook.cover} alt={`${currentBook.title} — ${currentBook.subtitle}`} width="480" height="679"/><div><p className="ct-eyebrow">E-BOOK / PDF · {currentBook.pages} {th?'หน้า':'PAGES'}</p><h2>{currentBook.title}</h2><p>{currentBook.subtitle}</p><p className="ct-stock-note">{th?'โดย':'By'} {currentBook.author} · {th?'ภาษาไทย':'Thai language'}</p><div className="ct-current-book-price"><s>{money(currentBook.listPrice)}</s><strong>{money(currentBook.price)}</strong></div><a className="mwa-contact" href="/book">{th?'ดูรายละเอียด E-book':'View E-book'}<Arrow/></a><a className="ct-text-link" href={currentBook.previewUrl}>{th?'อ่านตัวอย่างหนังสือ':'Read the book preview'}<Arrow/></a></div></div>}
 {view==='book'&&<div className="ct-book-list"><BookCover/><div><p className="ct-eyebrow">{cartProducts[format][language].format}</p><h2>{title}</h2><p>{th?'วิธีคิดและสื่อสารกับ AI, Workflow และการรักษาวิจารณญาณของมนุษย์':'Thinking and communicating with AI, workflows and preserving human judgment.'}</p><strong className="ct-book-price">{money(cartProducts[format].price)}</strong><p className="ct-stock-note">{th?'รูปแบบและราคาอ้างอิงแค็ตตาล็อกเดิม · ยังไม่เปิดการขายจริงในหน้านี้':'Format and price from the existing catalog · purchasing is not enabled here.'}</p><button className="mwa-contact" onClick={add}>{cart.quantity>0&&cart.product!==format?(th?'ใช้รูปแบบนี้แทนรายการเดิม':'Replace current cart with this format'):(th?'เพิ่มในตะกร้าทดสอบ':'Add to test cart')}<Arrow/></button><a className="ct-text-link" href="/store/ai-digital-partner-2026/preview">{th?'อ่านตัวอย่างหนังสือเดิม':'Read the existing book preview'}<Arrow/></a>{action('books',th?'กลับไปรายการหนังสือ':'Back to books',null,'ct-text-link')}</div></div>}
 {view==='cart'&&<section className="ct-cart-panel">{validCart?<><div><h2>{title}</h2><p>{product[language].format}</p><label className="ct-quantity">{th?'จำนวน':'Quantity'}<select value={cart.quantity} onChange={e=>{setCart({...cart,quantity:Number(e.target.value)});setReviewed(r=>({...r,checkout:false}))}}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label><button className="ct-text-button" onClick={()=>{setCart({quantity:0});setReviewed(r=>({...r,checkout:false}))}}>{th?'นำออกจากตะกร้า':'Remove from cart'}</button></div><div className="ct-order-summary"><span>{th?'รวมสินค้า':'Items subtotal'}</span><strong>{money(product.price*cart.quantity)}</strong><small>{th?'ค่าจัดส่งยังไม่ยืนยัน · ยังไม่มีการเรียกเก็บเงิน':'Shipping is unconfirmed · no money is collected'}</small>{action('checkout',th?'ไปตรวจคำสั่งซื้อจำลอง':'Review mock checkout')}</div></>:<><p>{th?'ยังไม่มีรายการหนังสือที่ใช้ได้ในตะกร้า':'No valid book item in the cart.'}</p>{action('books',th?'ดูหนังสือ':'Explore books')}</>}</section>}
 {view==='checkout'&&(validCart?<div className="ct-checkout-grid"><InquiryForm kind="checkout" language={language} values={{...customer,format:cart.product}} setValues={setCustomer} reviewed={Boolean(reviewed.checkout)} setReviewed={value=>{setReviewed(r=>({...r,checkout:value}));if(value)move('confirmation')}}/><aside className="ct-order-summary"><h2>{th?'สรุปคำสั่งซื้อจำลอง':'Mock order summary'}</h2><p>{title}</p><p>{product[language].format} × {cart.quantity}</p><strong>{money(product.price*cart.quantity)}</strong><small>{th?'ยอดสินค้า ไม่รวมค่าจัดส่งที่ยังไม่ยืนยัน ไม่มีการชำระเงิน':'Items only; shipping is unconfirmed. No payment.'}</small>{action('cart',th?'แก้ตะกร้า':'Edit cart',null,'ct-text-link')}</aside></div>:<div className="ct-empty"><p>{th?'กรุณาเลือกหนังสือก่อน':'Select a book first.'}</p>{action('books',th?'ดูหนังสือ':'Explore books')}</div>)}
 {view==='confirmation'&&<section className="ct-confirmation" role="status"><ContactIcon kind="quote"/><h2>{reviewed.checkout?(th?'ตรวจคำสั่งซื้อจำลองผ่านแล้ว':'Mock order review complete'):(th?'ยังไม่มีผลการทดสอบคำสั่งซื้อ':'No mock order review available')}</h2><p>{th?'ไม่ได้สร้างคำสั่งซื้อจริง ไม่มีเลขคำสั่งซื้อ และไม่มีการเรียกเก็บเงิน':'No real order, order number or charge has been created.'}</p><p className="ct-payment-state">{th?'สถานะชำระเงิน: ไม่ได้ชำระ · Local Mock':'Payment status: Not paid · Local Mock'}</p>{reviewed.checkout&&validCart&&<p>{title} · {cart.quantity} × {money(product.price)}</p>}{action('books',th?'กลับไปดูหนังสือ':'Back to books')}</section>}
 </>}
 </>}
 </main><SiteFooter /></div>
}
