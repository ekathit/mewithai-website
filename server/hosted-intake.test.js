import test from 'node:test'
import assert from 'node:assert/strict'
import {createHostedIntake,hashText,hashPassword} from './hosted-intake.mjs'
import {createHostedGateway} from './hosted-gateway.mjs'

const gatewaySecret='gateway-test-only-'.repeat(4)
const password='operator-test-only-'.repeat(3)
const id='63748905-c8b4-4cf9-aaf5-07234205f1c7'
const payload={name:'Test',contact:'test@example.invalid',company:'',project:'General',requirement:'Synthetic only',budget:'',preferredContact:'',privacy:true,website:''}
const makeRequest=(route,{method='GET',body,headers={}}={})=>new Request('https://edge.example.invalid/intake?route='+route,{method,headers:{'x-mewithai-gateway':gatewaySecret,'x-mewithai-actor':'a'.repeat(64),...(body?{'Content-Type':'application/json'}:{}),...headers},...(body?{body:JSON.stringify(body)}:{})})

async function setup(){
 const calls=[],sessions=new Set()
 const database={
  async config(){return {gateway_hash:await hashText(gatewaySecret),admin_hash:await hashPassword(password,'0'.repeat(32)),admin_salt:'0'.repeat(32)}},
  async rpc(name,args){calls.push({name,args});if(name==='mwa_consume_rate')return {allowed:true};if(name==='mwa_accept_inquiry')return {status:201,id};if(name==='mwa_create_session'){sessions.add(args.p_token_hash);return {created:true}};throw Error('Unexpected RPC')},
  async validSession(hash){return sessions.has(hash)},async removeSession(hash){sessions.delete(hash)},
  async listInquiries(){return [{id,...payload,createdAt:'2026-12-02T00:00:00Z'}]},async health(){return true},
 }
 return {handler:createHostedIntake({database}),database,calls}
}

