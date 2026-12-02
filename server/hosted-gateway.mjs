import {json,readBoundedJson} from './hosted-http.mjs'
import {hashText} from './hosted-intake.mjs'

const supported=new Set(['inquiries','health','admin/login','admin/session','admin/logout','admin/inquiries','admin/dashboard','admin/orders'])
export function createHostedGateway({env,fetchRequest=fetch}){
 return async request=>{
  try{
   const url=new URL(request.url)
   const route=url.pathname==='/api/gateway'?url.searchParams.get('route')||'':url.pathname.replace(/^\/api\//,'').replace(/\/$/,'')
   if(route==='auth/session'&&request.method==='GET')return json({authenticated:false,user:null})
   if(route==='book/payments/config'&&request.method==='GET')return json({promptpay:false,stripe:false,stripeTestMode:false})
   if(!supported.has(route))return /^(?:auth\/|book\/|orders(?:$|\/)|simulation\/|admin\/)/.test(route)?json({error:'This service is not enabled.'},503):json({error:'Not found.'},404)
   if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed.'},405)
   const writes=new Set(['inquiries','admin/login','admin/logout'])
   if((writes.has(route)&&request.method!=='POST')||(!writes.has(route)&&request.method!=='GET'))return json({error:'Method not allowed.'},405)
   if(request.method==='POST'){
    const origins=new Set(['https://www.mewithai.store','https://mewithai.store',...(env.VERCEL_URL?[`https://${env.VERCEL_URL}`]:[])])
    if(!origins.has(request.headers.get('Origin')))return json({error:'Request origin is not allowed.'},403)
   }
   const secret=env.MEWITHAI_GATEWAY_SECRET
   const upstream=new URL(env.MEWITHAI_INTAKE_URL||'https://invalid.invalid')
   if(!secret||secret.length<32||upstream.protocol!=='https:'||!upstream.hostname.endsWith('.supabase.co')||upstream.pathname!=='/functions/v1/intake')return json({error:'Intake is not configured.'},503)
   const payload=request.method==='POST'&&route!=='admin/logout'?await readBoundedJson(request):undefined
   const ip=env.VERCEL==='1'?(request.headers.get('x-vercel-forwarded-for')||'unknown'):'local'
   const headers=new Headers({'x-mewithai-gateway':secret,'x-mewithai-actor':await hashText(secret+'|'+ip),'Content-Type':'application/json'})
   const key=request.headers.get('Idempotency-Key');if(key)headers.set('Idempotency-Key',key)
   if(route.startsWith('admin/')){const token=/(?:^|;\s*)mewithai_admin=([a-f0-9]{64})(?:;|$)/.exec(request.headers.get('Cookie')||'')?.[1];if(token)headers.set('Cookie','mewithai_admin='+token)}
   upstream.searchParams.set('route',route)
   const response=await fetchRequest(upstream,{method:request.method,headers,signal:AbortSignal.timeout(15000),...(payload!==undefined?{body:JSON.stringify(payload)}:{})})
   const resultHeaders=new Headers(json(null).headers)
   for(const name of ['Set-Cookie','Retry-After'])if(response.headers.has(name))resultHeaders.set(name,response.headers.get(name))
   const result=response.status===204?null:await response.json()
   return new Response(result===null?null:JSON.stringify(result),{status:response.status,headers:resultHeaders})
  }catch(error){return json({error:error.status===413?'Request body too large.':error.status&&error.status<500?'Invalid request.':'The request could not be completed. Please try again.'},[400,413,415].includes(error.status)?error.status:503)}
 }
}
