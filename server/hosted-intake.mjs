import {inquiryConsentVersion,inquiryFieldLimits,isInquiryEmail,isInquiryKey} from '../shared/inquiry-contract.mjs'
import {json,readBoundedJson} from './hosted-http.mjs'

const encoder=new TextEncoder()
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
export async function hashText(value){return hex(await crypto.subtle.digest('SHA-256',encoder.encode(value)))}
export async function hashPassword(password,salt){
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encoder.encode(salt),iterations:210000},key,256))
}
function equalHash(a,b){if(!/^[a-f0-9]{64}$/.test(a||'')||!/^[a-f0-9]{64}$/.test(b||''))return false;let difference=0;for(let i=0;i<64;i++)difference|=a.charCodeAt(i)^b.charCodeAt(i);return difference===0}
function sessionToken(request){return /(?:^|;\s*)mewithai_admin=([a-f0-9]{64})(?:;|$)/.exec(request.headers.get('cookie')||'')?.[1]||''}
const cookie=(token,seconds)=>`mewithai_admin=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`
function validate(body){
 if(!body||typeof body!=='object'||Array.isArray(body)||body.privacy!==true||body.website!=='')return null
 const required=new Set(['name','contact','project','requirement']),values={}
 for(const [key,max]of Object.entries(inquiryFieldLimits)){const value=body[key]??'';if(typeof value!=='string'||value.length>max||(required.has(key)&&!value.trim()))return null;values[key]=value.trim()}
 return isInquiryEmail(values.contact)?{...values,privacy:true,consentVersion:inquiryConsentVersion}:null
}

export function createHostedIntake({database}){
 return async request=>{
  try{
   const config=await database.config()
   const supplied=request.headers.get('x-mewithai-gateway')||''
   if(!config?.gateway_hash||supplied.length<32||supplied.length>128||!equalHash(await hashText(supplied),config.gateway_hash))return json({error:'Unauthorized.'},401)
   const route=new URL(request.url).searchParams.get('route')||''
   const actor=request.headers.get('x-mewithai-actor')||''
   if(!/^[a-f0-9]{64}$/.test(actor))return json({error:'Invalid request.'},400)
   const rate=async scope=>{const result=await database.rpc('mwa_consume_rate',{p_scope:scope,p_actor:actor});return result.allowed?null:json({error:'Too many requests. Try again later.'},429,{'Retry-After':String(result.retryAfter||60)})}
   if(route==='health'&&request.method==='GET'){await database.health();return json({ok:true,intake:'admin-inbox',storage:'supabase'})}
   if(route==='inquiries'){
    if(request.method!=='POST')return json({error:'Method not allowed.'},405,{Allow:'POST'})
    const values=validate(await readBoundedJson(request)),key=request.headers.get('Idempotency-Key')
    if(!values||!isInquiryKey(key))return json({error:'Please check the inquiry fields and consent.'},400)
    const limited=await rate('intake');if(limited)return limited
    const result=await database.rpc('mwa_accept_inquiry',{p_key:key.toLowerCase(),p_hash:await hashText(JSON.stringify(values)),p_payload:values})
    if(result.status===201&&isInquiryKey(result.id))return json({inquiry:{id:result.id}},201)
    return json({error:result.status===409?'The retry key belongs to a different inquiry.':'Inquiry intake is temporarily unavailable.'},result.status===409?409:503,result.retryAfter?{'Retry-After':String(result.retryAfter)}:{})
   }
   if(route==='admin/login'&&request.method==='POST'){
    const limited=await rate('login');if(limited)return limited
    const body=await readBoundedJson(request,2048)
    if(typeof body?.password!=='string'||body.password.length>512||typeof config.admin_salt!=='string'||config.admin_salt.length<32||!equalHash(await hashPassword(body.password,config.admin_salt),config.admin_hash))return json({error:'Incorrect password.'},401)
    const bytes=crypto.getRandomValues(new Uint8Array(32)),token=hex(bytes)
    const oldToken=sessionToken(request)
    const result=await database.rpc('mwa_create_session',{p_token_hash:await hashText(token),p_old_hash:oldToken?await hashText(oldToken):null})
    return result.created?json({authenticated:true},200,{'Set-Cookie':cookie(token,28800)}):json({error:'Admin sessions unavailable.'},503)
   }
   if(route.startsWith('admin/')){
    const token=sessionToken(request),tokenHash=token?await hashText(token):''
    if(!tokenHash||!await database.validSession(tokenHash))return json({error:'Admin authentication required.'},401)
    if(route==='admin/session'&&request.method==='GET')return json({authenticated:true})
    if(route==='admin/logout'&&request.method==='POST'){await database.removeSession(tokenHash);return json(null,204,{'Set-Cookie':cookie('',0)})}
    if(route==='admin/inquiries'&&request.method==='GET')return json(await database.listInquiries())
    // This new project's commerce is not enabled; there are no hosted orders.
    if(route==='admin/orders'&&request.method==='GET')return json([])
    if(route==='admin/dashboard'&&request.method==='GET')return json({totalOrders:0,awaitingPayment:0,paid:0,preparing:0,shipped:0})
   }
   return json({error:'This service is not enabled.'},503)
  }catch(error){return json({error:error.status===413?'Request body too large.':error.status&&error.status<500?'Invalid request.':'The request could not be completed. Please try again.'},[400,413,415].includes(error.status)?error.status:503)}
 }
}

export function createSupabaseIntakeStore({url,key,fetchRequest=fetch}){
 if(!url||!key)throw Error('Missing backend configuration')
 const base=new URL('/rest/v1/',url)
 const call=async(path,{method='GET',body}={})=>{
  const headers={'apikey':key,'Content-Type':'application/json'}
  if(key.startsWith('eyJ'))headers.Authorization=`Bearer ${key}`
  const response=await fetchRequest(new URL(path,base),{method,headers,signal:AbortSignal.timeout(10000),...(body!==undefined?{body:JSON.stringify(body)}:{})})
  if(!response.ok)throw Error('Backend request failed')
  return response.status===204?null:response.json()
 }
 return {
  config:async()=>{const rows=await call('mwa_intake_config?select=gateway_hash,admin_hash,admin_salt&singleton=eq.true&limit=1');if(!rows[0])throw Error('Intake not configured');return rows[0]},
  rpc:(name,body)=>call('rpc/'+name,{method:'POST',body}),
  health:()=>call('mwa_inquiries?select=id&limit=0'),
  validSession:async hash=>(await call(`mwa_admin_sessions?select=token_hash&token_hash=eq.${hash}&expires_at=gt.${encodeURIComponent(new Date().toISOString())}&limit=1`)).length===1,
  removeSession:hash=>call(`mwa_admin_sessions?token_hash=eq.${hash}`,{method:'DELETE'}),
  listInquiries:async()=>(await call('mwa_inquiries?select=id,payload,created_at&order=created_at.desc&limit=200')).map(row=>({...row.payload,id:row.id,createdAt:row.created_at})),
 }
}