test('hosted intake rejects direct callers before processing or exposing data',async()=>{
 const {handler,calls}=await setup()
 const r=await handler(makeRequest('admin/inquiries',{headers:{'x-mewithai-gateway':'wrong'}}))
 assert.equal(r.status,401);assert.equal(calls.length,0)
 assert.doesNotMatch(await r.text(),/Test|gateway-test|operator-test/)
})
test('hosted inquiry preserves consent, bounds and private atomic receipt contract',async()=>{
 const {handler,calls}=await setup()
 for(const changed of [{privacy:'true'},{website:'spam'},{contact:'invalid'},{requirement:'x'.repeat(10001)}])assert.equal((await handler(makeRequest('inquiries',{method:'POST',body:{...payload,...changed},headers:{'Idempotency-Key':id}}))).status,400)
 assert.equal((await handler(makeRequest('inquiries',{method:'POST',body:payload}))).status,400)
 const r=await handler(makeRequest('inquiries',{method:'POST',body:payload,headers:{'Idempotency-Key':id}}))
 assert.equal(r.status,201);assert.deepEqual(await r.json(),{inquiry:{id}})
 const stored=calls.find(c=>c.name==='mwa_accept_inquiry').args
 assert.equal(stored.p_payload.consentVersion,'inquiry-contact-v1');assert.equal(stored.p_payload.privacy,true)
 assert.equal(stored.p_key,id);assert.match(stored.p_hash,/^[a-f0-9]{64}$/)
 assert.equal(r.headers.get('Cache-Control'),'private, no-store')
})
test('database rejection and failure never become a successful inquiry',async()=>{
 const {handler,database}=await setup()
 database.rpc=async name=>name==='mwa_consume_rate'?{allowed:true}:{status:409}
 assert.equal((await handler(makeRequest('inquiries',{method:'POST',body:payload,headers:{'Idempotency-Key':id}}))).status,409)
 database.rpc=async()=>{throw Error('private database connection secret')}
 const r=await handler(makeRequest('inquiries',{method:'POST',body:payload,headers:{'Idempotency-Key':id}}))
 assert.equal(r.status,503);assert.doesNotMatch(await r.text(),/connection secret/)
})
test('admin inbox requires a durable session and logout revokes it',async()=>{
 const {handler}=await setup()
 assert.equal((await handler(makeRequest('admin/inquiries'))).status,401)
 assert.equal((await handler(makeRequest('admin/login',{method:'POST',body:{password:'wrong'}}))).status,401)
 const login=await handler(makeRequest('admin/login',{method:'POST',body:{password}}))
 assert.equal(login.status,200)
 const cookie=login.headers.get('Set-Cookie')
 assert.match(cookie,/HttpOnly/);assert.match(cookie,/SameSite=Strict/);assert.match(cookie,/Secure/)
 const headers={Cookie:cookie.split(';')[0]}
 assert.equal((await handler(makeRequest('admin/inquiries',{headers}))).status,200)
 assert.equal((await handler(makeRequest('admin/logout',{method:'POST',headers}))).status,204)
 assert.equal((await handler(makeRequest('admin/inquiries',{headers}))).status,401)
})
test('gateway authenticates upstream, strips forged identity and rejects cross-site writes',async()=>{
 const calls=[]
 const gateway=createHostedGateway({env:{VERCEL:'1',VERCEL_URL:'candidate.vercel.app',MEWITHAI_GATEWAY_SECRET:gatewaySecret,MEWITHAI_INTAKE_URL:'https://backend.supabase.co/functions/v1/intake'},fetchRequest:async(url,options)=>{calls.push({url,options});return Response.json({inquiry:{id}},{status:201})}})
 const url='https://candidate.vercel.app/api/inquiries'
 assert.equal((await gateway(new Request(url,{method:'POST',headers:{Origin:'https://attacker.invalid','Content-Type':'application/json'},body:JSON.stringify(payload)}))).status,403)
 assert.equal(calls.length,0)
 const r=await gateway(new Request(url,{method:'POST',headers:{Origin:'https://candidate.vercel.app','Content-Type':'application/json','x-vercel-forwarded-for':'192.0.2.1','x-mewithai-actor':'forged','Idempotency-Key':id},body:JSON.stringify(payload)}))
 assert.equal(r.status,201);assert.equal(calls.length,1)
 assert.equal(calls[0].options.headers.get('x-mewithai-gateway'),gatewaySecret)
 assert.match(calls[0].options.headers.get('x-mewithai-actor'),/^[a-f0-9]{64}$/)
 assert.equal(new URL(calls[0].url).searchParams.get('route'),'inquiries')
 assert.doesNotMatch(await r.text(),/gateway-test|192\.0\.2/)
})
test('gateway bounds streamed bodies and fails closed on unavailable backend',async()=>{
 let forwarded=false
 const gateway=createHostedGateway({env:{VERCEL:'1',VERCEL_URL:'candidate.vercel.app',MEWITHAI_GATEWAY_SECRET:gatewaySecret,MEWITHAI_INTAKE_URL:'https://backend.supabase.co/functions/v1/intake'},fetchRequest:async()=>{forwarded=true;throw Error('private upstream detail')}})
 const request=body=>new Request('https://candidate.vercel.app/api/inquiries',{method:'POST',headers:{Origin:'https://candidate.vercel.app','Content-Type':'application/json'},body})
 assert.equal((await gateway(request('x'.repeat(65537)))).status,413);assert.equal(forwarded,false)
 const r=await gateway(request(JSON.stringify(payload)));assert.equal(r.status,503);assert.doesNotMatch(await r.text(),/private upstream/)
})
test('public payment configuration truthfully leaves all unconfigured payment methods disabled',async()=>{
 const gateway=createHostedGateway({env:{},fetchRequest:async()=>{throw Error('Must not start payment')}})
 const response=await gateway(new Request('https://www.mewithai.store/api/book/payments/config'))
 assert.equal(response.status,200)
 assert.deepEqual(await response.json(),{promptpay:false,stripe:false,stripeTestMode:false})
})
